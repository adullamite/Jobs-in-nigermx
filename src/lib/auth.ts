import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createClient } from "./supabase/server";
import { hasSupabase } from "./supabase/env";
import type { Tables } from "./database.types";

export type Profile = Tables<"profiles">;

/** The signed-in user, verified with Supabase Auth. Cached for one request. */
export const getUser = cache(async () => {
  await cookies(); // always request-time, even before Supabase is configured
  if (!hasSupabase) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
});

export const getProfile = cache(async (): Promise<Profile | null> => {
  const user = await getUser();
  if (!user) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  return data;
});

/** Redirects to log in (or to the right area) unless the user has one of the roles. */
export async function requireRole(roles: Profile["role"][], next = "/") {
  const profile = await getProfile();
  if (!profile) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (!roles.includes(profile.role)) redirect(`/no-access?need=${roles[0]}`);
  return profile;
}

export const requireSeeker = (next = "/dashboard") => requireRole(["seeker"], next);
export const requireEmployer = (next = "/employer") => requireRole(["employer"], next);
export const requireAdmin = (next = "/admin") => requireRole(["admin"], next);

export function homeFor(role: Profile["role"]) {
  return role === "admin" ? "/admin" : role === "employer" ? "/employer" : "/dashboard";
}

/** Only allow same-site relative redirects. */
export function safeNext(next: unknown, fallback = "/") {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}
