import "server-only";
import { createClient } from "./supabase/server";

/** The employer's company (one per account in the MVP). */
export async function getMyCompany(ownerId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("companies")
    .select("*")
    .eq("owner_id", ownerId)
    .order("created_at")
    .limit(1)
    .maybeSingle();
  return data;
}

export async function getMyCredits(companyId: string) {
  const supabase = await createClient();
  const [{ data: ledger }, { count: freeUsed }] = await Promise.all([
    supabase.from("credit_ledger").select("change").eq("company_id", companyId),
    supabase.from("credit_ledger").select("id", { count: "exact", head: true }).eq("company_id", companyId).eq("reason", "first_free"),
  ]);
  return {
    balance: (ledger ?? []).reduce((s, r) => s + r.change, 0),
    freePostAvailable: (freeUsed ?? 0) === 0,
  };
}
