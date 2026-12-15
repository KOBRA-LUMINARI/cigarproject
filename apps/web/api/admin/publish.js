import { getDb } from "../_lib/db.js";
import { requireAdmin } from "../_lib/auth.js";
import { readBody, sameOrigin, sendJson, methodNotAllowed } from "../_lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);
  if (!sameOrigin(req)) return sendJson(res, 403, { error: "Origem não autorizada." });
  const session = requireAdmin(req, res);
  if (!session) return;
  const runId = String(readBody(req).runId || "");
  if (!/^[0-9a-f-]{36}$/i.test(runId)) return sendJson(res, 400, { error: "Identificador de importação inválido." });

  try {
    const sql = getDb();
    const [run] = await sql`SELECT * FROM catalog_import_runs WHERE id=${runId}::uuid LIMIT 1`;
    if (!run) return sendJson(res, 404, { error: "Importação não encontrada." });
    if (run.status !== "pending_review") return sendJson(res, 409, { error: "Esta importação não está aguardando revisão." });
    const [source] = await sql`SELECT * FROM catalog_sources WHERE source_key=${run.source_key} LIMIT 1`;
    if (!source) return sendJson(res, 404, { error: "Fonte não encontrada." });
    if (Number(source.current_version) !== Number(run.base_version)) {
      return sendJson(res, 409, { error: "O catálogo mudou desde a prévia. Atualize a fonte novamente antes de publicar." });
    }
    const version = Number(source.current_version) + 1;
    const records = Array.isArray(run.records) ? run.records : [];
    if (!records.length || records.length !== Number(run.record_count)) return sendJson(res, 422, { error: "A prévia não passou pela validação de integridade." });

    await sql.transaction([
      sql`
        INSERT INTO catalog_versions
          (source_key,version,import_run_id,source_updated_at,source_sha256,record_count,records,published_by)
        VALUES
          (${run.source_key},${version},${run.id},${run.source_updated_at},${run.source_sha256},${records.length},${JSON.stringify(records)}::jsonb,${session.username})
      `,
      sql`
        UPDATE catalog_sources SET current_version=${version},current_record_count=${records.length},
          last_published_at=now(),source_updated_at=${run.source_updated_at},updated_at=now()
        WHERE source_key=${run.source_key} AND current_version=${run.base_version}
      `,
      sql`UPDATE catalog_import_runs SET status='published',published_at=now() WHERE id=${run.id}::uuid AND status='pending_review'`,
      sql`
        INSERT INTO admin_audit_log (actor,action,target_type,target_id,details)
        VALUES (${session.username},'catalog.published','catalog_source',${run.source_key},
          jsonb_build_object('version',${version}::integer,'record_count',${records.length}::integer,'import_run_id',${run.id}::text))
      `
    ]);
    return sendJson(res, 200, { ok: true, sourceKey: run.source_key, version, recordCount: records.length });
  } catch (error) {
    console.error("FÔLEGO catalog publish failed", error);
    return sendJson(res, 500, { error: "Não foi possível publicar esta versão. A versão anterior foi preservada." });
  }
}
