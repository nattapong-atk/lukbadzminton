# Live View และ UI แบบ Responsive

ทุกคนใน Session ดูได้แบบ live — ไม่ใช่แค่ Host นำมาจาก join-link viewer ของ CourtFair ส่งผ่าน LIFF (ไม่ต้องมีลิงก์แชร์แยกต่างหาก: กลุ่มมี entry point LIFF ของ Session อยู่แล้ว)

## ข้อกำหนด — Live View

- ผู้เล่นทุกคนที่ลงชื่อแล้ว **MUST** เปิดหน้า LIFF ของ Session ระหว่าง **Playing** และเห็นแบบ live:
  - **ตำแหน่งในคิวของตัวเอง** และเวลารอ
  - **คอร์ต** — ใครเล่นที่ไหน คู่แข่งปัจจุบัน
  - **คิวรอ** — ลำดับ เวลารอ badge away
  - **ค่าใช้จ่ายสะสมของตัวเอง** (จากรายการที่กรอกไปแล้ว)
  - **Scoreboard** ของ Session จนถึงตอนนั้น
- มุมมองนี้ **MUST** อัปเดตโดยไม่ต้อง refresh ด้วยมือ (polling หรือ push — แล้วแต่การ implement)
- อ่านอย่างเดียวสำหรับผู้ชมที่ไม่ใช่ Host/Admin ยกเว้น self-serve actions ที่ระบุใน `05-rotation-queue` (self-away, *v2*)
- **Guest** ไม่มีตัวตน LINE จึงไม่มี live view ส่วนตัว — Guest ปรากฏในมุมมองของทุกคนอื่น

## ข้อกำหนด — UI แบบ Responsive

- ทุกหน้า LIFF **MUST** รองรับ **mobile, iPad/tablet, และ desktop**
- **Mobile** (browser ใน LINE) คือ baseline: single-column ปุ่มเข้าถึงง่ายด้วยนิ้วหัวแม่มือ
- **iPad/desktop** — console จัดการ Session ของ Host **SHOULD** ใช้ความกว้างที่มีเพิ่ม (multi-column แบบ CourtFair: คอร์ต | คิว | สถิติ แบบ side by side) เพราะ Host มักใช้หน้าจอใหญ่ที่คอร์ต
- LIFF **MUST** เปิดในเบราว์เซอร์ภายนอกได้ด้วย (LINE Login web flow) เพื่อให้ใช้งานบน desktop โดยไม่ต้องติดตั้ง LINE desktop app
