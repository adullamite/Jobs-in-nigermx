import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JobSearch, JobsSkeleton } from "@/components/job-search";
import { LGAS, LGA_TOWNS } from "@/lib/constants";

export function generateStaticParams() {
  return LGAS.map((l) => ({ lga: l.slug }));
}

export async function generateMetadata({ params }: PageProps<"/jobs/lga/[lga]">): Promise<Metadata> {
  const { lga } = await params;
  const item = LGAS.find((l) => l.slug === lga);
  if (!item) return {};
  const town = LGA_TOWNS[lga];
  return {
    title: `Jobs in ${item.name} LGA${town && town !== item.name ? ` (${town})` : ""}, Niger State`,
    description: `Latest verified job vacancies in ${item.name} LGA${town ? `, including ${town}` : ""}, Niger State. Apply for free.`,
    alternates: { canonical: `/jobs/lga/${lga}` },
  };
}

export default function LgaJobsPage({ params, searchParams }: PageProps<"/jobs/lga/[lga]">) {
  return (
    <Suspense fallback={<JobsSkeleton />}>
      <Results params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Results({ params, searchParams }: PageProps<"/jobs/lga/[lga]">) {
  const { lga } = await params;
  const item = LGAS.find((l) => l.slug === lga);
  if (!item) notFound();
  const town = LGA_TOWNS[lga];
  return (
    <JobSearch
      sp={await searchParams}
      basePath={`/jobs/lga/${lga}`}
      fixed={{ lga }}
      heading={`Jobs in ${item.name} LGA`}
      intro={town ? <>Vacancies in {town} and across {item.name} Local Government Area, from verified employers.</> : undefined}
    />
  );
}
