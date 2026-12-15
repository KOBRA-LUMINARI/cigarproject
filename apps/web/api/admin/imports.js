import { getDb } from "../_lib/db.js";
import { requireAdmin } from "../_lib/auth.js";
import { sendJson, methodNotAllowed } from "../_lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);
  const session = requireAdmin(req, res);
  if (!session) return;
  try {
    const sql = getDb();
    const runs = await sql`
      SELECT r.id::text, r.source_key, s.label AS source_label, r.status, r.fetched_at,
        r.source_updated_at, r.source_sha256, r.parser_version, r.record_count,
        r.diff, r.error, r.published_at, r.rejected_at, r.base_version
      FROM catalog_import_runs r JOIN catalog_sources s USING(source_key)
      ORDER BY r.fetched_at DESC LIMIT 50
    `;
    return sendJson(res, 200, { runs });
  } catch (error) {
    console.error("FÔLEGO admin imports failed", error);
    return sendJson(res, 500, { error: "Não foi possível carregar o histórico." });
  }
}
