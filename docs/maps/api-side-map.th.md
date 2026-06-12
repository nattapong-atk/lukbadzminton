# API side map (`apps/api`)

> แปลจาก `api-side-map.md` (ฉบับภาษาอังกฤษเป็น canonical)

รูปแบบเป้าหมายของ api เมื่อ issues MVP (`docs/issues/0001-0030`) ทั้งหมด land แล้ว ทุก module ทำตาม
api module pattern ของ `project-conventions` (`modules/<feature>/commands|queries/<verb>/…`,
TypeBox namespace ต่อ verb, controller บาง + static service) module `todo` เป็นเพียง scaffold
และจะถูกลบออกเมื่อ module จริงแรกเข้ามา

Club scope: หลัง 0002 auth middleware จะ resolve `{ club, member }` จาก LINE ID token —
route ไม่ต้องพก `clubId` ยกเว้น bootstrap slice ของ 0001

## Routes, หนึ่งบรรทัดต่อ endpoint

ยังไม่มี schema ของ body/response — จะ land ต่อ issue ใน `<verb>.model.ts` แต่ละไฟล์
หลักการของ Method: การเปลี่ยน state ใช้ `POST` บน sub-path, อัปเดตบางส่วนใช้ `PATCH`,
replace แบบ idempotent เต็มรูปแบบใช้ `PUT`, `DELETE` ใช้ลบหรือเพิกถอน
ทุก endpoint อยู่ภายใต้ prefix `/api/v1` ระดับ global

### `auth` — issue 0002

สองเส้นทาง, ผลลัพธ์เดียวกัน: verified LINE identity → upsert Member → app session
(httpOnly cookie) ใน LINE นั้น LIFF SDK ถือ ID token ไว้แล้ว; browser ภายนอกต้อง
round-trip LINE Login web flow (การแลก code ต้องใช้ channel secret จึงอยู่ที่นี่)

| Method | Path | Verb | Description |
|---|---|---|---|
| POST | `/api/v1/auth/login` | `commands/login` | LIFF path: body = LIFF ID token → ตรวจสอบ, auto-สร้าง Member ครั้งแรก, ออก app session |
| GET | `/api/v1/auth/line` | `queries/authorize-url` | External-browser path: redirect ไปยัง LINE Login authorize (state + PKCE) |
| GET | `/api/v1/auth/line/callback` | `commands/callback` | แลก authorization code → ตรวจสอบ ID token → upsert Member → set session → redirect กลับหน้า LIFF |
| POST | `/api/v1/auth/logout` | `commands/logout` | ล้าง app session |

guard `middlewares/auth` รับ session ที่ออกให้ (และอาจรับ LIFF ID token ดิบโดยตรงเป็น stateless fallback) — ทุก route ด้านล่างต้องผ่านยกเว้น `/line/webhook`

### `member` — issues 0001, 0002

| Method | Path | Verb | Description |
|---|---|---|---|
| GET | `/api/v1/members` | `queries/find-all` | สมาชิก Club พร้อม LINE display name + avatar |
| GET | `/api/v1/members/me` | `queries/me` | สมาชิกที่ authenticated อยู่ (route สำหรับพิสูจน์ auth-spine) |

### `session` — issues 0003, 0008, 0020

| Method | Path | Verb | Description |
|---|---|---|---|
| GET | `/api/v1/sessions` | `queries/find-all` | Sessions ของ Club นี้, กรองตาม status ได้ |
| POST | `/api/v1/sessions` | `commands/create` | สร้าง session → Recruiting, ออก code, ผู้สร้าง = Host + Admin คนแรก |
| GET | `/api/v1/sessions/:code` | `queries/find-one` | Session เดียว: status, config, roster (ขับหน้าที่สลับตาม status) |
| GET | `/api/v1/sessions/:code/scoreboard` | `queries/scoreboard` | ผลของ session นั้น รวม Guest + Best Pair |
| POST | `/api/v1/sessions/:code/start` | `commands/start` | Recruiting → Preparing; เงื่อนไข: ≥ 4 คน check-in + ≥ 1 Host/Admin บน roster |
| POST | `/api/v1/sessions/:code/revert` | `commands/revert-to-recruiting` | Preparing → Recruiting (เปิดรับลงชื่อเพิ่ม) |
| PATCH | `/api/v1/sessions/:code/config` | `commands/update-config` | Session config; `rotationMode` ถูก reject หลัง Preparing, queueOrder/SB/variety ปรับได้กลาง session |
| PUT | `/api/v1/sessions/:code/admins/:memberId` | `commands/appoint-admin` | Host เท่านั้น; สมาชิกต้องลงชื่อแล้ว, ไม่ใช่ Guest |
| DELETE | `/api/v1/sessions/:code/admins/:memberId` | `commands/revoke-admin` | Host เท่านั้น; ปฏิเสธการถอด Admin คนสุดท้าย |
| POST | `/api/v1/sessions/:code/end` | `commands/end` | Playing → Ended; เรียก rating engine + ส่ง push แจ้ง end-session |
| DELETE | `/api/v1/sessions/:code` | `commands/cancel` | Host เท่านั้น, ก่อน Ended; ไม่แตะ Rank |

