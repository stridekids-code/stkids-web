// LINE จำลองสำหรับทดสอบ จำลองเฉพาะส่วนริชเมนูที่ระบบนี้ใช้
import { createServer } from "node:http";

export function mockLine() {
  const state = { menus: new Map(), aliases: new Map(), def: null, failUpload: false, n: 0 };
  const server = createServer(async (req, res) => {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const body = Buffer.concat(chunks);
    const send = (code, data = {}) => {
      res.writeHead(code, { "content-type": "application/json" });
      res.end(JSON.stringify(data));
    };
    const p = req.url;
    const key = `${req.method} ${p}`;
    if (key === "POST /oauth2/v3/token") {
      const f = new URLSearchParams(body.toString());
      return f.get("client_secret") === "secret" ? send(200, { access_token: "tok", expires_in: 900 }) : send(401);
    }
    if (req.headers.authorization !== "Bearer tok") return send(401, { message: "Authentication failed" });
    if (key === "GET /v2/bot/info") return send(200, { displayName: "Stride Kids (ทดสอบ)", basicId: "@test" });
    if (key === "GET /v2/bot/richmenu/alias/list")
      return send(200, { aliases: [...state.aliases].map(([richMenuAliasId, richMenuId]) => ({ richMenuAliasId, richMenuId })) });
    if (key === "GET /v2/bot/user/all/richmenu") return state.def ? send(200, { richMenuId: state.def }) : send(404, { message: "no default" });
    if (key === "DELETE /v2/bot/user/all/richmenu") { state.def = null; return send(200); }
    if (key === "POST /v2/bot/richmenu") {
      const id = `richmenu-${++state.n}`;
      state.menus.set(id, { ...JSON.parse(body), image: null });
      return send(200, { richMenuId: id });
    }
    if (key === "POST /v2/bot/richmenu/alias") {
      const a = JSON.parse(body);
      if (state.aliases.has(a.richMenuAliasId)) return send(400, { message: "conflict richmenu alias id" });
      state.aliases.set(a.richMenuAliasId, a.richMenuId);
      return send(200);
    }
    let m;
    if ((m = /^\/v2\/bot\/richmenu\/alias\/([^/]+)$/.exec(p))) {
      if (!state.aliases.has(m[1])) return send(404, { message: "not found" });
      if (req.method === "DELETE") state.aliases.delete(m[1]);
      else state.aliases.set(m[1], JSON.parse(body).richMenuId);
      return send(200);
    }
    if ((m = /^\/v2\/bot\/richmenu\/([^/]+)\/content$/.exec(p))) {
      if (state.failUpload) return send(400, { message: "invalid image" });
      state.menus.get(m[1]).image = { bytes: body, type: req.headers["content-type"] };
      return send(200);
    }
    if ((m = /^\/v2\/bot\/user\/all\/richmenu\/([^/]+)$/.exec(p))) {
      if (!state.menus.get(m[1])?.image) return send(400, { message: "must upload richmenu image" });
      state.def = m[1];
      return send(200);
    }
    if ((m = /^\/v2\/bot\/richmenu\/([^/]+)$/.exec(p)) && req.method === "DELETE") {
      state.menus.delete(m[1]);
      return send(200);
    }
    send(404, { message: `mock: ${key}` });
  });
  return { state, server };
}
