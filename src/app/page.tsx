import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import { JobCard } from "@/components/job-card";
import { SearchForm } from "@/components/search-form";
import { CtaBand, Faq, SectionHeading, StatsBand, stagger } from "@/components/blocks";
import { getCategories, getFeaturedJobs, getHomeStats, getLgas, searchJobs } from "@/lib/queries";

const STEPS = [
  { n: "01", title: "Search near you", body: "Pick your LGA or town and see jobs close to home, from Minna to New Bussa." },
  { n: "02", title: "Apply for free", body: "Upload your CV once and apply in a few taps. Applying never costs money." },
  { n: "03", title: "Hear back", body: "Track every application and get an email when the employer replies." },
];

const POPULAR_LGAS = ["chanchaga", "bosso", "bida", "suleja", "kontagora", "tafa", "lapai", "mokwa"];

const FAQ: [string, string][] = [
  ["Is it free for job seekers?", "Yes. Searching, saving and applying for jobs is free, always."],
  ["How do you know the employers are real?", "We check every business before its jobs go live, and review every advert. Anyone can report a job; three reports hide it until we check."],
  ["Do I need a CV?", "For jobs you apply to on the site, yes. Upload it once as a PDF or Word file and reuse it for every application."],
  ["Can I get jobs by email?", "Yes. Turn on job alerts in your dashboard and choose your LGAs. We send new jobs once a day."],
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
  const popular = POPULAR_LGAS.map((s) => lgas.find((l) => l.slug === s)).filter((l) => l !== undefined);

  return (
    <>
      <section className="hero-glow relative overflow-hidden text-white">
        <svg aria-hidden="true" viewBox="0 0 1440 640" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
          <g fill="none" stroke="#fff" strokeOpacity="0.07" strokeWidth="2">
            <path d="M-40 520c180-60 300 40 480-10s260-170 470-120 300 150 560 40" />
            <path d="M-40 560c180-60 300 40 480-10s260-170 470-120 300 150 560 40" />
            <path d="M-40 600c180-60 300 40 480-10s260-170 470-120 300 150 560 40" />
          </g>
        </svg>
        <div className="container-page relative flex flex-col items-center py-14 text-center md:py-24">
          <span className="proof-pill rise" style={stagger(0)}>
            <span className="stack" aria-hidden="true">
              <span className="bg-amber text-navy">MN</span>
              <span className="bg-blue text-white">BD</span>
              <span className="bg-white text-navy">SL</span>
            </span>
            Verified employers in all 25 LGAs
          </span>
          <h1 className="rise mt-6 max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight md:text-6xl" style={stagger(1)}>
            Good jobs, close to home in <span className="text-amber">Niger&nbsp;State</span>
          </h1>
          <p className="rise mt-5 max-w-xl text-white/80 md:text-lg" style={stagger(2)}>
            Employers from Minna to New Bussa post here first. Search by your LGA and apply for free.
          </p>
          <div className="hero-search rise mt-8 w-full max-w-4xl text-left" style={stagger(3)}>
            <SearchForm lgas={lgas} categories={categories} />
          </div>
          {popular.length > 0 && (
            <div className="rise mt-5 flex flex-wrap justify-center gap-2 text-sm" style={stagger(4)}>
              <span className="text-white/60">Popular:</span>
              {popular.map((l) => (
                <Link key={l.slug} href={`/jobs/lga/${l.slug}`} className="rounded-full border border-white/20 px-3 py-1 text-white/85 hover:border-amber hover:text-white">
                  {l.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="container-page -mt-8 relative">
        <StatsBand
          items={
            // Live numbers once there's enough to show; trust points before that.
            stats.open >= 5
              ? [
                  { label: "Open jobs", value: stats.open },
                  { label: "New this week", value: stats.thisWeek },
                  { label: "Verified employers", value: stats.employers },
                  { label: "LGAs covered", value: 25 },
                ]
              : [
                  { label: "To apply, always", value: "Free" },
                  { label: "LGAs covered", value: 25 },
                  { label: "Employers checked", value: "100%" },
                  { label: "For every application", value: "1 CV" },
                ]
          }
        />
      </div>

      {featured.length > 0 && (
        <section className="container-page reveal pt-14" aria-labelledby="featured-heading">
          <h2 id="featured-heading" className="mb-5 text-2xl font-bold sm:text-3xl">Featured jobs</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {featured.map((job) => <JobCard key={job.id} job={job} />)}
          </div>
        </section>
      )}

      <section className="container-page reveal py-14">
        <SectionHeading
          title="Latest openings"
          intro={`${latest.total} jobs across Niger State, newest first`}
          action={<Link href="/jobs" className="hidden text-sm font-semibold text-blue sm:inline">See all jobs →</Link>}
        />
        {latest.jobs.length > 0 ? (
          <div className="grid gap-3">
            {latest.jobs.map((job) => <JobCard key={job.id} job={job} />)}
          </div>
        ) : (
          <div className="card p-8 text-center text-muted">No jobs are live yet. The first verified employers are being approved now.</div>
        )}
        <Link href="/jobs" className="btn btn-outline mt-5 w-full sm:hidden">See all jobs</Link>
      </section>

      {categories.length > 0 && (
        <section className="container-page reveal pb-14">
          <SectionHeading title="Browse by sector" action={<Link href="/jobs/lga" className="text-sm font-semibold text-blue">Or browse by LGA →</Link>} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((c) => (
              <Link key={c.slug} href={`/jobs/category/${c.slug}`} className="card card-hover flex min-h-16 items-center p-4 text-sm font-semibold">
                {c.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="bg-white py-14 reveal">
        <div className="container-page">
          <SectionHeading title="How it works" intro="Three steps from search to interview." />
          <ol className="grid gap-6 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="border-t-2 border-navy pt-4">
                <span className="font-display text-sm font-bold text-blue">{s.n}</span>
                <h3 className="mt-1 text-lg font-bold">{s.title}</h3>
                <p className="mt-1 text-muted">{s.body}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 rounded-xl border border-amber bg-amber-50 p-4 text-sm">
            <strong className="text-navy">Never pay to apply.</strong> Real employers on Jobs in NigerMx will never ask you for money. If one does, report the job.
          </p>
        </div>
      </section>

      <div className="container-page space-y-14 py-14">
        <Faq items={FAQ} intro={<>More answers in the <Link href="/help" className="text-blue underline">help centre</Link>.</>} />
        <CtaBand
          title="Hiring in Niger State?"
          body="Reach job seekers in all 25 LGAs. Your first job post is free once your business is verified."
          primary={{ href: "/employer/jobs/new", label: "Post a job" }}
          secondary={{ href: "/pricing", label: "See prices" }}
        />
      </div>
    </>
  );
}
