// เลย์เอาต์ริชเมนู พิกัดเป็นพิกเซลจริงของภาพที่ส่งให้ LINE
// ใช้ร่วมกันทั้งหน้าเว็บ (วาดภาพ) และ worker (คำนวณพื้นที่กด)
const W = 2500;

function grid(cols, rows, H) {
  const xs = Array.from({ length: cols + 1 }, (_, i) => Math.round((W * i) / cols));
  const ys = Array.from({ length: rows + 1 }, (_, i) => Math.round((H * i) / rows));
  const cells = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      cells.push([xs[c], ys[r], xs[c + 1] - xs[c], ys[r + 1] - ys[r]]);
  return cells;
}

const lowerRow = (cols, top, H) =>
  grid(cols, 1, H - top).map(([x, y, w, h]) => [x, y + top, w, h]);

export const LAYOUTS = {
  grid4: { name: "4 ปุ่ม", height: 1686, cells: grid(2, 2, 1686) },
  grid6: { name: "6 ปุ่ม", height: 1686, cells: grid(3, 2, 1686) },
  banner3: { name: "แบนเนอร์ + 3 ปุ่ม", height: 1686, cells: [[0, 0, W, 843], ...lowerRow(3, 843, 1686)] },
  banner2: { name: "แบนเนอร์ + 2 ปุ่ม", height: 1686, cells: [[0, 0, W, 843], ...lowerRow(2, 843, 1686)] },
  side: { name: "1 ใหญ่ + 2 เล็ก", height: 1686, cells: [[0, 0, 1666, 1686], [1666, 0, 834, 843], [1666, 843, 834, 843]] },
  tabs2: { name: "2 แท็บ + 3 ปุ่ม", height: 1686, cells: [...grid(2, 1, 320), ...lowerRow(3, 320, 1686)] },
  row3: { name: "แถวเดียว 3 ปุ่ม", height: 843, cells: grid(3, 1, 843) },
  row4: { name: "แถวเดียว 4 ปุ่ม", height: 843, cells: grid(4, 1, 843) },
};

export const WIDTH = W;
