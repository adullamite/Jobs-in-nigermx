import { requireSeeker } from "@/lib/auth";
import { getLgaOptions, getSeekerProfile } from "@/lib/seeker";
import { AlertsForm } from "@/components/forms/seeker-forms";

export const metadata = { title: "Job alerts" };

export default async function AlertsPage() {
  const profile = await requireSeeker();
  const [lgas, seeker] = await Promise.all([getLgaOptions(), getSeekerProfile(profile.id)]);
  return (
    <section className="card max-w-3xl p-5 sm:p-6">
      <h1 className="text-xl font-bold">Job alerts</h1>
      <p className="mb-5 mt-1 text-sm text-muted">
        Once a day we email you the jobs posted in the last 24 hours. Nothing is sent on days with no new jobs.
      </p>
      <AlertsForm lgas={lgas} optIn={seeker?.alerts_opt_in ?? true} selected={seeker?.preferred_lga_ids ?? []} />
    </section>
  );
}
