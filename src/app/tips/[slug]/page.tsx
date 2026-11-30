import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getTipBySlug, getTips } from "@/lib/queries";
import { formatDate } from "@/lib/format";
import { Prose } from "@/components/prose";

export async function generateMetadata({ params }: PageProps<"/tips/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const tip = await getTipBySlug(slug);
  if (!tip?.published_at) return { title: "Article not found" };
  return {
    title: tip.title,
    description: tip.excerpt ?? tip.body.slice(0, 155),
    alternates: { canonical: `/tips/${slug}` },
    openGraph: { type: "article", title: tip.title, publishedTime: tip.published_at },
  };
}

export default function TipPage({ params }: PageProps<"/tips/[slug]">) {
  return (
    <Suspense fallback={<div className="container-page max-w-3xl py-12"><div className="card h-96 animate-pulse" /></div>}>
      <Article params={params} />
    </Suspense>
  );
}

async function Article({ params }: Pick<PageProps<"/tips/[slug]">, "params">) {
  const { slug } = await params;
  const tip = await getTipBySlug(slug);
  if (!tip?.published_at || new Date(tip.published_at) > new Date()) notFound();
  const more = (await getTips(4)).filter((t) => t.slug !== slug).slice(0, 3);
  return (
    <article className="container-page max-w-3xl py-8 sm:py-12">
      <Link href="/tips" className="text-sm font-semibold text-blue">← Career tips</Link>
      <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{tip.title}</h1>
      <p className="mt-2 text-sm text-muted">{formatDate(tip.published_at)}</p>
      {tip.excerpt && <p className="mt-4 text-lg text-muted">{tip.excerpt}</p>}
      <div className="mt-8"><Prose text={tip.body} /></div>
      <div className="mt-10 rounded-xl bg-blue p-6 text-white">
        <p className="text-lg font-bold">Ready to apply?</p>
        <p className="mt-1 text-white/85">Verified jobs from Minna to New Bussa.</p>
        <Link href="/jobs" className="btn btn-amber mt-4">Browse jobs</Link>
      </div>
      {more.length > 0 && (
        <aside className="mt-10">
          <h2 className="mb-3 text-lg font-bold">More tips</h2>
          <ul className="space-y-2">
            {more.map((t) => <li key={t.id}><Link href={`/tips/${t.slug}`} className="font-semibold text-blue hover:underline">{t.title}</Link></li>)}
          </ul>
        </aside>
      )}
    </article>
  );
}
