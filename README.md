# Oglo Nuts

React mirror of [oglonuts.com](https://oglonuts.com) + Express / Neon back office for content, translations, media, users, performance, backups and audit logs.

Org: [github.com/oglo-digitale](https://github.com/oglo-digitale)

## Stack
| Layer | Tech |
| --- | --- |
| Frontend | React 19, Vite, React Router |
| CMS overlay | Section pins, plain-text / image / background edits |
| API | Express 5, JWT auth, roles & permissions |
| DB | Neon Postgres |
| Admin | SPA at `/admin/` (EN / FR / ES / RU + light/dark) |

## Quick start
```bash
cp .env.example .env
cp backend/.env.example backend/.env
# set DATABASE_URL and JWT_SECRET

npm ci
npm --prefix backend ci
npm --prefix backend run db:setup

npm --prefix backend run dev   # http://127.0.0.1:4500
npm run dev                    # http://127.0.0.1:5173
```

Admin: http://127.0.0.1:4500/admin/  
Default admin credentials come from `backend/.env.example` (change them).

## Scripts
| Command | Purpose |
| --- | --- |
| `npm run dev` | Frontend |
| `npm run build` | Production frontend build |
| `npm run lint` | Oxlint |
| `npm run backend:dev` | API + admin |
| `npm run backend:setup` | Migrate + seed |
| `make ci` | Lint + build + backend syntax checks |
| `docker compose up --build` | Containerized API |

## DevOps
- GitHub Actions CI (lint, build, backend checks, Docker build on `main`)
- Dependabot for npm + Actions
- Docker + Compose with healthchecks
- Issue / PR templates, `CONTRIBUTING.md`, `SECURITY.md`
- `.editorconfig`, `.nvmrc` (Node 20)

See [CONTRIBUTING.md](./CONTRIBUTING.md).

## Environment
Frontend: see `.env.example`  
Backend: see `backend/.env.example`

Required backend vars: `DATABASE_URL`, `JWT_SECRET`, `PORT`, `CORS_ORIGIN` / `FRONTEND_URL`.

## Project layout
```
src/                 React app + CMS inline editor
public/mirror/       Mirrored Elementor HTML
backend/src/         Express API
backend/admin/       Back-office SPA
backend/sql/         Schema
```

## License
Proprietary — Oglo Digitale / Oglo Nuts. All rights reserved.
