import Link from "next/link";
import { JOB_TYPE_LABELS, formatSalary, isNew, timeAgo } from "@/lib/format";
import type { JobListItem } from "@/lib/types";
import { CompanyAvatar } from "./company-avatar";

export function JobCard({ job }: { job: JobListItem }) {
  const salary = formatSalary(job.salary_min, job.salary_max, job.show_salary);
  const company = job.company?.name ?? "Employer";
  const verified = job.company?.verification_status === "verified";
  const place = [job.town, job.lga?.name].filter(Boolean).join(", ");

  return (
    <article className={`card card-hover relative flex gap-4 p-4 sm:p-5 ${job.is_featured ? "border-amber" : ""}`}>
      <CompanyAvatar name={company} logoPath={job.company?.logo_path} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 pr-0 sm:pr-20">
          <h3 className="text-base font-semibold sm:text-lg">
            <Link href={`/jobs/${job.slug}`} className="after:absolute after:inset-0 hover:text-blue">
              {job.title}
            </Link>
          </h3>
          {job.is_featured && <span className="chip bg-amber-50 text-navy">Featured</span>}
          {job.is_government && <span className="chip bg-navy text-white">Government</span>}
          {isNew(job.published_at) && <span className="chip bg-blue-50 text-blue">New</span>}
        </div>
        <p className="mt-0.5 text-sm text-muted">
          {company}
          {verified && <span className="ml-1.5 font-medium text-success">· Verified</span>}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {place && <span className="chip">{place}</span>}
          <span className="chip">{JOB_TYPE_LABELS[job.job_type]}</span>
          {salary && <span className="chip font-semibold text-ink">{salary}</span>}
        </div>
      </div>
      <span className="absolute right-4 top-4 hidden text-xs text-muted sm:block">{timeAgo(job.published_at)}</span>
    </article>
  );
}

export function JobList({ jobs }: { jobs: JobListItem[] }) {
  return (
    <div className="grid gap-3">
      {jobs.map((job) => (
        <JobCard key={job.id} job={job} />
      ))}
    </div>
  );
}
