const STYLES: Record<string, [string, string]> = {
  // applications
  applied: ["Applied", "bg-page text-muted"],
  viewed: ["Viewed", "bg-blue-50 text-blue"],
  shortlisted: ["Shortlisted", "bg-green-50 text-success"],
  interview: ["Interview", "bg-success text-white"],
  offered: ["Offered", "bg-success text-white"],
  rejected: ["Not selected", "bg-red-50 text-danger"],
  withdrawn: ["Withdrawn", "bg-page text-muted"],
  // jobs
  draft: ["Draft", "bg-page text-muted"],
  pending_review: ["In review", "bg-amber-50 text-navy"],
  published: ["Live", "bg-green-50 text-success"],
  closed: ["Closed", "bg-page text-muted"],
  expired: ["Expired", "bg-page text-muted"],
  // companies
  pending: ["Awaiting verification", "bg-amber-50 text-navy"],
  verified: ["Verified", "bg-green-50 text-success"],
  // orders
  awaiting_payment: ["Awaiting payment", "bg-amber-50 text-navy"],
  awaiting_confirmation: ["Checking payment", "bg-blue-50 text-blue"],
  paid: ["Paid", "bg-green-50 text-success"],
  cancelled: ["Cancelled", "bg-page text-muted"],
  // reports
  open: ["Open", "bg-amber-50 text-navy"],
  dismissed: ["Dismissed", "bg-page text-muted"],
  actioned: ["Actioned", "bg-green-50 text-success"],
};

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  const [text, cls] = STYLES[status] ?? [status, "bg-page text-muted"];
  return <span className={`chip whitespace-nowrap font-semibold ${cls}`}>{label ?? text}</span>;
}

export function statusLabel(status: string) {
  return STYLES[status]?.[0] ?? status;
}
