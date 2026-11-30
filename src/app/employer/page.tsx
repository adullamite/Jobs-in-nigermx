import Link from "next/link";
import { requireEmployer } from "@/lib/auth";
import { getMyCompany, getMyCredits } from "@/lib/employer";
import { createClient } from "@/lib/supabase/server";
import { formatDate, timeAgo, daysAgoIso } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";

export const metadata = { title: "Employer overview" };

function greeting() {
  const h = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", timeZone: "Africa/Lagos" }).format(new Date()));
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default async function EmployerHome({ searchParams }: PageProps<"/employer">) {
  const sp = await searchParams;
  const profile = await requireEmployer();
  const company = await getMyCompany(profile.id);

  if (!company) {
    return (
      <div className="card p-6 sm:p-8">
        <h1 className="text-2xl font-bold">Welcome{profile.full_name ? `, ${profile.full_name.split(" ")[0]}` : ""}</h1>
        <p className="mt-2 max-w-xl text-muted">
          Add your business details first. We check every employer before their jobs go live, which keeps scammers off the site
          and makes applicants trust your adverts.
        </p>
        <Link href="/employer/company" className="btn btn-primary mt-5">Add business details</Link>
      </div>
    );
  }

  const supabase = await createClient();
  const weekAgo = daysAgoIso(7);
  const [{ data: jobs }, credits, { data: recent }] = await Promise.all([
    supabase
      .from("jobs")
      .select("id, title, status, expires_at, is_featured, town, lga:lgas(name), applications(count)")
      .eq("company_id", company.id)
      .order("created_at", { ascending: false })
      .limit(8),
    getMyCredits(company.id),
    supabase
      .from("applications")
      .select("id, status, created_at, job:jobs!inner(id, title, company_id), seeker:profiles!applications_seeker_id_fkey(full_name)")
      .eq("job.company_id", company.id)
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  const live = jobs?.filter((j) => j.status === "published").length ?? 0;
  const review = jobs?.filter((j) => j.status === "pending_review").length ?? 0;
  const newThisWeek = recent?.filter((a) => a.created_at >= weekAgo).length ?? 0;
  const shortlisted = recent?.filter((a) => ["shortlisted", "interview"].includes(a.status)).length ?? 0;

  return (
    <div className="space-y-6">
      {sp.registered === "1" && (
        <p role="status" className="rounded-xl bg-green-50 p-4 text-success">
          Business details received. We usually verify businesses within one working day; you can draft jobs meanwhile.
        </p>
      )}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">{greeting()}, {company.name}</h1>
          <div className="mt-1"><StatusBadge status={company.verification_status} label={company.verification_status === "verified" ? "Verified employer" : undefined} /></div>
        </div>
        <Link href="/employer/jobs/new" className="btn btn-primary">+ Post a new job</Link>
      </div>

      {company.verification_status === "pending" && (
        <div className="rounded-xl border border-amber bg-amber-50 p-4 text-sm">
          <strong>We&apos;re checking your business.</strong> You can write jobs now; they go live once you&apos;re verified.
        </div>
      )}
      {company.verification_status === "rejected" && (
        <div className="rounded-xl border border-danger/40 bg-red-50 p-4 text-sm">
          <strong className="text-danger">We couldn&apos;t verify your business.</strong> {company.rejection_reason}{" "}
          <Link href="/employer/company" className="font-semibold text-blue underline">Update your details</Link> to try again.
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Live jobs" value={live} note={review ? `${review} waiting for review` : "—"} />
        <Stat label="New applicants" value={newThisWeek} note="This week" />
        <Stat label="Shortlisted" value={shortlisted} note="Recent applicants" />
        <div className="rounded-[14px] bg-navy p-4 text-white">
          <p className="text-sm text-white/75">Job credits</p>
          <p className="font-display text-3xl font-bold text-amber">{credits.balance}</p>
          <p className="text-xs text-white/75">{credits.freePostAvailable ? "+ your first post is free" : ""}</p>
          <Link href="/employer/billing" className="mt-1 inline-block text-sm font-semibold underline">Buy credits →</Link>
        </div>
      </div>

      <section className="card p-5">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-xl font-bold">Your jobs</h2>
          <Link href="/employer/jobs" className="text-sm font-semibold text-blue">Manage all</Link>
        </div>
        {jobs?.length ? (
          <ul className="divide-y divide-line">
            {jobs.map((j) => (
              <li key={j.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <Link href={`/employer/jobs/${j.id}`} className="font-semibold hover:text-blue">{j.title}</Link>
                  <p className="text-sm text-muted">
                    {[j.town ?? j.lga?.name, j.is_featured ? "Featured" : null].filter(Boolean).join(" · ")}
                    {j.status === "published" && j.expires_at ? ` · ends ${formatDate(j.expires_at)}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={j.status} />
                  <Link href={`/employer/jobs/${j.id}/applicants`} className="text-sm font-semibold text-blue">
                    {j.applications?.[0]?.count ?? 0} applicants
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-6 text-center text-muted">No jobs yet. <Link href="/employer/jobs/new" className="text-blue underline">Post your first job</Link> — it&apos;s free.</p>
        )}
      </section>

      {recent?.length ? (
        <section className="card p-5">
          <h2 className="mb-2 text-xl font-bold">Latest applicants</h2>
          <ul className="divide-y divide-line">
            {recent.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-semibold">{a.seeker?.full_name ?? "Applicant"}</p>
                  <p className="text-sm text-muted">{a.job.title} · {timeAgo(a.created_at)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={a.status} label={a.status === "applied" ? "New" : undefined} />
                  <Link href={`/employer/jobs/${a.job.id}/applicants?a=${a.id}`} className="btn btn-outline text-sm">Open</Link>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

function Stat({ label, value, note }: { label: string; value: number; note: string }) {
  return (
    <div className="card p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="font-display text-3xl font-bold">{value}</p>
      <p className="text-xs text-muted">{note}</p>
    </div>
  );
}
