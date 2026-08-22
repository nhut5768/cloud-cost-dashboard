# CloudCost Dashboard

Dashboard quản lý chi phí Cloud với xác thực người dùng (JWT).

## Cài đặt backend

```bash
cd backend
npm install
copy .env.example .env
```

Mở file `backend/.env` và đặt `JWT_SECRET` thành một chuỗi bí mật ngẫu nhiên (không commit file `.env`).

## Chạy backend

```bash
cd backend
npm start
```

Server chạy tại `http://localhost:3000`.

## Chạy frontend

Mở thư mục gốc project bằng **Live Server** (VS Code extension) hoặc bất kỳ static server nào trên file `index.html`.

Đảm bảo backend đang chạy trước khi đăng nhập/đăng ký.

## Test API với Postman

Base URL: `http://localhost:3000`

### 1. Đăng ký — `POST /api/auth/register`

**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "name": "Nguyễn Văn A",
  "email": "user@example.com",
  "password": "123456"
}
```

**Response thành công (201):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "name": "Nguyễn Văn A",
    "email": "user@example.com"
  }
}
```

### 2. Đăng nhập — `POST /api/auth/login`

**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "email": "user@example.com",
  "password": "123456"
}
```

**Response thành công (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "name": "Nguyễn Văn A",
    "email": "user@example.com"
  }
}
```

### 3. Lấy thông tin user — `GET /api/auth/me`

**Headers:**
- `Authorization: Bearer <token>`

**Response thành công (200):**
```json
{
  "user": {
    "id": "...",
    "name": "Nguyễn Văn A",
    "email": "user@example.com"
  }
}
```

### 4. Đăng xuất — `POST /api/auth/logout`

**Headers:**
- `Authorization: Bearer <token>`

**Response thành công (200):**
```json
{
  "message": "Đăng xuất thành công"
}
```

## Cấu trúc project

```
cloud-cost-dashboard/
├── index.html
├── style.css
├── script.js
├── README.md
└── backend/
    ├── server.js
    ├── package.json
    ├── data.json
    ├── .env.example
    └── .gitignore
```
