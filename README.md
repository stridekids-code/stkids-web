# STRIDE Kids Performance – stridekidsth.com

หน้า Coming Soon พร้อมนับถอยหลังถึงวันเปิดยิม 10 มกราคม 2570 (สาขาทาวน์อินทาวน์)

- `index.html` หน้าเว็บทั้งหมด (HTML/CSS/JS ในไฟล์เดียว)
- `assets/` รูปที่ปรับขนาดแล้วสำหรับเว็บ
- `images/` รูปต้นฉบับ (ไม่ถูกอัปขึ้นเว็บ)

## แก้ข้อมูลติดต่อ
เปิด `index.html` หา `const CONTACT` แล้วใส่ลิงก์ LINE, Facebook, เบอร์โทร, Google Maps, ที่อยู่
ช่องไหนว่าง ปุ่ม/บรรทัดนั้นจะถูกซ่อนอัตโนมัติ

## Deploy (Cloudflare Workers static assets)
```
npx wrangler login
npx wrangler deploy
```
