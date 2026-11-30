import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";
import { CompanyAvatar } from "@/components/company-avatar";
import { RejectForm } from "@/components/forms/admin-forms";
import { verifyCompany } from "@/app/actions/admin";

export const metadata = { title: "Businesses" };

const FILTERS = ["pending", "verified", "rejected"] as const;

export default async function AdminCompaniesPage({ searchParams }: PageProps<"/admin/companies">) {
  await requireAdmin();
  const sp = await searchParams;
  const status = FILTERS.find((f) => f === sp.status) ?? "pending";
  const db = createAdminClient();
  const { data: companies } = await db
    .from("companies")
    .select("*, owner:profiles!companies_owner_id_fkey(full_name, email, phone), sector:categories(name), lga:lgas(name), jobs(count)")
    .eq("verification_status", status)
    .order("created_at", { ascending: status === "pending" })
    .limit(100);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Businesses</h1>
      <div className="flex gap-2">
        {FILTERS.map((f) => (
          <Link key={f} href={`/admin/companies?status=${f}`} className={`chip min-h-9 ${f === status ? "bg-blue text-white" : "border border-line bg-white"}`}>
            {f === "pending" ? "Waiting" : f[0].toUpperCase() + f.slice(1)}
          </Link>
        ))}
      </div>
      {companies?.length ? (
        <ul className="space-y-3">
          {companies.map((c) => (
            <li key={c.id} className="card space-y-3 p-5">
              <div className="flex gap-4">
                <CompanyAvatar name={c.name} logoPath={c.logo_path} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold">{c.name}</h2>
                    <StatusBadge status={c.verification_status} />
                  </div>
                  <p className="text-sm text-muted">{[c.sector?.name, c.lga?.name, `joined ${formatDate(c.created_at)}`, `${c.jobs?.[0]?.count ?? 0} jobs`].filter(Boolean).join(" · ")}</p>
                </div>
              </div>
              <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                <div><dt className="inline text-muted">CAC: </dt><dd className="inline font-semibold">{c.cac_rc_number ?? "not given"}</dd></div>
                <div><dt className="inline text-muted">Phone: </dt><dd className="inline">{c.phone ? <a href={`tel:${c.phone}`} className="text-blue underline">{c.phone}</a> : "—"}</dd></div>
                <div><dt className="inline text-muted">Owner: </dt><dd className="inline">{c.owner?.full_name} ({c.owner?.email})</dd></div>
                <div><dt className="inline text-muted">Address: </dt><dd className="inline">{c.address ?? "—"}</dd></div>
                {c.website && <div><dt className="inline text-muted">Website: </dt><dd className="inline"><a href={c.website} target="_blank" rel="noopener nofollow" className="text-blue underline">{c.website}</a></dd></div>}
                {c.rejection_reason && <div className="sm:col-span-2"><dt className="inline text-muted">Rejected because: </dt><dd className="inline">{c.rejection_reason}</dd></div>}
              </dl>
              {c.about && <p className="line-clamp-3 text-sm">{c.about}</p>}
              <div className="flex flex-wrap items-start gap-2">
                {c.verification_status !== "verified" && (
                  <form action={verifyCompany}>
                    <input type="hidden" name="id" value={c.id} />
                    <button className="btn btn-primary text-sm">Verify</button>
                  </form>
                )}
                {c.verification_status !== "rejected" && <div className="flex-1"><RejectForm id={c.id} kind="company" /></div>}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="card p-8 text-center text-muted">Nothing here.</p>
      )}
    </div>
  );
}
