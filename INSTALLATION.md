# Installation

Needs Node 22 or newer. The database is a single SQLite file, so there is nothing else to install.

## Backend

```
cd backend
npm install
cp .env.example .env
npm run seed
npm run dev
```

The api runs on port 4021.

### Seed scripts

- `npm run seed` creates the admin account only: admin@local.com with password admin777.
- `npm run seed:reset` deletes the database and uploads, then runs the base seed.
- `npm run seed:info` adds 6 categories, 25 medicines and 3 demo viewers (password demo12345). Run it after seed or seed:reset.

Change the admin login in `.env` before using this anywhere real.

## Frontend

```
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:6021. Requests to /api are forwarded to the backend at BACKEND_URL.

## Production

```
cd backend && npm run build && npm start
cd frontend && npm run build && npm start
```

Set `CORS_ORIGINS` to your site address, and serve both behind https.
