import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getProfile } from "@/lib/auth";
import { AccessDenied } from "@/components/access-denied";
import { RiverLoader } from "@/components/river-loader";

export const metadata: Metadata = { title: "No access", robots: { index: false } };

export default function NoAccessPage({ searchParams }: PageProps<"/no-access">) {
  return (
    <div className="container-page py-12">
      <Suspense fallback={<RiverLoader fullHeight={false} />}>
        <Explain searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Explain({ searchParams }: Pick<PageProps<"/no-access">, "searchParams">) {
  const { need } = await searchParams;
  const profile = await getProfile();
  if (!profile) redirect("/login");
  const needed = need === "employer" || need === "admin" ? need : "seeker";
  return <AccessDenied role={profile.role} needed={needed} />;
}
