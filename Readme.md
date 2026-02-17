# Smart Airport Ride Pooling Backend System

## Features
- Ride request creation and real-time matching
- Concurrency-safe updates with optimistic locking
- Dynamic pricing based on distance, demand, and detour
- Cancellation handling
- Clean architecture with design patterns (Repository, Service Layer, Strategy, Dependency Injection)

## Tech Stack
- **Runtime:** Node.js (v18+)
- **Framework:** Express.js
- **ORM:** Prisma (v5)
- **Database:** PostgreSQL (v13+)
- **Language:** JavaScript (ES6+)
- **Tools:** Morgan (logging), Helmet (security), Cors, Dotenv

## Assumptions
- All pickups from a single airport (coordinates in `.env`).
- Cabs wait indefinitely for passengers (no auto-departure).
- Detour tolerance is a multiplicative factor (default `1.5`).
- Travel time estimated via Haversine distance + constant speed (40 km/h).
- Cancellation allowed only while ride is `WAITING`.
- If no cab is available, the request fails immediately.

## Setup Instructions

1. Clone the repository

```bash
git clone <repository-url>
cd airport-ride-pooling
```

2. Install dependencies

```bash
npm install
```

3. Configure environment

- Copy `.env.example` to `.env` and edit `DATABASE_URL` with your PostgreSQL credentials.

4. Run database migrations

```bash
npx prisma migrate dev --name init
```

5. Seed initial data (optional)

```bash
npm run seed
```

6. Start server

```bash
npm start
```