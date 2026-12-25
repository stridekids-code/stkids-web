const enc = new TextEncoder();
const HOURS = 12;
const COOKIE = "stride_admin";

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");

async function hmac(secret, text) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, enc.encode(text)));
}

function sameText(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// เทียบผ่าน HMAC เพื่อไม่ให้เวลาที่ใช้เทียบบอกความยาวหรือตัวอักษรของรหัสผ่าน
export async function passwordOk(env, given) {
  if (typeof given !== "string") return false;
  return sameText(await hmac(env.ADMIN_PASSWORD, given), await hmac(env.ADMIN_PASSWORD, env.ADMIN_PASSWORD));
}

export async function sessionCookie(env, now = Date.now()) {
  const exp = String(now + HOURS * 3600e3);
  const sig = await hmac(env.ADMIN_PASSWORD, `session:${exp}`);
  return `${COOKIE}=${exp}.${sig}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${HOURS * 3600}`;
}

export const clearCookie = `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;

export async function signedIn(env, request, now = Date.now()) {
  const raw = (request.headers.get("cookie") || "")
    .split(/;\s*/)
    .find((c) => c.startsWith(`${COOKIE}=`));
  const [exp, sig] = (raw?.slice(COOKIE.length + 1) || "").split(".");
  if (!/^\d+$/.test(exp || "") || !sig || Number(exp) < now) return false;
  return sameText(sig, await hmac(env.ADMIN_PASSWORD, `session:${exp}`));
}
