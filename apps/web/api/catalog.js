import { getDb } from "./_lib/db.js";
import { sendJson, methodNotAllowed } from "./_lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);
  try {
    const sql = getDb();
    const sourceKey = String(req.query.source || "");
    const query = String(req.query.q || "").trim().toLocaleLowerCase("pt-BR").slice(0, 120);
    const limit = Math.max(1, Math.min(100, Number(req.query.limit) || 40));
    const offset = Math.max(0, Math.min(10000, Number(req.query.offset) || 0));
    const sources = await sql`
      SELECT s.source_key,s.label,s.source_kind,s.source_page_url,s.source_updated_at,
        s.last_published_at,s.current_version,s.current_record_count,v.records
      FROM catalog_sources s
      LEFT JOIN catalog_versions v ON v.source_key=s.source_key AND v.version=s.current_version
      WHERE s.active=true AND s.public_visible=true
        AND (${sourceKey} = '' OR s.source_key=${sourceKey})
      ORDER BY s.source_key
    `;
    if (sourceKey && !sources.length) return sendJson(res, 404, { error: "Fonte pública não encontrada." }, "no-store");
    const allRecords = sources.flatMap((source) => Array.isArray(source.records) ? source.records.map((record) => ({ ...record, sourceKey: source.source_key, sourceLabel: source.label })) : []);
    const filtered = query
      ? allRecords.filter((record) => [record.name,record.casNumber,record.unit,record.section,record.category,record.sourceNote,record.excerpt].join(" ").toLocaleLowerCase("pt-BR").includes(query))
      : allRecords;
    const pageRecords = filtered.slice(offset, offset + limit);
    const publicSources = sources.map(({ records, ...source }) => source);
    return sendJson(res, 200, {
      sources: publicSources,
      records: pageRecords,
      pagination: { total: filtered.length, limit, offset, hasMore: offset + limit < filtered.length },
      notice: "Referência regulatória pública. A presença em uma lista não comprova uso, concentração ou presença em uma marca específica."
    }, "public, s-maxage=300, stale-while-revalidate=3600");
  } catch (error) {
    console.error("FÔLEGO public catalog failed", error);
    return sendJson(res, 500, { error: "Não foi possível consultar o catálogo brasileiro." });
  }
}
