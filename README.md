# STRIDE Kids Performance – เว็บไซต์

หน้า Coming Soon + ฟอร์มลงชื่อ Founding Member (ไทย/อังกฤษ) สร้างด้วย Next.js และ deploy บน Vercel

- `src/app/[lang]/dictionaries.ts` ข้อความทั้งหมดของหน้าเว็บ (TH/EN)
- `src/components/WaitlistForm.tsx` + `src/app/[lang]/actions.ts` ฟอร์มลงชื่อ ส่งข้อมูลไปที่ env `WAITLIST_WEBHOOK_URL`
- `public/assets/` รูปยิมที่ปรับขนาดแล้ว (ย้ายมาจากหน้า Coming Soon เดิม)
- `images/` รูปต้นฉบับ (ไม่ถูกเสิร์ฟบนเว็บ)

หน้า Coming Soon แบบไฟล์เดียวเดิม (Cloudflare Workers, `index.html`) ยังอยู่ใน git history ที่ commit `ed40d7e`

## รันในเครื่อง
```
npm ci
npm run dev
```

## Environment variables
- `NEXT_PUBLIC_SITE_URL` URL จริงของเว็บ เช่น `https://stridekidsth.com`
- `WAITLIST_WEBHOOK_URL` ปลายทางรับข้อมูลคนลงชื่อ (ยังไม่ได้ตั้ง)
