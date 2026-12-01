import { Suspense } from "react";
import { TabNav } from "@/components/tab-nav";
import { getProfile } from "@/lib/auth";
import { redirect } from "next/navigation";

const TABS = [
  { href: "/dashboard", label: "Applications", exact: true },
  { href: "/dashboard/saved", label: "Saved jobs" },
  { href: "/dashboard/profile", label: "Profile & CV" },
  { href: "/dashboard/alerts", label: "Job alerts" },
  { href: "/dashboard/settings", label: "Settings" },
];

export const metadata = { robots: { index: false } };

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className="container-page py-6 sm:py-8">
      <Suspense fallback={<div className="h-11" />}>
          <TabNav tabs={TABS} label="Your account" />
        </Suspense>
      <div className="pt-6">
        <Suspense fallback={<div className="card h-64 skeleton" aria-busy="true" />}>
          <Guard>{children}</Guard>
        </Suspense>
      </div>
    </div>
  );
}

async function Guard({ children }: { children: React.ReactNode }) {
  const profile = await getProfile();
  if (!profile) redirect("/login?next=/dashboard");
  if (profile.role !== "seeker") redirect("/no-access?need=seeker");
  return <>{children}</>;
}
