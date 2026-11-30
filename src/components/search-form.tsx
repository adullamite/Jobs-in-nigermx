import type { Category, Lga } from "@/lib/types";

type Props = {
  lgas: Lga[];
  categories: Category[];
  defaults?: { q?: string; lga?: string; category?: string };
  compact?: boolean;
};

/** Plain GET form: works without JavaScript and gives shareable URLs. */
export function SearchForm({ lgas, categories, defaults = {}, compact = false }: Props) {
  return (
    <form action="/jobs" method="get" role="search" className={`grid gap-2 ${compact ? "md:grid-cols-[2fr_1fr_1fr_auto]" : "md:grid-cols-[2fr_1fr_1fr_auto]"}`}>
      <label className="sr-only" htmlFor="q">Job title or skill</label>
      <div className="relative">
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
          <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
        </svg>
        <input id="q" name="q" type="search" defaultValue={defaults.q} placeholder="Job title or skill" className="field pl-10" />
      </div>

      <label className="sr-only" htmlFor="lga">LGA</label>
      <select id="lga" name="lga" defaultValue={defaults.lga ?? ""} className="field">
        <option value="">Any LGA</option>
        {lgas.map((l) => (
          <option key={l.slug} value={l.slug}>{l.name}</option>
        ))}
      </select>

      <label className="sr-only" htmlFor="category">Sector</label>
      <select id="category" name="category" defaultValue={defaults.category ?? ""} className="field">
        <option value="">Any sector</option>
        {categories.map((c) => (
          <option key={c.slug} value={c.slug}>{c.name}</option>
        ))}
      </select>

      <button type="submit" className="btn btn-amber">Find jobs</button>
    </form>
  );
}
