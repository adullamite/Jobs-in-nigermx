import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import { JobCard } from "@/components/job-card";
import { SearchForm } from "@/components/search-form";
import { getCategories, getFeaturedJobs, getHomeStats, getLgas, searchJobs } from "@/lib/queries";

const STEPS = [
  { n: "1", title: "Search near you", body: "Pick your LGA or town and see jobs close to home." },
  { n: "2", title: "Apply for free", body: "Send your CV in a few taps. Applying never costs money." },
  { n: "3", title: "Hear back", body: "Track each application from your dashboard." },
];

export default async function HomePage() {
  "use cache";
  cacheLife("minutes");
  cacheTag("jobs");

  const [lgas, categories, stats, latest, featured] = await Promise.all([
    getLgas(),
    getCategories(),
    getHomeStats(),
    searchJobs({ page: 1, pageSize: 8 }),
    getFeaturedJobs(4),
  ]);

  return (
    <>
      <section className="relative overflow-hidden bg-navy text-white">
        <svg aria-hidden="true" viewBox="0 0 1440 640" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
          <g fill="none" stroke="#fff" strokeOpacity="0.06" strokeWidth="2">
            <path d="M-40 520c180-60 300 40 480-10s260-170 470-120 300 150 560 40" />
            <path d="M-40 560c180-60 300 40 480-10s260-170 470-120 300 150 560 40" />
            <path d="M-40 600c180-60 300 40 480-10s260-170 470-120 300 150 560 40" />
          </g>
        </svg>
        <div className="container-page relative py-12 md:py-20">
          <div className="mb-6 flex flex-wrap gap-x-6 gap-y-1 text-sm text-white/75">
            <span><strong className="text-amber">{stats.thisWeek}</strong> new this week</span>
            <span><strong className="text-amber">{stats.open}</strong> open now</span>
            <span><strong className="text-amber">25</strong> LGAs covered</span>
          </div>
          <h1 className="max-w-2xl text-3xl font-bold leading-tight md:text-5xl">
            Good jobs, close to home in <span className="text-amber">Niger State</span>
          </h1>
          <p className="mt-4 max-w-xl text-white/80 md:text-lg">
            Verified employers from Minna to New Bussa post here first. Search by your LGA and apply for free.
          </p>
          <div className="mt-8 rounded-2xl bg-white/10 p-3 backdrop-blur">
            <SearchForm lgas={lgas} categories={categories} />
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="container-page pt-12" aria-labelledby="featured-heading">
          <h2 id="featured-heading" className="mb-4 text-2xl font-bold">Featured jobs</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {featured.map((job) => <JobCard key={job.id} job={job} />)}
          </div>
        </section>
      )}

      <section className="container-page py-12">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">Latest openings across Niger State</h2>
            <p className="text-sm text-muted">{latest.total} jobs · newest first</p>
          </div>
          <Link href="/jobs" className="hidden text-sm font-semibold text-blue sm:inline">See all jobs →</Link>
        </div>
        {latest.jobs.length > 0 ? (
          <div className="grid gap-3">
            {latest.jobs.slice(0, 8).map((job) => <JobCard key={job.id} job={job} />)}
          </div>
        ) : (
          <div className="card p-8 text-center text-muted">
            No jobs are live yet. The first verified employers are being approved now.
          </div>
        )}
        <Link href="/jobs" className="btn btn-outline mt-5 w-full sm:hidden">See all jobs</Link>
      </section>

      {lgas.length > 0 && (
        <section className="container-page pb-12">
          <h2 className="mb-4 text-2xl font-bold">Jobs near you</h2>
          <div className="flex flex-wrap gap-2">
            {lgas.map((l) => (
              <Link key={l.slug} href={`/jobs/lga/${l.slug}`} className="chip border border-line bg-white py-2 text-ink hover:border-blue hover:text-blue">
                {l.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {categories.length > 0 && (
        <section className="container-page pb-12">
          <h2 className="mb-4 text-2xl font-bold">Browse by sector</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((c) => (
              <Link key={c.slug} href={`/jobs/category/${c.slug}`} className="card p-4 text-sm font-semibold hover:border-blue hover:text-blue">
                {c.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="container-page pb-12">
        <h2 className="mb-4 text-2xl font-bold">How it works</h2>
        <ol className="grid gap-3 md:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.n} className="card p-5">
              <span className="font-display text-3xl font-bold text-amber">{s.n}</span>
              <h3 className="mt-2 font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="container-page grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-blue p-6 text-white">
          <h2 className="text-xl font-bold">Hiring in Niger State?</h2>
          <p className="mt-2 text-white/85">Your first job post is free once your business is verified.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/employer/post-job" className="btn btn-amber">Post a job</Link>
            <Link href="/pricing" className="btn border border-white/40 text-white">See prices</Link>
          </div>
        </div>
        <div className="rounded-2xl border border-amber bg-amber-50 p-6">
          <h2 className="text-xl font-bold text-navy">Never pay to apply.</h2>
          <p className="mt-2 text-muted">
            Real employers on Jobs in NigerMx will never ask you for money. If one does, report the job.
          </p>
        </div>
      </section>
    </>
  );
}
