import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "./logo";
import { getProfile, homeFor } from "@/lib/auth";
import { initials } from "@/lib/format";

const NAV = [
  { href: "/jobs", label: "Find jobs" },
  { href: "/jobs/lga", label: "Jobs by LGA" },
  { href: "/tips", label: "Career tips" },
  { href: "/pricing", label: "For employers" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 bg-navy text-white">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:rounded focus:bg-amber focus:px-3 focus:py-2 focus:text-navy">
        Skip to content
      </a>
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
          <Suspense fallback={<SignedOut />}>
            <AccountMenu />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

function SignedOut() {
  return (
    <>
      <Link href="/login" className="px-2 text-sm font-medium text-white/85 hover:text-white">Log in</Link>
      <Link href="/employer/jobs/new" prefetch={false} className="btn btn-amber hidden text-sm sm:inline-flex">Post a job</Link>
    </>
  );
}

async function AccountMenu() {
  const profile = await getProfile();
  if (!profile) return <SignedOut />;
  return (
    <>
      {profile.role === "employer" && (
        <Link href="/employer/jobs/new" prefetch={false} className="btn btn-amber hidden text-sm sm:inline-flex">Post a job</Link>
      )}
      <Link
        href={homeFor(profile.role)}
        prefetch={false}
        className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 text-sm font-medium hover:bg-white/10"
        aria-label="Your account"
      >
        <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-amber font-bold text-navy">
          {initials(profile.full_name ?? profile.email ?? "?")}
        </span>
        <span className="hidden sm:inline">{profile.role === "admin" ? "Admin" : profile.role === "employer" ? "Employer" : "My account"}</span>
      </Link>
    </>
  );
}
