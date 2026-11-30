# Jobs in NigerMx

Verified jobs across all 25 LGAs of Niger State, Nigeria. Built by Moses.

## Run it locally

```bash
npm install
cp .env.example .env.local   # fill in your Supabase URL and keys
npm run dev                  # http://localhost:3000
```

Without `.env.local` the site still runs and shows empty states.

## Database

Migrations live in `supabase/migrations`, seed data (LGAs, categories) in `supabase/seed.sql`.

```bash
npx supabase login
npx supabase link --project-ref <your-project-ref>
npx supabase db push          # applies migrations
# then run supabase/seed.sql once in the SQL editor
```

Enable the `pg_cron` extension (Database > Extensions) before pushing the cron migration.

To make yourself admin after signing up, run in the SQL editor:

```sql
update profiles set role = 'admin' where id = (select id from auth.users where email = 'you@example.com');
```

## What's built

- Home page with live counts, search by title / LGA / sector, latest jobs
- Job search with filters (type, salary shown), sorting and pagination
- Job detail with Google for Jobs structured data and a "never pay to apply" warning
- Full schema with row-level security, storage buckets and nightly job expiry

See `CLAUDE.md` for project rules and the current phase.
