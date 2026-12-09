# DevOps chain — Oglo Nuts

## 1. Source control
- GitHub org: `oglo-digitale`
- Default branch: `main`
- Protected branch recommended: require PR + green CI
- CODEOWNERS ready for team assignment

## 2. Local development
- Node 20 (`.nvmrc`)
- `.env.example` / `backend/.env.example`
- `make install` / `make setup` / `make ci`

## 3. Continuous integration
- `.github/workflows/ci.yml` — lint, build, backend syntax, Docker build on `main`
- `.github/workflows/codeql.yml` — CodeQL security analysis
- Dependabot — npm (root + backend) + GitHub Actions

## 4. Quality gates
- Oxlint on frontend
- `node --check` on backend entrypoints
- Production Vite build in CI
- Secret scanning / Dependabot alerts (enable in org settings)

## 5. Packaging & runtime
- Multi-stage `Dockerfile` (frontend build → Node API)
- `docker-compose.yml` with healthcheck + uploads volume
- `/api/health` for probes

## 6. Configuration
- 12-factor style env vars
- No secrets in git
- CORS / JWT / DB via environment

## 7. Delivery (next steps for the team)
- [ ] Connect production host / PaaS (Railway, Fly, Render, VPS)
- [ ] Map GitHub Environments (`staging`, `production`) with secrets
- [ ] Add deploy workflow (CD) after hosting choice
- [ ] Neon branching for preview DBs (optional)
- [ ] Enable branch protection on `main`
- [ ] Create `@oglo-digitale/developers` team and fill CODEOWNERS

## 8. Observability
- Admin Performance + Reports screens
- Audit logs table (`audit_logs`)
- Backup JSON export from Settings
