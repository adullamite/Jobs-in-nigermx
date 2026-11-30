import Link from "next/link";
import { requireEmployer } from "@/lib/auth";
import { getMyCompany, getMyCredits } from "@/lib/employer";
import { getCategoryOptions, getLgaOptions } from "@/lib/seeker";
import { JobForm } from "@/components/forms/employer-forms";

export const metadata = { title: "Post a job" };

export default async function NewJobPage() {
  const profile = await requireEmployer();
  const company = await getMyCompany(profile.id);
  if (!company) {
    return (
      <div className="card p-6">
        <h1 className="text-xl font-bold">Add your business first</h1>
        <p className="mt-2 text-muted">We verify every employer before their jobs go live.</p>
        <Link href="/employer/company" className="btn btn-primary mt-4">Add business details</Link>
      </div>
    );
  }
  const [lgas, categories, credits] = await Promise.all([getLgaOptions(), getCategoryOptions(), getMyCredits(company.id)]);
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_17rem]">
      <section className="card p-5 sm:p-6">
        <h1 className="mb-5 text-xl font-bold">Post a job</h1>
        <JobForm job={null} lgas={lgas} categories={categories} defaultLgaId={company.lga_id} />
      </section>
      <aside className="card h-fit space-y-3 p-5 text-sm">
        <h2 className="font-bold">What happens next</h2>
        <ol className="list-decimal space-y-2 pl-4 text-muted">
          <li>We review the advert, usually within a few hours.</li>
          <li>It goes live for 30 days{credits.freePostAvailable ? " (your first post is free)" : " and uses 1 credit"}.</li>
          <li>You get an email for each applicant.</li>
        </ol>
        <p className="font-semibold">Credits: {credits.balance}{credits.freePostAvailable ? " + 1 free post" : ""}</p>
        {company.verification_status !== "verified" && (
          <p className="rounded-lg bg-amber-50 p-3">Your business isn&apos;t verified yet. Jobs wait in review until it is.</p>
        )}
      </aside>
    </div>
  );
}
