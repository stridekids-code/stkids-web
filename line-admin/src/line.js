export class LineError extends Error {
  constructor(status, detail) {
    super(detail);
    this.status = status;
  }
}

export function lineClient(env) {
  const api = env.LINE_API_BASE || "https://api.line.me";
  const data = env.LINE_DATA_BASE || "https://api-data.line.me";
  let token;

  async function getToken() {
    const res = await fetch(`${api}/oauth2/v3/token`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: env.LINE_CHANNEL_ID,
        client_secret: env.LINE_CHANNEL_SECRET,
      }),
    });
    if (!res.ok) throw new LineError(res.status, "LINE ไม่รับ Channel ID หรือ Channel secret");
    return (await res.json()).access_token;
  }

  async function call(method, path, { json, body, type, base = api, missingOk } = {}) {
    token ??= getToken();
    const headers = { authorization: `Bearer ${await token}` };
    if (json) headers["content-type"] = "application/json";
    if (type) headers["content-type"] = type;
    const res = await fetch(base + path, { method, headers, body: json ? JSON.stringify(json) : body });
    if (missingOk && res.status === 404) return null;
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      const detail = (err.details || []).map((d) => `${d.property}: ${d.message}`).join(", ");
      throw new LineError(res.status, [err.message, detail].filter(Boolean).join(" · ") || `HTTP ${res.status}`);
    }
    return res.json().catch(() => ({}));
  }

  return {
    botInfo: () => call("GET", "/v2/bot/info"),
    aliases: async () => (await call("GET", "/v2/bot/richmenu/alias/list")).aliases || [],
    defaultId: async () =>
      (await call("GET", "/v2/bot/user/all/richmenu", { missingOk: true }))?.richMenuId ?? null,
    create: async (menu) => (await call("POST", "/v2/bot/richmenu", { json: menu })).richMenuId,
    upload: (id, body, type) =>
      call("POST", `/v2/bot/richmenu/${id}/content`, { body, type, base: data }),
    remove: (id) => call("DELETE", `/v2/bot/richmenu/${id}`, { missingOk: true }),
    setDefault: (id) => call("POST", `/v2/bot/user/all/richmenu/${id}`),
    clearDefault: () => call("DELETE", "/v2/bot/user/all/richmenu", { missingOk: true }),
    createAlias: (richMenuAliasId, richMenuId) =>
      call("POST", "/v2/bot/richmenu/alias", { json: { richMenuAliasId, richMenuId } }),
    updateAlias: (alias, richMenuId) =>
      call("POST", `/v2/bot/richmenu/alias/${alias}`, { json: { richMenuId } }),
    removeAlias: (alias) => call("DELETE", `/v2/bot/richmenu/alias/${alias}`, { missingOk: true }),
  };
}
