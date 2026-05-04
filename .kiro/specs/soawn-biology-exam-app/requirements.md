# Requirements Document

## Introduction

ระบบ Full-stack Web Application สำหรับฝึกทำข้อสอบ สอวน. ชีววิทยา (Biology Olympiad Exam Practice) ที่ช่วยให้นักเรียนสามารถทำข้อสอบออนไลน์ได้อย่างสะดวก โดยรองรับการกรองข้อสอบตามหัวข้อและปี ติดตามพัฒนาการของคะแนน และแสดงผลผ่าน Dashboard ที่ใช้งานง่าย ระบบสร้างด้วย Next.js (App Router), Tailwind CSS, และ Supabase เป็น Backend/Database พร้อม Authentication ผ่าน Google OAuth และ Email/Password

---

## Glossary

- **App**: ระบบ Full-stack Web Application สำหรับทำข้อสอบ สอวน. ชีววิทยา
- **User**: ผู้ใช้งานที่ลงทะเบียนและเข้าสู่ระบบแล้ว
- **Guest**: ผู้เยี่ยมชมที่ยังไม่ได้เข้าสู่ระบบ
- **Exam Session**: การทำข้อสอบหนึ่งครั้ง ประกอบด้วยชุดคำถามที่ผู้ใช้เลือก
- **Question**: ข้อสอบแต่ละข้อที่มีคำถาม ตัวเลือก และเฉลย
- **Topic**: หัวข้อของข้อสอบ เช่น Cell Biology, Genetics, Ecology
- **Score**: คะแนนที่ได้จากการทำข้อสอบหนึ่งครั้ง
- **Dashboard**: หน้าแสดงสถิติและพัฒนาการของผู้ใช้
- **Auth_Provider**: ระบบ Supabase Auth ที่จัดการการยืนยันตัวตน
- **Exam_Engine**: ส่วนของระบบที่จัดการการแสดงคำถาม การนำทาง และการคำนวณคะแนน
- **Progress_Tracker**: ส่วนของระบบที่บันทึกและแสดงพัฒนาการของผู้ใช้
- **Question_Bank**: ชุดข้อมูลข้อสอบที่โหลดจากไฟล์ JSON
- **Filter**: ตัวกรองที่ผู้ใช้ใช้เลือกข้อสอบตามหัวข้อหรือปี
- **RLS**: Row Level Security นโยบายความปลอดภัยระดับแถวใน Supabase

---

## Requirements

### Requirement 1: การยืนยันตัวตนและการจัดการบัญชีผู้ใช้

**User Story:** As a นักเรียน, I want to สมัครสมาชิกและเข้าสู่ระบบด้วย Gmail หรือ Email/Password, so that ฉันสามารถบันทึกประวัติการทำข้อสอบและติดตามพัฒนาการของตัวเองได้

#### Acceptance Criteria

1. WHEN a Guest เข้าถึงหน้า Login, THE Auth_Provider SHALL แสดงตัวเลือกการเข้าสู่ระบบด้วย Google OAuth และ Email/Password
2. WHEN a Guest คลิกปุ่ม "เข้าสู่ระบบด้วย Google", THE Auth_Provider SHALL เปิดหน้าต่าง Google OAuth และดำเนินการยืนยันตัวตน
3. WHEN a Guest กรอก Email และ Password ที่ถูกต้องแล้วคลิก Login, THE Auth_Provider SHALL ยืนยันตัวตนและนำทางไปยังหน้า Dashboard
4. WHEN a Guest สมัครสมาชิกด้วย Email/Password สำเร็จ, THE App SHALL สร้างข้อมูลใน Table `profiles` โดยบันทึก `id`, `email`, `full_name`, และ `avatar_url`
5. IF a Guest กรอก Email ที่ไม่ถูกรูปแบบหรือ Password ที่สั้นกว่า 8 ตัวอักษร, THEN THE Auth_Provider SHALL แสดงข้อความแจ้งเตือนที่ระบุสาเหตุของข้อผิดพลาด
6. IF a Guest พยายามเข้าถึงหน้าที่ต้องการการยืนยันตัวตนโดยไม่ได้ Login, THEN THE App SHALL นำทาง Guest ไปยังหน้า Login โดยอัตโนมัติ
7. WHEN a User คลิกปุ่ม Logout, THE Auth_Provider SHALL ยกเลิก Session และนำทางไปยังหน้าแรก

---

### Requirement 2: การโหลดและกรองข้อสอบ

