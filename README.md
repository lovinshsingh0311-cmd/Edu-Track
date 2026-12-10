# EduTrack

**Smart Coaching Institute Attendance & Parent Engagement Platform**

EduTrack is a modern full-stack web application designed for coaching tutors and small institutes. It allows teachers to manage students, classes, attendance, and study materials, while parents can securely track their child's attendance and academic updates using mobile OTP login.

---

## Features

### Teacher Control Panel
- Secure login with authorized emails only
- Primary Teacher: `amenadiel.0924@gmail.com`
- Ability to add one additional Teacher from Settings
- Full control over students, classes, attendance, materials, and reports
- Bulk Attendance system (Mark All Present + individual changes)
- Auto-generated unique Student IDs (`EDU-2026-XXXX`)
- Upload study materials and homework per class
- Generate attendance reports (PDF & Excel)
- Parent management and linking
- Announcements system

### Parent Portal
- Login using Mobile Number + OTP
- Link children using unique Student ID
- View daily & monthly attendance
- Download attendance reports
- Access class materials and homework
- Receive attendance notifications

---

## Tech Stack

- **Frontend**: React + TypeScript + Vite
- **UI**: Tailwind CSS + shadcn/ui
- **Backend & Database**: Supabase (Auth, Database, Storage, Realtime)
- **Authentication**:
  - Teacher → Email + Password
  - Parent → Mobile Number + OTP
- **Hosting**: Vercel (recommended)

---

## Authorization System

- Only authorized emails can access the Teacher Control Panel (`/admin`)
- Primary authorized email: `amenadiel.0924@gmail.com`
- Primary Teacher can add **one more** email as Teacher from the Settings page
- Maximum of 2 Teachers allowed
- All other emails are denied access to the admin panel

---

Writer
Lovinsh Singh
