import { LAYOUTS, WIDTH } from "../public/layouts.js";

export class InputError extends Error {}

const ID = /^[a-z0-9]{8,20}$/;
export const isMenuId = (id) => ID.test(id);
export const aliasFor = (id) => `stride-${id}`;

const len = (s) => [...s].length;
const str = (v) => (typeof v === "string" ? v.trim() : "");

function toAction(raw, label) {
  const type = raw?.type;
  const value = str(raw?.value);
  if (!type || type === "none") return null;
  if (!value) throw new InputError(`${label}: ยังไม่ได้ใส่ข้อมูลของปุ่ม`);
  if (type === "message") {
    if (len(value) > 300) throw new InputError(`${label}: ข้อความยาวเกิน 300 ตัวอักษร`);
    return { type: "message", text: value };
  }
  if (type === "uri") {
    let url;
    try {
      url = new URL(value);
    } catch {
      throw new InputError(`${label}: ลิงก์ไม่ถูกต้อง ต้องขึ้นต้นด้วย https://`);
    }
    if (!["https:", "http:", "line:"].includes(url.protocol))
      throw new InputError(`${label}: ลิงก์ต้องขึ้นต้นด้วย https://`);
    if (url.href.length > 1000) throw new InputError(`${label}: ลิงก์ยาวเกิน 1,000 ตัวอักษร`);
    return { type: "uri", uri: url.href };
  }
  if (type === "tel") {
    const tel = value.replace(/[\s()-]/g, "");
    if (!/^\+?\d{3,15}$/.test(tel)) throw new InputError(`${label}: เบอร์โทรไม่ถูกต้อง`);
    return { type: "uri", uri: `tel:${tel}` };
  }
  if (type === "switch") {
    if (!isMenuId(value)) throw new InputError(`${label}: ยังไม่ได้เลือกเมนูปลายทาง`);
    return { type: "richmenuswitch", richMenuAliasId: aliasFor(value), data: `menu=${value}` };
  }
  throw new InputError(`${label}: ไม่รู้จักชนิดของปุ่ม`);
}

/** แปลงแบบที่บันทึกไว้เป็น rich menu object ของ LINE */
export function buildRichMenu(design) {
  const layout = Object.hasOwn(LAYOUTS, design?.layout) ? LAYOUTS[design.layout] : null;
  if (!layout) throw new InputError("ไม่รู้จักเลย์เอาต์นี้");
  const name = str(design.name);
  if (!name || len(name) > 60) throw new InputError("ชื่อเมนูต้องมี 1 ถึง 60 ตัวอักษร");
  const chatBarText = str(design.chatBarText);
  if (!chatBarText || len(chatBarText) > 14)
    throw new InputError("ข้อความแถบเมนูต้องมี 1 ถึง 14 ตัวอักษร");

  const areas = [];
  layout.cells.forEach(([x, y, width, height], i) => {
    const action = toAction(design.cells?.[i]?.action, `ช่อง ${i + 1}`);
    if (action) areas.push({ bounds: { x, y, width, height }, action });
  });
  if (!areas.length) throw new InputError("ต้องมีปุ่มที่กดได้อย่างน้อย 1 ปุ่ม");

  return {
    size: { width: WIDTH, height: layout.height },
    selected: design.open !== false,
    name,
    chatBarText,
    areas,
  };
}