**User Story:** As a User, I want to เลือกทำข้อสอบตามหัวข้อหรือปีที่ต้องการ, so that ฉันสามารถฝึกทำข้อสอบในหัวข้อที่ต้องการพัฒนาได้อย่างตรงจุด

#### Acceptance Criteria

1. THE Question_Bank SHALL โหลดข้อมูลจากไฟล์ `bio 2564.json` ซึ่งประกอบด้วยข้อสอบปี 2564 จำนวน 100 ข้อ
2. WHEN a User เข้าหน้าเลือกข้อสอบ, THE App SHALL แสดงรายการ Topic ทั้งหมดที่มีในข้อมูล โดยดึงค่า unique จาก field `topic` ใน JSON
3. WHEN a User เลือก Topic หนึ่งหรือหลาย Topic, THE Filter SHALL กรองและแสดงเฉพาะข้อสอบที่ตรงกับ Topic ที่เลือก
4. WHEN a User เลือกปี 2564, THE Filter SHALL แสดงข้อสอบทั้งหมดของปีนั้น
5. WHERE ระบบรองรับหลายปี, THE App SHALL แสดงตัวเลือกปีในรูปแบบ Dropdown โดยปัจจุบัน Lock ไว้ที่ปี 2564 และโครงสร้างข้อมูลต้องรองรับการเพิ่มปีอื่นในอนาคต
6. WHEN a User ไม่ได้เลือก Filter ใดๆ, THE App SHALL แสดงข้อสอบทั้งหมดที่มีในระบบ
7. THE App SHALL แสดงจำนวนข้อสอบที่ตรงกับ Filter ที่เลือกก่อนที่ User จะเริ่มทำข้อสอบ

---

### Requirement 3: ระบบการทำข้อสอบ (Exam Interface)

**User Story:** As a User, I want to ทำข้อสอบแบบทีละข้อพร้อมนำทางไปมาได้, so that ฉันสามารถทบทวนและแก้ไขคำตอบก่อนส่งได้

#### Acceptance Criteria

1. WHEN a User เริ่มทำข้อสอบ, THE Exam_Engine SHALL แสดงคำถามทีละข้อพร้อมตัวเลือก (Radio buttons) และแสดงหมายเลขข้อปัจจุบันและจำนวนข้อทั้งหมด
2. WHEN a User เลือกคำตอบ, THE Exam_Engine SHALL บันทึกคำตอบนั้นไว้ใน State และแสดงสถานะว่าข้อนั้นได้รับการตอบแล้ว
3. WHEN a User คลิกปุ่ม "ถัดไป" (Next), THE Exam_Engine SHALL แสดงคำถามข้อถัดไป
4. WHEN a User คลิกปุ่ม "ย้อนกลับ" (Back), THE Exam_Engine SHALL แสดงคำถามข้อก่อนหน้าพร้อมคำตอบที่เคยเลือกไว้
5. WHILE a User กำลังทำข้อสอบ, THE Exam_Engine SHALL แสดง Progress bar หรือตัวบ่งชี้ความคืบหน้าที่แสดงจำนวนข้อที่ตอบแล้วเทียบกับทั้งหมด
6. WHEN a User อยู่ที่ข้อสุดท้าย, THE Exam_Engine SHALL แสดงปุ่ม "ส่งข้อสอบ" (Submit) แทนปุ่ม "ถัดไป"
7. IF a User คลิก "ส่งข้อสอบ" โดยยังมีข้อที่ยังไม่ได้ตอบ, THEN THE Exam_Engine SHALL แสดงข้อความยืนยันพร้อมแจ้งจำนวนข้อที่ยังไม่ได้ตอบ
8. WHERE ข้อสอบมีรูปภาพประกอบ (image_url), THE Exam_Engine SHALL แสดงรูปภาพนั้นพร้อมกับคำถาม

---

### Requirement 4: การคำนวณและบันทึกผลคะแนน

**User Story:** As a User, I want to ดูผลคะแนนทันทีหลังส่งข้อสอบและมีการบันทึกผลไว้, so that ฉันสามารถทราบผลการทำข้อสอบและนำไปติดตามพัฒนาการได้

#### Acceptance Criteria

