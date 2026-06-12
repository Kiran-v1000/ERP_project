# ERP_project

Enterprise ERP System — React + TypeScript frontend, Node.js/Express + Prisma + PostgreSQL backend.

## Modules
Dashboard · Employees (HR) · Leave Management · Inventory · Procurement (Purchase Orders) · Asset Management · Visitor Management

## Tech Stack
| Layer    | Technology                          |
| -------- | ----------------------------------- |
| Frontend | React 18 + TypeScript + Vite        |
| Backend  | Node.js + Express                   |
| Database | PostgreSQL via Prisma ORM           |
| Auth     | JWT (bcrypt password hashing)       |

## Quick Start

### Backend
```bash
cd server
npm install
copy .env.example .env   # set DATABASE_URL
npx prisma migrate dev --name init
npm run seed             # creates admin@erp.com / Admin@123
npm run dev              # http://localhost:5000
```

### Frontend
```bash
cd client
npm install
npm run dev              # http://localhost:5173
```

Set `VITE_API_URL=http://localhost:5000` in `client/.env` to use the real API.
Without it, the app runs in **demo mode** (in-browser data) — this is how the Vercel deployment works.

## Login
`admin@erp.com` / `Admin@123`

## Deploy
- **Frontend:** Vercel — root directory `client`, build `npm run build`, output `dist`.
- **Backend:** any Node host (Railway/Render) + managed PostgreSQL; set `DATABASE_URL`, `JWT_SECRET`.
