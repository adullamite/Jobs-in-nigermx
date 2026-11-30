import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { getJobBySlug } from "@/lib/queries";
import { getProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { cvFileName, getSeekerProfile } from "@/lib/seeker";
import { formatDate } from "@/lib/format";
import { ApplyForm } from "@/components/forms/seeker-forms";

export const metadata: Metadata = { title: "Apply", robots: { index: false } };

export default function ApplyPage({ params }: PageProps<"/jobs/[slug]/apply">) {
  return (
    <div className="container-page max-w-2xl py-8">
      <Suspense fallback={<div className="card h-96 animate-pulse" />}>
        <Apply params={params} />
      </Suspense>
    </div>
  );
}

async function Apply({ params }: Pick<PageProps<"/jobs/[slug]/apply">, "params">) {
  const { slug } = await params;
  const job = await getJobBySlug(slug);
  if (!job) notFound();
  if (job.status !== "published" || job.apply_method !== "on_site") redirect(`/jobs/${slug}`);

  const profile = await getProfile();
  if (!profile) redirect(`/login?next=/jobs/${slug}/apply`);
  if (profile.role !== "seeker") {
    return (
      <div className="card p-6">
        <h1 className="text-xl font-bold">Employer accounts can&apos;t apply</h1>
        <p className="mt-2 text-muted">To apply for jobs, create a separate job seeker account.</p>
        <Link href={`/jobs/${slug}`} className="btn btn-outline mt-4">Back to the job</Link>
      </div>
    );
  }

  const supabase = await createClient();
  const [{ data: existing }, seeker] = await Promise.all([
    supabase.from("applications").select("created_at").eq("job_id", job.id).eq("seeker_id", profile.id).maybeSingle(),
    getSeekerProfile(profile.id),
  ]);

  return (
    <>
      <Link href={`/jobs/${slug}`} className="text-sm font-semibold text-blue">← Back to the job</Link>
      <h1 className="mt-3 text-2xl font-bold">Apply for {job.title}</h1>
      <p className="text-muted">{job.company?.name} · {job.lga?.name}</p>
      <div className="card mt-6 p-5 sm:p-6">
        {existing ? (
          <div>
            <p className="font-semibold">You applied on {formatDate(existing.created_at)}.</p>
            <Link href="/dashboard" className="btn btn-primary mt-4">Track your application</Link>
          </div>
        ) : (
          <ApplyForm jobId={job.id} hasCv={Boolean(seeker?.cv_path)} cvName={cvFileName(seeker?.cv_path)} />
        )}
      </div>
    </>
  );
}
