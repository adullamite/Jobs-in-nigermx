import type { Metadata } from "next";
import Link from "next/link";
import { getPlans } from "@/lib/queries";
import { formatNaira } from "@/lib/format";

export const metadata: Metadata = {
  title: "Pricing for employers",
  description: "Post jobs to job seekers across Niger State. Your first job post is free; pay by bank transfer.",
  alternates: { canonical: "/pricing" },
};

const FAQ = [
  ["Is it free for job seekers?", "Yes, always. Job seekers never pay to search or apply, and no employer may ask them for money."],
  ["How do I pay?", "By bank transfer. After choosing a plan you get a reference such as NMX-1042. Pay, upload the receipt, and we add your credits once the payment is confirmed."],
  ["How long does a job stay up?", "30 days, or until your deadline if that's sooner. You can renew an expired job with one credit."],
  ["Why do you verify employers?", "Fake job adverts are common. Checking every business keeps the site trusted, so your real adverts get more applicants."],
  ["Do credits expire?", "Bundle credits are meant to be used within the period shown on the plan."],
];

export default async function PricingPage() {
  const plans = await getPlans();
  return (
    <div className="container-page py-8 sm:py-12">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold sm:text-4xl">Hire across Niger State</h1>
        <p className="mt-3 text-lg text-muted">Reach job seekers in all 25 LGAs. Your first job post is free once your business is verified.</p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border-2 border-amber bg-amber-50 p-5">
          <h2 className="font-bold">Free starter</h2>
          <p className="mt-1 text-sm text-muted">Your first job post, for every verified employer</p>
          <p className="mt-4 font-display text-3xl font-bold">₦0</p>
        </div>
        {plans.map((p) => (
          <div key={p.id} className="card flex flex-col p-5">
            <h2 className="font-bold">{p.name}</h2>
            <p className="mt-1 flex-1 text-sm text-muted">{p.description}</p>
            <p className="mt-4 font-display text-3xl font-bold">{p.price_kobo > 0 ? formatNaira(p.price_kobo) : "Coming soon"}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm text-muted">Hiring all year? Schools, hospitals and NGOs can ask about an unlimited yearly plan.</p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/signup?role=employer" className="btn btn-primary">Create an employer account</Link>
        <Link href="/employer/jobs/new" className="btn btn-outline">Post a job</Link>
      </div>

      <section className="mt-14 max-w-3xl">
        <h2 className="text-2xl font-bold">Questions</h2>
        <dl className="mt-4 space-y-4">
          {FAQ.map(([q, a]) => (
            <div key={q} className="card p-5">
              <dt className="font-semibold">{q}</dt>
              <dd className="mt-1 text-muted">{a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
