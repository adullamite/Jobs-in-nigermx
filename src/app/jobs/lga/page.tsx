import type { Metadata } from "next";
import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import { LGAS, LGA_TOWNS } from "@/lib/constants";
import { getLgaCounts } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Jobs by LGA in Niger State",
  description: "Browse jobs in each of Niger State's 25 Local Government Areas.",
  alternates: { canonical: "/jobs/lga" },
};

export default async function LgaIndexPage() {
  "use cache";
  cacheLife("minutes");
  cacheTag("jobs");
  const counts = await getLgaCounts();
  return (
    <div className="container-page py-8">
      <h1 className="text-2xl font-bold sm:text-3xl">Jobs by LGA</h1>
      <p className="mt-1 text-muted">All 25 Local Government Areas of Niger State.</p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {LGAS.map((l) => (
          <li key={l.slug}>
            <Link href={`/jobs/lga/${l.slug}`} className="card flex items-center justify-between gap-3 p-4 hover:border-blue">
              <span>
                <span className="block font-semibold">{l.name}</span>
                {LGA_TOWNS[l.slug] && <span className="text-sm text-muted">{LGA_TOWNS[l.slug]}</span>}
              </span>
              <span className="chip bg-blue-50 font-semibold text-blue">{counts[l.slug] ?? 0} jobs</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
