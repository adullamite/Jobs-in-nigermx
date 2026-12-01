"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { fail, done, needLogin, fieldErrors, formObject, type ActionState } from "@/lib/action-state";
import { alertsSchema, applySchema, reportSchema, seekerProfileSchema } from "@/lib/validations";
import { getProfile } from "@/lib/auth";
import { CV_TYPES, MAX_CV_BYTES } from "@/lib/site";
import { adminEmail, sendEmail, url } from "@/lib/email";

async function seekerOrFail() {
  const profile = await getProfile();
  if (!profile) return { error: needLogin() } as const;
  if (profile.role !== "seeker") return { error: fail("Only job seeker accounts can do this.") } as const;
  return { profile } as const;
}

/** Uploads a CV to cvs/<user id>/… and returns the path, or an error message. */
async function uploadCv(userId: string, file: File): Promise<{ path?: string; error?: string }> {
  if (!CV_TYPES.includes(file.type)) return { error: "Upload your CV as a PDF or Word (.docx) file." };
  if (file.size > MAX_CV_BYTES) return { error: "Your CV must be 2 MB or smaller." };
  const ext = file.type === "application/pdf" ? "pdf" : "docx";
  const path = `${userId}/cv-${Date.now()}.${ext}`;
  const supabase = await createClient();
  const { error } = await supabase.storage.from("cvs").upload(path, file, { contentType: file.type, upsert: false });
  return error ? { error: "Could not upload your CV. Please try again." } : { path };
}

function cvFile(fd: FormData): File | null {
  const f = fd.get("cv");
  return f instanceof File && f.size > 0 ? f : null;
}

export async function saveSeekerProfile(_: ActionState, fd: FormData): Promise<ActionState> {
  const who = await seekerOrFail();
  if (who.error) return who.error;
  const parsed = seekerProfileSchema.safeParse(formObject(fd));
  if (!parsed.success) return fail("Please fix the highlighted fields.", fieldErrors(parsed.error));
  const { full_name, phone, lga_id, headline, bio, skills } = parsed.data;
  const userId = who.profile.id;

  let cv_path: string | undefined;
  const file = cvFile(fd);
  if (file) {
    const up = await uploadCv(userId, file);
    if (up.error) return fail(up.error, { cv: up.error });
    cv_path = up.path;
  }

  const supabase = await createClient();
  const p = await supabase.from("profiles").update({ full_name, phone, lga_id }).eq("id", userId);
  if (p.error) return fail("Could not save your details.");
  const s = await supabase.from("seeker_profiles").upsert({
    user_id: userId,
    headline,
    bio,
    skills,
    ...(cv_path ? { cv_path } : {}),
    updated_at: new Date().toISOString(),
  });
  if (s.error) return fail("Could not save your profile.");

  revalidatePath("/dashboard", "layout");
  if (formObject(fd).onboarding === "1") redirect("/dashboard?welcome=1");
  return done(file ? "Profile and CV saved." : "Profile saved.", { href: "/jobs", label: "Find jobs" });
}

export async function saveAlerts(_: ActionState, fd: FormData): Promise<ActionState> {
  const who = await seekerOrFail();
  if (who.error) return who.error;
  const parsed = alertsSchema.safeParse(formObject(fd));
  if (!parsed.success) return fail("Something went wrong.");
  const lgaIds = fd
    .getAll("lga_ids")
    .map((v) => Number(v))
    .filter((n) => Number.isInteger(n) && n > 0 && n < 100)
    .slice(0, 25);
  const supabase = await createClient();
  const { error } = await supabase.from("seeker_profiles").upsert({
    user_id: who.profile.id,
    alerts_opt_in: parsed.data.alerts_opt_in,
    preferred_lga_ids: lgaIds,
    updated_at: new Date().toISOString(),
  });
  if (error) return fail("Could not save your alerts.");
  revalidatePath("/dashboard/alerts");
  return done(parsed.data.alerts_opt_in ? "Alerts saved. We'll email you new matching jobs." : "Email alerts turned off.", { href: "/jobs", label: "Browse jobs now" });
}

