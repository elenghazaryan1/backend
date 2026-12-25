# Shop API

A REST API for an online shop, built with Node.js, Express, Prisma, PostgreSQL (Neon) and JWT.

## Setup

```bash
cd backend
npm install
```

Create `backend/.env`:

```
DATABASE_URL="postgresql://..."
JWT_SECRET="a_long_random_string"
```

```bash
npx prisma migrate dev
npm run dev
```

The server runs at `http://localhost:3000`.

To make an admin, register a user, then run `npx prisma studio` and set the user's `role` to `ADMIN`.

## Endpoints

| Method | URL               | Access | Body                                       |
| ------ | ----------------- | ------ | ------------------------------------------ |
| POST   | /api/register     | public | name, email, password (min 6)              |
| POST   | /api/login        | public | email, password                            |
| GET    | /api/products     | public |                                            |
| GET    | /api/products/:id | public |                                            |
| POST   | /api/products     | admin  | name, price, stock, description (optional) |
| PUT    | /api/products/:id | admin  | name, price, stock, description (optional) |
| DELETE | /api/products/:id | admin  |                                            |
| POST   | /api/orders       | user   | productId, quantity                        |
| GET    | /api/orders/my    | user   |                                            |
| GET    | /api/orders       | admin  |                                            |

Protected endpoints require the header `Authorization: Bearer <token>`.
