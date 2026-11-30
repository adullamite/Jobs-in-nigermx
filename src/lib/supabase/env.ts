export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** False until .env.local is filled in. Pages show an empty state instead of crashing. */
export const hasSupabase = Boolean(supabaseUrl && supabaseKey);
