import type { JobType, WorkMode } from "./types";

export const JOB_TYPE_LABELS: Record<JobType, string> = {
  full_time: "Full-time",
  part_time: "Part-time",
  contract: "Contract",
  internship: "Internship",
  nysc: "NYSC",
  temporary: "Temporary",
};

export const WORK_MODE_LABELS: Record<WorkMode, string> = {
  onsite: "On-site",
  remote: "Remote",
  hybrid: "Hybrid",
};

const naira = new Intl.NumberFormat("en-NG", { maximumFractionDigits: 0 });

/** Salaries are whole Naira per month. */
export function formatSalary(min: number | null, max: number | null, show = true): string | null {
  if (!show || (min == null && max == null)) return null;
  const f = (n: number) => `₦${naira.format(n)}`;
  if (min != null && max != null && min !== max) return `${f(min)} – ${f(max)} / month`;
  return `${f((min ?? max)!)} / month`;
}

export function timeAgo(iso: string | null, now = Date.now()): string {
  if (!iso) return "";
  const mins = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000));
  if (mins < 60) return mins <= 1 ? "Just now" : `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hr${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return days === 1 ? "Yesterday" : `${days} days ago`;
  return new Date(iso).toLocaleDateString("en-NG", { day: "numeric", month: "short" });
}

export function isNew(iso: string | null, now = Date.now()): boolean {
  return Boolean(iso) && now - new Date(iso!).getTime() < 3 * 86400000;
}

export function formatDate(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" });
}

export function initials(name: string): string {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
}

/** Prices are stored in kobo. */
export function formatNaira(kobo: number): string {
  return `₦${naira.format(Math.round(kobo / 100))}`;
}

/** ISO timestamp n days before now. */
export function daysAgoIso(days: number): string {
  return new Date(Date.now() - days * 86400000).toISOString();
}
