import Link from "next/link";
import { requireSeeker } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";
import { toggleSave } from "@/app/actions/seeker";

export const metadata = { title: "Saved jobs" };

export default async function SavedPage() {
  const profile = await requireSeeker();
  const supabase = await createClient();
  const { data } = await supabase
    .from("saved_jobs")
    .select("created_at, job:jobs(id, title, slug, status, deadline, company:companies(name), lga:lgas(name))")
    .eq("seeker_id", profile.id)
    .order("created_at", { ascending: false });

  return (
    <section className="card p-5">
      <h1 className="text-xl font-bold">Saved jobs</h1>
      {data?.length ? (
        <ul className="mt-2 divide-y divide-line">
          {data.map((s) =>
            s.job ? (
              <li key={s.job.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div>
                  <Link href={`/jobs/${s.job.slug}`} className="font-semibold hover:text-blue">{s.job.title}</Link>
                  <p className="text-sm text-muted">
                    {[s.job.company?.name, s.job.lga?.name, s.job.deadline ? `Closes ${formatDate(s.job.deadline)}` : null].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {s.job.status !== "published" && <StatusBadge status="closed" />}
                  <form action={toggleSave}>
                    <input type="hidden" name="job_id" value={s.job.id} />
                    <input type="hidden" name="slug" value={s.job.slug} />
                    <input type="hidden" name="saved" value="1" />
                    <button className="btn btn-outline text-sm">Remove</button>
                  </form>
                </div>
              </li>
            ) : null,
          )}
        </ul>
      ) : (
        <p className="py-8 text-center text-muted">No saved jobs yet. Tap “Save” on a job to keep it for later.</p>
      )}
    </section>
  );
}
