# Event Ticket Booking System — Backend

RESTful backend API for the Event Ticket Booking System built with Node.js, Express.js, PostgreSQL, Prisma ORM, JWT, bcrypt, Zod, Jest, and Supertest.

## Architecture

```
backend/
├── prisma/
│   └── schema.prisma       # PostgreSQL schema (User, Event, Booking)
├── src/
│   ├── config/             # Environment & Prisma client
│   ├── controllers/        # HTTP request/response handlers
│   ├── middleware/         # Auth (JWT, Admin), Zod validation, Error handler
│   ├── repositories/       # Prisma database access
│   ├── routes/             # Express route definitions
│   ├── services/           # Business logic & transactions
│   ├── utils/              # Custom error classes & JWT helpers
│   ├── validators/         # Zod request schemas
│   ├── app.js              # Express app setup
│   └── server.js           # Server entry point
└── tests/
    ├── setup.js
    └── unit/               # Jest unit tests
```

## Setup & Installation

1. Install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   Update `DATABASE_URL` and `JWT_SECRET` in `.env`.
3. Run database migrations:
   ```bash
   npx prisma migrate dev --name init
   ```
4. Start the server:
   ```bash
   npm run dev
   ```

## Running Tests

```bash
npm run test:unit
```

## API Endpoints

### Auth
- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Authenticate and receive JWT

### Events (Protected — Bearer JWT)
- `GET /api/events` — List all upcoming events
- `GET /api/events/search` — Search by `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice`
- `POST /api/events` — Create event (Admin only)
- `PUT /api/events/:id` — Update event (Admin only)
- `DELETE /api/events/:id` — Delete event (Admin only)

### Bookings (Protected — Bearer JWT)
- `POST /api/events/:id/book` — Book tickets (`{ "tickets": 2 }`)
- `POST /api/events/:id/add-seats` — Add seats to event (`{ "seats": 50 }`, Admin only)
- `GET /api/bookings/me` — Get logged-in user's bookings
- `POST /api/bookings/:id/cancel` — Cancel booking (owner only, before event starts)
