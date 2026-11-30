import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { supabaseKey, supabaseUrl } from "./env";

/** Cookie-less client for public data (published jobs, LGAs, categories).
 *  Runs as the anonymous role, so RLS only returns what any visitor may see.
 *  Safe to use inside "use cache" functions because it reads no request data. */
export function createPublicClient() {
  return createSupabaseClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
