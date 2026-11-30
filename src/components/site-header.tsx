import Link from "next/link";
import { Logo } from "./logo";

const NAV = [
  { href: "/jobs", label: "Find jobs" },
  { href: "/tips", label: "Career tips" },
  { href: "/pricing", label: "Pricing" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 bg-navy text-white">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo onDark />
        <nav className="hidden items-center gap-6 text-sm font-medium md:flex" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="text-white/80 hover:text-white">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/login" className="hidden px-3 text-sm font-medium text-white/85 hover:text-white sm:inline">
            Log in
          </Link>
          <Link href="/employer/post-job" className="btn btn-amber text-sm">
            Post a job
          </Link>
        </div>
      </div>
      <nav className="border-t border-white/10 md:hidden" aria-label="Main mobile">
        <div className="container-page flex gap-5 overflow-x-auto py-2 text-sm">
          {[...NAV, { href: "/login", label: "Log in" }].map((n) => (
            <Link key={n.href} href={n.href} className="whitespace-nowrap py-1 text-white/80">
              {n.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
