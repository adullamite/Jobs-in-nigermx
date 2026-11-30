import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDate } from "@/lib/format";
import { setSuspended } from "@/app/actions/admin";

export const metadata = { title: "Users" };

export default async function AdminUsersPage({ searchParams }: PageProps<"/admin/users">) {
  const me = await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80).replace(/[%_,()]/g, "") : "";
  const db = createAdminClient();
  let query = db.from("profiles").select("id, full_name, email, phone, role, created_at").order("created_at", { ascending: false }).limit(30);
  if (q) query = query.or(`email.ilike.%${q}%,full_name.ilike.%${q}%,phone.ilike.%${q}%`);
  const { data: users } = await query;

  const banned = new Map<string, boolean>();
  await Promise.all(
    (users ?? []).map(async (u) => {
      const { data } = await db.auth.admin.getUserById(u.id);
      const until = data.user?.banned_until;
      banned.set(u.id, Boolean(until && new Date(until) > new Date()));
    }),
  );

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Users</h1>
      <form action="/admin/users" className="flex gap-2">
        <input name="q" defaultValue={q} placeholder="Name, email or phone" className="field max-w-sm" aria-label="Search users" />
        <button className="btn btn-outline">Search</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[36rem] text-left text-sm">
          <thead className="border-b border-line text-muted">
            <tr>
              <th className="p-3 font-medium">Name</th>
              <th className="p-3 font-medium">Role</th>
              <th className="p-3 font-medium">Joined</th>
              <th className="p-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {users?.map((u) => (
              <tr key={u.id}>
                <td className="p-3">
                  <p className="font-semibold">{u.full_name ?? "—"}</p>
                  <p className="text-muted">{u.email}{u.phone ? ` · ${u.phone}` : ""}</p>
                </td>
                <td className="p-3 capitalize">{u.role}{banned.get(u.id) && <span className="ml-2 chip bg-red-50 text-danger">Suspended</span>}</td>
                <td className="p-3 text-muted">{formatDate(u.created_at)}</td>
                <td className="p-3 text-right">
                  {u.id !== me.id && u.role !== "admin" && (
                    <form action={setSuspended}>
                      <input type="hidden" name="id" value={u.id} />
                      <input type="hidden" name="suspend" value={banned.get(u.id) ? "0" : "1"} />
                      <button className={`btn btn-outline text-sm ${banned.get(u.id) ? "" : "text-danger"}`}>
                        {banned.get(u.id) ? "Unsuspend" : "Suspend"}
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted">Suspending an employer also closes their live jobs.</p>
    </div>
  );
}
