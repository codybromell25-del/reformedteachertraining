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

Stack: Next.js 16, Prisma 6 with real migrations, Postgres on Supabase, Auth.js (NextAuth v5) email-and-password login, Tailwind 4. Brand fonts League Spartan and Sanchez, colours from the brand guide.

**Waitlist rules.** Picking "Not sure yet" opens an optional box for them to describe what they want; it is saved, shown in the admin and included in the CSV. Joining twice with the same email updates the first entry instead of adding a duplicate. A hidden field and a minimum fill time quietly drop bot signups. Emails are stored lower-case.

**Admin rules.** Every admin page and action re-checks the person against the database, so removing someone from the team locks them out at once. The CSV escapes cells that a spreadsheet would treat as formulas.

## Go live

### 1. Create the Supabase project

Use a **new Supabase login**, ideally signed up with the studio's own email. The free plan allows two running projects per login, and your current login already has two running in the Würth organization.

1. Sign up at supabase.com and create an organization called Reformed, on the Free plan.
2. Create a project called `reformed-education` in the **London** region. Save the database password in a password manager.
3. Open **Connect**, then copy the **Transaction pooler** and **Session pooler** connection strings.
4. Optional but recommended: in Project Settings, turn off the **Data API**. This site never uses it, and the tables already have row-level security switched on.

Free Supabase projects pause after a week with no database activity. A quiet waitlist can hit that, and paused projects reject signups. Either check in weekly or move the organization to the Pro plan before launch.

### 2. Connect and set up the database

Copy `.env.example` to `.env` and fill it in. Then, from this folder:

```bash
npm install
```

```bash
npm run db:migrate
```

```bash
npm run admin:create -- "Your Name" you@example.com
```

The last command prints a temporary password once. Sign in at `/login` and change it under Account.

### 3. Host it on Vercel

Create a new Vercel project from this folder or its Git repository. Add these environment variables: `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, and `SITE_URL`. The site runs in Vercel's London region, next to the database.

### Before launch

- Fill in the contact email and Instagram link in `src/lib/site.ts`. They are hidden while empty.
- Read the privacy page and the line under the form, and adjust the wording if needed.
- Point the domain at Vercel and set `SITE_URL` to it.

## Work on it locally

A local stand-in database runs in the project folder. No Supabase needed.

```bash
npm run db:local
```

Then, in a second terminal, point `.env` at it, apply the migration, create a login and start the site on port 3010:

```bash
npm run db:migrate && npm run admin:create -- "Test Admin" admin@reformed.test && npm run dev
```

The local `.env` uses `postgresql://postgres:postgres@127.0.0.1:54329/postgres?sslmode=disable&connection_limit=1&pgbouncer=true` for both database strings.

## Notes

- Tailwind is pinned to 4.3.3. Newer releases need Node 20.19 or later to build, and this machine runs Node 20.10.
- The hero texture is `public/textures/slats.jpg` and the studio photos are in `public/photos/`. Replace them with files of the same name to swap them.
- The neon glow fades in and out over five seconds. It holds still for visitors who have reduced motion switched on.
