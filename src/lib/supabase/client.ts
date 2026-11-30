import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/lib/database.types";
import { supabaseKey, supabaseUrl } from "./env";

/** Supabase client for client components. Row-level security applies. */
export function createClient() {
  return createBrowserClient<Database>(supabaseUrl, supabaseKey);
}
