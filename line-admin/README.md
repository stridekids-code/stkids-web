# หลังบ้านริชเมนู LINE ของ Stride Kids

หน้าเว็บสำหรับออกแบบและเผยแพร่ริชเมนูของ LINE OA ผ่าน Messaging API
เป็น Cloudflare Worker แยกจากเว็บหลัก (`stridekids-web`) แก้หรือ deploy ตัวนี้ไม่กระทบ stridekidsth.com

## ติดตั้งครั้งแรก

1. **LINE OA Manager** เปิดบัญชี Stride Kids > ตั้งค่า > Messaging API > เปิดใช้งาน
   - สร้าง Provider ของ Stride โดยเฉพาะ เลือกแล้วเปลี่ยนหรือยกเลิกภายหลังไม่ได้
   - จด Channel ID และ Channel secret ส่วน Webhook ไม่ต้องเปิด
2. **Cloudflare** Workers & Pages > Create application > GitHub > `stkids-web`
   - ชื่อ Worker: `stride-line-admin` (ต้องตรงกับ `wrangler.jsonc`)
   - Root directory: `line-admin`
   - Deploy command: `npx wrangler deploy`
3. ใน Worker ตัวนี้ Settings > Variables and Secrets เพิ่มแบบ **Secret** 3 ตัว
   - `LINE_CHANNEL_ID`
   - `LINE_CHANNEL_SECRET`
   - `ADMIN_PASSWORD` อย่างน้อย 12 ตัวอักษร และไม่ซ้ำกับที่อื่น
4. เปิดลิงก์ `workers.dev` ของ Worker เข้าสู่ระบบ แล้วเช็กว่าแถบบนขึ้นชื่อบัญชี Stride Kids ก่อนเผยแพร่

KV ที่ใช้เก็บแบบเมนู wrangler สร้างให้เองตอน deploy ครั้งแรก

## ข้อควรรู้

- เมนูที่เผยแพร่จากที่นี่แสดงทับเมนูใน LINE OA Manager และแก้ใน Manager ไม่ได้
  กด "หยุดแสดงใน LINE" แล้วเมนูจาก Manager จะกลับมาแสดง
- ปุ่ม "ส่งข้อความ" ทำงานคู่กับข้อความตอบกลับอัตโนมัติใน Manager คำต้องตรงกันทั้งข้อความ
- LINE จำกัดการสร้างเมนู 100 ครั้งต่อชั่วโมง

## พัฒนาในเครื่อง

```
npm install
npm test
npm run dev
```

ใส่ค่าทั้ง 3 ตัวใน `.dev.vars` (ไม่ถูก commit)
