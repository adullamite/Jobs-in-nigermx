import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getProfile, homeFor } from "@/lib/auth";
import { RiverLoader } from "@/components/river-loader";

// Sends the "Account" tab and email links to the right place for each role.
export default function AccountPage() {
  return (
    <Suspense fallback={<RiverLoader label="Opening your account" />}>
      <Redirector />
    </Suspense>
  );
}

async function Redirector(): Promise<null> {
  const profile = await getProfile();
  redirect(profile ? homeFor(profile.role) : "/login");
}
