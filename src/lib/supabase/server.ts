import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "@/lib/database.types";
import { SETUP_MESSAGE, hasSupabase, supabaseKey, supabaseUrl } from "./env";

/** Supabase client for server components, server actions and route handlers.
 *  Runs as the signed-in user, so row-level security applies. */
export async function createClient() {
  const cookieStore = await cookies(); // read first so the caller is always request-time
  if (!hasSupabase) throw new Error(SETUP_MESSAGE);
  return createServerClient<Database>(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Called from a server component: cookies are read-only there.
          // The proxy refreshes the session instead.
        }
      },
    },
  });
}
