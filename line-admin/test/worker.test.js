import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import worker from "../src/worker.js";
import { buildRichMenu } from "../src/richmenu.js";
import { mockLine } from "./mock-line.js";

const ORIGIN = "https://admin.test";
const IMAGE = `data:image/jpeg;base64,${Buffer.from("fake").toString("base64")}`;
const { state, server } = mockLine();
let base, env, cookie;

function kv() {
  const m = new Map();
  return {
    put: async (k, v, o) => void m.set(k, { v, metadata: o?.metadata }),
    get: async (k) => (m.has(k) ? JSON.parse(m.get(k).v) : null),
    delete: async (k) => void m.delete(k),
    list: async () => ({ keys: [...m].map(([name, x]) => ({ name, metadata: x.metadata })), list_complete: true }),
  };
}

const design = (over = {}) => ({
  name: "หลัก", chatBarText: "เมนู", open: true, layout: "grid4",
  cells: [
    { action: { type: "message", value: "สอบถาม" } },
    { action: { type: "uri", value: "https://example.com/" } },
    { action: { type: "tel", value: "081-234 5678" } },
    { action: { type: "none", value: "" } },
  ],
  ...over,
});

async function call(method, path, body, headers = {}) {
  const res = await worker.fetch(new Request(`${ORIGIN}/api${path}`, {
    method,
    headers: { origin: ORIGIN, cookie, ...headers },
    body: body && JSON.stringify(body),
  }), env);
  return { status: res.status, data: await res.json(), cookie: res.headers.get("set-cookie") };
}
const publish = (id, d = design(), main = true) => call("POST", `/menus/${id}/publish`, { design: d, image: IMAGE, main });

before(async () => {
  await new Promise((r) => server.listen(0, r));
  base = `http://localhost:${server.address().port}`;
});
after(() => server.close());
beforeEach(async () => {
  Object.assign(state, { menus: new Map(), aliases: new Map(), def: null, failUpload: false });
  env = {
    ADMIN_PASSWORD: "correct horse battery", LINE_CHANNEL_ID: "1", LINE_CHANNEL_SECRET: "secret",
    LINE_API_BASE: base, LINE_DATA_BASE: base, MENUS: kv(),
  };
  cookie = "";
  cookie = (await call("POST", "/login", { password: env.ADMIN_PASSWORD })).cookie.split(";")[0];
});

test("ต้องเข้าสู่ระบบก่อน และคุกกี้ปลอมใช้ไม่ได้", async () => {
  for (const c of ["", "stride_admin=9999999999999.abc", `${cookie}0`])
    assert.equal((await call("GET", "/menus", null, { cookie: c })).status, 401);
  assert.equal((await call("POST", "/login", { password: "wrong" })).status, 401);
  assert.equal((await call("GET", "/menus")).status, 200);
});

test("ปฏิเสธคำขอจากเว็บอื่น", async () => {
  assert.equal((await call("PUT", "/menus/aaaaaaaaaaaa", design(), { origin: "https://evil.test" })).status, 403);
});

test("รหัสผ่านสั้นเกินไปเปิดระบบไม่ได้", async () => {
  env.ADMIN_PASSWORD = "short";
  assert.equal((await call("GET", "/menus")).status, 503);
});

test("แปลงปุ่มและพิกัดถูกต้อง", () => {
  const m = buildRichMenu(design());
  assert.deepEqual(m.size, { width: 2500, height: 1686 });
  assert.equal(m.areas.length, 3);
  assert.deepEqual(m.areas[2], { bounds: { x: 0, y: 843, width: 1250, height: 843 }, action: { type: "uri", uri: "tel:0812345678" } });
});

test("ปฏิเสธลิงก์อันตรายและค่าที่เกินข้อจำกัด", () => {
  const one = (action) => () => buildRichMenu(design({ cells: [{ action }] }));
  assert.throws(one({ type: "uri", value: "javascript:alert(1)" }), /https/);
  assert.throws(one({ type: "message", value: "" }), /ยังไม่ได้ใส่/);
  assert.throws(one({ type: "none" }), /อย่างน้อย 1/);
  assert.throws(() => buildRichMenu(design({ chatBarText: "ก".repeat(15) })), /14/);
  assert.throws(() => buildRichMenu(design({ layout: "constructor" })), /เลย์เอาต์/);
});

test("เผยแพร่ แล้วเผยแพร่ซ้ำจะแทนของเดิมและไม่เหลือขยะ", async () => {
  assert.equal((await publish("aaaaaaaaaaaa")).status, 200);
  const first = state.def;
  assert.equal(state.menus.get(first).image.type, "image/jpeg");
  // ไม่ติ๊กเมนูหลัก แต่เมนูนี้เป็นเมนูหลักอยู่แล้ว ต้องยังแสดงต่อ
  assert.equal((await publish("aaaaaaaaaaaa", design(), false)).status, 200);
  assert.notEqual(state.def, first);
  assert.deepEqual([...state.menus.keys()], [state.def]);
  assert.equal((await call("GET", "/status")).data.published.aaaaaaaaaaaa, "main");
});

test("อัปโหลดรูปไม่ผ่าน เมนูเดิมยังแสดงอยู่", async () => {
  await publish("aaaaaaaaaaaa");
  const old = state.def;
  state.failUpload = true;
  assert.equal((await publish("aaaaaaaaaaaa")).status, 502);
  assert.equal(state.def, old);
  assert.deepEqual([...state.menus.keys()], [old]);
});

test("เตือนเมื่อปุ่มสลับไปเมนูที่ยังไม่เผยแพร่", async () => {
  const to = (id) => design({ cells: [{ action: { type: "switch", value: id } }] });
  assert.equal((await publish("aaaaaaaaaaaa", to("bbbbbbbbbbbb"))).data.waiting, 1);
  assert.equal((await publish("bbbbbbbbbbbb", to("aaaaaaaaaaaa"), false)).data.waiting, 0);
});

test("ลบเฉพาะเมนูของระบบนี้ ไม่แตะเมนูจากระบบอื่น", async () => {
  state.menus.set("richmenu-other", { image: {} });
  state.aliases.set("other", "richmenu-other");
  await publish("aaaaaaaaaaaa");
  assert.equal((await call("DELETE", "/menus/aaaaaaaaaaaa")).status, 200);
  assert.deepEqual([...state.menus.keys()], ["richmenu-other"]);
  assert.deepEqual([...state.aliases.keys()], ["other"]);
  assert.equal(state.def, null);
  assert.equal((await call("GET", "/menus")).data.menus.length, 0);
});

test("secret ผิด แจ้งสถานะโดยระบบไม่ล่ม", async () => {
  env.LINE_CHANNEL_SECRET = "bad";
  const r = await call("GET", "/status");
  assert.equal(r.status, 200);
  assert.equal(r.data.connected, false);
});
