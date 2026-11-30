import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getProfile, homeFor } from "@/lib/auth";

// Sends the "Account" tab and email links to the right place for each role.
export default function AccountPage() {
  return (
    <Suspense fallback={<div className="container-page py-16 text-muted">Loading your account…</div>}>
      <Redirector />
    </Suspense>
  );
}

async function Redirector(): Promise<null> {
  const profile = await getProfile();
  redirect(profile ? homeFor(profile.role) : "/login");
}
