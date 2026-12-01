import Link from "next/link";
import { JobCard } from "@/components/job-card";
import { SearchForm } from "@/components/search-form";
import { JOB_TYPE_LABELS, WORK_MODE_LABELS } from "@/lib/format";
import { PAGE_SIZE, getCategories, getLgas, searchJobs, type JobFilters } from "@/lib/queries";
import type { JobType, WorkMode } from "@/lib/types";

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined;

/** Reads filters from the URL. `fixed` filters (from a landing page path) win over the query string. */
export function parseFilters(sp: SP, fixed: Partial<JobFilters> = {}): JobFilters {
  const type = one(sp.type);
  const mode = one(sp.mode);
  const posted = Number(one(sp.posted));
  return {
    q: one(sp.q)?.slice(0, 100),
    lga: one(sp.lga),
    category: one(sp.category),
    type: type && type in JOB_TYPE_LABELS ? (type as JobType) : undefined,
    mode: mode && mode in WORK_MODE_LABELS ? (mode as WorkMode) : undefined,
    posted: posted === 1 || posted === 7 || posted === 30 ? posted : undefined,
    salaryOnly: one(sp.salary) === "1",
    government: one(sp.gov) === "1",
    sort: one(sp.sort) === "salary" ? "salary" : "newest",
    page: Math.max(1, Number(one(sp.page)) || 1),
    ...fixed,
  };
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={`chip min-h-9 ${active ? "bg-blue text-white" : "border border-line bg-white text-ink hover:border-blue"}`}
    >
      {children}
    </Link>
  );
}

