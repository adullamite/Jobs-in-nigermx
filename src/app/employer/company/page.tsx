import Link from "next/link";
import { requireEmployer } from "@/lib/auth";
import { getMyCompany } from "@/lib/employer";
import { getCategoryOptions, getLgaOptions } from "@/lib/seeker";
import { CompanyForm } from "@/components/forms/employer-forms";
import { StatusBadge } from "@/components/status-badge";

export const metadata = { title: "Business profile" };

export default async function CompanyPage({ searchParams }: PageProps<"/employer/company">) {
  const sp = await searchParams;
  const profile = await requireEmployer();
  const [company, lgas, sectors] = await Promise.all([getMyCompany(profile.id), getLgaOptions(), getCategoryOptions()]);
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_18rem]">
      <section className="card p-5 sm:p-6">
        {sp.welcome === "1" && !company && (
          <ol className="mb-6 grid grid-cols-2 gap-2 text-xs font-semibold" aria-label="Steps">
            <li className="border-t-4 border-blue pt-2 text-blue">1 · Account ✓</li>
            <li className="border-t-4 border-blue pt-2 text-blue" aria-current="step">2 · Business details</li>
          </ol>
        )}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{company ? "Business profile" : "Tell us about your business"}</h1>
          {company && <StatusBadge status={company.verification_status} />}
        </div>
        {company?.verification_status === "rejected" && company.rejection_reason && (
          <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-danger">Reason: {company.rejection_reason}</p>
        )}
        <CompanyForm company={company} lgas={lgas} sectors={sectors} />
      </section>
      <aside className="card h-fit space-y-3 p-5 text-sm">
        <h2 className="font-bold">Why we verify</h2>
        <p className="text-muted">
          Job seekers in Niger State are often targeted by fake adverts. Checking every business keeps the site trusted, so your
          real vacancies get more applicants.
        </p>
        <p className="text-muted">We may call the business phone number or check your CAC number.</p>
        {company?.verification_status === "verified" && (
          <Link href={`/companies/${company.slug}`} className="btn btn-outline w-full">View public page</Link>
        )}
      </aside>
    </div>
  );
}
