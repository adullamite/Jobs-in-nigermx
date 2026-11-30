import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDate, formatSalary, JOB_TYPE_LABELS } from "@/lib/format";
import { scamFlags } from "@/lib/scam";
import { StatusBadge } from "@/components/status-badge";
import { ApproveJobForm, RejectForm } from "@/components/forms/admin-forms";
import { takeDownJob, toggleFeatured, toggleGovernment } from "@/app/actions/admin";

export const metadata = { title: "Jobs" };

const FILTERS = [
  ["pending_review", "To review"],
  ["published", "Live"],
  ["closed", "Closed"],
  ["rejected", "Rejected"],
] as const;

export default async function AdminJobsPage({ searchParams }: PageProps<"/admin/jobs">) {
  await requireAdmin();
  const sp = await searchParams;
  const status = FILTERS.find(([f]) => f === sp.status)?.[0] ?? "pending_review";
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";
  const db = createAdminClient();
  let query = db
    .from("jobs")
    .select("*, company:companies(id, name, slug, verification_status), lga:lgas(name), category:categories(name)")
    .eq("status", status)
    .order(status === "pending_review" ? "updated_at" : "published_at", { ascending: status === "pending_review" })
    .limit(100);
  if (q) query = query.ilike("title", `%${q.replace(/[%_]/g, "")}%`);
  const { data: jobs } = await query;

  // Credit balance per company, to show whether approving will work.
  const companyIds = [...new Set((jobs ?? []).map((j) => j.company_id))];
  const { data: ledger } = companyIds.length
    ? await db.from("credit_ledger").select("company_id, change, reason").in("company_id", companyIds)
    : { data: [] };
  const credit = (id: string) => {
    const rows = ledger?.filter((l) => l.company_id === id) ?? [];
    return { balance: rows.reduce((s, r) => s + r.change, 0), free: !rows.some((r) => r.reason === "first_free") };
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Jobs</h1>
      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map(([f, label]) => (
          <Link key={f} href={`/admin/jobs?status=${f}`} className={`chip min-h-9 ${f === status ? "bg-blue text-white" : "border border-line bg-white"}`}>{label}</Link>
        ))}
        <form className="ml-auto flex gap-2" action="/admin/jobs">
          <input type="hidden" name="status" value={status} />
          <input name="q" defaultValue={q} placeholder="Search titles" className="field h-9 min-h-9 w-44" aria-label="Search titles" />
        </form>
      </div>

      {jobs?.length ? (
        <ul className="space-y-3">
          {jobs.map((j) => {
            const flags = scamFlags(j.title, j.description, j.requirements, j.benefits);
            const c = credit(j.company_id);
            return (
              <li key={j.id} className={`card space-y-3 p-5 ${flags.length ? "border-danger" : ""}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold">{j.title}</h2>
                    <p className="text-sm text-muted">
                      {j.company?.name} · {j.town ?? j.lga?.name} · {j.category?.name} · {JOB_TYPE_LABELS[j.job_type]}
                      {formatSalary(j.salary_min, j.salary_max) ? ` · ${formatSalary(j.salary_min, j.salary_max)}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {j.is_featured && <span className="chip bg-amber-50 text-navy">Featured</span>}
                    {j.is_government && <span className="chip bg-navy text-white">Government</span>}
                    {j.company?.verification_status !== "verified" && <StatusBadge status="pending" label="Business not verified" />}
                  </div>
                </div>
                {flags.length > 0 && (
                  <p className="rounded-lg bg-red-50 p-3 text-sm text-danger"><strong>Possible scam wording:</strong> {flags.join(", ")}</p>
                )}
                {j.report_count > 0 && <p className="text-sm text-danger">Reported {j.report_count} times</p>}
                <details>
                  <summary className="cursor-pointer text-sm font-semibold text-blue">Read the advert</summary>
                  <div className="mt-2 space-y-3 whitespace-pre-line rounded-lg bg-page p-3 text-sm">
                    <p>{j.description}</p>
                    {j.requirements && <p><strong>Requirements:</strong> {j.requirements}</p>}
                    {j.benefits && <p><strong>Benefits:</strong> {j.benefits}</p>}
                    <p className="text-muted">
                      Apply: {j.apply_method === "on_site" ? "on the site" : j.apply_email ?? j.apply_url}
                      {j.deadline ? ` · deadline ${formatDate(j.deadline)}` : ""}
                    </p>
                  </div>
                </details>
                <div className="flex flex-wrap items-start gap-2">
                  {status === "pending_review" && (
                    <>
                      <ApproveJobForm id={j.id} />
                      <span className="self-center text-xs text-muted">{c.free ? "Free first post" : `${c.balance} credits`}</span>
                      <div className="flex-1"><RejectForm id={j.id} kind="job" /></div>
                    </>
                  )}
                  {status === "published" && (
                    <>
                      <Link href={`/jobs/${j.slug}`} className="btn btn-outline text-sm">View</Link>
                      <form action={toggleFeatured}>
                        <input type="hidden" name="id" value={j.id} />
                        <input type="hidden" name="on" value={j.is_featured ? "0" : "1"} />
                        <button className="btn btn-outline text-sm">{j.is_featured ? "Unfeature" : "Feature 7 days"}</button>
                      </form>
                      <form action={takeDownJob}>
                        <input type="hidden" name="id" value={j.id} />
                        <button className="btn btn-outline text-sm text-danger">Take down</button>
                      </form>
                    </>
                  )}
                  {status !== "rejected" && (
                    <form action={toggleGovernment}>
                      <input type="hidden" name="id" value={j.id} />
                      <input type="hidden" name="on" value={j.is_government ? "0" : "1"} />
                      <button className="btn btn-outline text-sm">{j.is_government ? "Not government" : "Mark as government"}</button>
                    </form>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="card p-8 text-center text-muted">Nothing here.</p>
      )}
    </div>
  );
}
