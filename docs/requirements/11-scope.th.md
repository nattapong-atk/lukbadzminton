# ขอบเขต — MVP และ v2

## สิ่งที่อยู่ใน MVP (ชุดเดียว ส่งพร้อมกัน)

- เส้นทางหลักครบวงจร: สร้าง Session → ลงชื่อ (`#ลงชื่อ` + Guest) → Start → จัดคอร์ท (สเปคการหมุนเวียน/คิวเต็มรูปแบบ: 3 โหมดหมุนเวียน, ลำดับคิวแบบ P-based + Waiting-Time, away, latecomer queueSeed, locked pairs, Skill-Balanced in-window + skip-guard, mid-game substitute) → กรอกคะแนน → จบ → อัปเดต Rank (Elo, Tier, God) + Scoreboard + สรุปเงินพร้อม PromptPay — push ไปกลุ่มและดูได้ใน LIFF
- รูปแบบต่อ Session: **ดับเบิ้ล 2v2** หรือ **ซิงเกิ้ล 1v1**
- **เงิน**: กรอกตอน Session จบ — ค่าคอร์ท (เท่ากัน) + ค่าลูกแบบหลายแถว จำนวนหลอด × ราคา (ตามเกม) + รายการอื่นที่คิดกับคนที่เลือก; ค่าบริหารจัดการเสริม; สรุปรายคน + PromptPay ของ Host
- **Settlement**: ขั้นตอนเก็บเงินเสริมหลังจบ — หน้า slip, ทำเครื่องหมายจ่ายแล้วพร้อมบันทึกผู้จ่าย (จ่ายแทนคนอื่นได้), auto-settle เมื่อครบ + ปิดด้วยตัวเอง, push Flex เมื่อเริ่มเก็บ/ปิดยอด
- **Live view** สำหรับผู้เล่นทุกคน + **UI responsive** (มือถือ / iPad / desktop)
- ไม่มีการตรวจสอบสิทธิ์ใดๆ — Member ทุกคนสร้าง Session ได้

## เลื่อนไป v2

- แมตช์ 2 เกม (ไป-กลับ)
- เปลี่ยนรูปแบบรายแมตช์ (1v1/2v2 ต่อแมตช์)
- แก้การจับคู่คอร์ทด้วยมือ (MVP มีแค่ "สับใหม่ทุกคอร์ท") + ลากสลับด้วยมือ
- On-court swap modal + scoped re-shuffle balancing
- FIFO และ Smart (multi-factor) queue ordering
- ผู้เล่นจัดการตัวเองผ่าน LIFF (self-away)
- การผูก Guest เข้ากับ Member

## สิ่งที่ตัดสินใจไม่นำมาจาก CourtFair

- หน้า Discover สาธารณะ (หา Session ข้าม Club) — Club คือกลุ่ม LINE แบบปิด
- จำกัดเวลาต่อเกม
- การแบ่งค่าใช้จ่ายตามเวลาคอร์ท (แทนที่ด้วยการแบ่งตามเกม)
- Session บนเว็บแบบ standalone โดยไม่ใช้ LINE (แอปนี้ LINE-first — ดู ADR-0003)
