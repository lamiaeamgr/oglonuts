# Oglo Nuts Backend

Express API + Neon Postgres + back office for managing website content.

## What you get

- **Neon database** schema for pages, editable sections, posts, FAQs, brands, media, settings, form submissions
- **Seed** from the WordPress SQL export (`backend/seed/*.json`)
- **Back office** at `/admin`
  - Forms CRUD for posts, FAQs, brands, settings
  - **Edit on page**: visual editor with live preview + section side panel
- **Public API** for the React frontend (`/api/public/...`)

## 1. Create a Neon database

1. Open [https://console.neon.tech](https://console.neon.tech)
2. Create a project (e.g. `oglonuts`)
3. Copy the connection string (`postgresql://...`)

## 2. Configure

```bash
cd backend
cp .env.example .env
```

Edit `.env` and set:

- `DATABASE_URL` — Neon connection string
- `JWT_SECRET` — long random string
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — first admin login

## 3. Install, migrate, seed

```bash
npm install
npm run db:setup
npm run dev
```

- API: `http://127.0.0.1:4500/api/health`
- Back office: `http://127.0.0.1:4500/admin/`

Default admin (unless changed in `.env`):

- `admin@oglonuts.com`
- `OgloAdmin2026!`

## 4. Frontend preview for visual editing

Run the React site:

```bash
cd ..
npm run dev -- --host 127.0.0.1 --port 5173
```

In the back office **Settings**, keep Frontend URL as `http://127.0.0.1:5173`.

Then: **Pages → Edit on page** opens the live page preview with a section editor on the right.

## Notes on the WordPress zip

`public_html.zip` is ~10 GB (mostly `wp-content/uploads`). Media URLs in the seed already point at `https://oglonuts.com/...`, so you do not need to unpack the whole zip to manage content. Unpack later only if you want local media hosting.
