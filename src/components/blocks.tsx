import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

/** Delay index for the staggered entrance (.rise). */
export const stagger = (i: number) => ({ "--i": i }) as CSSProperties;

export function StatsBand({ items }: { items: { label: string; value: ReactNode; note?: string }[] }) {
  return (
    <dl className="stats-band reveal">
      {items.map((s) => (
        <div key={s.label}>
          <dt>{s.label}</dt>
          <dd>{s.value}</dd>
          {s.note && <p className="mt-0.5 text-xs text-muted">{s.note}</p>}
        </div>
      ))}
    </dl>
  );
}

export function Faq({ items, title = "Questions people ask", intro }: { items: [string, ReactNode][]; title?: string; intro?: ReactNode }) {
  return (
    <section className="grid gap-8 md:grid-cols-[18rem_1fr] reveal" aria-labelledby="faq-heading">
      <div>
        <h2 id="faq-heading" className="text-2xl font-bold sm:text-3xl">{title}</h2>
        {intro && <p className="mt-2 text-muted">{intro}</p>}
      </div>
      <div className="faq">
        {items.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <div>{a}</div>
          </details>
        ))}
      </div>
    </section>
  );
}

export function CtaBand({
  title,
  body,
  primary,
  secondary,
}: {
  title: string;
  body: string;
  primary: { href: string; label: string };
  secondary?: { href: string; label: string };
}) {
  return (
    <section className="cta-band reveal">
      <div className="relative grid gap-6 p-7 sm:p-10 md:grid-cols-[1fr_auto] md:items-center">
        <div>
          <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
          <p className="mt-2 max-w-xl text-white/85">{body}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href={primary.href} className="btn btn-amber">{primary.label}</Link>
          {secondary && (
            <Link href={secondary.href} className="btn border border-white/40 text-white hover:bg-white/10">{secondary.label}</Link>
          )}
        </div>
      </div>
    </section>
  );
}

export function SectionHeading({ title, intro, action }: { title: string; intro?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
        {intro && <p className="mt-1 text-sm text-muted">{intro}</p>}
      </div>
      {action}
    </div>
  );
}
