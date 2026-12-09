# Security Policy

## Supported versions
The `main` branch is the supported line for security fixes.

## Reporting a vulnerability
Please **do not** open a public issue for security problems.

Email the Oglo Digitale maintainers privately (or use GitHub Security Advisories on this repository once enabled) with:
- description of the issue
- steps to reproduce
- impact assessment if known

We aim to acknowledge reports within a few business days.

## Hardening checklist (ops)
- Rotate `JWT_SECRET` and admin passwords in every environment
- Keep Neon / DB credentials out of git
- Restrict CORS origins in production
- Serve uploads behind auth or signed URLs when exposing private assets
- Enable GitHub Dependabot alerts and secret scanning on the org
