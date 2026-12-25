import { clearCookie, passwordOk, sessionCookie, signedIn } from "./auth.js";
import { LineError, lineClient } from "./line.js";
import { InputError, aliasFor, buildRichMenu, isMenuId } from "./richmenu.js";

const MAX_DESIGN = 12 * 1024 * 1024;
const MAX_IMAGE = 1024 * 1024; // LINE รับรูปริชเมนูไม่เกิน 1 MB

const json = (data, status = 200, headers = {}) =>
  Response.json(data, { status, headers: { "cache-control": "no-store", ...headers } });
const fail = (message, status = 400) => json({ error: message }, status);

const missingSettings = (env) =>
  ["LINE_CHANNEL_ID", "LINE_CHANNEL_SECRET"].filter((k) => !env[k]);

async function readJson(request) {
  const text = await request.text();
  if (text.length > MAX_DESIGN) throw new InputError("ข้อมูลใหญ่เกินไป ลองใช้รูปที่เล็กลง");
  try {
    return JSON.parse(text);
  } catch {
    throw new InputError("ข้อมูลที่ส่งมาอ่านไม่ได้");
  }
}

async function status(env) {
  const missing = missingSettings(env);
  if (missing.length) return json({ connected: false, missing });
  try {
    const line = lineClient(env);
    const [bot, aliases, defaultId] = await Promise.all([line.botInfo(), line.aliases(), line.defaultId()]);
    const published = {};
    for (const a of aliases)
      if (a.richMenuAliasId.startsWith("stride-"))
        published[a.richMenuAliasId.slice(7)] = a.richMenuId === defaultId ? "main" : "live";
    return json({ connected: true, account: { name: bot.displayName, id: bot.basicId }, published, hasDefault: !!defaultId });
  } catch (e) {
    if (e instanceof LineError) return json({ connected: false, missing: [], error: e.message });
    throw e;
  }
}

async function listMenus(env) {
  const menus = [];
  let cursor;
  do {
    const page = await env.MENUS.list({ prefix: "menu:", cursor });
    for (const k of page.keys) menus.push({ id: k.name.slice(5), ...k.metadata });
    cursor = page.list_complete ? null : page.cursor;
  } while (cursor);
  return menus.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

const save = (env, id, design) =>
  env.MENUS.put(`menu:${id}`, JSON.stringify(design), {
    metadata: { name: String(design.name || "ไม่มีชื่อ").slice(0, 60), updatedAt: Date.now() },
  });

async function publish(env, id, { design, image, main }) {
  if (missingSettings(env).length) throw new InputError("ยังไม่ได้เชื่อมบัญชี LINE");
  const menu = buildRichMenu(design);
  const m = /^data:image\/(jpeg|png);base64,([A-Za-z0-9+/=]+)$/.exec(image || "");
  if (!m) throw new InputError("รูปเมนูไม่ถูกต้อง");
  const bytes = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0));
  if (bytes.length > MAX_IMAGE) throw new InputError("รูปเมนูใหญ่เกิน 1 MB");

  await save(env, id, design);

  const line = lineClient(env);
  const alias = aliasFor(id);
  const [aliases, defaultId] = await Promise.all([line.aliases(), line.defaultId()]);
  const oldId = aliases.find((a) => a.richMenuAliasId === alias)?.richMenuId;

  // สร้างของใหม่ให้เสร็จก่อนค่อยสลับ ลูกค้าจึงเห็นเมนูเดิมจนกว่าของใหม่จะพร้อม
  const newId = await line.create(menu);
  try {
    await line.upload(newId, bytes, `image/${m[1]}`);
    if (oldId) await line.updateAlias(alias, newId);
    else await line.createAlias(alias, newId);
  } catch (e) {
    await line.remove(newId).catch(() => {});
    throw e;
  }
  if (main || (oldId && oldId === defaultId)) await line.setDefault(newId);
  if (oldId) await line.remove(oldId).catch(() => {});

  const live = new Set([...aliases.map((a) => a.richMenuAliasId), alias]);
  const waiting = menu.areas.filter(
    (a) => a.action.type === "richmenuswitch" && !live.has(a.action.richMenuAliasId),
  ).length;
  return json({ ok: true, waiting });
}

/** เอาเมนูออกจาก LINE เฉพาะเมนูที่ระบบนี้สร้าง */
async function unpublish(env, id) {
  const line = lineClient(env);
  const alias = aliasFor(id);
  const [aliases, defaultId] = await Promise.all([line.aliases(), line.defaultId()]);
  const richMenuId = aliases.find((a) => a.richMenuAliasId === alias)?.richMenuId;
  if (!richMenuId) return;
  if (richMenuId === defaultId) await line.clearDefault();
  await line.removeAlias(alias);
  await line.remove(richMenuId);
}

async function api(request, env) {
  const url = new URL(request.url);
  const { method } = request;
  const path = url.pathname.slice(4);

  if (!env.ADMIN_PASSWORD || env.ADMIN_PASSWORD.length < 12)
    return fail("ยังไม่ได้ตั้ง ADMIN_PASSWORD ใน Cloudflare (อย่างน้อย 12 ตัวอักษร)", 503);
  if (method !== "GET" && request.headers.get("origin") !== url.origin) return fail("คำขอไม่ถูกต้อง", 403);

  if (path === "/login" && method === "POST") {
    const ip = request.headers.get("cf-connecting-ip") || "local";
    if (env.LOGIN_LIMIT && !(await env.LOGIN_LIMIT.limit({ key: ip })).success)
      return fail("ลองหลายครั้งเกินไป รอ 1 นาทีแล้วลองใหม่", 429);
    const { password } = await readJson(request);
    if (!(await passwordOk(env, password))) return fail("รหัสผ่านไม่ถูกต้อง", 401);
    return json({ ok: true }, 200, { "set-cookie": await sessionCookie(env) });
  }
  if (!(await signedIn(env, request))) return fail("กรุณาเข้าสู่ระบบ", 401);
  if (path === "/logout" && method === "POST") return json({ ok: true }, 200, { "set-cookie": clearCookie });
  if (path === "/status" && method === "GET") return status(env);
  if (path === "/menus" && method === "GET") return json({ menus: await listMenus(env) });

  const [, id, action] = /^\/menus\/([^/]+)(?:\/(publish))?$/.exec(path) || [];
  if (!id || !isMenuId(id)) return fail("ไม่พบหน้านี้", 404);

  if (action === "publish") {
    if (method === "POST") return publish(env, id, await readJson(request));
    if (method === "DELETE") {
      await unpublish(env, id);
      return json({ ok: true });
    }
  } else if (method === "GET") {
    const design = await env.MENUS.get(`menu:${id}`, "json");
    return design ? json({ design }) : fail("ไม่พบเมนูนี้", 404);
  } else if (method === "PUT") {
    await save(env, id, await readJson(request));
    return json({ ok: true });
  } else if (method === "DELETE") {
    if (!missingSettings(env).length) await unpublish(env, id);
    await env.MENUS.delete(`menu:${id}`);
    return json({ ok: true });
  }
  return fail("ไม่รองรับคำสั่งนี้", 405);
}

export default {
  async fetch(request, env) {
    if (!new URL(request.url).pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    try {
      return await api(request, env);
    } catch (e) {
      if (e instanceof InputError) return fail(e.message, 400);
      if (e instanceof LineError) return fail(`LINE แจ้งว่า: ${e.message}`, 502);
      console.error(e);
      return fail("ระบบขัดข้อง ลองใหม่อีกครั้ง", 500);
    }
  },
};
