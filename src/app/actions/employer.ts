"use server";

import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { fail, done, needLogin, fieldErrors, formObject, type ActionState } from "@/lib/action-state";
import { applicationStatusSchema, companySchema, jobSchema, noteSchema } from "@/lib/validations";
import { getProfile } from "@/lib/auth";
import { getMyCompany } from "@/lib/employer";
import { uniqueSlug } from "@/lib/slug";
import { scamFlags } from "@/lib/scam";
import { audit, publishJob } from "@/lib/publishing";
import { AUTO_PUBLISH_AFTER, LOGO_TYPES, MAX_LOGO_BYTES, RECEIPT_TYPES } from "@/lib/site";
import { adminEmail, sendEmail, url } from "@/lib/email";
import { formatNaira } from "@/lib/format";

async function employerOrFail() {
  const profile = await getProfile();
  if (!profile) return { error: needLogin() } as const;
  if (profile.role !== "employer") return { error: fail("Only employer accounts can do this.") } as const;
  return { profile } as const;
}

// ---------------- Company ----------------

export async function saveCompany(_: ActionState, fd: FormData): Promise<ActionState> {
  const who = await employerOrFail();
  if (who.error) return who.error;
  const parsed = companySchema.safeParse(formObject(fd));
  if (!parsed.success) return fail("Please fix the highlighted fields.", fieldErrors(parsed.error));
  const values = parsed.data;
  const userId = who.profile.id;
  const supabase = await createClient();

  let logo_path: string | undefined;
  const logo = fd.get("logo");
  if (logo instanceof File && logo.size > 0) {
    if (!LOGO_TYPES.includes(logo.type)) return fail("Logo must be PNG, JPG or WebP.", { logo: "PNG, JPG or WebP only" });
    if (logo.size > MAX_LOGO_BYTES) return fail("Logo must be 500 KB or smaller.", { logo: "500 KB or smaller" });
    const ext = logo.type.split("/")[1].replace("jpeg", "jpg");
    const path = `${userId}/logo-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("logos").upload(path, logo, { contentType: logo.type });
    if (error) return fail("Could not upload the logo.");
    logo_path = path;
  }

  const existing = await getMyCompany(userId);
  if (existing) {
    const { error } = await supabase
      .from("companies")
      .update({ ...values, ...(logo_path ? { logo_path } : {}) })
      .eq("id", existing.id);
    if (error) return fail("Could not save your business details.");
    // A rejected business that fixes its details goes back into the queue.
    if (existing.verification_status === "rejected") {
      await createAdminClient().from("companies").update({ verification_status: "pending", rejection_reason: null }).eq("id", existing.id);
      await notifyAdminNewCompany(values.name, true);
    }
    revalidateTag(`company:${existing.slug}`, "max");
    revalidatePath("/employer", "layout");
    return done(existing.verification_status === "rejected" ? "Saved and sent for verification again." : "Business details saved.", { href: "/employer/jobs/new", label: "Post a job" });
  }

  const { error } = await supabase
    .from("companies")
    .insert({ ...values, owner_id: userId, slug: uniqueSlug(values.name), ...(logo_path ? { logo_path } : {}) });
  if (error) return fail("Could not save your business details.");
  await supabase.from("profiles").update({ phone: values.phone ?? who.profile.phone }).eq("id", userId);
  await notifyAdminNewCompany(values.name, false);
  revalidatePath("/employer", "layout");
  redirect("/employer?registered=1");
}

async function notifyAdminNewCompany(name: string, resubmitted: boolean) {
  await sendEmail({
    to: adminEmail(),
    subject: `${resubmitted ? "Resubmitted" : "New"} employer to verify: ${name}`,
    heading: "New employer waiting for verification",
    body: [`${name} has ${resubmitted ? "updated their details after a rejection" : "registered"} and is waiting for you.`],
    cta: { label: "Review businesses", url: url("/admin/companies") },
  });
}

// ---------------- Jobs ----------------

export async function saveJob(_: ActionState, fd: FormData): Promise<ActionState> {
  const who = await employerOrFail();
  if (who.error) return who.error;
  const raw = formObject(fd);
  const parsed = jobSchema.safeParse(raw);
  if (!parsed.success) return fail("Please fix the highlighted fields.", fieldErrors(parsed.error));
  const { intent, ...v } = parsed.data;
  const company = await getMyCompany(who.profile.id);
  if (!company) return fail("Add your business details first.");

  const supabase = await createClient();
  const flags = scamFlags(v.title, v.description, v.requirements, v.benefits);
  const row = {
    title: v.title,
    description: v.description,
    requirements: v.requirements ?? null,
    benefits: v.benefits ?? null,
    category_id: v.category_id,
    job_type: v.job_type,
    work_mode: v.work_mode,
    lga_id: v.lga_id,
    town: v.town ?? null,
    salary_min: v.salary_min ?? null,
    salary_max: v.salary_max ?? null,
    show_salary: v.show_salary,
    apply_method: v.apply_method,
    apply_email: v.apply_method === "email" ? v.apply_email ?? null : null,
    apply_url: v.apply_method === "external_link" ? v.apply_url ?? null : null,
    deadline: v.deadline,
  };

  const jobId = raw.job_id || null;
  let id: string;
  let slug: string;
  if (jobId) {
    const { data: current } = await supabase.from("jobs").select("id, slug, status").eq("id", jobId).eq("company_id", company.id).maybeSingle();
    if (!current) return fail("Job not found.");
    // Live jobs stay live unless the wording changes (the database then sends them back to review).
    const status = current.status === "published" ? "published" : intent === "draft" ? "draft" : "pending_review";
    const { data: saved, error } = await supabase.from("jobs").update({ ...row, status }).eq("id", jobId).select("id, slug, status").single();
    if (error) return fail("Could not save the job.");
    id = saved.id;
    slug = saved.slug;
    revalidateTag(`job:${slug}`, "max");
    revalidateTag("jobs", "max");
    if (saved.status === "published") {
      revalidatePath("/employer", "layout");
      return done("Changes saved. The job is still live.");
    }
    if (current.status === "published" && saved.status === "pending_review") {
      await audit(who.profile.id, "job.edited_live", "jobs", id, { flags });
      revalidatePath("/employer", "layout");
      return done("Changes saved. Because the wording changed, the job is back in review and hidden until approved.");
    }
  } else {
    const { data: created, error } = await supabase
      .from("jobs")
      .insert({ ...row, company_id: company.id, slug: uniqueSlug(v.title), status: intent === "draft" ? "draft" : "pending_review" })
      .select("id, slug")
      .single();
    if (error) return fail("Could not save the job.");
    id = created.id;
    slug = created.slug;
  }

  if (intent === "draft") {
    revalidatePath("/employer", "layout");
    redirect(`/employer/jobs/${id}?saved=draft`);
  }
  if (flags.length) await audit(who.profile.id, "job.flagged", "jobs", id, { flags });

  // Trusted, verified employers publish straight away (unless the text was flagged).
  if (company.verification_status === "verified" && !flags.length) {
    const admin = createAdminClient();
    const { count } = await admin
      .from("credit_ledger")
      .select("id", { count: "exact", head: true })
      .eq("company_id", company.id)
      .in("reason", ["first_free", "publish"]);
    if ((count ?? 0) >= AUTO_PUBLISH_AFTER) {
      const result = await publishJob(id, null);
      revalidatePath("/employer", "layout");
      if (result.ok) redirect(`/employer/jobs/${id}?saved=live`);
      redirect(`/employer/jobs/${id}?saved=review&why=${encodeURIComponent(result.reason)}`);
    }
  }
  await sendEmail({
    to: adminEmail(),
    subject: `Job to review: ${v.title}${flags.length ? " (flagged)" : ""}`,
    heading: "A job is waiting for review",
    body: [`${company.name} posted "${v.title}".`, ...(flags.length ? [`Flagged words: ${flags.join(", ")}`] : [])],
    cta: { label: "Review jobs", url: url("/admin/jobs") },
  });
  revalidatePath("/employer", "layout");
  redirect(`/employer/jobs/${id}?saved=review`);
}

async function ownedJob(jobId: string, ownerId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("jobs")
    .select("id, slug, title, status, company:companies!inner(id, owner_id)")
    .eq("id", jobId)
    .eq("company.owner_id", ownerId)
    .maybeSingle();
  return data;
}

export async function closeJob(fd: FormData) {
  const who = await employerOrFail();
  if (who.error) return;
  const job = await ownedJob(String(fd.get("job_id")), who.profile.id);
  if (!job) return;
  const supabase = await createClient();
  await supabase.from("jobs").update({ status: "closed" }).eq("id", job.id);
  revalidateTag("jobs", "max");
  revalidateTag(`job:${job.slug}`, "max");
  revalidatePath("/employer", "layout");
}

export async function submitDraft(fd: FormData) {
  const who = await employerOrFail();
  if (who.error) return;
  const job = await ownedJob(String(fd.get("job_id")), who.profile.id);
  if (!job || job.status !== "draft") return;
  const supabase = await createClient();
  await supabase.from("jobs").update({ status: "pending_review" }).eq("id", job.id);
  await sendEmail({
    to: adminEmail(),
    subject: `Job to review: ${job.title}`,
    heading: "A job is waiting for review",
    body: [`"${job.title}" was submitted for review.`],
    cta: { label: "Review jobs", url: url("/admin/jobs") },
  });
  revalidatePath("/employer", "layout");
}

export async function renewJob(_: ActionState, fd: FormData): Promise<ActionState> {
  const who = await employerOrFail();
  if (who.error) return who.error;
  const job = await ownedJob(String(fd.get("job_id")), who.profile.id);
  if (!job) return fail("Job not found.");
  if (!["closed", "expired"].includes(job.status)) return fail("Only closed or expired jobs can be renewed.");
  const result = await publishJob(job.id, who.profile.id, "renew");
  revalidatePath("/employer", "layout");
  return result.ok ? done("Renewed. The job is live for another 30 days.") : fail(result.reason);
}

export async function deleteDraft(fd: FormData) {
  const who = await employerOrFail();
  if (who.error) return;
  const supabase = await createClient();
  await supabase.from("jobs").delete().eq("id", String(fd.get("job_id"))).eq("status", "draft");
  revalidatePath("/employer", "layout");
  redirect("/employer/jobs");
}

// ---------------- Applicants ----------------

const STATUS_EMAIL: Record<string, { subject: string; line: string }> = {
  shortlisted: { subject: "You've been shortlisted", line: "Good news: you've been shortlisted. The employer may contact you soon." },
  interview: { subject: "Interview invitation", line: "The employer would like to interview you. Watch your phone and email for details." },
  offered: { subject: "You've been offered the job", line: "Congratulations! The employer wants to offer you the job." },
  rejected: { subject: "Update on your application", line: "The employer has decided not to go ahead with your application this time. Keep applying; new jobs are posted every day." },
};

export async function setApplicationStatus(_: ActionState, fd: FormData): Promise<ActionState> {
  const who = await employerOrFail();
  if (who.error) return who.error;
  const parsed = applicationStatusSchema.safeParse(formObject(fd));
  if (!parsed.success) return fail("Choose a status.");
  const { application_id, status } = parsed.data;
  const supabase = await createClient();
  // RLS only lets the job owner update the status column.
  const { data, error } = await supabase
    .from("applications")
    .update({ status })
    .eq("id", application_id)
    .select("id, job:jobs(id, title, company:companies(name)), seeker:profiles!applications_seeker_id_fkey(email)")
    .maybeSingle();
  if (error || !data) return fail("Could not update this applicant.");

  const mail = STATUS_EMAIL[status];
  if (mail && data.job) {
    await sendEmail({
      to: data.seeker?.email,
      subject: `${mail.subject}: ${data.job.title}`,
      heading: `${data.job.title} at ${data.job.company?.name ?? "the employer"}`,
      body: [mail.line],
      cta: { label: "See your applications", url: url("/dashboard") },
    });
  }
  revalidatePath(`/employer/jobs/${data.job?.id}/applicants`);
  return done("Status updated" + (mail ? " and the applicant was emailed." : "."));
}

export async function addNote(_: ActionState, fd: FormData): Promise<ActionState> {
  const who = await employerOrFail();
  if (who.error) return who.error;
  const parsed = noteSchema.safeParse(formObject(fd));
  if (!parsed.success) return fail("Write a note first.", fieldErrors(parsed.error));
  const supabase = await createClient();
  const { error } = await supabase
    .from("application_notes")
    .insert({ application_id: parsed.data.application_id, author_id: who.profile.id, body: parsed.data.body });
  if (error) return fail("Could not save the note.");
  revalidatePath("/employer/jobs", "layout");
  return done("Note saved. Only you can see it.");
}

// ---------------- Billing ----------------

export async function createOrder(fd: FormData) {
  const who = await employerOrFail();
  if (who.error) redirect("/login");
  const company = await getMyCompany(who.profile.id);
  if (!company) redirect("/employer/company");
  const planId = Number(fd.get("plan_id"));
  const admin = createAdminClient();
  const { data: plan } = await admin.from("plans").select("id, price_kobo, active").eq("id", planId).maybeSingle();
  if (!plan || !plan.active || plan.price_kobo <= 0) redirect("/employer/billing?error=plan");
  // Reuse an unpaid order for the same plan instead of creating duplicates.
  const { data: open } = await admin
    .from("orders")
    .select("id")
    .eq("company_id", company.id)
    .eq("plan_id", plan.id)
    .eq("status", "awaiting_payment")
    .maybeSingle();
  const orderId =
    open?.id ??
    (await admin.from("orders").insert({ company_id: company.id, plan_id: plan.id, amount_kobo: plan.price_kobo }).select("id").single())
      .data?.id;
  revalidatePath("/employer/billing");
  redirect(`/employer/billing?order=${orderId}`);
}

export async function uploadReceipt(_: ActionState, fd: FormData): Promise<ActionState> {
  const who = await employerOrFail();
  if (who.error) return who.error;
  const orderId = String(fd.get("order_id") ?? "");
  const file = fd.get("receipt");
  if (!(file instanceof File) || file.size === 0) return fail("Choose your receipt.", { receipt: "Choose a photo or PDF of the receipt" });
  if (!RECEIPT_TYPES.includes(file.type)) return fail("Upload a photo (PNG/JPG) or PDF.");
  if (file.size > 2 * 1024 * 1024) return fail("The receipt must be 2 MB or smaller.");

  const supabase = await createClient();
  // RLS: employers can read only their own company's orders.
  const { data: order } = await supabase
    .from("orders")
    .select("id, reference, amount_kobo, status, company:companies(name)")
    .eq("id", orderId)
    .maybeSingle();
  if (!order) return fail("Order not found.");
  if (order.status === "paid" || order.status === "cancelled") return fail("This order is already closed.");

  const ext = file.type === "application/pdf" ? "pdf" : file.type.split("/")[1].replace("jpeg", "jpg");
  const path = `${who.profile.id}/${order.reference}-${Date.now()}.${ext}`;
  const { error: upErr } = await supabase.storage.from("receipts").upload(path, file, { contentType: file.type });
  if (upErr) return fail("Could not upload the receipt.");
  await createAdminClient().from("orders").update({ receipt_path: path, status: "awaiting_confirmation" }).eq("id", order.id);

  await sendEmail({
    to: adminEmail(),
    subject: `Payment to confirm: ${order.reference} (${formatNaira(order.amount_kobo)})`,
    heading: "Receipt uploaded",
    body: [`${order.company?.name ?? "An employer"} uploaded a receipt for ${order.reference}, ${formatNaira(order.amount_kobo)}.`],
    cta: { label: "Confirm payment", url: url("/admin/payments") },
  });
  revalidatePath("/employer/billing");
  return done("Receipt received. We'll add your credits once the payment is confirmed, usually within a few hours.", { href: "/employer/jobs/new", label: "Write your next job meanwhile" });
}
