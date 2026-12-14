import { clearAdminCookie, requireAdmin } from "../_lib/auth.js";
import { sameOrigin, sendJson, methodNotAllowed } from "../_lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);
  if (!sameOrigin(req)) return sendJson(res, 403, { error: "Origem não autorizada." });
  const session = requireAdmin(req, res);
  if (!session) return;
  res.setHeader("Set-Cookie", clearAdminCookie());
  return sendJson(res, 200, { ok: true });
}
