import { JOB_LIFETIME_DAYS } from "./site";

/** Live for 30 days, or until the end of the deadline day if that comes first. */
export function expiryFor(deadline: string | null, from = new Date()): string {
  const max = new Date(from.getTime() + JOB_LIFETIME_DAYS * 86400000);
  if (!deadline) return max.toISOString();
  const end = new Date(`${deadline}T23:59:59+01:00`);
  return (end < max ? end : max).toISOString();
}
