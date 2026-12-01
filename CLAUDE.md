@AGENTS.md

# Jobs in NigerMx

Mobile-first job board for Niger State, Nigeria (25 LGAs). Owner and developer: Moses.
Full plan: "Jobs in NigerMx — Build Walkthrough" (Claude doc). Designs: the 36-screen design canvas.

## Stack
Next.js 16 App Router + TypeScript, Tailwind v4, Supabase (Postgres, Auth, Storage, RLS, pg_cron),
Zod (forms use server actions + useActionState, no React Hook Form), Resend (plain fetch), Vercel.

Next.js 16 notes: middleware is now `src/proxy.ts` (export `proxy`); `params` and `searchParams`
are Promises; `PageProps<"/route">` and `LayoutProps` are global types. Check `node_modules/next/dist/docs/` first.

## Rules
- Server components by default; client components only when needed.
- All DB changes go in `supabase/migrations`; never edit the remote DB by hand.
- Every table has RLS on. `src/lib/supabase/admin.ts` (secret key) is server-only and used
  only after checking `is_admin()` or ownership.
- Employers cannot publish, feature, verify or add credits; those go through admin server actions.
- Validate every form with a Zod schema in `src/lib/validations`, shared by client and server.
- Mobile first: design at 360px, tap targets 44px, keep JS small.
- Money: salaries in whole Naira; prices and payments in kobo (integers).
- Brand: navy #0F2A44, blue #1F5FBF, amber #F5B301; Space Grotesk headings, Inter body.
  Tokens live in `src/app/globals.css`. Do not copy Jobinabuja's UI.

## Roles
seeker, employer, admin (checked with `private.is_admin()` in SQL). Sign-up can never create an admin.
Helper functions live in the `private` schema (not exposed by the API). New SECURITY DEFINER
functions go there too; run Supabase's security advisor after each migration.

## Where things are
- `src/app/actions/*` server actions (auth, seeker, employer, admin). Every action re-checks the role.
- `src/lib/publishing.ts` publishing rules: credits, free first post, 30-day expiry.
- `src/lib/queries.ts` cached public reads ("use cache"); call `revalidateTag("jobs", "max")` after job changes.
- `src/components/forms/*` client forms; `src/components/form.tsx` ActionForm + SubmitButton.
- `src/lib/database.types.ts` generated types; regenerate after each migration.
- Pages that read cookies must sit inside `<Suspense>` (cache components are on).
- Identity comes from `getUser()` in `src/lib/auth.ts` (local `getClaims()` check, no network). Don't call `supabase.auth.getUser()` per request.
- Links into signed-in areas use `prefetch={false}`; prefetching them runs their queries.
- Production runs in Vercel `dub1` (Dublin), next to Supabase `eu-west-1`.

## Current phase
Phases 0–5 built. Supabase project `jobs-in-nigermx` (ref hitccompkdwwxhfyeing, eu-west-1) has all migrations,
seed data and three starter tips. Next: Phase 6 (deploy to Vercel, Supabase auth URLs and Resend SMTP,
Playwright end-to-end tests, test on a low-end Android phone), then v1.1 (Paystack, SMS/WhatsApp alerts).
