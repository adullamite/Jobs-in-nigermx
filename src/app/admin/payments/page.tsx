import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDate, formatNaira } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";
import { ConfirmOrderForm, GrantCreditsForm, PlanForm } from "@/components/forms/admin-forms";
import { cancelOrder } from "@/app/actions/admin";

export const metadata = { title: "Payments" };

export default async function AdminPaymentsPage() {
  await requireAdmin();
  const db = createAdminClient();
  const [{ data: orders }, { data: plans }, { data: companies }] = await Promise.all([
    db
      .from("orders")
      .select("id, reference, amount_kobo, status, receipt_path, created_at, confirmed_at, company:companies(name), plan:plans(name, credits)")
      .order("created_at", { ascending: false })
      .limit(60),
    db.from("plans").select("*").order("sort_order"),
    db.from("companies").select("id, name").eq("verification_status", "verified").order("name"),
  ]);

  // Receipts are private; give the admin short-lived links.
  const receipts = new Map<string, string>();
  await Promise.all(
    (orders ?? [])
      .filter((o) => o.receipt_path && o.status === "awaiting_confirmation")
      .map(async (o) => {
        const { data } = await db.storage.from("receipts").createSignedUrl(o.receipt_path!, 600);
        if (data) receipts.set(o.id, data.signedUrl);
      }),
  );
  const waiting = orders?.filter((o) => o.status === "awaiting_confirmation") ?? [];
  const others = orders?.filter((o) => o.status !== "awaiting_confirmation") ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Payments</h1>

      <section className="space-y-3">
        <h2 className="font-bold">To confirm ({waiting.length})</h2>
        <p className="text-sm text-muted">Check your bank app for the reference and amount, then confirm. Credits are added at once.</p>
        {waiting.length ? (
          waiting.map((o) => (
            <div key={o.id} className="card flex flex-wrap items-center justify-between gap-3 p-5">
              <div>
                <p className="font-display text-lg font-bold">{o.reference} · {formatNaira(o.amount_kobo)}</p>
                <p className="text-sm text-muted">{o.company?.name} · {o.plan?.name} ({o.plan?.credits} credits) · {formatDate(o.created_at)}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {receipts.get(o.id) && <a href={receipts.get(o.id)} target="_blank" rel="noopener" className="btn btn-outline text-sm">View receipt</a>}
                <ConfirmOrderForm id={o.id} />
                <form action={cancelOrder}>
                  <input type="hidden" name="id" value={o.id} />
                  <button className="btn btn-outline text-sm text-danger">Cancel</button>
                </form>
              </div>
            </div>
          ))
        ) : (
          <p className="card p-6 text-center text-muted">No receipts waiting.</p>
        )}
      </section>

      <section className="card space-y-4 p-5">
        <div>
          <h2 className="font-bold">Plans and prices</h2>
          <p className="text-sm text-muted">A plan priced ₦0 shows “price coming soon” and can&apos;t be bought.</p>
        </div>
        <div className="divide-y divide-line">
          {plans?.map((p) => <div key={p.id} className="py-3"><PlanForm plan={p} /></div>)}
        </div>
      </section>

      <section className="card space-y-3 p-5">
        <h2 className="font-bold">Add or remove credits by hand</h2>
        <p className="text-sm text-muted">For cash payments, refunds or goodwill. Use a negative number to remove.</p>
        <GrantCreditsForm companies={companies ?? []} />
      </section>

      <section className="card p-5">
        <h2 className="mb-2 font-bold">Recent orders</h2>
        <ul className="divide-y divide-line text-sm">
          {others.map((o) => (
            <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <span><strong>{o.reference}</strong> · {o.company?.name} · {o.plan?.name} · {formatNaira(o.amount_kobo)}</span>
              <span className="flex items-center gap-2">
                <span className="text-muted">{formatDate(o.confirmed_at ?? o.created_at)}</span>
                <StatusBadge status={o.status} />
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
