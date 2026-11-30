import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JOB_TYPE_LABELS, WORK_MODE_LABELS, formatDate, formatSalary, initials, timeAgo } from "@/lib/format";
import { getJobBySlug } from "@/lib/queries";

export async function generateMetadata({ params }: PageProps<"/jobs/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const job = await getJobBySlug(slug);
  if (!job) return { title: "Job not found" };
  return {
    title: `${job.title} at ${job.company?.name ?? "employer"}, ${job.lga?.name ?? "Niger State"}`,
    description: job.description.slice(0, 155),
  };
}

function Paragraphs({ text }: { text: string }) {
  return (
    <div className="space-y-3 leading-relaxed text-ink/90">
      {text.split(/\n{2,}/).map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}
    </div>
  );
}

export default function JobPage({ params }: PageProps<"/jobs/[slug]">) {
  return (
    <Suspense fallback={<div className="container-page py-8"><div className="card h-96 animate-pulse" aria-busy="true" /></div>}>
      <JobView params={params} />
    </Suspense>
  );
}

async function JobView({ params }: Pick<PageProps<"/jobs/[slug]">, "params">) {
  const { slug } = await params;
  const job = await getJobBySlug(slug);
  if (!job) notFound();

  const closed = job.status !== "published";
  const salary = formatSalary(job.salary_min, job.salary_max, job.show_salary);
  const company = job.company?.name ?? "Employer";
  const place = [job.town, job.lga?.name].filter(Boolean).join(", ");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: job.description,
    datePosted: job.published_at,
    validThrough: job.deadline ?? job.expires_at,
    employmentType: job.job_type.toUpperCase(),
    hiringOrganization: { "@type": "Organization", name: company },
    jobLocation: {
      "@type": "Place",
      address: { "@type": "PostalAddress", addressLocality: job.town ?? job.lga?.name, addressRegion: "Niger State", addressCountry: "NG" },
    },
    ...(salary && {
      baseSalary: {
        "@type": "MonetaryAmount",
        currency: "NGN",
        value: { "@type": "QuantitativeValue", minValue: job.salary_min, maxValue: job.salary_max, unitText: "MONTH" },
      },
    }),
  };

  return (
    <div className="container-page py-8">
      {!closed && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      )}
      <Link href="/jobs" className="text-sm font-semibold text-blue">← Back to jobs</Link>

      {closed && (
        <div className="mt-4 rounded-xl border border-amber bg-amber-50 p-4 text-sm">
          This job is no longer taking applications. <Link href={`/jobs?lga=${job.lga?.slug ?? ""}`} className="font-semibold text-blue">See similar jobs in {job.lga?.name ?? "Niger State"}</Link>
        </div>
      )}

      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <article className="card p-5 sm:p-8">
          <div className="flex gap-4">
            <div aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-50 font-display text-lg font-bold text-blue">
              {initials(company)}
            </div>
            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">{job.title}</h1>
              <p className="mt-1 text-muted">
                {company}
                {job.company?.verification_status === "verified" && <span className="ml-1.5 font-medium text-success">· Verified employer</span>}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {place && <span className="chip">{place}</span>}
            <span className="chip">{JOB_TYPE_LABELS[job.job_type]}</span>
            <span className="chip">{WORK_MODE_LABELS[job.work_mode]}</span>
            {job.category && <span className="chip">{job.category.name}</span>}
            {salary && <span className="chip font-semibold text-ink">{salary}</span>}
          </div>

          <section className="mt-8">
            <h2 className="mb-3 text-lg font-bold">About the job</h2>
            <Paragraphs text={job.description} />
          </section>
          {job.requirements && (
            <section className="mt-8">
              <h2 className="mb-3 text-lg font-bold">Requirements</h2>
              <Paragraphs text={job.requirements} />
            </section>
          )}
          {job.benefits && (
            <section className="mt-8">
              <h2 className="mb-3 text-lg font-bold">Benefits</h2>
              <Paragraphs text={job.benefits} />
            </section>
          )}
        </article>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="card space-y-3 p-5">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-muted">Posted</dt><dd>{timeAgo(job.published_at)}</dd></div>
              {job.deadline && <div className="flex justify-between gap-3"><dt className="text-muted">Closes</dt><dd>{formatDate(job.deadline)}</dd></div>}
            </dl>
            {!closed && (
              <Link href={`/jobs/${job.slug}/apply`} className="btn btn-primary w-full">Apply now</Link>
            )}
            <Link href={`/jobs/${job.slug}/report`} className="block text-center text-sm text-muted underline">Report this job</Link>
          </div>
          <div className="rounded-xl border border-amber bg-amber-50 p-4 text-sm">
            <strong className="text-navy">Never pay to apply.</strong> If anyone asks you for money for this job, report it.
          </div>
        </aside>
      </div>
    </div>
  );
}
