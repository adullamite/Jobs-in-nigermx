import { Suspense } from "react";
import { TabNav } from "@/components/tab-nav";
import { getProfile } from "@/lib/auth";
import { redirect } from "next/navigation";

const TABS = [
  { href: "/employer", label: "Overview", exact: true },
  { href: "/employer/jobs", label: "Jobs" },
  { href: "/employer/company", label: "Business profile" },
  { href: "/employer/billing", label: "Billing & credits" },
  { href: "/employer/settings", label: "Account" },
];

export const metadata = { robots: { index: false } };

export default function EmployerLayout({ children }: LayoutProps<"/employer">) {
  return (
    <div className="container-page grid gap-6 py-6 sm:py-8 lg:grid-cols-[13rem_1fr]">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <p className="mb-2 hidden text-xs font-semibold uppercase tracking-wide text-muted lg:block">Employer</p>
        <Suspense fallback={<div className="h-11" />}>
          <TabNav tabs={TABS} label="Employer menu" sidebar />
        </Suspense>
      </aside>
      <div className="min-w-0">
        <Suspense fallback={<div className="card h-64 skeleton" aria-busy="true" />}>
          <Guard>{children}</Guard>
        </Suspense>
      </div>
    </div>
  );
}

async function Guard({ children }: { children: React.ReactNode }) {
  const profile = await getProfile();
  if (!profile) redirect("/login?next=/employer");
  if (profile.role !== "employer") redirect("/no-access?need=employer");
  return <>{children}</>;
}
