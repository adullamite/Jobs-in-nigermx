import Link from "next/link";
import { notFound } from "next/navigation";
import { requireEmployer } from "@/lib/auth";
import { getMyCompany, getMyCredits } from "@/lib/employer";
import { getCategoryOptions, getLgaOptions } from "@/lib/seeker";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
import { JobForm, RenewForm } from "@/components/forms/employer-forms";
import { StatusBadge } from "@/components/status-badge";
import { closeJob, deleteDraft, submitDraft } from "@/app/actions/employer";

export const metadata = { title: "Edit job" };

const SAVED: Record<string, { text: string; cls: string }> = {
  draft: { text: "Draft saved. Submit it for review when you're ready.", cls: "bg-blue-50 text-blue" },
  review: { text: "Submitted. We'll review it shortly and email you when it's live.", cls: "bg-green-50 text-success" },
  live: { text: "Your job is live.", cls: "bg-green-50 text-success" },
};

export default async function EditJobPage({ params, searchParams }: PageProps<"/employer/jobs/[id]">) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const profile = await requireEmployer();
  const company = await getMyCompany(profile.id);
  if (!company) notFound();
  const supabase = await createClient();
  const { data: job } = await supabase.from("jobs").select("*").eq("id", id).eq("company_id", company.id).maybeSingle();
  if (!job) notFound();
  const [lgas, categories, credits, { count: applicants }] = await Promise.all([
    getLgaOptions(),
    getCategoryOptions(),
    getMyCredits(company.id),
    supabase.from("applications").select("id", { count: "exact", head: true }).eq("job_id", job.id),
  ]);
  const saved = typeof sp.saved === "string" ? SAVED[sp.saved] : undefined;
  const why = typeof sp.why === "string" ? sp.why : null;

  return (
    <div className="space-y-4">
      {saved && <p role="status" className={`rounded-xl p-4 ${saved.cls}`}>{saved.text}{why ? ` (${why})` : ""}</p>}
      <div className="grid gap-6 xl:grid-cols-[1fr_17rem]">
        <section className="card p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-xl font-bold">{job.title}</h1>
            <StatusBadge status={job.status} />
          </div>
          {["closed", "expired", "rejected"].includes(job.status) ? (
            <p className="text-muted">This job is {job.status === "rejected" ? "rejected" : "no longer live"}. Renew it or post a new one.</p>
          ) : (
            <JobForm job={job} lgas={lgas} categories={categories} />
          )}
        </section>
        <aside className="h-fit space-y-4">
          <div className="card space-y-3 p-5 text-sm">
            <dl className="space-y-2">
              <div className="flex justify-between"><dt className="text-muted">Applicants</dt><dd>{applicants ?? 0}</dd></div>
              {job.published_at && <div className="flex justify-between"><dt className="text-muted">Published</dt><dd>{formatDate(job.published_at)}</dd></div>}
              {job.expires_at && <div className="flex justify-between"><dt className="text-muted">{job.status === "published" ? "Ends" : "Ended"}</dt><dd>{formatDate(job.expires_at)}</dd></div>}
              <div className="flex justify-between"><dt className="text-muted">Credits</dt><dd>{credits.balance}{credits.freePostAvailable ? " + 1 free" : ""}</dd></div>
            </dl>
            <Link href={`/employer/jobs/${job.id}/applicants`} className="btn btn-primary w-full">See applicants</Link>
            {job.status === "published" && (
              <>
                <Link href={`/jobs/${job.slug}`} className="btn btn-outline w-full">View live advert</Link>
                <form action={closeJob}>
                  <input type="hidden" name="job_id" value={job.id} />
                  <button className="btn btn-outline w-full text-danger">Close job</button>
                </form>
              </>
            )}
            {job.status === "draft" && (
              <>
                <form action={submitDraft}>
                  <input type="hidden" name="job_id" value={job.id} />
                  <button className="btn btn-amber w-full">Submit for review</button>
                </form>
                <form action={deleteDraft}>
                  <input type="hidden" name="job_id" value={job.id} />
                  <button className="btn btn-outline w-full text-danger">Delete draft</button>
                </form>
              </>
            )}
            {["closed", "expired"].includes(job.status) && <RenewForm jobId={job.id} />}
          </div>
          {job.status === "pending_review" && (
            <p className="rounded-xl bg-amber-50 p-4 text-sm">In review. We check every advert before it goes live; you&apos;ll get an email.</p>
          )}
        </aside>
      </div>
    </div>
  );
}
