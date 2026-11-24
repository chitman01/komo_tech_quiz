# Equipment Inspection Deferral

ระบบขอเลื่อนกำหนดตรวจสอบอุปกรณ์ในโรงงาน

## Stack

| Layer | Tech |
|---|---|
| Backend | Node.js 20 + NestJS 12 + TypeScript |
| ORM | Prisma 7 (driver adapter: `@prisma/adapter-pg`) |
| Database | PostgreSQL 16 |
| Frontend | React 19 + Vite 8 + TypeScript |

## ข้อกำหนดเบื้องต้น

- Node.js 20+
- Docker + Docker Compose

---

## วิธีรัน (Local Development)

### 1. เริ่ม Database

```bash
docker compose up -d
```

รอจนคอนเทนเนอร์ healthy (ประมาณ 10 วินาที)

### 2. Backend

```bash
cd backend
npm ci
npx prisma migrate deploy   # สร้างตาราง
npx prisma db seed          # ใส่ข้อมูลตัวอย่าง
npm run start:dev           # รันที่ port 3000
```

### 3. Frontend

เปิด terminal ใหม่:

```bash
cd frontend
npm ci
npm run dev                 # รันที่ http://localhost:5173
```

เปิด **http://localhost:5173** ในเบราว์เซอร์

---

## Schema

Prisma จัดการ schema ทั้งหมด ผ่าน migration ใน `backend/prisma/migrations/`

| ตาราง | คำอธิบาย |
|---|---|
| `app_user` | ผู้ใช้งาน (requester / supervisor / department_manager) |
| `equipment` | อุปกรณ์ 20 รายการ พร้อม criticality และ next_due_date |
| `deferral_request` | คำขอเลื่อนกำหนด (pending → approved / rejected) |

---

## Authentication

ระบบไม่มี login — ใช้ HTTP header `X-User-Id: <id>` แทน  
Frontend มี dropdown ให้สลับ user ทั้ง 5 คน

| id | username | role |
|---|---|---|
| 1 | somchai.t | requester |
| 2 | nattaya.p | requester |
| 3 | wichai.k | supervisor |
| 4 | pensri.m | supervisor |
| 5 | anan.s | department_manager |

---

## API Endpoints

Base URL: `http://localhost:3000/api`

| Method | Path | คำอธิบาย |
|---|---|---|
| GET | `/equipment` | รายการอุปกรณ์ทั้งหมด |
| GET | `/equipment/:id` | อุปกรณ์รายตัว |
| POST | `/deferral-requests` | ยื่นคำขอเลื่อนกำหนด |
| GET | `/deferral-requests` | รายการคำขอทั้งหมด |
| PATCH | `/deferral-requests/:id/approve` | อนุมัติคำขอ |
| PATCH | `/deferral-requests/:id/reject` | ปฏิเสธคำขอ |

---

## นโยบาย 4.2 (Criticality A)

| เงื่อนไข | ผู้มีสิทธิ์อนุมัติ |
|---|---|
| เลื่อน ≤ 30 วัน และยังไม่เคยเลื่อนในรอบนี้ | supervisor หรือ department_manager |
| เลื่อน > 30 วัน หรือเลื่อนซ้ำในรอบเดิม | department_manager เท่านั้น |

Criticality B / C: supervisor หรือ department_manager อนุมัติได้

---

## รัน Tests

```bash
cd backend
npm test
```

---

## Environment Variables (backend/.env)

```env
DATABASE_URL=postgresql://appuser:devpassword@localhost:5433/inspection
PORT=3000
```

> `backend/.env` ถูก gitignore ไว้แล้ว ไม่ถูก commit
