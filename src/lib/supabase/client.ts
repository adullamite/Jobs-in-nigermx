import { createBrowserClient } from "@supabase/ssr";
import { supabaseKey, supabaseUrl } from "./env";

/** Supabase client for client components. Row-level security applies. */
export function createClient() {
  return createBrowserClient(supabaseUrl, supabaseKey);
}
