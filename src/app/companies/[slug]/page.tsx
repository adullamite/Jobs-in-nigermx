import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCompanyBySlug, searchJobs } from "@/lib/queries";
import { CompanyAvatar } from "@/components/company-avatar";
import { JobCard } from "@/components/job-card";
import { formatDate } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/companies/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const company = await getCompanyBySlug(slug);
  if (!company) return { title: "Employer not found" };
  return {
    title: `${company.name} jobs`,
    description: company.about?.slice(0, 155) ?? `Open jobs at ${company.name}, ${company.lga?.name ?? "Niger State"}.`,
    alternates: { canonical: `/companies/${slug}` },
  };
}

export default function CompanyPage({ params }: PageProps<"/companies/[slug]">) {
  return (
    <Suspense fallback={<div className="container-page py-8"><div className="card h-64 animate-pulse" /></div>}>
      <Company params={params} />
    </Suspense>
  );
}

async function Company({ params }: Pick<PageProps<"/companies/[slug]">, "params">) {
  const { slug } = await params;
  const company = await getCompanyBySlug(slug);
  if (!company) notFound();
  const { jobs, total } = await searchJobs({ company: slug, pageSize: 50 });

  return (
    <div className="container-page py-8">
      <div className="card flex flex-col gap-5 p-5 sm:flex-row sm:p-8">
        <CompanyAvatar name={company.name} logoPath={company.logo_path} size={80} />
        <div className="min-w-0">
          <h1 className="text-2xl font-bold sm:text-3xl">{company.name}</h1>
          <p className="mt-1 text-muted">
            {[company.sector?.name, company.lga?.name].filter(Boolean).join(" · ")}
            <span className="ml-2 font-medium text-success">Verified employer{company.verified_at ? ` since ${formatDate(company.verified_at)}` : ""}</span>
          </p>
          {company.about && <p className="mt-4 max-w-3xl whitespace-pre-line leading-relaxed">{company.about}</p>}
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            {company.website && (
              <a href={company.website} target="_blank" rel="noopener nofollow" className="font-semibold text-blue underline">Website</a>
            )}
            {company.address && <span className="text-muted">{company.address}</span>}
          </div>
        </div>
      </div>
      <h2 className="mb-4 mt-8 text-xl font-bold">Open jobs ({total})</h2>
      {jobs.length ? (
        <div className="grid gap-3">{jobs.map((j) => <JobCard key={j.id} job={j} />)}</div>
      ) : (
        <p className="card p-6 text-muted">{company.name} has no open jobs right now.</p>
      )}
    </div>
  );
}
