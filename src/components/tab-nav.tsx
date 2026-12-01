"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Tab = { href: string; label: string; exact?: boolean; badge?: number };

/** Horizontal tabs on phones; with `sidebar`, a vertical menu on large screens. */
export function TabNav({ tabs, label, sidebar = false }: { tabs: Tab[]; label: string; sidebar?: boolean }) {
  const path = usePathname();
  const isActive = (t: Tab) => (t.exact ? path === t.href : path === t.href || path.startsWith(`${t.href}/`));
  return (
    <nav
      aria-label={label}
      className={sidebar ? "-mx-4 overflow-x-auto border-b border-line px-4 lg:mx-0 lg:border-0 lg:px-0" : "-mx-4 overflow-x-auto border-b border-line px-4"}
    >
      <ul className={`flex min-w-max gap-1 ${sidebar ? "lg:min-w-0 lg:flex-col" : ""}`}>
        {tabs.map((t) => {
          const active = isActive(t);
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                prefetch={false}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-11 w-full items-center justify-between gap-2 px-3 text-sm font-medium ${
                  sidebar ? "border-b-2 lg:rounded-lg lg:border-b-0" : "border-b-2"
                } ${
                  active
                    ? `border-blue text-blue ${sidebar ? "lg:bg-blue-50" : ""}`
                    : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {t.label}
                {t.badge ? <span className="rounded-full bg-amber px-2 text-xs font-bold text-navy">{t.badge}</span> : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
