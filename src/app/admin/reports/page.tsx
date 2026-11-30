import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { timeAgo } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";
import { dismissReports, takeDownJob } from "@/app/actions/admin";

export const metadata = { title: "Reports" };

export default async function AdminReportsPage() {
  await requireAdmin();
  const db = createAdminClient();
  const { data: reports } = await db
    .from("reports")
    .select("id, reason, created_at, job:jobs(id, title, slug, status, report_count, company:companies(name)), reporter:profiles(full_name, email)")
    .eq("status", "open")
    .order("created_at", { ascending: false })
    .limit(200);

  // Group by job so each job is decided once.
  const byJob = new Map<string, { job: NonNullable<NonNullable<typeof reports>[number]["job"]>; items: NonNullable<typeof reports> }>();
  for (const r of reports ?? []) {
    if (!r.job) continue;
    const entry = byJob.get(r.job.id) ?? { job: r.job, items: [] };
    entry.items.push(r);
    byJob.set(r.job.id, entry);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Reports</h1>
      <p className="text-sm text-muted">Jobs with 3 reports are hidden automatically until you decide.</p>
      {byJob.size ? (
        <ul className="space-y-3">
          {[...byJob.values()].map(({ job, items }) => (
            <li key={job.id} className="card space-y-3 p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <Link href={`/jobs/${job.slug}`} className="text-lg font-bold hover:text-blue">{job.title}</Link>
                  <p className="text-sm text-muted">{job.company?.name} · {items.length} open report{items.length > 1 ? "s" : ""}</p>
                </div>
                <StatusBadge status={job.status} label={job.status === "pending_review" ? "Hidden" : undefined} />
              </div>
              <ul className="space-y-1 text-sm">
                {items.map((r) => (
                  <li key={r.id} className="rounded-lg bg-page p-2">
                    “{r.reason}” <span className="text-muted">— {r.reporter?.full_name ?? r.reporter?.email ?? "a user"}, {timeAgo(r.created_at)}</span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-2">
                <form action={takeDownJob}>
                  <input type="hidden" name="id" value={job.id} />
                  <button className="btn bg-danger text-sm text-white">Take the job down</button>
                </form>
                <form action={dismissReports}>
                  <input type="hidden" name="job_id" value={job.id} />
                  <button className="btn btn-outline text-sm">Dismiss reports{job.status === "pending_review" ? " and restore" : ""}</button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="card p-8 text-center text-muted">No open reports.</p>
      )}
    </div>
  );
}
