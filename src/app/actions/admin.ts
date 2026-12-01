"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { fail, done, needLogin, fieldErrors, formObject, type ActionState } from "@/lib/action-state";
import { getProfile } from "@/lib/auth";
import { audit, creditBalance, publishJob } from "@/lib/publishing";
import { grantCreditsSchema, planPriceSchema, rejectSchema, tipSchema } from "@/lib/validations";
import { sendEmail, url } from "@/lib/email";
import { FEATURE_DAYS } from "@/lib/site";
import { formatNaira } from "@/lib/format";
import { uniqueSlug } from "@/lib/slug";

/** Every admin action checks the role again on the server. */
async function adminOrFail() {
  const profile = await getProfile();
  if (!profile) return { error: needLogin() } as const;
  if (profile.role !== "admin") return { error: fail("Admins only.") } as const;
  return { profile, db: createAdminClient() } as const;
}

async function ownerEmail(db: ReturnType<typeof createAdminClient>, companyId: string) {
  const { data } = await db.from("companies").select("name, email, owner:profiles!companies_owner_id_fkey(email)").eq("id", companyId).maybeSingle();
  return { name: data?.name ?? "", email: data?.owner?.email ?? data?.email ?? null };
}

// ---------------- Companies ----------------

export async function verifyCompany(fd: FormData) {
  const a = await adminOrFail();
  if (a.error) return;
  const id = String(fd.get("id"));
  const { data } = await a.db
    .from("companies")
    .update({ verification_status: "verified", verified_at: new Date().toISOString(), rejection_reason: null })
    .eq("id", id)
    .select("slug")
    .single();
  await audit(a.profile.id, "company.verify", "companies", id);
  const owner = await ownerEmail(a.db, id);
  await sendEmail({
    to: owner.email,
    subject: `${owner.name} is verified`,
    heading: "Your business is verified",
    body: ["You can now publish jobs. Your first job post is free.", "Jobs you already submitted will go live once we've reviewed them."],
    cta: { label: "Post a job", url: url("/employer/jobs/new") },
  });
  if (data) revalidateTag(`company:${data.slug}`, "max");
  revalidateTag("jobs", "max");
  revalidatePath("/admin", "layout");
}

export async function rejectCompany(_: ActionState, fd: FormData): Promise<ActionState> {
  const a = await adminOrFail();
  if (a.error) return a.error;
  const parsed = rejectSchema.safeParse(formObject(fd));
  if (!parsed.success) return fail("Give a reason.", fieldErrors(parsed.error));
  const { id, reason } = parsed.data;
  await a.db.from("companies").update({ verification_status: "rejected", rejection_reason: reason }).eq("id", id);
  await audit(a.profile.id, "company.reject", "companies", id, { reason });
  const owner = await ownerEmail(a.db, id);
  await sendEmail({
    to: owner.email,
    subject: `We couldn't verify ${owner.name}`,
    heading: "We couldn't verify your business yet",
    body: [`Reason: ${reason}`, "Update your business details and we'll check again."],
    cta: { label: "Update details", url: url("/employer/company") },
  });
  revalidatePath("/admin", "layout");
  return done("Rejected and the employer was emailed.");
}

// ---------------- Jobs ----------------

export async function approveJob(_: ActionState, fd: FormData): Promise<ActionState> {
  const a = await adminOrFail();
  if (a.error) return a.error;
  const result = await publishJob(String(fd.get("id")), a.profile.id);
  revalidatePath("/admin", "layout");
  return result.ok ? done(result.free ? "Published (free first post)." : "Published (1 credit used).") : fail(result.reason);
}

export async function rejectJob(_: ActionState, fd: FormData): Promise<ActionState> {
  const a = await adminOrFail();
  if (a.error) return a.error;
  const parsed = rejectSchema.safeParse(formObject(fd));
  if (!parsed.success) return fail("Give a reason.", fieldErrors(parsed.error));
  const { id, reason } = parsed.data;
  const { data: job } = await a.db.from("jobs").update({ status: "rejected" }).eq("id", id).select("id, title, slug, company_id").single();
  await audit(a.profile.id, "job.reject", "jobs", id, { reason });
  if (job) {
    const owner = await ownerEmail(a.db, job.company_id);
    await sendEmail({
      to: owner.email,
      subject: `Your job "${job.title}" needs changes`,
      heading: "Your job wasn't approved",
      body: [`Reason: ${reason}`, "Post it again with the changes and we'll review it quickly."],
      cta: { label: "Post a job", url: url("/employer/jobs/new") },
    });
    revalidateTag(`job:${job.slug}`, "max");
  }
  revalidateTag("jobs", "max");
  revalidatePath("/admin", "layout");
  return done("Rejected and the employer was emailed.");
}

