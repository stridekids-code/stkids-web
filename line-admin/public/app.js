import { LAYOUTS, WIDTH } from "./layouts.js";
import { COLORS, ICONS, draw, exportImage, readImage } from "./draw.js";

const $ = (id) => document.getElementById(id);
const MAX_CELLS = Math.max(...Object.values(LAYOUTS).map((l) => l.cells.length));

let menus = [];
let status = { connected: false, published: {} };
let id = null;
let design = null;
let selected = 0;
let dirty = false;

const cell = (title, sub, icon, color, type, value) => ({ title, sub, icon, color, image: null, action: { type, value } });
const blank = () => cell("", "", "", "charcoal", "none", "");
const pad = (cells) => [...cells, ...Array.from({ length: MAX_CELLS - cells.length }, blank)];

const starter = () => ({
  name: "เมนูหลัก",
  chatBarText: "เมนู Stride",
  open: true,
  layout: "grid4",
  image: null,
  cells: pad([
    cell("ถามทีมงาน", "พิมพ์คุยกับเราได้เลย", "chat", "yellow", "message", "สอบถาม"),
    cell("โปรแกรมฝึก", "เร็ว คล่อง แข็งแรง", "bolt", "black", "message", "โปรแกรม"),
    cell("แผนที่", "ทาวน์อินทาวน์", "pin", "charcoal", "uri", "https://maps.app.goo.gl/KtoT6TmoXUc31pQH6"),
    cell("Facebook", "ข่าวและวันเปิด", "link", "black", "uri", "https://www.facebook.com/stridekidsth"),
  ]),
});

async function api(method, path, body) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body ? { "content-type": "application/json" } : {},
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error("เชื่อมต่อไม่ได้ เช็กอินเทอร์เน็ตแล้วลองใหม่");
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== "/login") {
    showLogin();
    throw new Error("หมดเวลาเข้าสู่ระบบ กรุณาเข้าใหม่");
  }
  if (!res.ok) throw new Error(data.error || "ระบบขัดข้อง ลองใหม่อีกครั้ง");
  return data;
}

function say(text, bad = false) {
  $("message").textContent = text;
  $("message").classList.toggle("bad", bad);
}

async function busy(button, work) {
  button.disabled = true;
  try {
    await work();
  } catch (e) {
    say(e.message, true);
  } finally {
    button.disabled = false;
  }
}

function ask(text, yes) {
  $("confirmText").textContent = text;
  $("confirmYes").textContent = yes;
  $("confirm").returnValue = "no";
  $("confirm").showModal();
  return new Promise((ok) =>
    $("confirm").addEventListener("close", () => ok($("confirm").returnValue === "yes"), { once: true }),
  );
}

const canLeave = async () => !dirty || ask("ยังไม่ได้บันทึกเมนูนี้ ถ้าเปิดเมนูอื่น สิ่งที่แก้ไว้จะหายไป", "ไม่บันทึก");

function showLogin() {
  $("app").hidden = true;
  $("login").hidden = false;
  $("password").focus();
}

/* ---------- แสดงผล ---------- */

function button(label, pressed, onClick, html) {
  const b = document.createElement("button");
  b.type = "button";
  b.setAttribute("aria-label", label);
  b.setAttribute("aria-pressed", pressed);
  if (html) b.innerHTML = html; // เฉพาะ SVG คงที่จากไฟล์นี้ ไม่มีข้อมูลผู้ใช้
  b.addEventListener("click", onClick);
  return b;
}

function renderAccount() {
  const el = $("account");
  el.classList.toggle("bad", !status.connected);
  el.textContent = "";
  if (status.connected) {
    const name = document.createElement("b");
    name.textContent = status.account.name;
    el.append("เชื่อมกับ ", name, ` ${status.account.id}`);
  } else if (status.missing?.length) {
    el.textContent = `ยังไม่ได้เชื่อม LINE ต้องตั้ง ${status.missing.join(" และ ")} ใน Cloudflare`;
  } else {
    el.textContent = `เชื่อม LINE ไม่ได้: ${status.error || "ลองรีเฟรชหน้านี้"}`;
  }
}

function renderMenus() {
  const labels = { main: "แสดงเป็นเมนูหลัก", live: "เผยแพร่แล้ว" };
  const rows = menus.some((m) => m.id === id) || !id ? menus : [{ id, name: design.name }, ...menus];
  $("menus").replaceChildren(...rows.map((m) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = m.id === id ? design.name || "ไม่มีชื่อ" : m.name;
    b.setAttribute("aria-current", m.id === id);
    const s = document.createElement("small");
    s.textContent = labels[status.published?.[m.id]] || "ยังไม่เผยแพร่";
    s.classList.toggle("on", !!status.published?.[m.id]);
    b.append(s);
    b.addEventListener("click", async () => {
      if (m.id !== id && (await canLeave())) open(m.id).catch((e) => say(e.message, true));
    });
    const li = document.createElement("li");
    li.append(b);
    return li;
  }));
}

