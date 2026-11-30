import Link from "next/link";
import { notFound } from "next/navigation";
import { requireEmployer } from "@/lib/auth";
import { getMyCompany } from "@/lib/employer";
import { createClient } from "@/lib/supabase/server";
import { formatDate, initials } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";
import { ApplicantStatusForm, NoteForm } from "@/components/forms/employer-forms";

export const metadata = { title: "Applicants" };

export default async function ApplicantsPage({ params, searchParams }: PageProps<"/employer/jobs/[id]/applicants">) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const profile = await requireEmployer();
  const company = await getMyCompany(profile.id);
  if (!company) notFound();
  const supabase = await createClient();
  const [{ data: job }, { data: apps }, { data: otherJobs }] = await Promise.all([
    supabase.from("jobs").select("id, title").eq("id", id).eq("company_id", company.id).maybeSingle(),
    supabase
      .from("applications")
      .select(
        "id, status, cover_note, cv_path, created_at, seeker:profiles!applications_seeker_id_fkey(full_name, email, phone, lga:lgas(name), seeker_profiles(headline, skills, bio))",
      )
      .eq("job_id", id)
      .neq("status", "withdrawn")
      .order("created_at", { ascending: false }),
    supabase.from("jobs").select("id, title").eq("company_id", company.id).neq("status", "draft").order("created_at", { ascending: false }).limit(30),
  ]);
  if (!job) notFound();

  const list = apps ?? [];
  const selectedId = typeof sp.a === "string" ? sp.a : list[0]?.id;
  const selected = list.find((a) => a.id === selectedId);
  const { data: notes } = selected
    ? await supabase.from("application_notes").select("id, body, created_at").eq("application_id", selected.id).order("created_at")
    : { data: [] };
  const shortlisted = list.filter((a) => ["shortlisted", "interview", "offered"].includes(a.status)).length;
  const sp0 = (a: (typeof list)[number]) => a.seeker?.seeker_profiles;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted">Applicants for</p>
          <h1 className="text-xl font-bold sm:text-2xl">{job.title}</h1>
          {otherJobs && otherJobs.length > 1 && (
            <details className="mt-1 text-sm">
              <summary className="cursor-pointer text-blue">Switch job</summary>
              <ul className="card mt-2 max-h-64 overflow-auto p-2">
                {otherJobs.map((j) => (
                  <li key={j.id}><Link href={`/employer/jobs/${j.id}/applicants`} className="block rounded px-2 py-2 hover:bg-page">{j.title}</Link></li>
                ))}
              </ul>
            </details>
          )}
        </div>
        <p className="text-sm text-muted">{list.length} applicants · {shortlisted} shortlisted</p>
      </div>

      {list.length === 0 ? (
        <p className="card p-8 text-center text-muted">No applicants yet. We&apos;ll email you when someone applies.</p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[20rem_1fr]">
          <ul className="card h-fit divide-y divide-line p-2">
            {list.map((a) => (
              <li key={a.id}>
                <Link
                  href={`/employer/jobs/${job.id}/applicants?a=${a.id}`}
                  aria-current={a.id === selected?.id ? "true" : undefined}
                  className={`flex items-start gap-3 rounded-lg p-3 ${a.id === selected?.id ? "bg-blue-50" : "hover:bg-page"}`}
                >
                  <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-page text-sm font-bold">
                    {initials(a.seeker?.full_name ?? "?")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{a.seeker?.full_name ?? "Applicant"}</span>
                    <span className="block truncate text-xs text-muted">{sp0(a)?.headline ?? a.seeker?.lga?.name ?? ""}</span>
                  </span>
                  <StatusBadge status={a.status} label={a.status === "applied" ? "New" : undefined} />
                </Link>
              </li>
            ))}
          </ul>

          {selected && (
            <article className="card space-y-5 p-5 sm:p-6">
              <div>
                <h2 className="text-xl font-bold">{selected.seeker?.full_name ?? "Applicant"}</h2>
                <p className="text-sm text-muted">
                  {[sp0(selected)?.headline, selected.seeker?.lga?.name, `applied ${formatDate(selected.created_at)}`].filter(Boolean).join(" · ")}
                </p>
                <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                  {selected.seeker?.phone && <a href={`tel:${selected.seeker.phone}`} className="text-blue underline">{selected.seeker.phone}</a>}
                  {selected.seeker?.email && <a href={`mailto:${selected.seeker.email}`} className="text-blue underline">{selected.seeker.email}</a>}
                </p>
              </div>
              {selected.cover_note && (
                <section>
                  <h3 className="mb-1 text-sm font-semibold">Note from applicant</h3>
                  <p className="whitespace-pre-line leading-relaxed">{selected.cover_note}</p>
                </section>
              )}
              {sp0(selected)?.skills?.length ? (
                <div className="flex flex-wrap gap-2">{sp0(selected)!.skills.map((s) => <span key={s} className="chip">{s}</span>)}</div>
              ) : null}
              <a href={`/employer/applications/${selected.id}/cv`} target="_blank" rel="noopener" className="btn btn-outline">
                Open CV ({selected.cv_path?.endsWith(".pdf") ? "PDF" : "Word"})
              </a>
              <section>
                <h3 className="mb-2 text-sm font-semibold">Status</h3>
                <ApplicantStatusForm applicationId={selected.id} status={selected.status} />
              </section>
              <section className="space-y-2">
                {notes?.map((n) => (
                  <p key={n.id} className="rounded-lg bg-page p-3 text-sm">
                    {n.body} <span className="text-xs text-muted">· {formatDate(n.created_at)}</span>
                  </p>
                ))}
                <NoteForm applicationId={selected.id} />
              </section>
            </article>
          )}
        </div>
      )}
    </div>
  );
}