export async function toggleFeatured(fd: FormData) {
  const a = await adminOrFail();
  if (a.error) return;
  const id = String(fd.get("id"));
  const on = fd.get("on") === "1";
  const { data } = await a.db
    .from("jobs")
    .update({ is_featured: on, featured_until: on ? new Date(Date.now() + FEATURE_DAYS * 86400000).toISOString() : null })
    .eq("id", id)
    .select("slug")
    .single();
  await audit(a.profile.id, on ? "job.feature" : "job.unfeature", "jobs", id);
  if (data) revalidateTag(`job:${data.slug}`, "max");
  revalidateTag("jobs", "max");
  revalidatePath("/admin", "layout");
}

export async function toggleGovernment(fd: FormData) {
  const a = await adminOrFail();
  if (a.error) return;
  const id = String(fd.get("id"));
  const on = fd.get("on") === "1";
  const { data } = await a.db.from("jobs").update({ is_government: on }).eq("id", id).select("slug").single();
  await audit(a.profile.id, on ? "job.government" : "job.not_government", "jobs", id);
  if (data) revalidateTag(`job:${data.slug}`, "max");
  revalidateTag("jobs", "max");
  revalidatePath("/admin", "layout");
}

export async function takeDownJob(fd: FormData) {
  const a = await adminOrFail();
  if (a.error) return;
  const id = String(fd.get("id"));
  const { data } = await a.db.from("jobs").update({ status: "closed", is_featured: false }).eq("id", id).select("slug").single();
  await a.db.from("reports").update({ status: "actioned" }).eq("job_id", id).eq("status", "open");
  await audit(a.profile.id, "job.take_down", "jobs", id);
  if (data) revalidateTag(`job:${data.slug}`, "max");
  revalidateTag("jobs", "max");
  revalidatePath("/admin", "layout");
}

// ---------------- Reports ----------------

/** Dismiss a job's open reports. If the reports had hidden the job, it goes live again. */
export async function dismissReports(fd: FormData) {
  const a = await adminOrFail();
  if (a.error) return;
  const jobId = String(fd.get("job_id"));
  await a.db.from("reports").update({ status: "dismissed" }).eq("job_id", jobId).eq("status", "open");
  const { data: job } = await a.db.from("jobs").select("slug, status, published_at, expires_at").eq("id", jobId).single();
  if (job && job.status === "pending_review" && job.published_at && job.expires_at && new Date(job.expires_at) > new Date()) {
    await a.db.from("jobs").update({ status: "published", report_count: 0 }).eq("id", jobId);
  } else {
    await a.db.from("jobs").update({ report_count: 0 }).eq("id", jobId);
  }
  await audit(a.profile.id, "reports.dismiss", "jobs", jobId);
  if (job) revalidateTag(`job:${job.slug}`, "max");
  revalidateTag("jobs", "max");
  revalidatePath("/admin", "layout");
}

// ---------------- Payments ----------------

export async function confirmOrder(_: ActionState, fd: FormData): Promise<ActionState> {
  const a = await adminOrFail();
  if (a.error) return a.error;
  const id = String(fd.get("id"));
  const { data: order } = await a.db
    .from("orders")
    .select("id, reference, status, amount_kobo, company_id, plan:plans(name, credits, featured_days)")
    .eq("id", id)
    .single();
  if (!order) return fail("Order not found.");
  if (order.status === "paid") return fail("Already confirmed.");
  const { error } = await a.db
    .from("orders")
    .update({ status: "paid", confirmed_by: a.profile.id, confirmed_at: new Date().toISOString() })
    .eq("id", id)
    .neq("status", "paid");
  if (error) return fail(error.message);
  const credits = order.plan?.credits ?? 0;
  if (credits > 0) {
    await a.db.from("credit_ledger").insert({ company_id: order.company_id, change: credits, reason: "purchase", order_id: order.id });
  }
  await audit(a.profile.id, "order.confirm", "orders", id, { reference: order.reference, credits });
  const balance = await creditBalance(order.company_id, a.db);
  const owner = await ownerEmail(a.db, order.company_id);
  await sendEmail({
    to: owner.email,
    subject: `Payment confirmed: ${order.reference}`,
    heading: "Payment confirmed",
    body: [
      `We've received ${formatNaira(order.amount_kobo)} for ${order.plan?.name ?? "your plan"}.`,
      credits > 0 ? `${credits} credits added. Your balance is now ${balance}.` : "Tell us which job to feature and we'll pin it for 7 days.",
    ],
    cta: { label: "Go to billing", url: url("/employer/billing") },
  });
  revalidatePath("/admin", "layout");
  return done(`Confirmed. ${credits} credits added.`);
}

