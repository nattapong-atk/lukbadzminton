# Rank และ Rating

แยกแยะสามแนวคิดให้ชัดเจน:

- **Class (ระดับฝีมือ)** — ระดับแบดมินตันจริงของผู้เล่น (BG-…C+) เป็น *input* สำหรับจัดทีม **ไม่ใช่** Tier ในแอป
- **Rank + Tier** — อันดับสะสมข้าม Session จาก Elo rating แสดงเป็น Tier (Iron→God); **เฉพาะ Member** เท่านั้น (Guest ไม่มี)
- **Scoreboard** — ผลลัพธ์ของ **Session เดียว** รวมทุกคนที่เล่น **รวม Guest**

## ข้อกำหนด

- ระบบ **MUST** เก็บ **Class** ต่อผู้เล่นบน ladder แบดมินตันจริง — **BG- BG BG+ N- N N+ S- S S+ P- P P+ C- C C+** (อ่อน → แข็ง) — เป็น input สำหรับสมดุลทีม แกนนี้ต่างจาก Tier ในแอป
- Host/Admin **MUST** ตั้ง Class เริ่มต้นสำหรับผู้เล่นที่ปรากฏใหม่ (แนะนำค่าเริ่มต้น "N")
- ระบบ **MUST** เก็บ **Rating / Rank ถาวรต่อ Member ต่อ Club** ที่ได้จากผลเกมข้ามหลาย Session
- Rating **MUST** มาจากผลแพ้ชนะปรับด้วย margin คะแนน — **ไม่ใช่** คะแนนสะสม — เพื่อไม่ให้คนที่มาบ่อยไล่แซงคนที่เก่งกว่าแต่มาน้อย
- สำหรับดับเบิ้ล (2v2) rating ของทั้งสองคนใน pair **MUST** ขึ้น-ลงทิศทางเดียวกันต่อผลลัพธ์หนึ่งครั้ง
- **Guest** **MUST NOT** สะสม rating ถาวร (แต่ **MAY** ใช้เป็นค่าประมาณชั่วคราวเพื่อคำนวณ expected result ของคู่แข่ง)
- เมื่อ Member มีเกมเพียงพอแล้ว ระบบ **SHOULD** ใช้ Rating แทน Class เป็น input สมดุล
- หน้า **Club Rank** **MUST** เรียง Member ตาม rating พร้อมสถิติ (W/L, เกมที่เล่น, win rate)
- **Scoreboard** ของ Session **MUST** รวมทุกคนที่เล่น รวม Guest พร้อม **Best Pair** และเกมที่เล่นต่อผู้เล่น
- เมื่อจบ Session ระบบ **MUST** แสดงเฉพาะ Scoreboard ของ Session ที่เพิ่งจบ — Club Rank เข้าถึงแยกต่างหากผ่านปุ่ม "ดู Rank"
- ระบบ **MUST** แมป rating ตัวเลขไปยัง **ชื่อ tier** แบบ Valorant (Iron → God) — ผู้ใช้เห็นชื่อ tier + division ก่อน rating ดิบทีหลัง
- แต่ละ tier (ยกเว้น tier สูงสุด) **MUST** มี **division 1–3** โดย 1 คือต่ำสุด ไต่ขึ้น 1 → 2 → 3 ก่อนเลื่อน tier ถัดไป (เริ่มที่ division 1) — ทิศทางตาม rating ไม่มีทางเป็น 3 → 2 → 1
- **God** (tier สูงสุด) **MUST** มีได้ **คนเดียวต่อ Club**: ต้องถึง **Diamond 3** ก่อน และในบรรดาผู้ที่ถึง คนที่ rating #1 ได้เป็น God หากถูกแซง God ย้ายไปหัวหน้าใหม่; หากยังไม่มีใครถึง Diamond 3 ที่นั่งว่าง

## Tier ladder

| Tier | Divisions |
|---|---|
| 🟤 Iron | 1–3 |
| 🟫 Bronze | 1–3 |
| ⬜ Silver | 1–3 |
| 🟨 Gold | 1–3 |
| 🟩 Platinum | 1–3 |
| 💎 Diamond | 1–3 |
| 👑 God | — (หนึ่งคนต่อ Club, Diamond 3 + อันดับ 1) |

> Tier คือ **ชั้นการแสดงผล** บน Elo rating ที่ได้จาก rating band ที่ปรับได้ — ไม่ใช่ค่าที่คำนวณแยกต่างหาก

## Class vs Rank/Tier

| | Class (ระดับฝีมือ) | Rank / Tier (Rating) |
|---|---|---|
| สเกล | ระดับแบดจริง BG-…C+ | Elo → Tier (Iron→God) |
| บทบาท | input สำหรับจัดทีม | output จากการเล่น |
| แหล่งที่มา | ตั้งโดย Host/Admin | คำนวณจากแพ้/ชนะ |
| เปลี่ยนแปลง | นานๆ ครั้ง | ทุก Session end |
| Cold start | ใช่ | แทน Class เมื่อมีเกมเพียงพอ |

## จบ Session → สรุปผล

```mermaid
sequenceDiagram
  actor H as Host/Admin
  participant S as ระบบ
  participant G as กลุ่ม LINE
  H->>S: กด "End Session"
  S->>S: ปิด Session + อัปเดต Rank จากทุกเกม (เฉพาะ Member)
  S->>S: สร้าง Scoreboard (รวม Guest) + Best Pair + สรุปเงิน
  S-->>G: push Flex "Scoreboard" + Flex "เงิน/PromptPay" (ดู 08-money, 10-line)
```
