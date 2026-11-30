import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { TipForm } from "@/components/forms/admin-forms";

export const metadata = { title: "Edit article" };

// /admin/tips/new creates an article; any other id edits one.
export default async function EditTipPage({ params }: PageProps<"/admin/tips/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const tip = id === "new" ? null : (await createAdminClient().from("tips").select("*").eq("id", id).maybeSingle()).data;
  if (id !== "new" && !tip) notFound();
  return (
    <div className="space-y-4">
      <Link href="/admin/tips" className="text-sm font-semibold text-blue">← All articles</Link>
      <section className="card p-5 sm:p-6">
        <h1 className="mb-4 text-xl font-bold">{tip ? "Edit article" : "New article"}</h1>
        <TipForm tip={tip} />
      </section>
    </div>
  );
}
