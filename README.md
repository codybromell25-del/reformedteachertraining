# Reformed Teacher Training

The register-interest site for Reformed's Pilates teacher training, with a staff admin to see and export who has joined.

It is completely separate from Balance: its own code, its own database, its own logins. Nothing here reads or writes anything of Balance's.

## What's in it

| Page | Who | What it does |
|---|---|---|
| `/` | Public | Slat wall hero with the glowing "reformed. teacher training" sign, running ticker, three pathway photo cards, studio photos, neon waitlist form |
| `/privacy` | Public | Plain description of what the waitlist keeps and why |
| `/login` | Staff | Email and password sign-in |
| `/admin` | Staff | Everyone on the waitlist: figures by pathway, search, filters, mark contacted, remove, download CSV |
| `/admin/team` | Staff | Add or remove staff. New staff get a temporary password shown once |
| `/admin/account` | Staff | Change your own password |

Stack: Next.js 16, Prisma 6 with real migrations, Postgres on Neon, Auth.js (NextAuth v5) email-and-password login, Tailwind 4. Brand fonts League Spartan and Sanchez, colours from the brand guide.

**Waitlist rules.** Picking "Not sure yet" opens an optional box for them to describe what they want; it is saved, shown in the admin and included in the CSV. Joining twice with the same email updates the first entry instead of adding a duplicate. A hidden field and a minimum fill time quietly drop bot signups. Emails are stored lower-case.

**Admin rules.** Every admin page and action re-checks the person against the database, so removing someone from the team locks them out at once. The CSV escapes cells that a spreadsheet would treat as formulas.

## Go live

The site runs on Vercel from this GitHub repository, with a free Neon Postgres database added through Vercel. Every push to `main` redeploys, and each deploy brings the database tables up to date by itself (`scripts/predeploy.mjs`).

### 1. Import the repository into Vercel

In Vercel, choose **Add New**, then **Project**, and import `codybromell25-del/reformedteachertraining`. The defaults are right.

### 2. Add the Neon database

In the Vercel project, open **Storage**, choose **Create Database**, then **Neon**, and pick the **Free** plan and a **London** region. Connect it to the project for all environments. Vercel then sets `DATABASE_URL` and `DATABASE_URL_UNPOOLED` itself.

Neon's free plan sleeps a database after a few minutes idle and wakes it on the next visit, so a quiet waitlist never gets switched off.

### 3. Add the remaining settings

In the project's **Settings**, then **Environment Variables**, add these. No signing key is needed: without `AUTH_SECRET`, the app derives one from the database connection, which Vercel keeps secret.

| Name | Value |
|---|---|
| `SITE_URL` | The live address, for example `https://reformedteachertraining.vercel.app` |
| `INITIAL_ADMIN_NAME` | Your name |
| `INITIAL_ADMIN_EMAIL` | The email you'll sign in with |
| `INITIAL_ADMIN_PASSWORD` | A password of at least 10 characters |

Redeploy. The build creates your admin login the first time. Sign in at `/login`, then delete `INITIAL_ADMIN_PASSWORD` in Vercel. Add other staff from the admin's Team page.

### Before launch

- Fill in the contact email and Instagram link in `src/lib/site.ts`. They are hidden while empty.
- Read the privacy page and the line under the form, and adjust the wording if needed.
- Point a domain at Vercel and set `SITE_URL` to it.

## Work on it locally

A local stand-in database runs in the project folder. No Neon account needed.

```bash
npm run db:local
```

Then, in a second terminal, point `.env` at it, apply the migration, create a login and start the site on port 3010:

```bash
npm run db:migrate && npm run admin:create -- "Test Admin" admin@reformed.test && npm run dev
```

The local `.env` uses `postgresql://postgres:postgres@127.0.0.1:54329/postgres?sslmode=disable&connection_limit=1&pgbouncer=true` for both `DATABASE_URL` and `DATABASE_URL_UNPOOLED`.

## Notes

- Tailwind is pinned to 4.3.3. Newer releases need Node 20.19 or later to build, and this machine runs Node 20.10.
- The hero texture is `public/textures/slats.jpg` and the studio photos are in `public/photos/`. Replace them with files of the same name to swap them.
- The neon glow fades in and out over five seconds. It holds still for visitors who have reduced motion switched on.
