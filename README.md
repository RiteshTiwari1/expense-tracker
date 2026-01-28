# Expense Tracker

A full-stack expense tracking application built with Node.js, Express, React, and PostgreSQL.

## Tech Stack

- **Backend:** Node.js + Express + TypeScript + PostgreSQL + Prisma
- **Frontend:** React + TypeScript + Vite + React Query

## Features

- Add expenses with amount, category, description, and date
- Filter expenses by category
- Sort expenses by date (newest first)
- Display total of visible expenses
- Category-wise spending summary
- Idempotent API (prevents duplicate submissions)

## Local Development

### Prerequisites
- Node.js 18+
- Docker

### Setup

```bash
# Start PostgreSQL
docker-compose up -d

# Backend
cd backend
npm install
npx prisma migrate dev
npm run dev

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

- Backend: http://localhost:3001
- Frontend: http://localhost:5173

### Run Tests

```bash
cd backend && npm test
cd frontend && npm test
```

## Design Decisions

1. **Money as Integers** - Amounts stored in paisa (₹100.50 = 10050) to avoid floating-point issues
2. **Idempotency Keys** - UUID header prevents duplicates from double-clicks or retries
3. **PostgreSQL** - ACID compliance for financial data integrity
4. **Server-side Filtering** - Consistent filtering logic with accurate totals

## Trade-offs

- **No Authentication** - Single-user app, focused on core expense tracking
- **No Edit/Delete** - Focused on create/read operations
- **Basic CSS** - Minimal dependencies, simple styling
