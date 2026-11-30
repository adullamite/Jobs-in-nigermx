import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDate } from "@/lib/format";
import { deleteTip } from "@/app/actions/admin";

export const metadata = { title: "Career tips" };

export default async function AdminTipsPage() {
  await requireAdmin();
  const { data: tips } = await createAdminClient().from("tips").select("id, title, slug, published_at, created_at").order("created_at", { ascending: false });
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Career tips</h1>
        <Link href="/admin/tips/new" className="btn btn-primary">New article</Link>
      </div>
      <ul className="card divide-y divide-line">
        {tips?.length ? (
          tips.map((t) => (
            <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <Link href={`/admin/tips/${t.id}`} className="font-semibold hover:text-blue">{t.title}</Link>
                <p className="text-sm text-muted">{t.published_at ? `Published ${formatDate(t.published_at)}` : "Draft"}</p>
              </div>
              <div className="flex gap-2">
                {t.published_at && <Link href={`/tips/${t.slug}`} className="btn btn-outline text-sm">View</Link>}
                <form action={deleteTip}>
                  <input type="hidden" name="id" value={t.id} />
                  <button className="btn btn-outline text-sm text-danger">Delete</button>
                </form>
              </div>
            </li>
          ))
        ) : (
          <li className="p-8 text-center text-muted">No articles yet.</li>
        )}
      </ul>
    </div>
  );
}
