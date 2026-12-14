import { createHash } from "node:crypto";
import { getDb } from "../_lib/db.js";
import { readBody, sameOrigin, sendJson, methodNotAllowed } from "../_lib/http.js";
import { createAdminCookie, verifyAdminPassword } from "../_lib/auth.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);
  if (!sameOrigin(req)) return sendJson(res, 403, { error: "Origem não autorizada." });
  if (!process.env.FOLEGO_ADMIN_USERNAME || !process.env.FOLEGO_ADMIN_PASSWORD_HASH || !process.env.FOLEGO_SESSION_SECRET) {
    return sendJson(res, 503, { error: "A autenticação administrativa ainda não foi configurada." });
  }
  const body = readBody(req);
  const username = String(body.username || "").trim();
  const password = String(body.password || "");
  if (!username || !password || password.length > 256) return sendJson(res, 400, { error: "Informe usuário e senha." });

  try {
    const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown").split(",")[0].trim();
    const ipHash = createHash("sha256").update(ip + process.env.FOLEGO_SESSION_SECRET).digest("hex");
    const sql = getDb();
    const [rate] = await sql`SELECT count(*)::int AS attempts FROM admin_login_attempts WHERE ip_hash=${ipHash} AND attempted_at > now() - interval '15 minutes' AND succeeded=false`;
    if (Number(rate?.attempts || 0) >= 8) return sendJson(res, 429, { error: "Muitas tentativas. Aguarde 15 minutos e tente novamente." });

    const valid = username === process.env.FOLEGO_ADMIN_USERNAME && verifyAdminPassword(password);
    await sql`INSERT INTO admin_login_attempts (ip_hash, succeeded) VALUES (${ipHash}, ${valid})`;
    await sql`DELETE FROM admin_login_attempts WHERE attempted_at < now() - interval '7 days'`;
    if (!valid) return sendJson(res, 401, { error: "Usuário ou senha incorretos." });

    await sql`INSERT INTO admin_audit_log (actor, action, target_type, details) VALUES (${username}, 'admin.login', 'session', jsonb_build_object('method','password'))`;
    res.setHeader("Set-Cookie", createAdminCookie(username));
    return sendJson(res, 200, { ok: true, username });
  } catch (error) {
    console.error("FÔLEGO admin login failed", error);
    return sendJson(res, 500, { error: "Não foi possível iniciar a sessão administrativa." });
  }
}
