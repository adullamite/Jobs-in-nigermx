import type { ReactNode } from "react";

const POINTS = [
  "Applying is always free",
  "Every employer is checked before they can post",
  "Your CV is only shown to employers you apply to",
];

export function AuthShell({ title, subtitle, children }: { title: string; subtitle?: ReactNode; children: ReactNode }) {
  return (
    <div className="container-page grid gap-8 py-8 md:grid-cols-[1fr_1.1fr] md:py-14">
      <aside className="hidden rounded-2xl bg-navy p-8 text-white md:block">
        <h2 className="text-3xl font-bold leading-tight">One account for every job in Niger State.</h2>
        <p className="mt-3 text-white/75">Create your profile once, upload your CV, and apply in a few taps.</p>
        <ul className="mt-8 space-y-3">
          {POINTS.map((p) => (
            <li key={p} className="flex gap-3 text-white/90">
              <span aria-hidden="true" className="text-amber">✓</span>
              {p}
            </li>
          ))}
        </ul>
      </aside>
      <div className="mx-auto w-full max-w-md">
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
        <div className="card mt-6 p-5 sm:p-6">{children}</div>
      </div>
    </div>
  );
}
