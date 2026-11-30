import type { Metadata } from "next";
import { Suspense } from "react";
import { JobSearch, JobsSkeleton } from "@/components/job-search";

export const metadata: Metadata = {
  title: "Government jobs in Niger State",
  description: "Niger State Government, LGA and federal agency vacancies in Niger State, checked against official sources.",
  alternates: { canonical: "/jobs/government" },
};

export default function GovernmentJobsPage({ searchParams }: PageProps<"/jobs/government">) {
  return (
    <Suspense fallback={<JobsSkeleton />}>
      <Results searchParams={searchParams} />
    </Suspense>
  );
}

async function Results({ searchParams }: Pick<PageProps<"/jobs/government">, "searchParams">) {
  return (
    <JobSearch
      sp={await searchParams}
      basePath="/jobs/government"
      fixed={{ government: true }}
      heading="Government vacancies in Niger State"
      intro={
        <>
          Government recruitment is always free. We only list vacancies we can match to an official announcement. If anyone asks
          you to pay for a government job or form, it is a scam.
        </>
      }
    />
  );
}
