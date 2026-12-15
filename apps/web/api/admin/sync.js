import { createHash } from "node:crypto";
import { getDb } from "../_lib/db.js";
import { requireAdmin } from "../_lib/auth.js";
import { parseSourceDocument, extractPdfLines, diffCatalogRecords } from "../_lib/catalog-parser.js";
import { readBody, sameOrigin, sendJson, methodNotAllowed } from "../_lib/http.js";

export const config = { maxDuration: 60 };

const ALLOWED_HOSTS = new Set(["www.gov.br", "anvisalegis.datalegis.net"]);
const MAX_BYTES = 20 * 1024 * 1024;
const PARSER_VERSION = "2026.12.14.1";

export default async function handler(req, res) {
  if (req.method === "GET") {
    if (process.env.VERCEL_ENV !== "preview" || req.query.smoke !== process.env.FOLEGO_PARSER_SMOKE_TOKEN) {
      return sendJson(res, 404, { error: "Not found." }, "no-store");
    }
    try {
      const sourceUrl = "https://www.gov.br/anvisa/pt-br/assuntos/tabaco/aditivos/arquivos/lista-de-aditivos_2020-08-21/@@display-file/file";
      const response = await fetch(sourceUrl, {
        redirect: "follow",
        headers: { "User-Agent": "FOLEGO-CatalogBot/1.0", "Accept": "application/pdf" },
        signal: AbortSignal.timeout(45000)
      });
      if (!response.ok) throw new Error("A ANVISA respondeu HTTP " + response.status + ".");
      const finalUrl = new URL(response.url);
      if (finalUrl.hostname !== "www.gov.br") throw new Error("O redirecionamento saiu do domínio oficial.");
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length > MAX_BYTES || bytes.length < 8 || bytes.subarray(0, 4).toString("ascii") !== "%PDF") {
        throw new Error("O arquivo retornado não é um PDF válido ou excede o limite.");
      }
      const pdfLines = await extractPdfLines(bytes);
      const parsed = await parseSourceDocument("additives_pdf", bytes, "anvisa_additives", "2026-10-19");
      const debugIndex = pdfLines.findIndex((line) => /^952\./.test(line));
      const debugLines = debugIndex >= 0 ? pdfLines.slice(Math.max(0, debugIndex - 6), debugIndex + 9).map((line, index) => ({ index: Math.max(0, debugIndex - 6) + index, line })) : [];
      return sendJson(res, 200, {
        ok: true,
        source: "ANVISA — Lista de Aditivos incluídos no Sistema Solicita",
        sourceUpdatedAt: parsed.sourceUpdatedAt,
        recordCount: parsed.records.length,
        sequenceCount: new Set(parsed.records.map((record) => record.sequence)).size,
        missingSequences: Array.from({ length: 1047 }, (_, index) => index + 1).filter((number) => !parsed.records.some((record) => record.sequence === number)),
        pdfLinesNearMissing: debugLines,
        duplicateCasCount: parsed.records.length - new Set(parsed.records.map((record) => record.casNumber).filter(Boolean)).size,
        noCasCount: parsed.records.filter((record) => !record.casNumber).length,
        sha256: createHash("sha256").update(bytes).digest("hex"),
        first: parsed.records.slice(0, 3).map((record) => ({ sequence: record.sequence, name: record.name, casNumber: record.casNumber })),
        last: parsed.records.slice(-5).map((record) => ({ sequence: record.sequence, name: record.name, casNumber: record.casNumber }))
      }, "no-store");
    } catch (error) {
      return sendJson(res, 502, { error: String(error?.message || "Falha no teste do parser.").slice(0, 800) }, "no-store");
    }
  }
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);
  if (!sameOrigin(req)) return sendJson(res, 403, { error: "Origem não autorizada." });
  const session = requireAdmin(req, res);
  if (!session) return;
  const sourceKey = String(readBody(req).sourceKey || "");
  if (!/^[a-z0-9_]{3,60}$/.test(sourceKey)) return sendJson(res, 400, { error: "Fonte inválida." });

  const sql = getDb();
  let source;
  try {
    const rows = await sql`SELECT * FROM catalog_sources WHERE source_key=${sourceKey} AND active=true LIMIT 1`;
    source = rows[0];
    if (!source) return sendJson(res, 404, { error: "Fonte não encontrada." });

    const sourceUrl = new URL(source.source_url);
    if (sourceUrl.protocol !== "https:" || !ALLOWED_HOSTS.has(sourceUrl.hostname)) {
      return sendJson(res, 400, { error: "A fonte não pertence a um domínio oficial permitido." });
    }

    const response = await fetch(source.source_url, {
      redirect: "follow",
      headers: {
        "User-Agent": "FOLEGO-CatalogBot/1.0 (public-interest health reference; contact: admin@folego.app)",
        "Accept": "application/pdf, text/html, application/xhtml+xml;q=0.9, */*;q=0.8"
      },
      signal: AbortSignal.timeout(45000)
    });
    if (!response.ok) throw new Error(`A fonte oficial respondeu HTTP ${response.status}.`);
    const finalUrl = new URL(response.url);
    if (!ALLOWED_HOSTS.has(finalUrl.hostname)) throw new Error("O redirecionamento saiu dos domínios oficiais permitidos.");
    const contentLength = Number(response.headers.get("content-length") || 0);
    if (contentLength > MAX_BYTES) throw new Error("O documento excede o limite de 20 MB.");
    const bytes = Buffer.from(await response.arrayBuffer());
    if (!bytes.length || bytes.length > MAX_BYTES) throw new Error("Documento vazio ou acima do limite de 20 MB.");
    const checksum = createHash("sha256").update(bytes).digest("hex");
    if (source.source_kind.endsWith("_pdf") && !(bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46)) {
      throw new Error("A URL oficial não retornou um PDF válido.");
    }

    const parsed = await parseSourceDocument(source.source_kind, bytes, source.source_key, source.source_updated_at);
    const records = parsed.records;
    const [current] = source.current_version
      ? await sql`SELECT records FROM catalog_versions WHERE source_key=${source.source_key} AND version=${source.current_version} LIMIT 1`
      : [];
    const previousRecords = current?.records || [];
    const diff = diffCatalogRecords(previousRecords, records);
    const [run] = await sql`
      INSERT INTO catalog_import_runs
        (source_key,status,source_updated_at,source_sha256,parser_version,record_count,diff,records,created_by,base_version)
      VALUES
        (${source.source_key},'pending_review',${parsed.sourceUpdatedAt},${checksum},${PARSER_VERSION},${records.length},
         ${JSON.stringify(diff)}::jsonb,${JSON.stringify(records)}::jsonb,${session.username},${source.current_version})
      RETURNING id::text, source_key, status, fetched_at, source_updated_at, record_count, diff, base_version
    `;
    await sql`UPDATE catalog_sources SET last_checked_at=now(), latest_detected_at=${parsed.sourceUpdatedAt}, updated_at=now() WHERE source_key=${source.source_key}`;
    await sql`
      INSERT INTO admin_audit_log (actor,action,target_type,target_id,details)
      VALUES (${session.username},'catalog.sync_previewed','catalog_import',${run.id},
        jsonb_build_object('source_key',${source.source_key},'record_count',${records.length},'checksum',${checksum}))
    `;
    return sendJson(res, 200, {
      ok: true,
      run,
      source: { sourceKey: source.source_key, label: source.label, officialUrl: source.source_page_url },
      message: "Importação preparada. Os dados estão em revisão e ainda não foram publicados."
    });
  } catch (error) {
    const message = String(error?.message || "Falha ao consultar a fonte oficial.").slice(0, 800);
    console.error("FÔLEGO ANVISA sync failed", sourceKey, message);
    if (source) {
      try {
        await sql`
          INSERT INTO catalog_import_runs (source_key,status,source_updated_at,source_sha256,parser_version,record_count,error,created_by,base_version)
          VALUES (${source.source_key},'failed',${source.source_updated_at},'unavailable',${PARSER_VERSION},0,${message},${session.username},${source.current_version})
        `;
        await sql`UPDATE catalog_sources SET last_checked_at=now(), updated_at=now() WHERE source_key=${source.source_key}`;
      } catch (writeError) {
        console.error("FÔLEGO failed to record import error", writeError);
      }
    }
    return sendJson(res, 502, { error: message });
  }
}
