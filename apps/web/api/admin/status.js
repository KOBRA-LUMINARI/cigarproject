import { getDb } from "../_lib/db.js";
import { requireAdmin } from "../_lib/auth.js";
import { sendJson, methodNotAllowed } from "../_lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);
  const session = requireAdmin(req, res);
  if (!session) return;
  try {
    const sql = getDb();
    const sources = await sql`
      SELECT s.source_key, s.label, s.authority, s.source_kind, s.source_page_url,
        s.source_updated_at, s.latest_detected_at, s.last_checked_at, s.last_published_at,
        s.current_version, s.current_record_count, s.public_visible,
        (SELECT count(*)::int FROM catalog_import_runs r WHERE r.source_key=s.source_key AND r.status='pending_review') AS pending_review_count
      FROM catalog_sources s WHERE s.active=true ORDER BY s.source_key
    `;
    const recentRuns = await sql`
      SELECT r.id::text, r.source_key, s.label AS source_label, r.status, r.fetched_at,
        r.source_updated_at, r.record_count, r.diff, r.error, r.published_at
      FROM catalog_import_runs r JOIN catalog_sources s USING(source_key)
      ORDER BY r.fetched_at DESC LIMIT 12
    `;
    const totals = await sql`
      SELECT
        (SELECT count(*)::int FROM catalog_sources WHERE active=true) AS sources,
        (SELECT coalesce(sum(current_record_count),0)::int FROM catalog_sources WHERE active=true) AS published_records,
        (SELECT count(*)::int FROM catalog_import_runs WHERE status='pending_review') AS pending_reviews,
        (SELECT count(*)::int FROM catalog_import_runs WHERE fetched_at > now() - interval '30 days') AS imports_30d
    `;
    return sendJson(res, 200, { ok: true, username: session.username, sources, recentRuns, totals: totals[0] || {} });
  } catch (error) {
    console.error("FÔLEGO admin status failed", error);
    return sendJson(res, 500, { error: "Não foi possível carregar o painel." });
  }
}
