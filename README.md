# Code H.E.R

A women-focused startup ecosystem: AI co-founder matching, idea incubator, skill-to-startup marketplace, mentor validation, and investor access.

## Structure

- **backend/** – Node.js API (Express, Prisma, PostgreSQL)
- **web/** – React app for investors, mentors, and admin
- **mobile/** – React Native (Expo) app for entrepreneurs

## Quick start

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Backend

```bash
cd backend
copy .env.example .env   # Windows: copy. On Mac/Linux: cp
# Edit .env: set DATABASE_URL (e.g. postgresql://user:pass@localhost:5432/code_her) and JWT_SECRET
npm install
npx prisma migrate deploy   # or: npx prisma migrate dev
npx prisma generate
npm run db:seed             # optional: seed skills + admin user (admin@codeher.com / admin123)
npm run dev
```

API runs at `http://localhost:3000`.

### Web app

```bash
cd web
npm install
npm run dev
```

Runs at `http://localhost:5173`. Uses proxy to `/api` → backend (port 3000).

### Mobile app

```bash
cd mobile
npm install
npx expo start
```

In `mobile/src/context/AuthContext.js` set `API_BASE` to your backend URL (e.g. `http://YOUR_IP:3000` when using a device, or `http://localhost:3000` for emulator).

## Roles

- **Entrepreneur** (mobile): Register, submit ideas, get matched, join teams, apply to startups
- **Mentor** (web): Review and validate startups before they reach investors
- **Investor** (web): Browse validated startups, express interest, add notes
- **Admin** (web): Manage users, startups, and platform settings
