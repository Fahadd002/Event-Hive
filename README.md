# EventHive – Event & Ticket Booking Platform

A modular, layered backend (route → controller → service) for managing community
events, ticket reservations with seat inventory, and role-based event organization.

## Links

- **Repository:** https://github.com/Fahadd002/Event-Hive.git
- **Live (Production):** https://eventhive-steel.vercel.app

## Tech Stack

- Node.js LTS (22.x / 24.x)
- TypeScript (strict mode)
- Express 5.x
- PostgreSQL via native `pg` Pool (raw parameterized SQL, no ORM)
- `bcryptjs` for password hashing (10 salt rounds)
- `jsonwebtoken` for JWT auth

## Project Structure

```text
eventhive/
├── package.json
├── tsconfig.json
├── .env.example
├── README.md
├── package.json
├── tsconfig.json
└── src/
    ├── app.ts
    ├── server.ts
    ├── config/
    │   ├── db.ts            # pg Pool + initDB (schema)
    │   └── env.ts           # environment variables loader
    ├── middleware/
    │   ├── auth.middleware.ts    # JWT auth + RBAC (auth(...roles))
    │   ├── error.middleware.ts   # centralized global error handler
    │   ├── validate.ts           # request body validation wrapper
    │   └── index.d.ts            # declaration merging for Express.Request.user
    ├── utils/
    │   ├── AppError.ts
    │   ├── parseId.ts
    │   └── sencResponse.ts       # generic response helper
    ├── types/
    │   └── index.ts              # Role type + USER_ROLE constants
    └── modules/
        ├── auth/                 # route, controller, service, validation
        ├── event/                # route, controller, service, validation
        └── booking/              # route, controller, service, validation
```

## Getting Started

```bash
npm install
cp .env.example .env   # then edit DATABASE_URL / JWT_SECRET
npm run dev            # tsx watch
# or
npm run build && npm start
```

### Environment Variables

```env
PORT=5000
DATABASE_URL=postgresql://user:pass@localhost:5432/eventhive
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
```

The schema is created automatically on startup (`initDB`).

## API Endpoints

| Method | Endpoint | Access |
| :--- | :--- | :--- |
| POST | `/api/v1/auth/signup` | Public |
| POST | `/api/v1/auth/login` | Public |
| POST | `/api/v1/events` | organizer |
| GET | `/api/v1/events` (`?search=`) | Public |
| GET | `/api/v1/events/:id` | Public |
| PATCH | `/api/v1/events/:id` | owner organizer |
| DELETE | `/api/v1/events/:id` | owner organizer |
| POST | `/api/v1/bookings` | attendee / organizer |
| GET | `/api/v1/bookings` | authenticated (own) |
| PATCH | `/api/v1/bookings/:id/cancel` | owner |

Protected endpoints accept both `Authorization: Bearer <token>` and
`Authorization: <token>`.

## Response Shape

Success: `{ "success": true, "message": "...", "data": ... }`
Error: `{ "success": false, "message": "...", "errors": [ { "field", "message" } ] }`
(`errors` is optional for business-rule failures.)