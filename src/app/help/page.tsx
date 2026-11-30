import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Help centre",
  description: "Answers for job seekers and employers using Jobs in NigerMx, and how to contact us.",
  alternates: { canonical: "/help" },
};

const SECTIONS: { title: string; items: [string, string][] }[] = [
  {
    title: "Job seekers",
    items: [
      ["Does it cost anything?", "No. Searching, saving and applying for jobs is free, always."],
      ["How do I apply?", "Create an account, upload your CV (PDF or Word, up to 2 MB), then tap Apply on any job. Some employers ask you to apply by email or on their own site instead; the job page says which."],
      ["Who can see my CV?", "Only employers whose jobs you apply to. They open it through a link that expires after a few minutes."],
      ["How do I know if an employer replied?", "Your dashboard shows each application's status: applied, viewed, shortlisted, interview, offered or not selected. We also email you when it changes."],
      ["An employer asked me for money. What do I do?", "Don't pay. Tap \"Report this job\" on the advert and choose \"They asked me for money\". We'll take it down and suspend the employer."],
      ["How do I get job alerts?", "Go to Dashboard → Job alerts, turn on emails and choose the LGAs you want."],
    ],
  },
  {
    title: "Employers",
    items: [
      ["How do I post a job?", "Create an employer account, add your business details, and post. Your first job is free once you're verified."],
      ["How long does verification take?", "Usually one working day. Adding your CAC number and a working phone number makes it faster."],
      ["How do I pay?", "Choose a plan on the billing page, pay by bank transfer using the reference shown, then upload your receipt. Credits are added once the payment is confirmed."],
      ["Why is my job in review?", "We check every advert before it goes live. Once you have three approved jobs, later posts can go live straight away."],
      ["How do I see applicants?", "Open Jobs → Applicants. You can open CVs, shortlist, invite to interview or mark as not selected; the applicant gets an email each time."],
    ],
  },
  {
    title: "Your account and data",
    items: [
      ["I forgot my password", "Use \"Forgot password?\" on the log-in page, or ask for a login link by email."],
      ["Can I download or delete my data?", "Yes. Go to Settings in your dashboard to download your data or delete your account."],
    ],
  },
];

export default function HelpPage() {
  const wa = whatsappLink("Hello Jobs in NigerMx, I need help with…");
  return (
    <div className="container-page max-w-3xl py-8 sm:py-12">
      <h1 className="text-3xl font-bold sm:text-4xl">Help centre</h1>
      {SECTIONS.map((s) => (
        <section key={s.title} className="mt-10">
          <h2 className="text-xl font-bold">{s.title}</h2>
          <div className="mt-3 space-y-2">
            {s.items.map(([q, a]) => (
              <details key={q} className="card p-4">
                <summary className="cursor-pointer font-semibold">{q}</summary>
                <p className="mt-2 text-muted">{a}</p>
              </details>
            ))}
          </div>
        </section>
      ))}
      <section id="contact" className="mt-12 rounded-2xl bg-navy p-6 text-white">
        <h2 className="text-xl font-bold">Contact us</h2>
        <p className="mt-1 text-white/80">We reply within one working day.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          {wa && <a href={wa} target="_blank" rel="noopener" className="btn btn-amber">WhatsApp</a>}
          {CONTACT_EMAIL && <a href={`mailto:${CONTACT_EMAIL}`} className="btn border border-white/40 text-white">{CONTACT_EMAIL}</a>}
        </div>
        <p className="mt-4 text-sm text-white/70">To report a job, use the <Link href="/jobs" className="underline">Report this job</Link> link on the advert itself.</p>
      </section>
    </div>
  );
}
