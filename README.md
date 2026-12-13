# EventPass — Event Ticket Booking System

A full-stack Event Ticket Booking System built for the **Incubyte TDD Assessment**.

## Tech Stack

- **Backend:** Node.js, Express.js (ES Modules), PostgreSQL, Prisma ORM, JWT, bcrypt, Zod, Jest, Supertest
- **Frontend:** React, Vite, Tailwind CSS, React Router, Axios, Zod, Lucide Icons, Vitest, React Testing Library

## Local Setup

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Update DATABASE_URL and JWT_SECRET in backend/.env
npx prisma migrate dev --name init
npm run dev
```
Backend runs on `http://localhost:5000`. See [backend/README.md](backend/README.md) for full API documentation.

### 2. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Frontend runs on `http://localhost:5173`.

## Test Report

- **Backend (`cd backend && npm test`):**
  - Test Suites: **4 passed, 4 total** (`auth.service.test.js`, `auth.middleware.test.js`, `event.service.test.js`, `booking.service.test.js`)
  - Tests: **31 passed, 31 total**
- **Frontend (`cd frontend && npm test`):**
  - Test Files: **5 passed, 5 total** (`auth.test.jsx`, `events.test.jsx`, `booking.test.jsx`, `myBookings.test.jsx`, `admin.test.jsx`)
  - Tests: **9 passed, 9 total**

## Screenshots

| Event Discovery | Event Details & Booking |
| :---: | :---: |
| ![Event Discovery](docs/screenshots/event-discovery.png) | ![Event Details & Booking](docs/screenshots/event-details.png) |

| My Bookings | Admin Dashboard |
| :---: | :---: |
| ![My Bookings](docs/screenshots/my-bookings.png) | ![Admin Dashboard](docs/screenshots/admin-dashboard.png) |

## My AI Usage

- **AI Tools Used:** Antigravity (powered by Gemini) and ChatGPT.
- **How AI Was Used:**
  - **ChatGPT:** Used for initial research, architectural brainstorming, and prompt refinement.
  - **Antigravity (Gemini):** Designed the modular backend architecture (routes, controllers, services, repositories, validators, middleware) and Prisma PostgreSQL schema.
  - Followed a strict Red → Green → Refactor TDD workflow for both backend (Jest) and frontend (Vitest + React Testing Library), writing failing tests first before implementing features.
  - Built the React + Tailwind CSS frontend following Nielsen's 10 usability heuristics and WCAG accessibility practices.
- **Verification & Review:**
  - Executed all backend unit tests (31/31), frontend tests (9/9), production build (`vite build`), and live end-to-end API checks against PostgreSQL.
  - Maintained a step-by-step Git commit history with AI co-authorship trailers.
- **Reflection:**
  - Combining AI assistance with strict TDD accelerated boilerplate and test-case creation while ensuring all business rules (atomic seat updates, past-event guards, ownership checks) were verified.