### `roster` — issues 0004, 0005, 0013, 0030

| Method | Path | Verb | Description |
|---|---|---|---|
| POST | `/api/v1/sessions/:code/roster` | `commands/sign-up` | ลงชื่อตัวเอง / สมาชิกอื่น / Guest; debt gate + Host override อยู่ที่นี่ |
| DELETE | `/api/v1/sessions/:code/roster/:playerId` | `commands/withdraw` | ถอนชื่อขณะ Recruiting — entry ของตัวเองและ Guest ของตัวเอง หรือ Host/Admin ถอนใครก็ได้ |
| PATCH | `/api/v1/sessions/:code/roster/:playerId/check-in` | `commands/check-in` | Host/Admin: check in/out ผู้เล่น |
| PATCH | `/api/v1/sessions/:code/roster/:playerId/class` | `commands/set-class` | Host/Admin: กำหนด Class บน ladder BG-…C+ |
| POST | `/api/v1/sessions/:code/roster/latecomers` | `commands/add-latecomer` | เข้าร่วมกลาง session (3 แหล่ง) พร้อมเลือก queueSeed (0 / ค่าเฉลี่ย P ของกลุ่ม) |
| POST | `/api/v1/sessions/:code/roster/:playerId/remove` | `commands/remove-player` | กลับบ้านแล้ว: ออกจาก queue/courts แต่เกมที่เล่นไปนับอยู่ |
| POST | `/api/v1/sessions/:code/roster/:playerId/re-add` | `commands/re-add` | นำผู้เล่นที่ remove กลับเข้า queue |

### `play` — issues 0009, 0011, 0012, 0014–0019

| Method | Path | Verb | Description |
|---|---|---|---|
| GET | `/api/v1/sessions/:code/play` | `queries/court-state` | Courts + คิวรอ + wait timestamps (host console และ live view ต่าง poll ที่นี่) |
| POST | `/api/v1/sessions/:code/play/begin` | `commands/begin-play` | Preparing → Playing; จัดรอบแรก |
| POST | `/api/v1/sessions/:code/play/courts` | `commands/add-court` | เพิ่ม court, เติมตาม priority stack |
| DELETE | `/api/v1/sessions/:code/play/courts/:courtId` | `commands/remove-court` | ลบ court; ผู้เล่นบน court นั้นกลับเข้าคิว |
| POST | `/api/v1/sessions/:code/play/courts/:courtId/next-match` | `commands/next-match` | Rotate court นั้นตาม rotationMode (Rotation / Winner Stays / Play Streak block) |
| POST | `/api/v1/sessions/:code/play/courts/:courtId/substitute` | `commands/substitute` | พักกลางเกม: หัวคิวเข้าแทนคนพัก, คะแนนเดิมยังนับต่อ |
| POST | `/api/v1/sessions/:code/play/courts/:courtId/fill` | `commands/fill-court` | เติม court ที่ว่าง ("ดึงคิวใหม่") ตาม priority stack |
| POST | `/api/v1/sessions/:code/play/reshuffle` | `commands/reshuffle-all` | จัด court ใหม่ทุกสนาม (SB strong+weak vs middle เมื่อเปิดใช้) |
| POST | `/api/v1/sessions/:code/play/players/:playerId/away` | `commands/set-away` | พักผู้เล่น; นาฬิกา wait หยุด, ถูก skip โดย pull |
| POST | `/api/v1/sessions/:code/play/players/:playerId/return` | `commands/return-from-away` | กลับเข้าคิวจากค่า wait ที่ freeze ไว้ |
| POST | `/api/v1/sessions/:code/play/locked-pairs` | `commands/lock-pair` | ล็อคคู่ซ้อม สองคนให้อยู่ทีมเดียวกัน (partner-follows) |
| DELETE | `/api/v1/sessions/:code/play/locked-pairs/:pairId` | `commands/unlock-pair` | ปลด ล็อคคู่ซ้อม มีผลตอน rotate ครั้งถัดไป |

### `game` — issues 0010, 0018

| Method | Path | Verb | Description |
|---|---|---|---|
| POST | `/api/v1/sessions/:code/games` | `commands/record-score` | บันทึกคะแนนเต็มรูปแบบ; ฝ่ายชนะ/margin อนุมานเอง; flag `restCourt` เสริม (ทั้ง court กลับคิว) |
| PATCH | `/api/v1/sessions/:code/games/:gameId` | `commands/correct-score` | แก้คะแนนที่กรอกผิด, ทำได้แค่ก่อน Ended |

