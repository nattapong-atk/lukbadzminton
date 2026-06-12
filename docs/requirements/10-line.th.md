# LINE Bot

การโต้ตอบในกลุ่ม LINE — เมนู, ปุ่ม, และการประกาศต่างๆ

## ข้อกำหนด

- บอท (LINE OA) **MUST** อยู่ในกลุ่มและตอบสนองเมื่อมีคีย์เวิร์ดกระตุ้น (เช่น "น้องลูกแบด") ด้วยเมนู **Quick reply**: **ดู Session ทั้งหมด / สร้าง Session / เช็ค Rank**
- **ดู Session ทั้งหมด** **MUST** เปิดหน้ารายการ Session ของ Club นี้เท่านั้น
- **สร้าง Session** **MUST** เปิดฟอร์มสร้าง (Member ทุกคนสร้างได้ — ดู `01-identity`)
- **เช็ค Rank** **MUST** เปิดหน้า Rank ของ Club
- เมื่อสร้าง Session ระบบ **MUST** ส่ง **Buttons template** ไปยังกลุ่มพร้อม 3 action:
  - **แก้ไข** → หน้า LIFF ของ Session นั้น (Host/Admin จัดการ; คนอื่นแก้ไขได้เฉพาะรายการของตัวเอง)
  - **ลงชื่อคนอื่น** → หน้า Session เดียวกัน
  - **ลงชื่อ** → message action ที่โพสต์ **`#ลงชื่อ <code>`** ในกลุ่ม (แสดงในแชทเพื่อเป็น social proof)
- เมื่อ **Session จบ** ระบบ **MUST** push ไปยังกลุ่ม:
  1. **Scoreboard Flex Message** — เฉพาะ Session ที่เพิ่งจบ (Best Pair + ผลของผู้เล่นทุกคน รวม Guest) พร้อมปุ่ม [ดูเต็ม] และ [เช็ค Rank]
  2. **Flex Message สรุปเงิน** — ยอดรายคนพร้อม PromptPay ของ Host (ดู `08-money`) จะส่งหนึ่งหรือสองข้อความก็ได้ตามที่เหมาะสม
- เมื่อ **เริ่มเรียกเก็บเงิน** (Settlement → เรียกเก็บเงิน) ระบบ **MUST** push Flex Message พร้อมยอดรายคน, PromptPay ของ Host, และปุ่มเปิด LIFF slip
- เมื่อ **Settlement สำเร็จ** ระบบ **MUST** push ข้อความปิดยอด ("ปิดยอดแล้ว ขอบคุณทุกคน")
- ปุ่มหรือ postback ที่อ้างอิง Session ใด **MUST** ระบุรหัส Session ไว้ด้วย

```mermaid
sequenceDiagram
  actor U as Member
  participant G as กลุ่ม LINE
  participant B as บอท (OA)
  U->>G: พิมพ์ "น้องลูกแบด"
  G->>B: webhook (message)
  B-->>G: ตอบกลับ Quick reply [ดู Session] [สร้าง] [เช็ค Rank]
  U->>G: กดปุ่ม → เปิด LIFF ที่เกี่ยวข้อง
```
