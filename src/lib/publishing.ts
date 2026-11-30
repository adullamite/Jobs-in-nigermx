import "server-only";
import { revalidateTag } from "next/cache";
import { createAdminClient } from "./supabase/admin";
import { JOB_LIFETIME_DAYS } from "./site";
import { sendEmail, url } from "./email";
import { formatDate } from "./format";

type Admin = ReturnType<typeof createAdminClient>;

export async function creditBalance(companyId: string, db: Admin = createAdminClient()): Promise<number> {
  const { data } = await db.from("credit_ledger").select("change").eq("company_id", companyId);
  return (data ?? []).reduce((sum, r) => sum + r.change, 0);
}

/** True until the company's free first post has been used. */
export async function hasFreePost(companyId: string, db: Admin = createAdminClient()): Promise<boolean> {
  const { count } = await db
    .from("credit_ledger")
    .select("id", { count: "exact", head: true })
    .eq("company_id", companyId)
    .eq("reason", "first_free");
  return (count ?? 0) === 0;
}

/** Live for 30 days, or until the end of the deadline day if that comes first. */
export function expiryFor(deadline: string | null, from = new Date()): string {
  const max = new Date(from.getTime() + JOB_LIFETIME_DAYS * 86400000);
  if (!deadline) return max.toISOString();
  const end = new Date(`${deadline}T23:59:59+01:00`);
  return (end < max ? end : max).toISOString();
}

export type PublishResult = { ok: true; free: boolean } | { ok: false; reason: string };

/** Publishes a job and charges one credit (or uses the free first post).
 *  Call only after checking the caller is an admin, or the owner when auto-publish applies. */
export async function publishJob(jobId: string, actorId: string | null, mode: "publish" | "renew" = "publish"): Promise<PublishResult> {
  const db = createAdminClient();
  const { data: job } = await db
    .from("jobs")
    .select("id, title, slug, deadline, status, company:companies(id, name, owner_id, verification_status)")
    .eq("id", jobId)
    .maybeSingle();
  if (!job || !job.company) return { ok: false, reason: "Job not found" };
  if (job.company.verification_status !== "verified")
    return { ok: false, reason: "The business must be verified before its jobs can go live" };
  if (job.status === "published") return { ok: false, reason: "This job is already live" };
  if (job.deadline && new Date(`${job.deadline}T23:59:59+01:00`) < new Date())
    return { ok: false, reason: "The application deadline has passed. Change it first." };

  const companyId = job.company.id;
  const free = mode === "publish" && (await hasFreePost(companyId, db));
  if (!free && (await creditBalance(companyId, db)) < 1)
    return { ok: false, reason: "No job credits left. Buy a plan on the billing page." };

  const { error: ledgerError } = await db.from("credit_ledger").insert({
    company_id: companyId,
    change: free ? 0 : -1,
    reason: free ? "first_free" : mode,
    job_id: jobId,
  });
  if (ledgerError) return { ok: false, reason: ledgerError.message };

  const expires = expiryFor(job.deadline);
  const { error } = await db
    .from("jobs")
    .update({ status: "published", published_at: new Date().toISOString(), expires_at: expires })
    .eq("id", jobId);
  if (error) {
    // Give the credit back if the job could not be published.
    await db.from("credit_ledger").insert({ company_id: companyId, change: free ? 0 : 1, reason: "refund", job_id: jobId });
    return { ok: false, reason: error.message };
  }

  await db.from("audit_log").insert({
    actor_id: actorId,
    action: mode === "renew" ? "job.renew" : "job.publish",
    target_table: "jobs",
    target_id: jobId,
    details: { free },
  });
  revalidateTag("jobs", "max");
  revalidateTag(`job:${job.slug}`, "max");

  const { data: owner } = await db.from("profiles").select("email, full_name").eq("id", job.company.owner_id).maybeSingle();
  await sendEmail({
    to: owner?.email,
    subject: `Your job "${job.title}" is live`,
    heading: "Your job is live",
    body: [
      `"${job.title}" is now live on Jobs in NigerMx.`,
      `It stays up until ${formatDate(expires)}. You'll get an email when people apply.`,
      free ? "This was your free first post." : "One job credit was used.",
    ],
    cta: { label: "View the job", url: url(`/jobs/${job.slug}`) },
  });
  return { ok: true, free };
}

export async function audit(actorId: string | null, action: string, targetTable: string, targetId: string, details?: Record<string, unknown>) {
  await createAdminClient()
    .from("audit_log")
    .insert({ actor_id: actorId, action, target_table: targetTable, target_id: targetId, details: (details ?? null) as never });
}
