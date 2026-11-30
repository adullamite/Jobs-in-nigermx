import { requireSeeker } from "@/lib/auth";
import { cvFileName, getLgaOptions, getSeekerProfile } from "@/lib/seeker";
import { SeekerProfileForm } from "@/components/forms/seeker-forms";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Profile and CV" };

export default async function ProfilePage() {
  const profile = await requireSeeker();
  const [lgas, seeker] = await Promise.all([getLgaOptions(), getSeekerProfile(profile.id)]);
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
      <section className="card p-5 sm:p-6">
        <h1 className="mb-4 text-xl font-bold">Profile and CV</h1>
        <SeekerProfileForm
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
      </section>
      <aside className="card h-fit p-5 text-sm">
        <h2 className="font-bold">Your CV</h2>
        {seeker?.cv_path ? (
          <>
            <p className="mt-2 text-muted">{cvFileName(seeker.cv_path)} · updated {formatDate(seeker.updated_at)}</p>
            <a href="/dashboard/cv" className="btn btn-outline mt-3 w-full">Open my CV</a>
          </>
        ) : (
          <p className="mt-2 text-muted">No CV yet. Upload one to apply in one tap.</p>
        )}
        <p className="mt-4 text-xs text-muted">Only employers you apply to can open your CV, through a link that expires after a few minutes.</p>
      </aside>
    </div>
  );
}
