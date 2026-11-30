import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { timeAgo, daysAgoIso } from "@/lib/format";

export const metadata = { title: "Admin" };

export default async function AdminHome() {
  await requireAdmin();
  const db = createAdminClient();
  const weekAgo = daysAgoIso(7);
  const head = { count: "exact" as const, head: true };
  const [companies, jobs, payments, reports, signups, live, { data: emailFails }, { data: activity }] = await Promise.all([
    db.from("companies").select("id", head).eq("verification_status", "pending"),
    db.from("jobs").select("id", head).eq("status", "pending_review"),
    db.from("orders").select("id", head).eq("status", "awaiting_confirmation"),
    db.from("reports").select("id", head).eq("status", "open"),
    db.from("profiles").select("id", head).gte("created_at", weekAgo),
    db.from("jobs").select("id", head).eq("status", "published"),
    db.from("email_log").select("id, recipient, subject, error, created_at").order("created_at", { ascending: false }).limit(5),
    db.from("audit_log").select("id, action, target_table, created_at, actor:profiles(full_name)").order("created_at", { ascending: false }).limit(10),
  ]);

  const queues = [
    { label: "Businesses to verify", count: companies.count ?? 0, href: "/admin/companies" },
    { label: "Jobs to review", count: jobs.count ?? 0, href: "/admin/jobs" },
    { label: "Payments to confirm", count: payments.count ?? 0, href: "/admin/payments" },
    { label: "Open reports", count: reports.count ?? 0, href: "/admin/reports" },
  ];
  const total = queues.reduce((s, q) => s + q.count, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Admin</h1>
        <p className="text-muted">{total === 0 ? "All queues are clear." : `${total} things waiting for you.`}</p>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {queues.map((q) => (
          <Link key={q.href} href={q.href} className={`card p-4 hover:border-blue ${q.count ? "border-amber" : ""}`}>
            <p className="text-sm text-muted">{q.label}</p>
            <p className="font-display text-3xl font-bold">{q.count}</p>
          </Link>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="card p-4"><p className="text-sm text-muted">Live jobs</p><p className="font-display text-2xl font-bold">{live.count ?? 0}</p></div>
        <div className="card p-4"><p className="text-sm text-muted">New sign-ups this week</p><p className="font-display text-2xl font-bold">{signups.count ?? 0}</p></div>
      </div>

      {emailFails?.length ? (
        <section className="card border-danger/40 p-5">
          <h2 className="font-bold text-danger">Emails that failed</h2>
          <ul className="mt-2 divide-y divide-line text-sm">
            {emailFails.map((e) => (
              <li key={e.id} className="py-2">
                <p className="font-semibold">{e.subject}</p>
                <p className="text-muted">{e.recipient} · {timeAgo(e.created_at)} · {e.error}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="card p-5">
        <h2 className="font-bold">Recent admin activity</h2>
        {activity?.length ? (
          <ul className="mt-2 divide-y divide-line text-sm">
            {activity.map((a) => (
              <li key={a.id} className="flex justify-between gap-3 py-2">
                <span>{a.actor?.full_name ?? "System"} · <code className="text-xs">{a.action}</code></span>
                <span className="text-muted">{timeAgo(a.created_at)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted">Nothing yet.</p>
        )}
      </section>
    </div>
  );
}
