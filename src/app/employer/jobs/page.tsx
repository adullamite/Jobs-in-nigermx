import Link from "next/link";
import { requireEmployer } from "@/lib/auth";
import { getMyCompany } from "@/lib/employer";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";

export const metadata = { title: "Your jobs" };

export default async function EmployerJobsPage() {
  const profile = await requireEmployer();
  const company = await getMyCompany(profile.id);
  const supabase = await createClient();
  const { data: jobs } = company
    ? await supabase
        .from("jobs")
        .select("id, title, slug, status, created_at, published_at, expires_at, town, lga:lgas(name), applications(count)")
        .eq("company_id", company.id)
        .order("created_at", { ascending: false })
    : { data: [] };

  return (
    <section className="card p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">Your jobs</h1>
        <Link href="/employer/jobs/new" className="btn btn-primary">+ Post a job</Link>
      </div>
      {jobs?.length ? (
        <div className="-mx-5 overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="px-5 py-2 font-medium">Job</th>
                <th className="py-2 font-medium">Status</th>
                <th className="py-2 font-medium">Applicants</th>
                <th className="py-2 font-medium">Ends</th>
                <th className="px-5 py-2"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {jobs.map((j) => (
                <tr key={j.id}>
                  <td className="px-5 py-3">
                    <Link href={`/employer/jobs/${j.id}`} className="font-semibold hover:text-blue">{j.title}</Link>
                    <div className="text-muted">{j.town ?? j.lga?.name} · created {formatDate(j.created_at)}</div>
                  </td>
                  <td className="py-3"><StatusBadge status={j.status} /></td>
                  <td className="py-3">{j.applications?.[0]?.count ?? 0}</td>
                  <td className="py-3 text-muted">{j.status === "published" && j.expires_at ? formatDate(j.expires_at) : "—"}</td>
                  <td className="px-5 py-3 text-right">
                    <Link href={`/employer/jobs/${j.id}/applicants`} className="font-semibold text-blue">Applicants</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="py-8 text-center text-muted">No jobs yet. Your first job post is free once you&apos;re verified.</p>
      )}
    </section>
  );
}