function renderBoard() {
  const { cells, height } = LAYOUTS[design.layout];
  $("hits").replaceChildren(...cells.map(([x, y, w, h], i) => {
    const b = button(`แก้ช่อง ${i + 1} ${design.cells[i].title}`, i === selected, () => {
      selected = i;
      render();
    });
    Object.assign(b.style, {
      left: `${(x / WIDTH) * 100}%`, top: `${(y / height) * 100}%`,
      width: `${(w / WIDTH) * 100}%`, height: `${(h / height) * 100}%`,
    });
    return b;
  }));
  $("bar").textContent = design.chatBarText;
  draw($("canvas"), design).catch((e) => say(e.message, true));
}

const VALUE_HELP = {
  message: ["ข้อความที่ส่งแทนลูกค้า", "เช่น โปรแกรม", "text"],
  uri: ["ลิงก์", "https://", "url"],
  tel: ["เบอร์โทร", "เช่น 0812345678", "tel"],
};

function renderPanel() {
  const { height } = LAYOUTS[design.layout];
  const c = design.cells[selected];
  $("name").value = design.name;
  $("chatBarText").value = design.chatBarText;
  $("open").checked = design.open;
  $("layouts").replaceChildren(...Object.entries(LAYOUTS).map(([key, l]) => {
    const rects = l.cells.map(([x, y, w, h]) =>
      `<rect x="${x + 25}" y="${y + 25}" width="${w - 50}" height="${h - 50}"/>`).join("");
    const b = button(l.name, key === design.layout, () => {
      design.layout = key;
      selected = Math.min(selected, l.cells.length - 1);
      change();
    }, `<svg viewBox="0 0 ${WIDTH} ${l.height}" aria-hidden="true">${rects}</svg>`);
    b.append(l.name);
    return b;
  }));
  $("fullHint").textContent = `ขนาดที่พอดี ${WIDTH} x ${height} พิกเซล`;
  $("clearFull").hidden = !design.image;

  $("cellTitle").textContent = `ช่อง ${selected + 1}`;
  $("look").hidden = !!design.image;
  $("title").value = c.title;
  $("sub").value = c.sub;
  $("icons").replaceChildren(
    button("ไม่มีไอคอน", !c.icon, () => { c.icon = ""; change(); }, "ไม่มี"),
    ...Object.entries(ICONS).map(([key, path]) =>
      button(`ไอคอน ${key}`, c.icon === key, () => { c.icon = key; change(); },
        `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`)),
  );
  $("colors").replaceChildren(...Object.entries(COLORS).map(([key, col]) => {
    const b = button(`สี${col.name}`, c.color === key, () => { c.color = key; change(); });
    b.style.background = col.bg;
    return b;
  }));
  $("clearCell").hidden = !c.image;

  const { type, value } = c.action;
  $("actionType").value = type;
  $("valueWrap").hidden = !VALUE_HELP[type];
  $("targetWrap").hidden = type !== "switch";
  if (VALUE_HELP[type]) {
    const [label, hint, kind] = VALUE_HELP[type];
    $("valueLabel").textContent = label;
    $("actionValue").placeholder = hint;
    $("actionValue").type = kind;
    $("actionValue").value = value;
  }
  if (type === "switch") {
    const others = menus.filter((m) => m.id !== id);
    $("target").replaceChildren(
      new Option(others.length ? "เลือกเมนู" : "ยังไม่มีเมนูอื่น สร้างและบันทึกก่อน", ""),
      ...others.map((m) => new Option(m.name, m.id)),
    );
    $("target").value = others.some((m) => m.id === value) ? value : "";
  }
  $("unpublish").disabled = !status.published?.[id];
}

function render() {
  renderMenus();
  renderBoard();
  renderPanel();
}
function change() {
  dirty = true;
  render();
}

/* ---------- งานกับเซิร์ฟเวอร์ ---------- */

function show(newId, newDesign, isDirty) {
  id = newId;
  design = newDesign;
  selected = 0;
  dirty = isDirty;
  // เมนูรองต้องไม่กลายเป็นเมนูหลักโดยไม่ตั้งใจ
  $("main").checked = status.published?.[id] === "main" || !Object.values(status.published || {}).includes("main");
  say("");
  render();
}

async function open(menuId) {
  const { design: d } = await api("GET", `/menus/${menuId}`);
  show(menuId, { ...d, cells: pad(d.cells) }, false);
}

const newId = () => [...crypto.getRandomValues(new Uint8Array(12))].map((n) => (n % 36).toString(36)).join("");

function remember() {
  dirty = false;
  menus = [{ id, name: design.name }, ...menus.filter((m) => m.id !== id)];
}

async function refreshStatus() {
  try {
    status = await api("GET", "/status");
  } catch (e) {
    status = { connected: false, error: e.message };
  }
  renderAccount();
}

