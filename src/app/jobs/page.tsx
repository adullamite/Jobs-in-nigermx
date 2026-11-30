import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { JobCard } from "@/components/job-card";
import { SearchForm } from "@/components/search-form";
import { JOB_TYPE_LABELS } from "@/lib/format";
import { PAGE_SIZE, getCategories, getLgas, searchJobs } from "@/lib/queries";
import type { JobType } from "@/lib/types";

export const metadata: Metadata = { title: "Find jobs in Niger State" };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined;

export default function JobsPage({ searchParams }: PageProps<"/jobs">) {
  return (
    <Suspense fallback={<JobsSkeleton />}>
      <JobsResults searchParams={searchParams} />
    </Suspense>
  );
}

function JobsSkeleton() {
  return (
    <>
      <div className="bg-navy py-5"><div className="container-page h-11" /></div>
      <div className="container-page grid gap-3 py-8" aria-busy="true" aria-label="Loading jobs">
        {Array.from({ length: 5 }, (_, i) => <div key={i} className="card h-28 animate-pulse" />)}
      </div>
    </>
  );
}

async function JobsResults({ searchParams }: Pick<PageProps<"/jobs">, "searchParams">) {
  const sp = await searchParams;
  const q = one(sp.q)?.slice(0, 100);
  const lga = one(sp.lga);
  const category = one(sp.category);
  const typeParam = one(sp.type);
  const type = typeParam && typeParam in JOB_TYPE_LABELS ? (typeParam as JobType) : undefined;
  const sort = one(sp.sort) === "salary" ? "salary" : "newest";
  const salaryOnly = one(sp.salary) === "1";
  const page = Math.max(1, Number(one(sp.page)) || 1);

  const [lgas, categories, { jobs, total }] = await Promise.all([
    getLgas(),
    getCategories(),
    searchJobs({ q, lga, category, type, sort, salaryOnly, page }),
  ]);

  const lgaName = lgas.find((l) => l.slug === lga)?.name;
  const catName = categories.find((c) => c.slug === category)?.name;
  const heading = `${catName ?? (q ? `“${q}”` : "All")} jobs in ${lgaName ?? "Niger State"}`;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const first = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const last = Math.min(page * PAGE_SIZE, total);

  const href = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged = { q, lga, category, type, sort: sort === "newest" ? undefined : sort, salary: salaryOnly ? "1" : undefined, ...patch };
    Object.entries(merged).forEach(([k, v]) => v && p.set(k, v));
    const s = p.toString();
    return s ? `/jobs?${s}` : "/jobs";
  };

  return (
    <>
      <div className="bg-navy py-5">
        <div className="container-page">
          <SearchForm lgas={lgas} categories={categories} defaults={{ q, lga, category }} compact />
        </div>
      </div>

      <div className="container-page grid gap-6 py-8 lg:grid-cols-[16rem_1fr]">
        <aside className="space-y-6" aria-label="Filters">
          <div>
            <h2 className="mb-2 text-sm font-semibold">Job type</h2>
            <div className="flex flex-wrap gap-2 lg:flex-col lg:items-start">
              <Link href={href({ type: undefined, page: undefined })} className={`chip ${!type ? "bg-blue text-white" : "bg-white border border-line"}`}>Any</Link>
              {Object.entries(JOB_TYPE_LABELS).map(([value, label]) => (
                <Link key={value} href={href({ type: value, page: undefined })} className={`chip ${type === value ? "bg-blue text-white" : "bg-white border border-line"}`}>
                  {label}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <h2 className="mb-2 text-sm font-semibold">Salary</h2>
            <Link href={href({ salary: salaryOnly ? undefined : "1", page: undefined })} className={`chip ${salaryOnly ? "bg-blue text-white" : "bg-white border border-line"}`}>
              Only jobs that show salary
            </Link>
          </div>
          {(q || lga || category || type || salaryOnly) && (
            <Link href="/jobs" className="text-sm font-semibold text-blue">Clear all filters</Link>
          )}
        </aside>

        <section aria-labelledby="results-heading">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 id="results-heading" className="text-2xl font-bold">{heading}</h1>
              <p className="text-sm text-muted">
                {total > 0 ? `Showing ${first}–${last} of ${total} jobs` : "No jobs match this search yet"}
              </p>
            </div>
            <div className="flex gap-2 text-sm">
              <Link href={href({ sort: undefined, page: undefined })} className={`chip ${sort === "newest" ? "bg-navy text-white" : "bg-white border border-line"}`}>Newest</Link>
              <Link href={href({ sort: "salary", page: undefined })} className={`chip ${sort === "salary" ? "bg-navy text-white" : "bg-white border border-line"}`}>Highest salary</Link>
            </div>
          </div>

          {jobs.length > 0 ? (
            <div className="grid gap-3">{jobs.map((job) => <JobCard key={job.id} job={job} />)}</div>
          ) : (
            <div className="card p-8 text-center">
              <p className="font-semibold">Nothing here yet.</p>
              <p className="mt-1 text-sm text-muted">Try another LGA or a broader search.</p>
              <Link href="/jobs" className="btn btn-outline mt-4">See all jobs</Link>
            </div>
          )}

          {pages > 1 && (
            <nav className="mt-6 flex items-center justify-between" aria-label="Pages">
              {page > 1 ? <Link className="btn btn-outline" href={href({ page: String(page - 1) })}>Previous</Link> : <span />}
              <span className="text-sm text-muted">Page {page} of {pages}</span>
              {page < pages ? <Link className="btn btn-outline" href={href({ page: String(page + 1) })}>Next</Link> : <span />}
            </nav>
          )}
        </section>
      </div>
    </>
  );
}
