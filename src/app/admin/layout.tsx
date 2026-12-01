import { Suspense } from "react";
import { TabNav } from "@/components/tab-nav";
import { getProfile } from "@/lib/auth";
import { redirect } from "next/navigation";

const TABS = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/companies", label: "Businesses" },
  { href: "/admin/jobs", label: "Jobs" },
  { href: "/admin/payments", label: "Payments" },
  { href: "/admin/reports", label: "Reports" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/tips", label: "Career tips" },
];

export const metadata = { robots: { index: false } };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="container-page grid gap-6 py-6 sm:py-8 lg:grid-cols-[12rem_1fr]">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <p className="mb-2 hidden text-xs font-semibold uppercase tracking-wide text-muted lg:block">Admin</p>
        <Suspense fallback={<div className="h-11" />}>
          <TabNav tabs={TABS} label="Admin menu" sidebar />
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
  if (!profile) redirect("/login?next=/admin");
  if (profile.role !== "admin") redirect("/no-access?need=admin");
  return <>{children}</>;
}