1. WHEN a User ส่งข้อสอบ, THE Exam_Engine SHALL คำนวณคะแนนโดยนับจำนวนข้อที่ตอบถูกเทียบกับ field `answer` ใน JSON
2. WHEN a User ส่งข้อสอบ, THE App SHALL แสดงหน้าผลลัพธ์ที่แสดงคะแนนที่ได้ จำนวนข้อที่ถูก จำนวนข้อทั้งหมด และเปอร์เซ็นต์ความถูกต้อง
3. WHEN a User ส่งข้อสอบ, THE Progress_Tracker SHALL บันทึกผลลงใน Table `test_results` ใน Supabase โดยบันทึก `user_id`, `score`, `total_questions`, `topic`, `year`, และ `completed_at`
4. WHEN a User ดูหน้าผลลัพธ์, THE App SHALL แสดงเฉลยของทุกข้อพร้อมไฮไลต์คำตอบที่ถูกต้องและคำตอบที่ User เลือก
5. WHERE ข้อสอบมี field `note`, THE App SHALL แสดงคำอธิบายเพิ่มเติมในหน้าผลลัพธ์สำหรับข้อที่ตอบผิด
6. IF การบันทึกผลลงใน Supabase ล้มเหลว, THEN THE App SHALL แสดงข้อความแจ้งเตือนแก่ User และยังคงแสดงผลคะแนนในหน้าปัจจุบัน
7. WHEN a User ดูหน้าผลลัพธ์, THE App SHALL แสดงปุ่ม "ทำข้อสอบอีกครั้ง" และ "กลับหน้าหลัก"

---

### Requirement 5: Dashboard และการติดตามพัฒนาการ

**User Story:** As a User, I want to ดูสถิติและกราฟพัฒนาการของคะแนนในแต่ละครั้งที่ทำข้อสอบ, so that ฉันสามารถประเมินความก้าวหน้าและวางแผนการเรียนได้

#### Acceptance Criteria

1. WHEN a User เข้าหน้า Dashboard, THE Progress_Tracker SHALL ดึงข้อมูลประวัติการทำข้อสอบทั้งหมดของ User จาก Table `test_results` ใน Supabase
2. THE Progress_Tracker SHALL แสดงกราฟเส้น (Line chart) แสดงพัฒนาการของคะแนนเรียงตามวันที่ทำข้อสอบ โดยใช้ Recharts หรือ Chart.js
3. THE Progress_Tracker SHALL แสดงสถิติสรุป ได้แก่ จำนวนครั้งที่ทำข้อสอบทั้งหมด คะแนนเฉลี่ย คะแนนสูงสุด และคะแนนล่าสุด
4. WHEN a User มีประวัติการทำข้อสอบหลาย Topic, THE Progress_Tracker SHALL แสดงกราฟหรือตารางเปรียบเทียบคะแนนแยกตาม Topic
5. WHEN a User ยังไม่เคยทำข้อสอบ, THE Dashboard SHALL แสดงข้อความแนะนำให้เริ่มทำข้อสอบพร้อมปุ่มลิงก์ไปยังหน้าเลือกข้อสอบ
6. THE Progress_Tracker SHALL แสดงรายการประวัติการทำข้อสอบล่าสุด 10 ครั้ง พร้อมวันที่ หัวข้อ และคะแนนที่ได้

---

### Requirement 6: ความปลอดภัยของข้อมูล (Row Level Security)

**User Story:** As a User, I want to มั่นใจว่าข้อมูลของฉันเป็นส่วนตัวและไม่สามารถเข้าถึงได้โดยผู้ใช้คนอื่น, so that ข้อมูลส่วนตัวและประวัติการทำข้อสอบของฉันได้รับการปกป้อง

#### Acceptance Criteria

1. THE App SHALL เปิดใช้งาน RLS บน Table `profiles` โดย User สามารถอ่านและแก้ไขได้เฉพาะข้อมูลของตัวเองที่มี `id` ตรงกับ `auth.uid()`
2. THE App SHALL เปิดใช้งาน RLS บน Table `test_results` โดย User สามารถอ่าน เขียน และลบได้เฉพาะข้อมูลที่มี `user_id` ตรงกับ `auth.uid()`
3. IF a User พยายามเข้าถึงข้อมูลของ User คนอื่นผ่าน API โดยตรง, THEN THE App SHALL ปฏิเสธคำขอและส่งกลับ Error 403
4. THE App SHALL ไม่เปิดเผย Supabase Service Role Key ใน Client-side Code และใช้เฉพาะ Anon Key สำหรับการเรียก API จาก Frontend

---

### Requirement 7: UI/UX และการออกแบบ

**User Story:** As a User, I want to ใช้งานแอปพลิเคชันที่มีการออกแบบสวยงามและใช้งานง่ายทั้งบน Desktop และ Mobile, so that ฉันมีประสบการณ์การใช้งานที่ดีและไม่รู้สึกเครียดขณะทำข้อสอบ

#### Acceptance Criteria

