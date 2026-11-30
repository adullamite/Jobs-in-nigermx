import Link from "next/link";
import { requireSeeker } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getSeekerProfile, profileCompleteness } from "@/lib/seeker";
import { formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";
import { withdrawApplication } from "@/app/actions/seeker";

export const metadata = { title: "My applications" };

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const sp = await searchParams;
  const profile = await requireSeeker();
  const supabase = await createClient();
  const [{ data: apps }, seeker, { data: saved }] = await Promise.all([
    supabase
      .from("applications")
      .select("id, status, created_at, updated_at, job:jobs(title, slug, status, company:companies(name), lga:lgas(name))")
      .eq("seeker_id", profile.id)
      .order("created_at", { ascending: false }),
    getSeekerProfile(profile.id),
    supabase
      .from("saved_jobs")
      .select("job:jobs(title, slug, deadline, status, company:companies(name))")
      .eq("seeker_id", profile.id)
      .order("created_at", { ascending: false })
      .limit(3),
  ]);

  const completeness = profileCompleteness({ ...profile, ...seeker });
  const active = (apps ?? []).filter((a) => !["rejected", "withdrawn"].includes(a.status)).length;
  const firstName = profile.full_name?.split(" ")[0];

  return (
    <div className="space-y-6">
      {typeof sp.applied === "string" && (
        <p role="status" className="rounded-xl bg-green-50 p-4 text-success">
          Application sent for <strong>{sp.applied}</strong>. We&apos;ll email you when the employer updates it.
        </p>
      )}
      {sp.welcome === "1" && (
        <p role="status" className="rounded-xl bg-blue-50 p-4 text-blue">Your profile is ready. Start by browsing jobs near you.</p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold sm:text-3xl">Welcome back{firstName ? `, ${firstName}` : ""}</h1>
        <Link href="/jobs" className="btn btn-primary">Find more jobs</Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <section className="card p-5" aria-labelledby="apps">
          <div className="mb-2 flex items-center justify-between">
            <h2 id="apps" className="text-xl font-bold">My applications</h2>
            <span className="text-sm text-muted">{active} active</span>
          </div>
          {apps?.length ? (
            <ul className="divide-y divide-line">
              {apps.map((a) => (
                <li key={a.id} className="flex flex-wrap items-start justify-between gap-3 py-4">
                  <div className="min-w-0">
                    {a.job ? (
                      <Link href={`/jobs/${a.job.slug}`} className="font-semibold hover:text-blue">{a.job.title}</Link>
                    ) : (
                      <span className="font-semibold">Job removed</span>
                    )}
                    <p className="text-sm text-muted">
                      {[a.job?.company?.name, a.job?.lga?.name, `Applied ${formatDate(a.created_at)}`].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1 text-right">
                    <StatusBadge status={a.status} />
                    {a.status !== "applied" && a.status !== "withdrawn" && (
                      <span className="text-xs text-muted">Updated {formatDate(a.updated_at)}</span>
                    )}
                    {["applied", "viewed"].includes(a.status) && (
                      <form action={withdrawApplication}>
                        <input type="hidden" name="application_id" value={a.id} />
                        <button className="text-xs text-muted underline">Withdraw</button>
                      </form>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="py-8 text-center text-muted">
              <p>You haven&apos;t applied for any jobs yet.</p>
              <Link href="/jobs" className="btn btn-outline mt-4">Browse jobs</Link>
            </div>
          )}
        </section>

        <aside className="space-y-4">
          <section className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-bold">Your profile</h2>
              <span className="font-display font-bold text-blue">{completeness.percent}%</span>
            </div>
            <div className="mt-3 h-2 rounded-full bg-page" role="progressbar" aria-valuenow={completeness.percent} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-2 rounded-full bg-blue" style={{ width: `${completeness.percent}%` }} />
            </div>
            <ul className="mt-4 space-y-2 text-sm">
              {completeness.items.map((i) => (
                <li key={i.label} className="flex items-center gap-2">
                  <span aria-hidden="true" className={`h-4 w-4 rounded-full ${i.done ? "bg-blue" : "border-2 border-line-strong"}`} />
                  {i.done ? i.label : <Link href={i.href} className="text-blue underline">{i.label}</Link>}
                </li>
              ))}
            </ul>
          </section>
          <section className="card p-5">
            <h2 className="font-bold">Saved jobs</h2>
            {saved?.length ? (
              <ul className="mt-2 divide-y divide-line text-sm">
                {saved.map((s) =>
                  s.job ? (
                    <li key={s.job.slug} className="py-3">
                      <Link href={`/jobs/${s.job.slug}`} className="font-semibold hover:text-blue">{s.job.title}</Link>
                      <p className="text-muted">
                        {s.job.company?.name}
                        {s.job.deadline ? ` · closes ${formatDate(s.job.deadline)}` : ""}
                      </p>
                    </li>
                  ) : null,
                )}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted">Tap “Save” on any job to keep it here.</p>
            )}
            <Link href="/dashboard/saved" className="mt-2 inline-block text-sm font-semibold text-blue">All saved jobs →</Link>
          </section>
          <p className="rounded-xl bg-amber-50 p-4 text-sm"><strong>Never pay to apply.</strong> If an employer asks you for money, report the job and we will remove it.</p>
        </aside>
      </div>
    </div>
  );
}
