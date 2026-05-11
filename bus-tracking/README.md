# Chennai Smart Bus – Real-Time City Bus Tracking and Booking System

Full-stack demo app for Chennai city bus **tracking + search + booking**, with **simulated real-time GPS** via Socket.IO.

## Tech Stack
- **Frontend**: React + Vite, Tailwind CSS, Leaflet (OpenStreetMap), Socket.IO client
- **Backend**: Node.js + Express, JWT auth, Socket.IO
- **Database**: MySQL (schema + seed in `database/`)

## Monorepo Structure
- `frontend/` – React app
- `backend/` – Express API + Socket.IO tracking simulator
- `database/` – MySQL schema + seed data

## Prerequisites
- Node.js 18+ (recommended)
- MySQL 8+

## 1) Database Setup
Create a database (example: `chennai_smart_bus`) and run:

```sql
SOURCE database/schema.sql;
SOURCE database/seed.sql;
```

## 2) Backend Setup
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Backend runs at `http://localhost:4000`.

## 3) Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Frontend runs at `http://localhost:5173`.

## Demo Accounts
After database schema + seed, run:

```bash
cd backend
cp .env.example .env
npm install
npm run db:seed-users
```

Then use:
- **Admin**: `admin@csb.local` / `Admin@123`
- **User**: `user@csb.local` / `User@123`

## What’s Included
- Auth: register/login, JWT, password hashing, profile
- Live tracking: moving buses across Chennai, route path, ETA, occupancy %, delay simulation, nearby buses
- Search: source/destination/bus number/route + fare + timings + seats
- Booking: seat selection, QR ticket, history, cancellation
- Admin: manage buses/routes/schedules, monitor active buses, analytics widgets

## Notes
- GPS is **simulated** using seeded route polylines and server-side tick updates.
- This repo is designed to be **beginner-friendly**, with clean folders and simple APIs.

