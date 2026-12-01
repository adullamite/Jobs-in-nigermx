export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
// Accept Supabase's older key name too, since many guides still use it.
export const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** False until .env.local is filled in. Pages show an empty state instead of crashing. */
export const hasSupabase = Boolean(supabaseUrl && supabaseKey);

export const SETUP_MESSAGE =
  "The site isn't connected to its database. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY " +
  "to .env.local in the project folder, then stop and restart `npm run dev`.";