### `rank` — issues 0021, 0022

| Method | Path | Verb | Description |
|---|---|---|---|
| GET | `/api/v1/rank` | `queries/standings` | สมาชิกเรียงตาม rating → Tier/division/God + W/L, จำนวนเกม, win rate (rating engine เป็น service บน `session.end` ไม่ใช่ route) |

### `money` — issue 0023

| Method | Path | Verb | Description |
|---|---|---|---|
| PUT | `/api/v1/sessions/:code/money/expenses` | `commands/update-expenses` | แทนที่ expense sheet ทั้งหมด (ค่าสนาม / แถวลูกขน / อื่นๆ / management fee); การแก้ไขจะเปิด settlement diff ใหม่ |
| GET | `/api/v1/sessions/:code/money/costs` | `queries/costs` | ยอดที่แต่ละคนต้องจ่าย |

### `settlement` — issues 0024–0026

| Method | Path | Verb | Description |
|---|---|---|---|
| POST | `/api/v1/sessions/:code/settlement` | `commands/start-collection` | ไม่เก็บ → เรียกเก็บเงิน; snapshot ยอดที่ต้องจ่าย, ส่ง collection Flex |
| GET | `/api/v1/sessions/:code/settlement/slip` | `queries/slip` | Slip: ยอดที่ค้างชำระ + การจ่ายเงินจัดกลุ่มตามผู้จ่าย + Host PromptPay (ทุกคนดูได้, Host/Admin ดำเนินการได้) |
| PUT | `/api/v1/sessions/:code/settlement/payments/:playerId` | `commands/mark-paid` | ทำเครื่องหมายว่าจ่ายแล้ว บันทึกผู้จ่าย (จ่ายแทนได้); auto-สำเร็จเมื่อทุกคนจ่ายครบ |
| DELETE | `/api/v1/sessions/:code/settlement/payments/:playerId` | `commands/unmark-paid` | ยกเลิก mark-paid |
| POST | `/api/v1/sessions/:code/settlement/close` | `commands/close` | ปิดด้วยตนเองพร้อมยอดค้างชำระ (ยืนยันแล้ว) |

### `line` — issues 0006, 0007

| Method | Path | Verb | Description |
|---|---|---|---|
| POST | `/line/webhook` | `commands/webhook` | Messaging API webhook (ตรวจ signature): `#ลงชื่อ <code>` sign-up + trigger-keyword Quick reply menu อยู่นอก `/api/v1` — เรียกโดย LINE ไม่ใช่ web app |

`line` ยังเปิด **push services** (ไม่ใช่ route) ที่ services ของ module อื่นใช้งาน:
create-announcement Buttons (0006), Quick reply menu (0007), end-session Scoreboard + Money Flex
(0027), settlement collection/closed Flex (0028)

## Shared libs (`src/libs/`)

| Lib | บทบาท | Issues |
|---|---|---|
| `middlewares/auth` | resolve app session (หรือ LIFF ID token) → context `{ club, member }` | 0002 |
| `middlewares/error-handler` | มีอยู่แล้ว — domain errors (`BadRequestError`, `UnauthorizedError`, `ConflictError`; เพิ่มตามที่ gate ต้องการ) | all |
| `libs/line` | LINE Messaging API client wrapper (mock ใน spec) | 0006+ |
| `libs/prisma` | Prisma client; schema: Club, Member, Session, RosterEntry, Court, Game, RatingEvent, Expense, Settlement/Payment | 0001+ |
| `plugins/dayjs` | มีอยู่แล้ว — ใช้แค่ path import ของ dayjs | all |

## Engine placement (pure domain logic, service ที่ไม่ขึ้นกับ framework)

- **Queue picking** — priority stack `queue order → locked pairs → skip-guard → SB → avoid-repeat`
  (ฟังก์ชัน pure หนึ่งตัว ใช้โดย `next-match`, `fill-court`, `add-court`, `reshuffle-all` และ
  เข้าคิวทั้งสนาม) Issues 0011–0019
- **Wait time** — คำนวณตอน render จาก timestamp เข้าคิว + offset ที่ freeze ไว้ขณะ away
  ไม่มีการ tick Issues 0012
- **Rating** — Elo ปรับตาม margin, doubles ไปทิศเดียวกัน, Guest provisional;
  รันครั้งเดียวตอน `session.end` Issue 0021 การ map Tier/God เป็น band lookup ฝั่ง read Issue 0022
- **Money splits** — equal / by-`realGames` / per-selected / management-fee-except-Host;
  queueSeed ไม่นับเสมอ Issue 0023
