# ภาพรวม

**Lukbadzminton** คือระบบจัดการก๊วนแบดมินตันแบบสบายๆ ที่ทำงานอยู่ภายใน LINE — ลงชื่อเล่น จัดคอร์ต บันทึกคะแนน หารค่าใช้จ่าย และสะสม **Rank ประจำ Club (ก๊วน)** แบบถาวร โดยไม่ต้องออกจากแชท LINE เลย

## เป้าหมาย

- ให้กลุ่มเพื่อนนัดหมายเล่นแบดมินตัน ลงชื่อ จัดคอร์ต บันทึกคะแนน และหารค่าใช้จ่ายได้ครบจบภายใน LINE
- เก็บ **Rank สะสมต่อ Club** ข้ามหลาย Session — เสาหลักที่ 1 ที่ทำให้ต่างจาก app อ้างอิง
- หมุนเวียนผู้เล่นเข้า-ออกคอร์ตด้วย **คิวที่ฉลาด ยุติธรรม และปรับได้** — เสาหลักที่ 2
- หารค่าใช้จ่ายและสรุปยอดชำระต่อคนพร้อม PromptPay ของ Host — นำมาจาก CourtFair และปรับให้เข้ากัน

## สิ่งที่ไม่อยู่ในขอบเขต (ทั้งผลิตภัณฑ์)

- การค้นหา Session สาธารณะข้ามก๊วน (หน้า Discover ของ CourtFair) — Club คือกลุ่ม LINE แบบปิด
- การกำหนดเวลาต่อเกม
- การชำระเงินในแอป — เงินโอนนอกแอป (PromptPay ระหว่างเพื่อน)

## Tech stack

| ส่วน | เทคโนโลยี |
|---|---|
| Monorepo | **Bun** + **Turborepo** |
| Frontend (LIFF) | **Vue 3** + Vite + Pinia + Vue Router + **PrimeVue (Volt)** + Tailwind |
| Backend (API) | **Bun** + **ElysiaJS** — type-safe client ผ่าน **Eden** |
| Database | **PostgreSQL** + **Prisma** |
| LINE | **Messaging API** + **LIFF** + **LINE Login** |
| Rating | อัลกอริทึมแบบ **Elo** |

## ภาพรวมการใช้งาน

```mermaid
flowchart LR
  A["เรียก bot ในกลุ่ม"] --> B["สร้าง Session"]
  B --> C["ลงชื่อ"]
  C --> D["เริ่ม, จัดคอร์ต"]
  D --> E["บันทึกคะแนน, หมุนคิว"]
  E --> F["จบ, สรุปผล"]
  F --> G["อัปเดต Club Rank + ส่งสรุปค่าใช้จ่าย"]
```

## แผนที่ module

| Module | ครอบคลุม |
|---|---|
| `01-identity` | Club, Member, Host, Admin, Guest — ใครทำอะไรได้บ้าง |
| `02-session` | วงจรชีวิต Session: Recruiting → Preparing → Playing → Ended |
| `03-roster` | การลงชื่อ — `#ลงชื่อ <code>` ในแชท + LIFF |
| `04-matchmaking` | รูปแบบ, เงื่อนไขการจับคู่, การจัดคอร์ต |
| `05-rotation-queue` | โหมด Rotation, ลำดับคิว, เวลารอ, สถานะผู้เล่น |
| `06-scoring` | การบันทึกคะแนนเกม, การอนุมานผู้ชนะ |
| `07-rank` | Rating (Elo), Class vs Tier, God, Scoreboard |
| `08-money` | ค่าใช้จ่าย, วิธีหาร, ค่าดำเนินการ, สรุป PromptPay |
| `09-live-view` | หน้า LIFF แบบ live สำหรับทุกคน + UI แบบ responsive (desktop/iPad/mobile) |
| `10-line` | Bot UX ในกลุ่ม — เมนู, ปุ่ม, การ push |
| `11-scope` | ขอบเขต MVP และรายการ v2 |

## คำศัพท์

คำศัพท์หลักของ domain อยู่ที่ **`CONTEXT.md`** ในรากของ repo — นิยามไว้ครั้งเดียวที่นั่น ไม่ซ้ำในแต่ละ module แต่ละ requirement ใช้ **MUST / SHOULD / MAY** เพื่อระบุความสำคัญ
