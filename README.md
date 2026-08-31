# FinTrack

A calm, private personal **expense tracker** - a real website you sign into. Record what you
spend and earn, see every day laid out on a calendar, plan a monthly budget, and get honest stats
on where the money goes. Built with Next.js + Prisma + Postgres, ready to deploy on Vercel.

> **What it is / isn’t.** FinTrack is a personal tracking tool: *you* enter your own figures. It
> never connects to a bank, never sees banking credentials, and gives only general educational
> content - not personalised financial advice.

---

## Features

- **Accounts** - email + password sign-up, passwords hashed with bcrypt, session cookies. Your
  data is private to your account and synced across devices.
- **Landing page** → **Login / Sign up** → the app.
- **Dashboard** - month summary (spent · income · net · savings rate), daily-spending sparkline,
  6-month bars, top categories, recent activity, a quick-add form, plus the **budget planner**
  (fixed / goals / flexible envelopes) and **net worth**.
- **Transactions** - record income & expenses; search, filter, edit, delete.
- **Calendar** - every day shaded by how much you spent; tap a day to see it and add to it.
- **Stats** - category donut & bars, 12-month spent-vs-earned trend, month-over-month, daily
  average, savings rate.
- Currency: **₹ / INR**. New accounts start empty.

---

## Deploy it (about 10 minutes)

You’ll need free accounts on **GitHub** and **Vercel**. (I can’t create these or click deploy for
you - they’re tied to your logins - but every step is below.)

### 1. Put the code on GitHub

From this `claude/` folder:

```bash
git init
git add .
git commit -m "FinTrack"
```

Create a new empty repo on github.com, then (replace the URL with yours):

```bash
git branch -M main
git remote add origin https://github.com/YOUR-NAME/fintrack.git
git push -u origin main
```

### 2. Import into Vercel

1. Go to **vercel.com → Add New… → Project** and import your `fintrack` repo.
2. Vercel auto-detects Next.js. **Don’t deploy yet** - add the database and secret first (next
   steps). If it deploys and fails, that’s fine; it’ll redeploy once the env vars are set.

### 3. Add a free Postgres database

1. In your Vercel project, open the **Storage** tab → **Create Database** → **Postgres** (this is
   Neon under the hood). Accept the free plan.
2. Connect it to the project. Vercel automatically adds the connection env vars.
3. **Important - this app expects two names:** `DATABASE_URL` (pooled) and `DIRECT_URL` (direct).
   In **Settings → Environment Variables**, make sure both exist:
   - Set **`DATABASE_URL`** to the **pooled** connection string (the one containing `-pooler`).
   - Set **`DIRECT_URL`** to the **non-pooled** string (same URL **without** `-pooler`).
   Neon’s dashboard shows both; copy each into the matching variable.

   *(Prefer Supabase? Create a project there, and use its “Connection pooling” string for
   `DATABASE_URL` and the direct “Connection string” for `DIRECT_URL`.)*

### 4. Add the auth secret

Still in **Settings → Environment Variables**, add:

- **`AUTH_SECRET`** - a long random string. Generate one, e.g.:

  ```bash
  openssl rand -hex 32
  ```

  (or on any machine with Node: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)

### 5. Deploy

Open the **Deployments** tab → **Redeploy** (or push any commit). The build runs
`prisma generate && prisma db push && next build`, which **creates the database tables
automatically**, then builds the site. When it’s green, open the URL, **sign up**, and start
tracking.

---

## Run it locally (optional - needs Node 18+)

```bash
npm install
cp .env.example .env      # fill in DATABASE_URL, DIRECT_URL, AUTH_SECRET
npx prisma db push        # create tables
npm run dev               # http://localhost:3000
```

For a zero-setup local database you can point Prisma at SQLite instead: set
`provider = "sqlite"` and `url = "file:./dev.db"` in `prisma/schema.prisma`, remove `directUrl`,
then `npx prisma db push`. (Keep Postgres for the Vercel deployment.)

---

## Environment variables

| Name           | What it is                                             |
| -------------- | ------------------------------------------------------ |
| `DATABASE_URL` | Pooled Postgres URL used at runtime.                   |
| `DIRECT_URL`   | Direct (non-pooled) Postgres URL used for `db push`.   |
| `AUTH_SECRET`  | Random string that signs your session cookies.         |

---

## Project structure

```
src/
  app/
    page.tsx                 landing page
    login/  signup/          auth screens
    actions.ts               signup / login / logout
    app/                     the signed-in tracker (protected)
      layout.tsx             nav shell + sign-out
      page.tsx               dashboard + planner + learn
      transactions/          record + list (+ actions.ts)
      calendar/              spending calendar
      stats/                 insights
      actions.ts             planner + net-worth actions
  components/                UI + hand-built SVG charts
  lib/                       db, auth/session, dates, money, compute
  middleware.ts              protects /app/*
prisma/schema.prisma         User, Transaction, Envelope, NetWorthItem
```

---

## Notes

- **Security scope.** Real hashing + httpOnly cookies + per-user data scoping make this safe for
  personal use, but it’s a personal project, not a hardened financial institution. Don’t store
  real bank passwords or card numbers in it.
- `budget-dashboard.html` is the original single-file prototype this grew out of - kept for
  reference. It isn’t part of the site and can be deleted.
```
