# Todo List — RESTful API Server

RESTful API สำหรับจัดการรายการ Todo (CRUD) พัฒนาด้วย **NestJS + TypeScript** และเก็บข้อมูลใน **MariaDB** (MySQL-compatible)

> Frontend repository: **todo-frontend** (Next.js)

## Tech Stack

| ส่วน | เทคโนโลยี |
| --- | --- |
| Framework | NestJS 10 (Node.js, TypeScript) |
| Database | MariaDB 11 (รันผ่าน Docker) — ใช้ไดรเวอร์ `mysql2` เขียน SQL ตรง |
| Validation | Global `ValidationPipe` + `class-validator` (DTO) |
| Error Handling | Global Exception Filter (response รูปแบบเดียวกันทุก error) |
| API Docs | Swagger (OpenAPI) ที่ `/api/docs` |
| API Testing | Postman Collection (`postman/`) |

## API Endpoints

Base URL: `http://localhost:3001/api`

| Method | Endpoint | คำอธิบาย | Body |
| --- | --- | --- | --- |
| `GET` | `/todos` | ดึงรายการทั้งหมด (ใหม่สุดก่อน) | – |
| `GET` | `/todos/:id` | ดึงรายการตาม id | – |
| `POST` | `/todos` | สร้างรายการใหม่ | `{ "title": "string" }` |
| `PATCH` | `/todos/:id` | แก้ไขชื่อ / ปรับสถานะเสร็จสิ้น | `{ "title"?: "string", "completed"?: boolean }` |
| `DELETE` | `/todos/:id` | ลบรายการ (ตอบ `204`) | – |

ตัวอย่าง response:

```json
{
  "id": 1,
  "title": "อ่านหนังสือ",
  "completed": false,
  "createdAt": "2026-12-25T18:00:00.000Z",
  "updatedAt": "2026-12-25T18:00:00.000Z"
}
```

ตัวอย่าง error:

```json
{
  "success": false,
  "statusCode": 404,
  "message": "ไม่พบ Todo id 99",
  "path": "/api/todos/99",
  "timestamp": "2026-12-25T18:00:00.000Z"
}
```

## วิธีติดตั้งและรัน

**สิ่งที่ต้องมี:** Node.js 18+ และ Docker

```bash
# 1. ติดตั้ง dependencies
npm install

# 2. ตั้งค่า environment
cp .env.example .env

# 3. รันฐานข้อมูล MariaDB (สร้างตาราง todos จาก database/init.sql อัตโนมัติ)
docker compose up -d

# 4. รัน API server (development)
npm run start:dev
```

- API: http://localhost:3001/api/todos
- Swagger: http://localhost:3001/api/docs

> ถ้าใช้ MariaDB / MySQL ที่ติดตั้งในเครื่องอยู่แล้ว ให้แก้ค่า `DB_*` ใน `.env` แล้วรัน `database/init.sql` (หรือปล่อยให้ API สร้างตารางให้อัตโนมัติตอนเริ่มทำงาน)

### Production build

```bash
npm run build
npm run start:prod
```

## ทดสอบ API ด้วย Postman

1. เปิด Postman → **Import** ไฟล์
   - `postman/Todo-API.postman_collection.json`
   - `postman/Todo-API.postman_environment.json`
2. เลือก environment **Todo API - Local**
3. กด **Run collection** — จะทดสอบ Create → Validation → Read → Update → Delete → 404 ตามลำดับ พร้อม test script ตรวจ status code และข้อมูลทุก request

## โครงสร้างโปรเจกต์

```
src/
├── main.ts                       # bootstrap, CORS, ValidationPipe, Swagger
├── app.module.ts
├── common/filters/
│   └── all-exceptions.filter.ts  # Global Exception Filter
├── database/
│   └── database.module.ts        # mysql2 connection pool + สร้างตาราง
└── todos/
    ├── dto/
    │   ├── create-todo.dto.ts
    │   └── update-todo.dto.ts
    ├── todo.entity.ts
    ├── todos.controller.ts       # REST endpoints
    ├── todos.service.ts          # SQL queries
    └── todos.module.ts
database/init.sql                 # schema ฐานข้อมูล
docker-compose.yml                # MariaDB container
postman/                          # Postman collection + environment
```
