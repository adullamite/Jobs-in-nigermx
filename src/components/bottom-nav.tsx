"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/", label: "Home", icon: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" },
  { href: "/jobs", label: "Jobs", icon: "M10.5 18a7.5 7.5 0 1 1 5.3-2.2L21 21" },
  { href: "/employer/jobs/new", label: "Post", icon: "M12 5v14M5 12h14" },
  { href: "/tips", label: "Tips", icon: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" },
  { href: "/account", label: "Account", icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9a7 7 0 0 1 14 0" },
];

/** Fixed tab bar on phones (Home, Jobs, Post, Tips, Account). */
export function BottomNav() {
  const path = usePathname();
  const active = (href: string) =>
    href === "/" ? path === "/" : href === "/account"
      ? ["/account", "/dashboard", "/employer", "/admin", "/login", "/signup"].some((p) => path.startsWith(p)) && !path.startsWith("/employer/jobs/new")
      : path.startsWith(href);
  return (
    <nav aria-label="Quick links" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="grid grid-cols-5">
        {ITEMS.map((i) => (
          <li key={i.href}>
            <Link
              href={i.href}
              prefetch={i.href === "/account" || i.href.startsWith("/employer") ? false : undefined}
              aria-current={active(i.href) ? "page" : undefined}
              className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${active(i.href) ? "text-blue" : "text-muted"}`}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={i.icon} />
              </svg>
              {i.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
