import { createHmac, pbkdf2Sync, timingSafeEqual } from "node:crypto";
import { sendJson } from "./http.js";

const COOKIE_NAME = "folego_admin";
const SESSION_SECONDS = 8 * 60 * 60;

function secret() {
  const value = process.env.FOLEGO_SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("FOLEGO_SESSION_SECRET is not configured");
  return value;
}

function cookieValue(req) {
  const header = req.headers.cookie || "";
  const pair = header.split(";").map((item) => item.trim()).find((item) => item.startsWith(COOKIE_NAME + "="));
  return pair ? decodeURIComponent(pair.slice(COOKIE_NAME.length + 1)) : "";
}

function sign(value) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

export function verifyAdminPassword(password) {
  const stored = process.env.FOLEGO_ADMIN_PASSWORD_HASH || "";
  const [scheme, rounds, saltHex, expectedHex] = stored.split("$");
  if (scheme !== "pbkdf2" || !rounds || !saltHex || !expectedHex) return false;
  const iterations = Number(rounds);
  if (!Number.isInteger(iterations) || iterations < 200000 || iterations > 1000000) return false;
  const actual = pbkdf2Sync(String(password), Buffer.from(saltHex, "hex"), iterations, 32, "sha256");
  const expected = Buffer.from(expectedHex, "hex");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function createAdminCookie(username) {
  const now = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(JSON.stringify({ sub: username, iat: now, exp: now + SESSION_SECONDS })).toString("base64url");
  const token = payload + "." + sign(payload);
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/api/admin; Max-Age=${SESSION_SECONDS}; HttpOnly; Secure; SameSite=Strict`;
}

export function clearAdminCookie() {
  return `${COOKIE_NAME}=; Path=/api/admin; Max-Age=0; HttpOnly; Secure; SameSite=Strict`;
}

export function requireAdmin(req, res) {
  const token = cookieValue(req);
  const [payload, signature] = token.split(".");
  if (!payload || !signature) {
    sendJson(res, 401, { error: "Sessão administrativa necessária." });
    return null;
  }
  try {
    const expected = Buffer.from(sign(payload));
    const received = Buffer.from(signature);
    if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
      sendJson(res, 401, { error: "Sessão inválida. Entre novamente." });
      return null;
    }
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!session.sub || !session.exp || session.exp <= Math.floor(Date.now() / 1000)) {
      sendJson(res, 401, { error: "Sessão expirada. Entre novamente." });
      return null;
    }
    return { username: session.sub };
  } catch {
    sendJson(res, 401, { error: "Sessão inválida. Entre novamente." });
    return null;
  }
}
