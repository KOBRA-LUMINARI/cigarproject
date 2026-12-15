import { getDb } from "../_lib/db.js";
import { requireAdmin } from "../_lib/auth.js";
import { readBody, sameOrigin, sendJson, methodNotAllowed } from "../_lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);
  if (!sameOrigin(req)) return sendJson(res, 403, { error: "Origem não autorizada." });
  const session = requireAdmin(req, res);
  if (!session) return;
  const body = readBody(req);
  const runId = String(body.runId || "");
  const reason = String(body.reason || "Rejeitada na revisão administrativa.").slice(0, 500);
  if (!/^[0-9a-f-]{36}$/i.test(runId)) return sendJson(res, 400, { error: "Identificador de importação inválido." });
  try {
    const sql = getDb();
    const result = await sql`UPDATE catalog_import_runs SET status='rejected',rejected_at=now(),error=${reason} WHERE id=${runId}::uuid AND status='pending_review' RETURNING source_key`;
    if (!result.length) return sendJson(res, 409, { error: "Esta importação não está aguardando revisão." });
    await sql`
      INSERT INTO admin_audit_log (actor,action,target_type,target_id,details)
      VALUES (${session.username},'catalog.rejected','catalog_import',${runId},jsonb_build_object('reason',${reason}::text))
    `;
    return sendJson(res, 200, { ok: true });
  } catch (error) {
    console.error("FÔLEGO catalog reject failed", error);
    return sendJson(res, 500, { error: "Não foi possível rejeitar esta importação." });
  }
}
