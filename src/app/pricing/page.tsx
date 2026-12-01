import type { Metadata } from "next";
import Link from "next/link";
import { getPlans } from "@/lib/queries";
import { formatNaira } from "@/lib/format";
import { CtaBand, Faq, stagger } from "@/components/blocks";

export const metadata: Metadata = {
  title: "Pricing for employers",
  description: "Post jobs to job seekers across Niger State. Your first job post is free; pay by bank transfer.",
  alternates: { canonical: "/pricing" },
};

const FAQ: [string, string][] = [
  ["Is it free for job seekers?", "Yes, always. Job seekers never pay to search or apply, and no employer may ask them for money."],
  ["How do I pay?", "By bank transfer. After choosing a plan you get a reference such as NMX-1042. Pay, upload the receipt, and we add your credits once the payment is confirmed."],
  ["How long does a job stay up?", "30 days, or until your deadline if that's sooner. You can renew an expired job with one credit."],
  ["Why do you verify employers?", "Fake job adverts are common. Checking every business keeps the site trusted, so your real adverts get more applicants."],
  ["Do credits expire?", "Bundle credits are meant to be used within the period shown on the plan."],
];

const INCLUDED = ["Live for 30 days", "Applicants and CVs in your dashboard", "Email for every new applicant", "Shown on Google job search"];

export default async function PricingPage() {
  const plans = await getPlans();
  const posting = plans.filter((p) => p.credits > 0);
  const addons = plans.filter((p) => p.credits === 0);
  const popularId = posting.find((p) => p.credits === 5)?.id ?? posting[1]?.id;

  return (
    <div className="container-page py-10 sm:py-16">
      <div className="mx-auto max-w-2xl text-center">
        <p className="rise text-sm font-semibold uppercase tracking-wide text-blue" style={stagger(0)}>Pricing</p>
        <h1 className="rise mt-2 text-4xl font-bold tracking-tight sm:text-5xl" style={stagger(1)}>Hire across Niger State</h1>
        <p className="rise mt-4 text-lg text-muted" style={stagger(2)}>
          Reach job seekers in all 25 LGAs. Your first job post is free once your business is verified.
        </p>
      </div>

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="price-card rise" style={stagger(3)}>
          <h2 className="font-bold">Free starter</h2>
          <p className="muted mt-1 text-sm text-muted">Your first job post</p>
          <p className="mt-6 font-display text-4xl font-bold">₦0</p>
          <p className="muted text-sm text-muted">for every verified employer</p>
          <Link href="/signup?role=employer" className="btn btn-outline mt-6 w-full">Get started</Link>
        </div>
        {posting.map((p, i) => {
          const popular = p.id === popularId;
          return (
            <div key={p.id} className={`price-card rise ${popular ? "is-popular" : ""}`} style={stagger(4 + i)}>
              {popular && <span className="badge">Most popular</span>}
              <h2 className="font-bold">{p.name}</h2>
              <p className="muted mt-1 text-sm text-muted">{p.description}</p>
              <p className="mt-6 font-display text-4xl font-bold">{p.price_kobo > 0 ? formatNaira(p.price_kobo) : "Soon"}</p>
              <p className="muted text-sm text-muted">
                {p.price_kobo > 0 && p.credits > 1 ? `${formatNaira(Math.round(p.price_kobo / p.credits))} per job` : p.credits === 1 ? "one job post" : "price coming soon"}
              </p>
              <Link href="/employer/billing" className={`btn mt-6 w-full ${popular ? "btn-amber" : "btn-outline"}`}>Choose {p.name}</Link>
            </div>
          );
        })}
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="card reveal p-6">
          <h2 className="font-bold">Every job post includes</h2>
          <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            {INCLUDED.map((t) => (
              <li key={t} className="flex items-start gap-2">
                <span aria-hidden="true" className="mt-0.5 text-blue">✓</span>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="card reveal p-6">
          <h2 className="font-bold">Add-ons</h2>
          {addons.length ? (
            <ul className="mt-3 space-y-2 text-sm">
              {addons.map((a) => (
                <li key={a.id} className="flex justify-between gap-3">
                  <span><strong>{a.name}</strong> <span className="text-muted">{a.description}</span></span>
                  <span className="font-semibold">{a.price_kobo > 0 ? formatNaira(a.price_kobo) : "Soon"}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted">Featured listings are coming soon.</p>
          )}
          <p className="mt-3 text-sm text-muted">Hiring all year? Schools, hospitals and NGOs can ask about an unlimited yearly plan.</p>
        </div>
      </div>

      <div className="mt-16 space-y-16">
        <Faq items={FAQ} />
        <CtaBand
          title="Post your first job free"
          body="Create an employer account, add your business details and we'll verify you, usually within one working day."
          primary={{ href: "/signup?role=employer", label: "Create employer account" }}
          secondary={{ href: "/help", label: "Talk to us" }}
        />
      </div>
    </div>
  );
}