export async function JobSearch({
  sp,
  basePath = "/jobs",
  fixed = {},
  heading,
  intro,
}: {
  sp: SP;
  basePath?: string;
  fixed?: Partial<JobFilters>;
  heading?: string;
  intro?: React.ReactNode;
}) {
  const f = parseFilters(sp, fixed);
  const [lgas, categories, { jobs, total }] = await Promise.all([getLgas(), getCategories(), searchJobs(f)]);

  const lgaName = lgas.find((l) => l.slug === f.lga)?.name;
  const catName = categories.find((c) => c.slug === f.category)?.name;
  const title =
    heading ?? `${f.government ? "Government" : catName ?? (f.q ? `“${f.q}”` : "All")} jobs in ${lgaName ?? "Niger State"}`;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = f.page ?? 1;
  const first = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const last = Math.min(page * PAGE_SIZE, total);

  // Links keep the other filters; filters fixed by the path aren't repeated in the query.
  const href = (patch: Record<string, string | undefined>) => {
    const cur: Record<string, string | undefined> = {
      q: f.q,
      lga: fixed.lga ? undefined : f.lga,
      category: fixed.category ? undefined : f.category,
      type: f.type,
      mode: f.mode,
      posted: f.posted ? String(f.posted) : undefined,
      salary: f.salaryOnly ? "1" : undefined,
      gov: fixed.government ? undefined : f.government ? "1" : undefined,
      sort: f.sort === "salary" ? "salary" : undefined,
      page: undefined,
      ...patch,
    };
    const p = new URLSearchParams();
    Object.entries(cur).forEach(([k, v]) => v && p.set(k, v));
    const s = p.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  const anyFilter = f.q || (!fixed.lga && f.lga) || (!fixed.category && f.category) || f.type || f.mode || f.posted || f.salaryOnly;

  return (
    <>
      <div className="bg-navy py-5">
        <div className="container-page">
          <SearchForm lgas={lgas} categories={categories} defaults={{ q: f.q, lga: f.lga, category: f.category }} />
        </div>
      </div>

      <div className="container-page grid gap-6 py-8 lg:grid-cols-[15rem_1fr]">
        <aside aria-label="Filters" className="order-2 space-y-5 lg:order-1">
          <details className="card p-4 lg:open:block" open>
            <summary className="cursor-pointer font-semibold lg:hidden">Filters</summary>
            <div className="mt-3 space-y-5 lg:mt-0">
              <div>
                <h2 className="mb-2 text-sm font-semibold">Job type</h2>
                <div className="flex flex-wrap gap-2">
                  <Chip href={href({ type: undefined })} active={!f.type}>Any</Chip>
                  {Object.entries(JOB_TYPE_LABELS).map(([v, l]) => (
                    <Chip key={v} href={href({ type: v })} active={f.type === v}>{l}</Chip>
                  ))}
                </div>
              </div>
              <div>
                <h2 className="mb-2 text-sm font-semibold">Work mode</h2>
                <div className="flex flex-wrap gap-2">
                  <Chip href={href({ mode: undefined })} active={!f.mode}>Any</Chip>
                  {Object.entries(WORK_MODE_LABELS).map(([v, l]) => (
                    <Chip key={v} href={href({ mode: v })} active={f.mode === v}>{l}</Chip>
                  ))}
                </div>
              </div>
              <div>
                <h2 className="mb-2 text-sm font-semibold">Date posted</h2>
                <div className="flex flex-wrap gap-2">
                  <Chip href={href({ posted: undefined })} active={!f.posted}>Any time</Chip>
                  <Chip href={href({ posted: "1" })} active={f.posted === 1}>Last 24 hours</Chip>
                  <Chip href={href({ posted: "7" })} active={f.posted === 7}>Last 7 days</Chip>
                  <Chip href={href({ posted: "30" })} active={f.posted === 30}>Last 30 days</Chip>
                </div>
              </div>
              <div>
                <h2 className="mb-2 text-sm font-semibold">Salary</h2>
                <Chip href={href({ salary: f.salaryOnly ? undefined : "1" })} active={Boolean(f.salaryOnly)}>Shows salary</Chip>
              </div>
              {!fixed.government && (
                <div>
                  <h2 className="mb-2 text-sm font-semibold">Employer</h2>
                  <Chip href={href({ gov: f.government ? undefined : "1" })} active={Boolean(f.government)}>Government only</Chip>
                </div>
              )}
              {anyFilter && (
                <Link href={basePath} className="inline-block text-sm font-semibold text-blue">Clear all filters</Link>
              )}
            </div>
          </details>
        </aside>

        <section aria-labelledby="results-heading" className="order-1 lg:order-2">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 id="results-heading" className="text-2xl font-bold">{title}</h1>
              {intro && <div className="mt-1 max-w-2xl text-sm text-muted">{intro}</div>}
              <p className="mt-1 text-sm text-muted">
                {total > 0 ? `Showing ${first}–${last} of ${total} jobs` : "No jobs match this search yet"}
              </p>
            </div>
            <nav className="segmented" aria-label="Sort">
              <Link href={href({ sort: undefined })} aria-current={f.sort !== "salary" ? "true" : undefined}>Newest</Link>
              <Link href={href({ sort: "salary" })} aria-current={f.sort === "salary" ? "true" : undefined}>Highest salary</Link>
            </nav>
          </div>

          {jobs.length > 0 ? (
            <div className="grid gap-3">
              {jobs.map((job) => <JobCard key={job.id} job={job} />)}
            </div>
          ) : (
            <NoResults
              removals={[
                f.q && { label: `“${f.q}”`, href: href({ q: undefined }) },
                !fixed.lga && f.lga && { label: lgaName ?? f.lga, href: href({ lga: undefined }) },
                !fixed.category && f.category && { label: catName ?? f.category, href: href({ category: undefined }) },
                f.type && { label: JOB_TYPE_LABELS[f.type], href: href({ type: undefined }) },
                f.mode && { label: WORK_MODE_LABELS[f.mode], href: href({ mode: undefined }) },
                f.posted && { label: `Last ${f.posted === 1 ? "24 hours" : `${f.posted} days`}`, href: href({ posted: undefined }) },
                f.salaryOnly && { label: "Shows salary", href: href({ salary: undefined }) },
                !fixed.government && f.government && { label: "Government only", href: href({ gov: undefined }) },
              ].filter((x): x is { label: string; href: string } => Boolean(x))}
              searchedText={Boolean(f.q)}
              placeName={lgaName}
              fallback={total === 0 ? await searchJobs({ pageSize: 4 }) : null}
            />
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

export function JobsSkeleton() {
  return (
    <>
      <div className="bg-navy py-5"><div className="container-page h-11" /></div>
      <div className="container-page grid gap-3 py-8" aria-busy="true" aria-label="Loading jobs">
        {Array.from({ length: 5 }, (_, i) => <div key={i} className="card h-28 skeleton" />)}
      </div>
    </>
  );
}

/** Zero results: never a dead end. Offers to drop each filter, other places, the newest jobs and alerts. */
function NoResults({
  removals,
  searchedText,
  placeName,
  fallback,
}: {
  removals: { label: string; href: string }[];
  searchedText: boolean;
  placeName?: string;
  fallback: { jobs: import("@/lib/types").JobListItem[]; total: number } | null;
}) {
  return (
    <div className="space-y-6">
      <div className="card p-6 sm:p-8">
        <p className="text-lg font-bold">No jobs match {removals.length ? "all of these filters" : placeName ? `in ${placeName} yet` : "yet"}</p>
        {removals.length > 0 && (
          <>
            <p className="mt-1 text-sm text-muted">Remove a filter to see more:</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {removals.map((r) => (
                <Link key={r.label} href={r.href} className="chip min-h-9 border border-line bg-white text-ink hover:border-blue">
                  {r.label} <span aria-hidden="true">✕</span>
                  <span className="sr-only">remove this filter</span>
                </Link>
              ))}
            </div>
          </>
        )}
        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-muted">
          {searchedText && <li>Check the spelling, or try a broader word such as “teacher”, “driver” or “nurse”.</li>}
          {placeName && <li>Jobs in nearby LGAs may still be close to you. <Link href="/jobs/lga" className="text-blue underline">Browse all 25 LGAs</Link>.</li>}
          <li>New jobs are added every day. <Link href="/dashboard/alerts" className="text-blue underline">Get them by email</Link> and you won&apos;t miss the next one.</li>
        </ul>
      </div>
      {fallback && fallback.jobs.length > 0 && (
        <section>
          <h2 className="mb-3 font-bold">Newest jobs in Niger State</h2>
          <div className="grid gap-3">{fallback.jobs.map((j) => <JobCard key={j.id} job={j} />)}</div>
        </section>
      )}
    </div>
  );
}