1. THE App SHALL ใช้โทนสีเขียวเป็นหลัก (Primary color: `#10b981` Emerald, Secondary: `#065f46` Forest Green) ตลอดทั้งแอปพลิเคชัน
2. THE App SHALL ใช้ Card-based design ที่มีมุมโค้งมน (border-radius ≥ 8px) และ Soft shadows สำหรับ Component หลักทุกตัว
3. THE App SHALL แสดงผลได้อย่างถูกต้องบน Viewport ขนาด Mobile (≥ 320px), Tablet (≥ 768px), และ Desktop (≥ 1024px)
4. THE App SHALL ใช้ Lucide-react สำหรับ Icons ทั้งหมด โดยเลือก Icons ที่เกี่ยวข้องกับชีววิทยา เช่น DNA, Microscope, Leaf
5. WHEN a User รอการโหลดข้อมูล, THE App SHALL แสดง Loading skeleton หรือ Spinner เพื่อแจ้งสถานะการโหลด
6. THE App SHALL รองรับ Keyboard navigation สำหรับการเลือกตัวเลือกข้อสอบ (ปุ่ม Arrow keys และ Enter)
7. WHEN a User ทำข้อสอบบน Mobile, THE Exam_Engine SHALL แสดง Layout ที่เหมาะสมโดยปุ่ม Next/Back อยู่ในตำแหน่งที่เข้าถึงได้ง่ายด้วยนิ้วหัวแม่มือ

---

### Requirement 8: โครงสร้างฐานข้อมูล Supabase

**User Story:** As a Developer, I want to มีโครงสร้างฐานข้อมูลที่ชัดเจนและมีเอกสารประกอบ, so that สามารถตั้งค่า Supabase และ RLS Policies ได้อย่างถูกต้อง

#### Acceptance Criteria

1. THE App SHALL ใช้ Table `profiles` ที่มี Schema ดังนี้: `id` (UUID, Primary Key, References auth.users), `email` (TEXT, NOT NULL), `full_name` (TEXT), `avatar_url` (TEXT), `created_at` (TIMESTAMPTZ, DEFAULT now())
2. THE App SHALL ใช้ Table `test_results` ที่มี Schema ดังนี้: `id` (UUID, Primary Key, DEFAULT gen_random_uuid()), `user_id` (UUID, NOT NULL, References profiles.id), `score` (INTEGER, NOT NULL), `total_questions` (INTEGER, NOT NULL), `topic` (TEXT), `year` (INTEGER), `completed_at` (TIMESTAMPTZ, DEFAULT now())
3. THE App SHALL มีเอกสาร SQL Script สำหรับสร้าง Tables และ RLS Policies ทั้งหมดที่ Developer สามารถรันใน Supabase SQL Editor ได้โดยตรง
4. WHEN a User สมัครสมาชิกสำเร็จ, THE App SHALL สร้างข้อมูลใน Table `profiles` โดยอัตโนมัติผ่าน Supabase Database Trigger หรือ Auth Hook
5. THE App SHALL ใช้ Supabase Anon Key สำหรับ Client-side operations และ RLS จะทำหน้าที่ควบคุมการเข้าถึงข้อมูล

---

### Requirement 9: โครงสร้างโปรเจกต์และ Code Quality

**User Story:** As a Developer, I want to มีโครงสร้างโปรเจกต์ที่ชัดเจนและ Components ที่แยกส่วนกันอย่างเป็นระเบียบ, so that สามารถบำรุงรักษาและขยายระบบได้ในอนาคต

#### Acceptance Criteria

1. THE App SHALL ใช้ Next.js App Router โดยมีโครงสร้าง Route ดังนี้: `/` (หน้าแรก/Landing), `/login` (หน้า Login), `/dashboard` (หน้า Dashboard), `/exam` (หน้าเลือกข้อสอบ), `/exam/[sessionId]` (หน้าทำข้อสอบ), `/results/[sessionId]` (หน้าผลลัพธ์)
2. THE App SHALL แยก Components ออกเป็นหมวดหมู่ที่ชัดเจน เช่น `components/ui/`, `components/exam/`, `components/dashboard/`, `components/auth/`
3. THE App SHALL ใช้ TypeScript และกำหนด Type/Interface สำหรับข้อมูลหลักทุกประเภท เช่น `Question`, `ExamSession`, `TestResult`, `UserProfile`
4. THE App SHALL จัดการ Exam State ด้วย React Context หรือ Zustand โดยแยก State ของการทำข้อสอบออกจาก Global State
5. THE App SHALL ใช้ Environment Variables สำหรับ Supabase URL และ Anon Key โดยไม่ Hardcode ค่าเหล่านี้ใน Source Code
