import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JobSearch, JobsSkeleton } from "@/components/job-search";
import { CATEGORIES } from "@/lib/constants";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/jobs/category/[category]">): Promise<Metadata> {
  const { category } = await params;
  const item = CATEGORIES.find((c) => c.slug === category);
  if (!item) return {};
  return {
    title: `${item.name} jobs in Niger State`,
    description: `Latest ${item.name.toLowerCase()} vacancies in Minna, Bida, Suleja and across Niger State. Verified employers, free to apply.`,
    alternates: { canonical: `/jobs/category/${category}` },
  };
}

export default function CategoryJobsPage({ params, searchParams }: PageProps<"/jobs/category/[category]">) {
  return (
    <Suspense fallback={<JobsSkeleton />}>
      <Results params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Results({ params, searchParams }: PageProps<"/jobs/category/[category]">) {
  const { category } = await params;
  const item = CATEGORIES.find((c) => c.slug === category);
  if (!item) notFound();
  return (
    <JobSearch
      sp={await searchParams}
      basePath={`/jobs/category/${category}`}
      fixed={{ category }}
      heading={`${item.name} jobs in Niger State`}
    />
  );
}
