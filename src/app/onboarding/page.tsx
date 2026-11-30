import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getProfile } from "@/lib/auth";
import { getLgaOptions, getSeekerProfile } from "@/lib/seeker";
import { SeekerProfileForm } from "@/components/forms/seeker-forms";

export const metadata: Metadata = { title: "Set up your profile", robots: { index: false } };

export default function OnboardingPage() {
  return (
    <div className="container-page max-w-2xl py-10">
      <Suspense fallback={<div className="card h-96 animate-pulse" />}>
        <Onboarding />
      </Suspense>
    </div>
  );
}

async function Onboarding() {
  const profile = await getProfile();
  if (!profile) redirect("/login?next=/onboarding");
  if (profile.role === "employer") redirect("/employer/company?welcome=1");
  if (profile.role === "admin") redirect("/admin");

  const [lgas, seeker] = await Promise.all([getLgaOptions(), getSeekerProfile(profile.id)]);
  return (
    <>
      <ol className="mb-6 grid grid-cols-2 gap-2 text-xs font-semibold" aria-label="Steps">
        <li className="border-t-4 border-blue pt-2 text-blue">1 · Account ✓</li>
        <li className="border-t-4 border-blue pt-2 text-blue" aria-current="step">2 · Profile and CV</li>
      </ol>
      <h1 className="text-2xl font-bold sm:text-3xl">Welcome, {profile.full_name?.split(" ")[0] ?? "there"}</h1>
      <p className="mt-1 text-muted">A few details help employers in your area find you. You can change them later.</p>
      <div className="card mt-6 p-5 sm:p-6">
        <SeekerProfileForm
          onboarding
          lgas={lgas}
          defaults={{
            full_name: profile.full_name,
            phone: profile.phone,
            lga_id: profile.lga_id,
            headline: seeker?.headline ?? null,
            bio: seeker?.bio ?? null,
            skills: seeker?.skills ?? [],
            hasCv: Boolean(seeker?.cv_path),
          }}
        />
      </div>
    </>
  );
}