export async function applyToJob(_: ActionState, fd: FormData): Promise<ActionState> {
  const who = await seekerOrFail();
  if (who.error) return who.error;
  const parsed = applySchema.safeParse(formObject(fd));
  if (!parsed.success) return fail("Please fix the highlighted fields.", fieldErrors(parsed.error));
  const { job_id, cover_note } = parsed.data;
  const userId = who.profile.id;
  const supabase = await createClient();

  // Use a newly uploaded CV, otherwise the one on the profile.
  let cv_path: string | null = null;
  const file = cvFile(fd);
  if (file) {
    const up = await uploadCv(userId, file);
    if (up.error) return fail(up.error, { cv: up.error });
    cv_path = up.path!;
    await supabase.from("seeker_profiles").upsert({ user_id: userId, cv_path, updated_at: new Date().toISOString() });
  } else {
    const { data } = await supabase.from("seeker_profiles").select("cv_path").eq("user_id", userId).maybeSingle();
    cv_path = data?.cv_path ?? null;
  }
  if (!cv_path) return fail("Add your CV to apply.", { cv: "Upload your CV (PDF or Word, up to 2 MB)." });

  const { error } = await supabase.from("applications").insert({ job_id, seeker_id: userId, cover_note, cv_path });
  if (error) {
    if (error.code === "23505") return fail("You've already applied for this job.");
    return fail("This job isn't taking applications here any more.");
  }

  // Emails never block the application.
  const admin = createAdminClient();
  const { data: job } = await admin
    .from("jobs")
    .select("id, title, slug, company:companies(name, email, owner:profiles!companies_owner_id_fkey(email))")
    .eq("id", job_id)
    .single();
  if (job?.company) {
    const name = who.profile.full_name ?? "A job seeker";
    await sendEmail({
      to: job.company.email ?? job.company.owner?.email,
      subject: `New applicant for ${job.title}`,
      heading: `${name} applied for ${job.title}`,
      body: ["Open your applicant list to read their CV and update their status."],
      cta: { label: "See applicants", url: url(`/employer/jobs/${job.id}/applicants`) },
    });
    await sendEmail({
      to: who.profile.email,
      subject: `Application sent: ${job.title}`,
      heading: "Your application was sent",
      body: [
        `${job.company.name} has your application for ${job.title}.`,
        "You'll see their response in your dashboard. We'll also email you when your status changes.",
      ],
      cta: { label: "Track your applications", url: url("/dashboard") },
    });
  }
  revalidatePath("/dashboard");
  redirect(`/dashboard?applied=${encodeURIComponent(job?.title ?? "the job")}`);
}

export async function withdrawApplication(fd: FormData) {
  const who = await seekerOrFail();
  if (who.error) return;
  const id = String(fd.get("application_id") ?? "");
  // Seekers can't update applications through RLS, so check ownership then use the service role.
  const supabase = await createClient();
  const { data } = await supabase.from("applications").select("id").eq("id", id).eq("seeker_id", who.profile.id).maybeSingle();
  if (!data) return;
  await createAdminClient().from("applications").update({ status: "withdrawn" }).eq("id", id);
  revalidatePath("/dashboard");
}

export async function toggleSave(fd: FormData) {
  const profile = await getProfile();
  const jobId = String(fd.get("job_id") ?? "");
  const slug = String(fd.get("slug") ?? "");
  if (!profile) redirect(`/login?next=/jobs/${encodeURIComponent(slug)}`);
  if (profile.role !== "seeker") return;
  const supabase = await createClient();
  if (fd.get("saved") === "1") {
    await supabase.from("saved_jobs").delete().eq("seeker_id", profile.id).eq("job_id", jobId);
  } else {
    await supabase.from("saved_jobs").insert({ seeker_id: profile.id, job_id: jobId });
  }
  revalidatePath(`/jobs/${slug}`);
  revalidatePath("/dashboard/saved");
}

const REASONS: Record<string, string> = {
  asks_for_money: "Asks for money",
  fake_or_misleading: "Fake or misleading",
  offensive: "Offensive",
  already_filled: "Already filled",
  other: "Other",
};

export async function reportJob(_: ActionState, fd: FormData): Promise<ActionState> {
  const profile = await getProfile();
  if (!profile) return needLogin();
  const parsed = reportSchema.safeParse(formObject(fd));
  if (!parsed.success) return fail("Choose a reason.", fieldErrors(parsed.error));
  const { job_id, reason, details } = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase
    .from("reports")
    .insert({ job_id, reporter_id: profile.id, reason: [REASONS[reason], details].filter(Boolean).join(": ") });
  if (error?.code === "23505") return done("You've already reported this job. Thank you.");
  if (error) return fail("Could not send your report.");

  const { data: job } = await createAdminClient().from("jobs").select("title, report_count, status").eq("id", job_id).single();
  if (job && job.report_count >= 3) {
    await sendEmail({
      to: adminEmail(),
      subject: `Job taken down after ${job.report_count} reports: ${job.title}`,
      heading: "A job was reported 3 times",
      body: [`"${job.title}" is hidden until you review it.`],
      cta: { label: "Review reports", url: url("/admin/reports") },
    });
  }
  return done("Thank you. We'll review this job. If someone asked you for money, don't pay.", { href: "/jobs", label: "Back to jobs" });
}

export async function deleteAccount(_: ActionState, fd: FormData): Promise<ActionState> {
  const profile = await getProfile();
  if (!profile) return needLogin();
  if (profile.role === "admin") return fail("Admin accounts can't be deleted here.");
  if (String(fd.get("confirm") ?? "").trim().toUpperCase() !== "DELETE")
    return fail("Type DELETE to confirm.", { confirm: "Type DELETE to confirm" });

  const admin = createAdminClient();
  // Remove stored files first: CVs, logos and receipts live under the user's folder.
  for (const bucket of ["cvs", "logos", "receipts"]) {
    const { data: files } = await admin.storage.from(bucket).list(profile.id, { limit: 1000 });
    if (files?.length) await admin.storage.from(bucket).remove(files.map((f) => `${profile.id}/${f.name}`));
  }
  const { error } = await admin.auth.admin.deleteUser(profile.id);
  if (error) return fail("Could not delete your account. Contact support.");
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/?deleted=1");
}