export async function cancelOrder(fd: FormData) {
  const a = await adminOrFail();
  if (a.error) return;
  const id = String(fd.get("id"));
  await a.db.from("orders").update({ status: "cancelled" }).eq("id", id).neq("status", "paid");
  await audit(a.profile.id, "order.cancel", "orders", id);
  revalidatePath("/admin", "layout");
}

export async function savePlan(_: ActionState, fd: FormData): Promise<ActionState> {
  const a = await adminOrFail();
  if (a.error) return a.error;
  const parsed = planPriceSchema.safeParse(formObject(fd));
  if (!parsed.success) return fail("Enter a whole Naira amount.", fieldErrors(parsed.error));
  const { id, price_naira, active } = parsed.data;
  await a.db.from("plans").update({ price_kobo: price_naira * 100, active }).eq("id", id);
  await audit(a.profile.id, "plan.update", "plans", String(id), { price_naira, active });
  revalidateTag("plans", "max");
  revalidatePath("/admin/payments");
  return done("Saved.");
}

export async function grantCredits(_: ActionState, fd: FormData): Promise<ActionState> {
  const a = await adminOrFail();
  if (a.error) return a.error;
  const parsed = grantCreditsSchema.safeParse(formObject(fd));
  if (!parsed.success) return fail("Check the form.", fieldErrors(parsed.error));
  const { company_id, change, reason } = parsed.data;
  await a.db.from("credit_ledger").insert({ company_id, change, reason: "grant" });
  await audit(a.profile.id, "credits.grant", "companies", company_id, { change, reason });
  revalidatePath("/admin", "layout");
  return done(`${change > 0 ? "Added" : "Removed"} ${Math.abs(change)} credits.`);
}

// ---------------- Users ----------------

export async function setSuspended(fd: FormData) {
  const a = await adminOrFail();
  if (a.error) return;
  const id = String(fd.get("id"));
  if (id === a.profile.id) return;
  const suspend = fd.get("suspend") === "1";
  await a.db.auth.admin.updateUserById(id, { ban_duration: suspend ? "876000h" : "none" });
  if (suspend) {
    // Hide a suspended employer's live jobs.
    const { data: companies } = await a.db.from("companies").select("id").eq("owner_id", id);
    const ids = (companies ?? []).map((c) => c.id);
    if (ids.length) await a.db.from("jobs").update({ status: "closed" }).in("company_id", ids).eq("status", "published");
    revalidateTag("jobs", "max");
  }
  await audit(a.profile.id, suspend ? "user.suspend" : "user.unsuspend", "profiles", id);
  revalidatePath("/admin/users");
}

// ---------------- Career tips ----------------

export async function saveTip(_: ActionState, fd: FormData): Promise<ActionState> {
  const a = await adminOrFail();
  if (a.error) return a.error;
  const parsed = tipSchema.safeParse(formObject(fd));
  if (!parsed.success) return fail("Please fix the highlighted fields.", fieldErrors(parsed.error));
  const { title, excerpt, body, publish } = parsed.data;
  const id = String(fd.get("id") ?? "");
  const now = new Date().toISOString();

  if (id) {
    const { data: current } = await a.db.from("tips").select("slug, published_at").eq("id", id).single();
    await a.db
      .from("tips")
      .update({ title, excerpt, body, published_at: publish ? current?.published_at ?? now : null })
      .eq("id", id);
    await audit(a.profile.id, "tip.update", "tips", id);
    if (current) revalidateTag(`tip:${current.slug}`, "max");
  } else {
    const { data } = await a.db
      .from("tips")
      .insert({ title, excerpt, body, slug: uniqueSlug(title), published_at: publish ? now : null })
      .select("id")
      .single();
    if (data) await audit(a.profile.id, "tip.create", "tips", data.id);
  }
  revalidateTag("tips", "max");
  revalidatePath("/admin/tips");
  return done(publish ? "Saved and published." : "Saved as draft.", { href: "/admin/tips", label: "All articles" });
}

export async function deleteTip(fd: FormData) {
  const a = await adminOrFail();
  if (a.error) return;
  const id = String(fd.get("id"));
  await a.db.from("tips").delete().eq("id", id);
  await audit(a.profile.id, "tip.delete", "tips", id);
  revalidateTag("tips", "max");
  revalidatePath("/admin/tips");
}
