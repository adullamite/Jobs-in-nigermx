import Link from "next/link";
import { Logo } from "./logo";
import { whatsappLink } from "@/lib/site";

const COLUMNS = [
  { title: "Job seekers", links: [["/jobs", "Browse jobs"], ["/jobs/lga", "Jobs by LGA"], ["/jobs/government", "Government jobs"], ["/tips", "Career tips"]] },
  { title: "Employers", links: [["/employer/jobs/new", "Post a job"], ["/pricing", "Pricing"], ["/signup?role=employer", "Create employer account"]] },
  { title: "Company", links: [["/about", "About"], ["/help", "Help centre"], ["/help#contact", "Contact"]] },
  { title: "Legal", links: [["/privacy", "Privacy policy"], ["/terms", "Terms of use"], ["/disclaimer", "Disclaimer"]] },
] as const;

export function SiteFooter() {
  const wa = whatsappLink("Hello Jobs in NigerMx");
  return (
    <footer className="mt-16 bg-navy pb-16 text-white md:pb-0">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div className="space-y-3">
          <Logo onDark />
          <p className="max-w-xs text-sm text-white/70">Verified jobs across all 25 LGAs of Niger State.</p>
          {wa && (
            <a href={wa} target="_blank" rel="noopener" className="inline-block text-sm font-semibold text-amber underline">Chat with us on WhatsApp</a>
          )}
        </div>
        {COLUMNS.map((c) => (
          <div key={c.title}>
            <h2 className="mb-3 text-sm font-semibold text-amber">{c.title}</h2>
            <ul className="space-y-2 text-sm">
              {c.links.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="text-white/75 hover:text-white">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-1 py-4 text-xs text-white/60 sm:flex-row sm:justify-between">
          <span>© Jobs in NigerMx · Niger State, Nigeria</span>
          <span className="font-semibold text-amber">Never pay to apply for a job.</span>
        </div>
      </div>
    </footer>
  );
}
