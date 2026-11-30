import type { Metadata } from "next";
import Link from "next/link";
import { getTips } from "@/lib/queries";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Career tips",
  description: "Practical advice for job seekers in Niger State: CVs, interviews, avoiding job scams and more.",
  alternates: { canonical: "/tips" },
};

export default async function TipsPage() {
  const tips = await getTips();
  return (
    <div className="container-page py-8 sm:py-12">
      <h1 className="text-3xl font-bold">Career tips</h1>
      <p className="mt-2 max-w-2xl text-muted">Short, practical guides for finding and getting work in Niger State.</p>
      {tips.length ? (
        <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tips.map((t) => (
            <li key={t.id}>
              <Link href={`/tips/${t.slug}`} className="card block h-full p-5 hover:border-blue">
                <p className="text-xs text-muted">{formatDate(t.published_at)}</p>
                <h2 className="mt-1 text-lg font-bold">{t.title}</h2>
                {t.excerpt && <p className="mt-2 text-sm text-muted">{t.excerpt}</p>}
                <span className="mt-3 inline-block text-sm font-semibold text-blue">Read →</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="card mt-8 p-8 text-center text-muted">The first articles are on their way.</p>
      )}
    </div>
  );
}
