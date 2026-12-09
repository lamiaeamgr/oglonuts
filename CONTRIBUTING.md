# Contributing — Oglo Nuts

## Branches
- `main` — production-ready
- `develop` — integration branch (optional)
- Feature branches: `feature/<short-name>`
- Fixes: `fix/<short-name>`

## Workflow
1. Create a branch from `main`
2. Keep PRs small and focused
3. Open a PR into `main` (or `develop` if the team uses it)
4. CI must be green before merge
5. Prefer squash merge

## Local setup
```bash
cp .env.example .env
cp backend/.env.example backend/.env
# fill DATABASE_URL + JWT_SECRET in backend/.env

npm ci
npm --prefix backend ci
npm --prefix backend run db:setup

# terminal 1
npm --prefix backend run dev

# terminal 2
npm run dev
```

- Frontend: http://127.0.0.1:5173
- API / admin: http://127.0.0.1:4500/admin/

## Checks before PR
```bash
npm run lint
npm run build
node --check backend/src/index.js
```

Or: `make ci`

## Secrets
Never commit `.env`, credentials, or uploaded media. Use `.env.example` only.

## Code style
- ES modules
- Match existing patterns in `src/` and `backend/`
- Prefer small, reviewable diffs
