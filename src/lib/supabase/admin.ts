import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { supabaseUrl } from "./env";
import type { Database } from "@/lib/database.types";

/** Bypasses row-level security. Use ONLY in server actions, and only after
 *  checking the caller is an admin (is_admin()) or owns the record.
 *  Used for: publishing jobs, confirming payments, adding credits, signed CV links. */
export function createAdminClient() {
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!secret) throw new Error("SUPABASE_SECRET_KEY is not set");
  return createSupabaseClient<Database>(supabaseUrl, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
