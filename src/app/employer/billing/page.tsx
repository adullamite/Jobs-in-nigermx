import Link from "next/link";
import { requireEmployer } from "@/lib/auth";
import { getMyCompany, getMyCredits } from "@/lib/employer";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatNaira } from "@/lib/format";
import { BANK, whatsappLink } from "@/lib/site";
import { StatusBadge } from "@/components/status-badge";
import { ReceiptForm } from "@/components/forms/employer-forms";
import { createOrder } from "@/app/actions/employer";

export const metadata = { title: "Billing and credits" };

export default async function BillingPage({ searchParams }: PageProps<"/employer/billing">) {
  const sp = await searchParams;
  const profile = await requireEmployer();
  const company = await getMyCompany(profile.id);
  if (!company) {
    return (
      <div className="card p-6">
        <p>Add your business details before buying credits.</p>
        <Link href="/employer/company" className="btn btn-primary mt-4">Add business details</Link>
      </div>
    );
  }
  const supabase = await createClient();
  const [credits, { data: plans }, { data: orders }, { data: ledger }] = await Promise.all([
    getMyCredits(company.id),
    supabase.from("plans").select("*").eq("active", true).order("sort_order"),
    supabase
      .from("orders")
      .select("id, reference, amount_kobo, status, created_at, receipt_path, plan:plans(name)")
      .eq("company_id", company.id)
      .order("created_at", { ascending: false }),
    supabase.from("credit_ledger").select("id, change, reason, created_at, job:jobs(title)").eq("company_id", company.id).order("created_at", { ascending: false }).limit(20),
  ]);
  const current = orders?.find((o) => o.id === sp.order) ?? orders?.find((o) => o.status === "awaiting_payment");
  const wa = current ? whatsappLink(`Hello, here is my receipt for ${current.reference} (${company.name}).`) : null;

  return (
    <div className="space-y-6">
      {sp.error === "plan" && <p role="alert" className="rounded-xl bg-red-50 p-4 text-danger">That plan isn&apos;t available yet.</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-[14px] bg-navy p-5 text-white">
          <p className="text-sm text-white/75">Job credits</p>
          <p className="font-display text-4xl font-bold text-amber">{credits.balance}</p>
          <p className="text-sm text-white/75">1 credit = 1 job live for 30 days{credits.freePostAvailable ? ". Your first post is free." : "."}</p>
        </div>
        <div className="card p-5 text-sm">
          <h2 className="font-bold">How paying works</h2>
          <ol className="mt-2 list-decimal space-y-1 pl-4 text-muted">
            <li>Choose a plan to get a payment reference.</li>
            <li>Pay by bank transfer, using the reference as the narration.</li>
            <li>Upload the receipt here. Credits are added once we confirm it.</li>
          </ol>
        </div>
      </div>

      {current && current.status !== "paid" && current.status !== "cancelled" && (
        <section className="card border-blue p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold">Order {current.reference}</h2>
            <StatusBadge status={current.status} />
          </div>
          <p className="mt-1 text-muted">{current.plan?.name} · {formatNaira(current.amount_kobo)}</p>
          {current.status === "awaiting_payment" ? (
            <div className="mt-4 grid gap-5 md:grid-cols-2">
              <dl className="space-y-2 rounded-xl bg-page p-4 text-sm">
                <div><dt className="text-muted">Amount</dt><dd className="font-display text-2xl font-bold">{formatNaira(current.amount_kobo)}</dd></div>
                <div><dt className="text-muted">Bank</dt><dd className="font-semibold">{BANK.name || "Bank details coming soon"}</dd></div>
                <div><dt className="text-muted">Account name</dt><dd className="font-semibold">{BANK.accountName}</dd></div>
                <div><dt className="text-muted">Account number</dt><dd className="font-display text-xl font-bold tracking-wider">{BANK.accountNumber}</dd></div>
                <div><dt className="text-muted">Narration / reference</dt><dd className="font-display text-xl font-bold text-blue">{current.reference}</dd></div>
              </dl>
              <div className="space-y-3">
                <ReceiptForm orderId={current.id} />
                {wa && (
                  <a href={wa} target="_blank" rel="noopener" className="btn btn-outline w-full">Or send the receipt on WhatsApp</a>
                )}
              </div>
            </div>
          ) : (
            <p className="mt-3 text-sm">We have your receipt and are checking the payment. You&apos;ll get an email when your credits are added.</p>
          )}
        </section>
      )}

      <section>
        <h2 className="mb-3 text-lg font-bold">Plans</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {plans?.map((p) => (
            <div key={p.id} className="card flex flex-col p-5">
              <h3 className="font-bold">{p.name}</h3>
              <p className="mt-1 flex-1 text-sm text-muted">{p.description}</p>
              <p className="mt-3 font-display text-2xl font-bold">{p.price_kobo > 0 ? formatNaira(p.price_kobo) : "Price coming soon"}</p>
              <form action={createOrder} className="mt-3">
                <input type="hidden" name="plan_id" value={p.id} />
                <button className="btn btn-primary w-full" disabled={p.price_kobo <= 0}>Choose</button>
              </form>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">Featured add-on: after payment, tell us which job to feature and we&apos;ll pin it for 7 days.</p>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-2 font-bold">Orders</h2>
          {orders?.length ? (
            <ul className="divide-y divide-line text-sm">
              {orders.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <Link href={`/employer/billing?order=${o.id}`} className="font-semibold hover:text-blue">{o.reference}</Link>
                    <p className="text-muted">{o.plan?.name} · {formatNaira(o.amount_kobo)} · {formatDate(o.created_at)}</p>
                  </div>
                  <StatusBadge status={o.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">No orders yet.</p>
          )}
        </section>
        <section className="card p-5">
          <h2 className="mb-2 font-bold">Credit history</h2>
          {ledger?.length ? (
            <ul className="divide-y divide-line text-sm">
              {ledger.map((l) => (
                <li key={l.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-semibold">{LEDGER_LABELS[l.reason] ?? l.reason}</p>
                    <p className="text-muted">{l.job?.title ?? ""}{l.job ? " · " : ""}{formatDate(l.created_at)}</p>
                  </div>
                  <span className={`font-display font-bold ${l.change > 0 ? "text-success" : l.change < 0 ? "text-danger" : "text-muted"}`}>
                    {l.change > 0 ? `+${l.change}` : l.change === 0 ? "free" : l.change}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">Nothing yet.</p>
          )}
        </section>
      </div>
    </div>
  );
}

const LEDGER_LABELS: Record<string, string> = {
  first_free: "Free first post",
  publish: "Job published",
  renew: "Job renewed",
  purchase: "Credits bought",
  refund: "Refund",
  grant: "Credits added by admin",
};
