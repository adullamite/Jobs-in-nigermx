# Jobs in NigerMx

Verified jobs across all 25 LGAs of Niger State, Nigeria. Built by Moses.

## Run it locally

```bash
npm install
cp .env.example .env.local   # fill in the values (see below)
npm run dev                  # http://localhost:3000
```

Without Supabase keys the site still runs and shows empty states.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run typecheck` | Route types + TypeScript |
| `npm test` | Unit tests (Vitest) |

## Environment variables

See `.env.example`. The important ones:

- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: from Supabase → Project Settings → API Keys.
- `SUPABASE_SECRET_KEY`: the **secret** key. Server only. Needed for admin actions, applying (employer emails), billing and CV links.
- `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_EMAIL`: emails. Without a key, emails are skipped and printed in the server log.
- `NEXT_PUBLIC_BANK_*`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_CONTACT_EMAIL`: shown to employers and on the help page.
- `CRON_SECRET`: protects the daily job (`/api/cron/daily`).

## Supabase setup (one time)

The project `jobs-in-nigermx` already has every migration and the seed applied. For a fresh project:

```bash
npx supabase login
npx supabase link --project-ref <ref>
npx supabase db push     # applies supabase/migrations (enable pg_cron first: Database → Extensions)
# then run supabase/seed.sql once in the SQL editor
```

In the Supabase dashboard:

1. **Authentication → URL Configuration**: set Site URL to your live domain, and add redirect URLs
   `http://localhost:3000/auth/confirm` and `https://<your-domain>/auth/confirm`.
2. **Authentication → Sign In / Providers → Email**: keep "Confirm email" on.
3. **Authentication → Emails → SMTP**: add Resend as custom SMTP before launch (the built-in sender is rate-limited).

Make yourself admin after signing up:

```sql
update profiles set role = 'admin' where email = 'you@example.com';
```

## Deploy (Vercel)

1. Import the GitHub repo in Vercel.
2. Add all variables from `.env.example` for Production (and Preview if you want).
3. Deploy. `vercel.json` schedules `/api/cron/daily` at 06:00 UTC (07:00 in Nigeria): expiry reminders and job-alert emails.

## What's built

- **Seekers**: sign up, onboarding, profile and CV (private storage), apply with a note, saved jobs, application tracker,
  withdraw, job alerts by LGA, data download, account deletion.
- **Jobs**: search with filters (LGA, sector, type, work mode, date, salary, government), 25 LGA pages, 13 sector pages,
  government vacancies, company pages, similar jobs, WhatsApp share, report job, Google for Jobs data.
- **Employers**: business verification, post/edit/close/renew jobs, scam-word check, auto-publish after 3 approved jobs,
  applicants with CV links, statuses (emails the seeker) and private notes, billing by bank transfer with receipts.
- **Admin**: verify businesses, review/feature/take down jobs, confirm payments, set plan prices, grant credits,
  reports queue, suspend users, write career tips, audit log, failed-email log.
- **Rules in the database**: row-level security on every table, employers can't publish/feature/verify themselves,
  edits to live jobs go back to review, 3 reports hide a job, adverts expire nightly.
- SEO: sitemap, robots, per-page titles, JobPosting structured data. PWA manifest. Vercel Analytics.

## Not yet

- End-to-end tests (Playwright) against a staging Supabase project.
- Paystack checkout, SMS/WhatsApp alerts (v1.1 in the walkthrough).

See `CLAUDE.md` for project rules.
