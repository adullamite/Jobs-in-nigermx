import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { getJobBySlug } from "@/lib/queries";
import { getUser } from "@/lib/auth";
import { ReportForm } from "@/components/forms/seeker-forms";

export const metadata: Metadata = { title: "Report a job", robots: { index: false } };

export default function ReportPage({ params }: PageProps<"/jobs/[slug]/report">) {
  return (
    <div className="container-page max-w-xl py-8">
      <Suspense fallback={<div className="card h-72 animate-pulse" />}>
        <Report params={params} />
      </Suspense>
    </div>
  );
}

async function Report({ params }: Pick<PageProps<"/jobs/[slug]/report">, "params">) {
  const { slug } = await params;
  const job = await getJobBySlug(slug);
  if (!job) notFound();
  if (!(await getUser())) redirect(`/login?next=/jobs/${slug}/report`);
  return (
    <>
      <Link href={`/jobs/${slug}`} className="text-sm font-semibold text-blue">← Back to the job</Link>
      <h1 className="mt-3 text-2xl font-bold">Report “{job.title}”</h1>
      <p className="mt-1 text-muted">
        Reports are private. A job reported by three people is hidden until we check it.
      </p>
      <div className="card mt-6 p-5">
        <ReportForm jobId={job.id} />
      </div>
    </>
  );
}
