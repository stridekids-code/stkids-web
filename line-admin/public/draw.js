import { LAYOUTS, WIDTH } from "./layouts.js";

export const ICONS = {
  chat: "M4 5h16v11H10l-5 4v-4H4z M8 9.5h8 M8 12.5h5",
  calendar: "M4 6h16v14H4z M4 10.5h16 M8.5 3.5v4 M15.5 3.5v4 M9 15.2l2.2 2.2 4-4",
  pin: "M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z M12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z",
  bolt: "M13 3L5 13.500h6L10 21l9-11h-6.500z",
  dumbbell: "M3.500 9.500v5 M6.500 7v10 M17.500 7v10 M20.500 9.500v5 M6.500 12h11",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5.200l3.500 2",
  star: "M12 3.500l2.600 5.500 6 .8-4.400 4.200 1.100 6L12 17.100 6.700 20l1.100-6L3.400 9.800l6-.8z",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4.500 20.500c.8-4 3.700-6 7.500-6s6.700 2 7.500 6",
  phone: "M6 3.500h3.500l1.500 4.500-2.200 1.600a12 12 0 0 0 5.600 5.600L16 13l4.500 1.500V18a2.500 2.500 0 0 1-2.800 2.500C10.500 19.800 4.200 13.500 3.500 6.300A2.500 2.500 0 0 1 6 3.500z",
  link: "M10 14a4 4 0 0 0 5.700 0l3.200-3.200a4 4 0 0 0-5.700-5.700L12 6.300 M14 10a4 4 0 0 0-5.700 0l-3.200 3.200a4 4 0 0 0 5.700 5.700l1.200-1.200",
};

export const COLORS = {
  black: { name: "ดำ", bg: "#0E0E0E", fg: "#FFFFFF", accent: "#FFD100" },
  charcoal: { name: "เทาเข้ม", bg: "#2B2B2D", fg: "#FFFFFF", accent: "#FFD100" },
  yellow: { name: "เหลือง", bg: "#FFD100", fg: "#0E0E0E", accent: "#0E0E0E" },
  white: { name: "ขาว", bg: "#FFFFFF", fg: "#0E0E0E", accent: "#0E0E0E" },
};

const images = new Map();
export function loadImage(src) {
  if (!images.has(src))
    images.set(src, new Promise((ok, no) => {
      const img = new Image();
      img.onload = () => ok(img);
      img.onerror = () => { images.delete(src); no(new Error("เปิดรูปนี้ไม่ได้ ลองไฟล์ JPG หรือ PNG")); };
      img.src = src;
    }));
  return images.get(src);
}

function cover(ctx, img, x, y, w, h) {
  const s = Math.max(w / img.width, h / img.height);
  const sw = w / s, sh = h / s;
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
}

function fitText(ctx, text, max, size, font) {
  do ctx.font = font(size); while (ctx.measureText(text).width > max && (size -= 4) > 40);
}

async function drawCell(ctx, cell, [x, y, w, h]) {
  const color = COLORS[cell.color] || COLORS.black;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = color.bg;
  ctx.fillRect(x, y, w, h);
  let { fg, accent } = color;
  if (cell.image) {
    cover(ctx, await loadImage(cell.image), x, y, w, h);
    if (cell.title || cell.sub || cell.icon) {
      ctx.fillStyle = "rgba(14,14,14,.58)";
      ctx.fillRect(x, y, w, h);
      fg = "#FFFFFF";
      accent = "#FFD100";
    }
  }

  const short = h < 450;
  const icon = ICONS[cell.icon] && !short ? Math.min(230, h * 0.3) : 0;
  const titleSize = short ? 100 : w > 2000 ? 190 : w > 1000 ? 140 : 112;
  const subSize = short ? 0 : w > 1000 ? 74 : 62;
  const title = (cell.title || "").trim();
  const sub = subSize ? (cell.sub || "").trim() : "";
  const total = (icon ? icon + 40 : 0) + (title ? titleSize * 1.3 : 0) + (sub ? subSize * 1.5 : 0);
  let top = y + (h - total) / 2;
  const mid = x + w / 2;

  if (icon) {
    ctx.save();
    ctx.translate(mid - icon / 2, top);
    ctx.scale(icon / 24, icon / 24);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.7;
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.stroke(new Path2D(ICONS[cell.icon]));
    ctx.restore();
    top += icon + 40;
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = fg;
  if (title) {
    fitText(ctx, title, w - 100, titleSize, (s) => `italic 700 ${s}px Kanit`);
    ctx.fillText(title, mid, top + titleSize * 0.65);
    top += titleSize * 1.3;
  }
  if (sub) {
    ctx.globalAlpha = 0.85;
    fitText(ctx, sub, w - 100, subSize, (s) => `400 ${s}px "IBM Plex Sans Thai"`);
    ctx.fillText(sub, mid, top + subSize * 0.75);
  }
  ctx.restore();
}

// วาดลงผืนสำรองก่อน แล้วค่อยแสดงเฉพาะงานล่าสุด กันภาพซ้อนตอนพิมพ์เร็ว
let latest = 0;
export async function draw(canvas, design) {
  const job = ++latest;
  const layout = LAYOUTS[design.layout];
  const off = document.createElement("canvas");
  off.width = WIDTH;
  off.height = layout.height;
  const ctx = off.getContext("2d");
  if (design.image) {
    cover(ctx, await loadImage(design.image), 0, 0, WIDTH, layout.height);
  } else {
    const words = design.cells.map((c) => c.title + c.sub).join("") + "กA";
    await Promise.all([
      document.fonts.load("italic 700 100px Kanit", words),
      document.fonts.load('400 60px "IBM Plex Sans Thai"', words),
    ]).catch(() => {});
    for (const [i, box] of layout.cells.entries()) await drawCell(ctx, design.cells[i], box);
    ctx.fillStyle = "#48484B";
    for (const [x, y, w, h] of layout.cells) {
      if (x) ctx.fillRect(x - 2, y, 4, h);
      if (y) ctx.fillRect(x, y - 2, w, 4);
    }
  }
  if (job !== latest) return;
  canvas.width = WIDTH;
  canvas.height = layout.height;
  canvas.getContext("2d").drawImage(off, 0, 0);
}

/** ส่งออกเป็น JPEG ที่ไม่เกิน 1 MB ตามข้อจำกัดของ LINE */
export function exportImage(canvas) {
  for (const q of [0.92, 0.85, 0.75, 0.6, 0.45]) {
    const url = canvas.toDataURL("image/jpeg", q);
    if ((url.length - 23) * 0.75 < 1000000) return url;
  }
  throw new Error("รูปใหญ่เกิน 1 MB ลองใช้รูปที่รายละเอียดน้อยลง");
}

/** ย่อรูปที่อัปโหลดก่อนเก็บ */
export async function readImage(file, maxWidth) {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const s = Math.min(1, maxWidth / img.width);
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * s);
    c.height = Math.round(img.height * s);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.9);
  } finally {
    images.delete(url);
    URL.revokeObjectURL(url);
  }
}
