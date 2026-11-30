import type { Metadata } from "next";
import { Suspense } from "react";
import { JobSearch, JobsSkeleton } from "@/components/job-search";

export const metadata: Metadata = {
  title: "Find jobs in Niger State",
  description: "Search verified jobs across all 25 LGAs of Niger State by title, LGA, sector, job type and salary.",
  alternates: { canonical: "/jobs" },
};

export default function JobsPage({ searchParams }: PageProps<"/jobs">) {
  return (
    <Suspense fallback={<JobsSkeleton />}>
      <Results searchParams={searchParams} />
    </Suspense>
  );
}

async function Results({ searchParams }: Pick<PageProps<"/jobs">, "searchParams">) {
  return <JobSearch sp={await searchParams} />;
}
