"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SETUP_MESSAGE, hasSupabase } from "@/lib/supabase/env";
import { fail, done, fieldErrors, formObject, type ActionState } from "@/lib/action-state";
import { emailOnlySchema, loginSchema, newPasswordSchema, signUpSchema } from "@/lib/validations";
import { homeFor, safeNext } from "@/lib/auth";
import { SITE_URL } from "@/lib/site";

export async function signUp(_: ActionState, fd: FormData): Promise<ActionState> {
  if (!hasSupabase) return fail(SETUP_MESSAGE);
  const parsed = signUpSchema.safeParse(formObject(fd));
  if (!parsed.success) return fail("Please fix the highlighted fields.", fieldErrors(parsed.error));
  const { email, password, full_name, role } = parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name, role },
      emailRedirectTo: `${SITE_URL}/auth/confirm?next=/onboarding`,
    },
  });
  // Same reply whether or not the email is already registered, so the form can't be used to find accounts.
  if (error && !/registered|already/i.test(error.message)) return fail("We couldn't create your account. Please try again.");
  if (error) return done(`Check ${email} for a link to finish signing up. If you already have an account, log in instead.`);
  // With email confirmation on, there is no session yet.
  if (!data.session) return done(`Check ${email} for a link to finish signing up. If you already have an account, log in instead.`);
  redirect("/onboarding");
}

export async function logIn(_: ActionState, fd: FormData): Promise<ActionState> {
  if (!hasSupabase) return fail(SETUP_MESSAGE);
  const raw = formObject(fd);
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) return fail("Please fix the highlighted fields.", fieldErrors(parsed.error));

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    if (error.message.toLowerCase().includes("confirm")) return fail("Confirm your email first. Check your inbox for the link.");
    if (error.message.toLowerCase().includes("banned")) return fail("This account has been suspended. Contact support.");
    return fail("Wrong email or password.");
  }
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
  redirect(safeNext(raw.next, homeFor(profile?.role ?? "seeker")));
}

export async function sendMagicLink(_: ActionState, fd: FormData): Promise<ActionState> {
  if (!hasSupabase) return fail(SETUP_MESSAGE);
  const parsed = emailOnlySchema.safeParse(formObject(fd));
  if (!parsed.success) return fail("Enter a valid email.", fieldErrors(parsed.error));
  const supabase = await createClient();
  await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: { shouldCreateUser: false, emailRedirectTo: `${SITE_URL}/auth/confirm?next=/account` },
  });
  // Same message either way, so the form can't be used to check who has an account.
  return done(`If ${parsed.data.email} has an account, a login link is on its way.`);
}

export async function requestPasswordReset(_: ActionState, fd: FormData): Promise<ActionState> {
  if (!hasSupabase) return fail(SETUP_MESSAGE);
  const parsed = emailOnlySchema.safeParse(formObject(fd));
  if (!parsed.success) return fail("Enter a valid email.", fieldErrors(parsed.error));
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${SITE_URL}/auth/confirm?next=/update-password`,
  });
  return done(`If ${parsed.data.email} has an account, we've sent a reset link.`);
}

export async function updatePassword(_: ActionState, fd: FormData): Promise<ActionState> {
  if (!hasSupabase) return fail(SETUP_MESSAGE);
  const parsed = newPasswordSchema.safeParse(formObject(fd));
  if (!parsed.success) return fail("Please fix the highlighted fields.", fieldErrors(parsed.error));
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return fail(error.message);
  return done("Password updated.");
}

export async function logOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
