import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JOB_TYPE_LABELS, WORK_MODE_LABELS, formatDate, formatSalary, timeAgo } from "@/lib/format";
import { getJobBySlug, getSimilarJobs } from "@/lib/queries";
import { getProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { SITE_URL, publicStorageUrl } from "@/lib/site";
import { toggleSave } from "@/app/actions/seeker";
import { CompanyAvatar } from "@/components/company-avatar";
import { JobCard } from "@/components/job-card";
import type { JobDetail } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/jobs/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const job = await getJobBySlug(slug);
  if (!job) return { title: "Job not found" };
  const title = `${job.title} at ${job.company?.name ?? "employer"}, ${job.lga?.name ?? "Niger State"}`;
  return {
    title,
    description: job.description.slice(0, 155),
    alternates: { canonical: `/jobs/${job.slug}` },
    openGraph: { title, description: job.description.slice(0, 155), type: "website" },
    robots: job.status === "published" ? undefined : { index: false },
  };
}

function Paragraphs({ text }: { text: string }) {
  return (
    <div className="space-y-3 leading-relaxed text-ink/90">
      {text.split(/\n{2,}/).map((p, i) => (
        <p key={i} className="whitespace-pre-line">{p}</p>
      ))}
    </div>
  );
}

export default function JobPage({ params }: PageProps<"/jobs/[slug]">) {
  return (
    <Suspense fallback={<div className="container-page py-8"><div className="card h-96 skeleton" aria-busy="true" /></div>}>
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
  const similar = await getSimilarJobs(job.category_id, job.id);

  return (
    <div className="container-page py-6 sm:py-8">
      {!closed && <JobPostingData job={job} />}
      <Link href="/jobs" className="text-sm font-semibold text-blue">← Back to jobs</Link>

      {closed && (
        <div className="mt-4 rounded-xl border border-amber bg-amber-50 p-4">
          <p className="font-semibold text-navy">This job is no longer taking applications.</p>
          <p className="mt-1 text-sm">
            <Link href={`/jobs?lga=${job.lga?.slug ?? ""}`} className="font-semibold text-blue underline">
              See open jobs in {job.lga?.name ?? "Niger State"}
            </Link>
          </p>
        </div>
      )}

      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <article className="card p-5 sm:p-8">
          <div className="flex gap-4">
            <CompanyAvatar name={company} logoPath={job.company?.logo_path} size={56} />
            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">{job.title}</h1>
              <p className="mt-1 text-muted">
                {job.company ? (
                  <Link href={`/companies/${job.company.slug}`} className="hover:text-blue">{company}</Link>
                ) : (
                  company
                )}
                {job.company?.verification_status === "verified" && (
                  <span className="ml-1.5 font-medium text-success">· Verified employer</span>
                )}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {job.is_government && <span className="chip bg-navy text-white">Government vacancy</span>}
            {place && <span className="chip">{place}</span>}
            <span className="chip">{JOB_TYPE_LABELS[job.job_type]}</span>
            <span className="chip">{WORK_MODE_LABELS[job.work_mode]}</span>
            {job.category && (
              <Link href={`/jobs/category/${job.category.slug}`} className="chip hover:text-blue">{job.category.name}</Link>
            )}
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
              {job.deadline && (
                <div className="flex justify-between gap-3"><dt className="text-muted">Closes</dt><dd>{formatDate(job.deadline)}</dd></div>
              )}
            </dl>
            {!closed && (
              <Suspense fallback={<ApplyButton job={job} />}>
                <ViewerActions job={job} />
              </Suspense>
            )}
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${job.title} – ${company}, ${job.lga?.name ?? "Niger State"}\n${SITE_URL}/jobs/${job.slug}`)}`}
              className="btn btn-outline w-full"
              target="_blank"
              rel="noopener"
            >
              Share on WhatsApp
            </a>
            <Link href={`/jobs/${job.slug}/report`} className="block text-center text-sm text-muted underline">Report this job</Link>
          </div>

          {job.company && (
            <div className="card p-5 text-sm">
              <h2 className="font-bold">About {company}</h2>
              {job.company.about && <p className="mt-2 line-clamp-5 text-muted">{job.company.about}</p>}
              <Link href={`/companies/${job.company.slug}`} className="mt-3 inline-block font-semibold text-blue">
                All jobs from {company} →
              </Link>
            </div>
          )}
          <div className="rounded-xl border border-amber bg-amber-50 p-4 text-sm">
            <strong className="text-navy">Never pay to apply.</strong> If anyone asks you for money for this job, report it.
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-bold">Similar jobs</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {similar.map((j) => (
              <JobCard key={j.id} job={j} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function ApplyButton({ job }: { job: JobDetail }) {
  if (job.apply_method === "email" && job.apply_email) {
    return (
      <a href={`mailto:${job.apply_email}?subject=${encodeURIComponent(`Application: ${job.title}`)}`} className="btn btn-primary w-full">
        Apply by email
      </a>
    );
  }
  if (job.apply_method === "external_link" && job.apply_url) {
    return (
      <a href={job.apply_url} target="_blank" rel="noopener nofollow" className="btn btn-primary w-full">
        Apply on employer&apos;s site
      </a>
    );
  }
  return (
    <Link href={`/jobs/${job.slug}/apply`} className="btn-swipe">
      Apply now
      <span className="btn-swipe-icon" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M16.17 11 10.8 5.64l1.42-1.42L20 12l-7.78 7.78-1.42-1.42L16.17 13H4v-2z" /></svg>
      </span>
    </Link>
  );
}

/** "Applied" and Save state for the signed-in seeker. Streams in after the cached page. */
async function ViewerActions({ job }: { job: JobDetail }) {
  const profile = await getProfile();
  const saveForm = (saved: boolean) => (
    <form action={toggleSave}>
      <input type="hidden" name="job_id" value={job.id} />
      <input type="hidden" name="slug" value={job.slug} />
      <input type="hidden" name="saved" value={saved ? "1" : "0"} />
      <button className="btn-bookmark" aria-pressed={saved}>
        <span className="btn-bookmark-icon" aria-hidden="true">
          <svg viewBox="0 0 384 512" height="15" fill="currentColor">
            <path d="M0 48v439.7C0 501.1 10.9 512 24.3 512c5 0 9.9-1.5 14-4.4L192 400l153.7 107.6c4.1 2.9 9 4.4 14 4.4 13.4 0 24.3-10.9 24.3-24.3V48c0-26.5-21.5-48-48-48H48C21.5 0 0 21.5 0 48z" />
          </svg>
        </span>
        <span className="btn-bookmark-text">{saved ? "Saved" : "Save job"}</span>
      </button>
    </form>
  );
  if (!profile) {
    return (
      <>
        <ApplyButton job={job} />
        {saveForm(false)}
      </>
    );
  }
  if (profile.role !== "seeker") return <ApplyButton job={job} />;

  const supabase = await createClient();
  const [{ data: app }, { data: saved }] = await Promise.all([
    supabase.from("applications").select("created_at").eq("job_id", job.id).eq("seeker_id", profile.id).maybeSingle(),
    supabase.from("saved_jobs").select("job_id").eq("job_id", job.id).eq("seeker_id", profile.id).maybeSingle(),
  ]);
  return (
    <>
      {app ? (
        <Link href="/dashboard" className="btn w-full bg-green-50 text-success">Applied {formatDate(app.created_at)} ✓</Link>
      ) : (
        <ApplyButton job={job} />
      )}
      {saveForm(Boolean(saved))}
    </>
  );
}

function JobPostingData({ job }: { job: JobDetail }) {
  const salary = formatSalary(job.salary_min, job.salary_max, job.show_salary);
  const typeMap: Record<string, string> = {
    full_time: "FULL_TIME", part_time: "PART_TIME", contract: "CONTRACTOR",
    internship: "INTERN", nysc: "INTERN", temporary: "TEMPORARY",
  };
  const logo = publicStorageUrl("logos", job.company?.logo_path);
  const data = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: [job.description, job.requirements, job.benefits].filter(Boolean).join("\n\n").replace(/\n/g, "<br>"),
    datePosted: job.published_at,
    validThrough: job.deadline ? `${job.deadline}T23:59:59+01:00` : job.expires_at,
    employmentType: typeMap[job.job_type],
    directApply: job.apply_method === "on_site",
    hiringOrganization: {
      "@type": "Organization",
      name: job.company?.name,
      ...(job.company?.website && { sameAs: job.company.website }),
      ...(logo && { logo }),
    },
    ...(job.work_mode === "remote"
      ? { jobLocationType: "TELECOMMUTE", applicantLocationRequirements: { "@type": "State", name: "Niger State" } }
      : {}),
    jobLocation: {
      "@type": "Place",
      address: { "@type": "PostalAddress", addressLocality: job.town ?? job.lga?.name, addressRegion: "Niger State", addressCountry: "NG" },
    },
    ...(salary && {
      baseSalary: {
        "@type": "MonetaryAmount",
        currency: "NGN",
        value: {
          "@type": "QuantitativeValue",
          ...(job.salary_min != null && { minValue: job.salary_min }),
          ...(job.salary_max != null && { maxValue: job.salary_max }),
          unitText: "MONTH",
        },
      },
    }),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
