# Event Ticket Booking System

A full-stack Event Ticket Booking System built for the Incubyte TDD Assessment.

## Tech Stack
- **Backend:** Node.js, Express.js (ES Modules), PostgreSQL, Prisma ORM, JWT, bcrypt, Zod, Jest, Supertest

## Getting Started

See [backend/README.md](backend/README.md) for detailed backend setup, database migrations, API documentation, and test instructions.

## My AI Usage

- **AI Tools Used:** Antigravity (powered by Gemini).
- **How AI Was Used:**
  - Designed the modular backend architecture (routes, controllers, services, repositories, validators, middleware) and Prisma PostgreSQL schema.
  - Followed a strict Red → Green → Refactor TDD workflow, writing failing Jest unit tests first for authentication, middleware, event management, ticket booking, concurrency-safe seat updates, cancellation, and seat management before implementing the minimum code to pass.
  - Configured centralized Zod validation and error handling.
- **Verification & Review:**
  - Every unit test suite was executed and verified in Jest (`npm run test:unit`) after each TDD cycle.
  - Git history was maintained with small, logical commits and AI co-authorship trailers.
- **Reflection:**
  - Using AI alongside strict TDD accelerated boilerplate and test-case generation while keeping business rules (such as atomic seat decrements, past-event guards, and ownership checks) thoroughly verified.