async function start() {
  const list = await api("GET", "/menus");
  menus = list.menus;
  $("login").hidden = true;
  $("app").hidden = false;
  await refreshStatus();
  if (menus.length) await open(menus[0].id);
  else show(newId(), starter(), true);
}

$("login").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("loginError").textContent = "";
  try {
    await api("POST", "/login", { password: $("password").value });
    $("password").value = "";
    await start();
  } catch (err) {
    $("loginError").textContent = err.message;
  }
});

$("logout").addEventListener("click", async () => {
  if (!(await canLeave())) return;
  dirty = false;
  await api("POST", "/logout").catch(() => {});
  location.reload();
});

$("add").addEventListener("click", async () => {
  if (await canLeave()) show(newId(), { ...starter(), name: `เมนูใหม่ ${menus.length + 1}` }, true);
});

$("save").addEventListener("click", () => busy($("save"), async () => {
  if (!design.name.trim()) throw new Error("ใส่ชื่อเมนูก่อนบันทึก");
  await api("PUT", `/menus/${id}`, design);
  remember();
  render();
  say("บันทึกแบบแล้ว ลูกค้ายังไม่เห็นจนกว่าจะเผยแพร่");
}));

$("publish").addEventListener("click", () => busy($("publish"), async () => {
  if (!status.connected) throw new Error("ยังไม่ได้เชื่อมบัญชี LINE บันทึกแบบไว้ก่อนได้");
  const main = $("main").checked;
  const text = main
    ? `เผยแพร่ "${design.name}" ให้ลูกค้าทุกคนของ ${status.account.name} เห็นเป็นเมนูหลัก`
    : `เผยแพร่ "${design.name}" ไปที่ ${status.account.name} โดยไม่เปลี่ยนเมนูหลัก`;
  if (!(await ask(text, "เผยแพร่"))) return;
  say("กำลังเผยแพร่");
  await draw($("canvas"), design);
  const result = await api("POST", `/menus/${id}/publish`, { design, image: exportImage($("canvas")), main });
  remember();
  await refreshStatus();
  render();
  say(result.waiting
    ? `เผยแพร่แล้ว แต่มี ${result.waiting} ปุ่มที่สลับไปเมนูซึ่งยังไม่เผยแพร่ เผยแพร่เมนูนั้นด้วยปุ่มจึงจะทำงาน`
    : "เผยแพร่แล้ว ปิดแล้วเปิดห้องแชทใหม่เพื่อดูเมนู");
}));

$("unpublish").addEventListener("click", () => busy($("unpublish"), async () => {
  if (!(await ask(`หยุดแสดง "${design.name}" ใน LINE แบบที่บันทึกไว้จะยังอยู่`, "หยุดแสดง"))) return;
  await api("DELETE", `/menus/${id}/publish`);
  await refreshStatus();
  say("หยุดแสดงใน LINE แล้ว");
}).then(render));

$("remove").addEventListener("click", () => busy($("remove"), async () => {
  if (!(await ask(`ลบ "${design.name}" ถาวร และเอาออกจาก LINE ถ้าเผยแพร่อยู่`, "ลบถาวร"))) return;
  await api("DELETE", `/menus/${id}`);
  menus = menus.filter((m) => m.id !== id);
  await refreshStatus();
  if (menus.length) await open(menus[0].id);
  else show(newId(), starter(), true);
  say("ลบแล้ว");
}));

/* ---------- ช่องกรอก ---------- */

const bind = (el, set) => $(el).addEventListener("input", (e) => {
  set(e.target.value);
  dirty = true;
  renderMenus();
  renderBoard();
});
bind("name", (v) => (design.name = v));
bind("chatBarText", (v) => (design.chatBarText = v));
bind("title", (v) => (design.cells[selected].title = v));
bind("sub", (v) => (design.cells[selected].sub = v));
bind("actionValue", (v) => (design.cells[selected].action.value = v));
$("open").addEventListener("change", (e) => { design.open = e.target.checked; dirty = true; });
$("target").addEventListener("change", (e) => { design.cells[selected].action.value = e.target.value; dirty = true; });
$("actionType").addEventListener("change", (e) => {
  design.cells[selected].action = { type: e.target.value, value: "" };
  change();
});

const upload = (input, maxWidth, set) => $(input).addEventListener("change", async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  const target = design;
  const at = selected;
  try {
    set(target, at, await readImage(file, maxWidth));
    change();
  } catch (err) {
    say(err.message, true);
  }
});
upload("fullImage", WIDTH, (d, _, url) => (d.image = url));
upload("cellImage", 1700, (d, at, url) => (d.cells[at].image = url));
$("clearFull").addEventListener("click", () => { design.image = null; change(); });
$("clearCell").addEventListener("click", () => { design.cells[selected].image = null; change(); });

addEventListener("beforeunload", (e) => { if (dirty) e.preventDefault(); });

start().catch((e) => {
  if (!$("app").hidden) say(e.message, true);
  else {
    showLogin();
    if (!e.message.startsWith("หมดเวลา")) $("loginError").textContent = e.message;
  }
});
