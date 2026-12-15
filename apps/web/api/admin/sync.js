import { createHash } from "node:crypto";
import { getDb } from "../_lib/db.js";
import { requireAdmin } from "../_lib/auth.js";
import { parseSourceDocument, extractPdfLines, htmlToLines, diffCatalogRecords } from "../_lib/catalog-parser.js";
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
    const smokeSources = {
      anvisa_additives: {
        label: "ANVISA — Aditivos no Solicita",
        kind: "additives_pdf",
        url: "https://www.gov.br/anvisa/pt-br/assuntos/tabaco/aditivos/arquivos/lista-de-aditivos_2020-08-21/@@display-file/file",
        fallback: "2026-10-19"
      },
      anvisa_cigarettes: {
        label: "ANVISA — Relação de cigarros",
        kind: "products_pdf",
        url: "https://www.gov.br/anvisa/pt-br/assuntos/tabaco/consulta-a-registro/arquivos/lista-de-cigarros/@@display-file/file",
        fallback: "2026-12-07"
      },
      anvisa_other_products: {
        label: "ANVISA — Charutos e demais derivados",
        kind: "products_pdf",
        url: "https://www.gov.br/anvisa/pt-br/assuntos/tabaco/consulta-a-registro/arquivos/Lista%20de%20Charutos%20e%20diversos/@@display-file/file",
        fallback: "2026-12-07"
      },
      anvisa_rdc896: {
        label: "ANVISA — RDC 896/2024, Anexo I",
        kind: "regulation_html",
        url: "https://anvisalegis.datalegis.net/action/ActionDatalegis.php?acao=abrirTextoAto&cod_menu=8542&cod_modulo=310&link=S&numeroAto=00000896&orgao=RDC%2FDC%2FANVISA%2FMS&seqAto=000&tipo=RDC&valorAno=2024",
        fallback: "2024-08-27"
      },
      anvisa_additive_regulation: {
        label: "ANVISA — Regulamentação de aditivos",
        kind: "regulation_context",
        url: "https://www.gov.br/anvisa/pt-br/assuntos/tabaco/aditivos/regulamentacao",
        fallback: "2025-02-04"
      }
    };
    const sourceKey = typeof req.query.source === "string" ? req.query.source : "anvisa_additives";
    const source = smokeSources[sourceKey];
    if (!source) return sendJson(res, 400, { error: "Fonte de teste desconhecida." }, "no-store");
    let debugInfo = {};
    try {
      const response = await fetch(source.url, {
        redirect: "follow",
        headers: { "User-Agent": "FOLEGO-CatalogBot/1.0", "Accept": source.kind.endsWith("_pdf") ? "application/pdf" : "text/html" },
        signal: AbortSignal.timeout(45000)
      });
      if (!response.ok) throw new Error("A ANVISA respondeu HTTP " + response.status + ".");
      const finalUrl = new URL(response.url);
      if (!["www.gov.br", "anvisalegis.datalegis.net"].includes(finalUrl.hostname)) {
        throw new Error("O redirecionamento saiu dos domínios oficiais permitidos.");
      }
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length > MAX_BYTES || bytes.length < 8) throw new Error("O documento está vazio ou excede o limite.");
      if (source.kind.endsWith("_pdf") && bytes.subarray(0, 4).toString("ascii") !== "%PDF") {
        throw new Error("O arquivo retornado não é um PDF válido.");
      }
      const pdfLines = source.kind.endsWith("_pdf") ? await extractPdfLines(bytes) : [];
      const htmlLines = source.kind === "regulation_html" ? htmlToLines(new TextDecoder("iso-8859-1").decode(bytes)) : [];
      const htmlMarker = htmlLines.findIndex((line) => line.toLocaleUpperCase("pt-BR").includes("PARÂMETROS E COMPOSTOS PRESENTES NAS CORRENTES PRIMÁRIAS"));
      debugInfo = {
        contentType: response.headers.get("content-type"),
        htmlLineCount: htmlLines.length,
        htmlMarker,
        htmlLineSample: source.kind === "regulation_html" ? htmlLines.slice(Math.max(0, htmlMarker - 3), htmlMarker + 90) : []
      };
      const parsed = await parseSourceDocument(source.kind, bytes, sourceKey, source.fallback);
      const sequences = parsed.records.map((record) => record.sequence).filter(Number.isInteger);
      const withCas = parsed.records.filter((record) => record.casNumber).length;
      const uniqueCas = new Set(parsed.records.map((record) => record.casNumber).filter(Boolean)).size;
      const productRecords = parsed.records.filter((record) => record.recordType === "registered_product");
      const sectionCounts = parsed.records.reduce((counts, record) => {
        if (record.section) counts[record.section] = (counts[record.section] || 0) + 1;
        return counts;
      }, {});
      const debugIndex = sourceKey === "anvisa_additives" ? pdfLines.findIndex((line) => /^952\./.test(line)) : -1;
      const debugLines = debugIndex >= 0 ? pdfLines.slice(Math.max(0, debugIndex - 6), debugIndex + 9).map((line, index) => ({ index: Math.max(0, debugIndex - 6) + index, line })) : [];
      return sendJson(res, 200, {
        ok: true,
        source: source.label,
        sourceUpdatedAt: parsed.sourceUpdatedAt,
        recordCount: parsed.records.length,
        sequenceCount: new Set(sequences).size,
        missingSequences: sourceKey === "anvisa_additives" ? Array.from({ length: 1047 }, (_, index) => index + 1).filter((number) => !sequences.includes(number)) : [],
        duplicateCasCount: withCas - uniqueCas,
        noCasCount: parsed.records.length - withCas,
        sectionCounts,
        productStats: productRecords.length ? {
          withProcessNumber: productRecords.filter((record) => record.processNumber).length,
          withoutProcessNumber: productRecords.filter((record) => !record.processNumber).length,
          uniqueManufacturers: new Set(productRecords.map((record) => record.manufacturer).filter(Boolean)).size,
          productTypes: productRecords.reduce((counts, record) => {
            counts[record.productType] = (counts[record.productType] || 0) + 1;
            return counts;
          }, {})
        } : null,
        pdfLinesNearMissing: debugLines,
        sha256: createHash("sha256").update(bytes).digest("hex"),
        sample: parsed.records.slice(0, 5).map((record) => ({
          sequence: record.sequence,
          name: record.name,
          casNumber: record.casNumber,
          productType: record.productType,
          manufacturer: record.manufacturer,
          processNumber: record.processNumber,
          section: record.section,
          unit: record.unit,
          excerpt: record.excerpt
        }))
      }, "no-store");
    } catch (error) {
      return sendJson(res, 502, { error: String(error?.message || "Falha no teste do parser.").slice(0, 800), ...debugInfo }, "no-store");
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
