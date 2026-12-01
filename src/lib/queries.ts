// Public reads, cached with "use cache". After publishing, editing or closing a job,
// server actions call revalidateTag("jobs", "max") (and `job:<slug>`).
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "./supabase/public";
import { createAdminClient } from "./supabase/admin";
import { hasSupabase } from "./supabase/env";
import type { Category, JobDetail, JobListItem, JobType, Lga, WorkMode } from "./types";
import type { Tables } from "./database.types";

const LIST_COLUMNS = `
  id, title, slug, description, job_type, work_mode, town,
  salary_min, salary_max, show_salary, is_featured, is_government, published_at, deadline,
  lga:lgas(name, slug),
  category:categories(name, slug),
  company:companies(name, slug, logo_path, verification_status)`;

export const PAGE_SIZE = 20;

export async function getLgas(): Promise<Lga[]> {
  "use cache";
  cacheLife("max");
  if (!hasSupabase) return [];
  const { data } = await createPublicClient().from("lgas").select("id, name, slug").order("name");
  return data ?? [];
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("days");
  if (!hasSupabase) return [];
  const { data } = await createPublicClient().from("categories").select("id, name, slug").order("name");
  return data ?? [];
}

export type JobFilters = {
  q?: string;
  lga?: string; // slug
  category?: string; // slug
  type?: JobType;
  mode?: WorkMode;
  posted?: 1 | 7 | 30; // days
  salaryOnly?: boolean;
  government?: boolean;
  company?: string; // slug
  sort?: "newest" | "salary";
  page?: number;
  pageSize?: number;
};

export async function searchJobs(filters: JobFilters): Promise<{ jobs: JobListItem[]; total: number }> {
  "use cache";
  cacheLife("minutes");
  cacheTag("jobs");
  if (!hasSupabase) return { jobs: [], total: 0 };
  const supabase = createPublicClient();
  const page = Math.max(1, filters.page ?? 1);
  const size = filters.pageSize ?? PAGE_SIZE;

  // !inner turns the embedded filter into a real filter on jobs.
  let columns = LIST_COLUMNS;
  if (filters.lga) columns = columns.replace("lga:lgas(", "lga:lgas!inner(");
  if (filters.category) columns = columns.replace("category:categories(", "category:categories!inner(");
  if (filters.company) columns = columns.replace("company:companies(", "company:companies!inner(");

  let query = supabase.from("jobs").select(columns, { count: "exact" }).eq("status", "published");
  if (filters.q) query = query.textSearch("search", filters.q, { type: "websearch", config: "english" });
  if (filters.lga) query = query.eq("lga.slug", filters.lga);
  if (filters.category) query = query.eq("category.slug", filters.category);
  if (filters.company) query = query.eq("company.slug", filters.company);
  if (filters.type) query = query.eq("job_type", filters.type);
  if (filters.mode) query = query.eq("work_mode", filters.mode);
  if (filters.government) query = query.eq("is_government", true);
  if (filters.salaryOnly) query = query.eq("show_salary", true).not("salary_max", "is", null);
  if (filters.posted) query = query.gte("published_at", new Date(Date.now() - filters.posted * 86400000).toISOString());

  query =
    filters.sort === "salary"
      ? query.order("salary_max", { ascending: false, nullsFirst: false })
      : query.order("is_featured", { ascending: false }).order("published_at", { ascending: false });

  const from = (page - 1) * size;
  const { data, count, error } = await query.range(from, from + size - 1);
  if (error) {
    console.error("searchJobs", error.message);
    return { jobs: [], total: 0 };
  }
  return { jobs: (data ?? []) as unknown as JobListItem[], total: count ?? 0 };
}

export async function getFeaturedJobs(limit = 4): Promise<JobListItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("jobs");
  if (!hasSupabase) return [];
  const { data } = await createPublicClient()
    .from("jobs")
    .select(LIST_COLUMNS)
    .eq("status", "published")
    .eq("is_featured", true)
    .order("published_at", { ascending: false })
    .limit(limit);
  return (data ?? []) as unknown as JobListItem[];
}

/** Live jobs, plus closed or expired ones (shown with a "no longer taking applications" notice).
 *  Drafts, jobs in review and rejected jobs are never returned. */
export async function getJobBySlug(slug: string): Promise<JobDetail | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("jobs", `job:${slug}`);
  if (!hasSupabase) return null;
  const columns = `${LIST_COLUMNS.replace(
    "company:companies(name, slug, logo_path, verification_status)",
    "company:companies(id, name, slug, logo_path, verification_status, about, website, lga:lgas(name))",
  )}, category_id, requirements, benefits, apply_method, apply_email, apply_url, expires_at, status`;
  // Closed jobs are hidden from visitors by RLS, so read them with the service role when available.
  const client = process.env.SUPABASE_SECRET_KEY ? createAdminClient() : createPublicClient();
  const { data } = await client
    .from("jobs")
    .select(columns)
    .eq("slug", slug)
    .in("status", ["published", "closed", "expired"])
    .maybeSingle();
  return (data as unknown as JobDetail) ?? null;
}

export async function getSimilarJobs(categoryId: number, excludeId: string, limit = 4): Promise<JobListItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("jobs");
  if (!hasSupabase) return [];
  const { data } = await createPublicClient()
    .from("jobs")
    .select(LIST_COLUMNS)
    .eq("status", "published")
    .eq("category_id", categoryId)
    .neq("id", excludeId)
    .order("published_at", { ascending: false })
    .limit(limit);
  return (data ?? []) as unknown as JobListItem[];
}

export async function getHomeStats(): Promise<{ open: number; thisWeek: number; employers: number }> {
  "use cache";
  cacheLife("minutes");
  cacheTag("jobs", "companies");
  if (!hasSupabase) return { open: 0, thisWeek: 0, employers: 0 };
  const supabase = createPublicClient();
  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString();
  const [open, week, employers] = await Promise.all([
    supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", "published").gte("published_at", weekAgo),
    supabase.from("companies").select("id", { count: "exact", head: true }).eq("verification_status", "verified"),
  ]);
  return { open: open.count ?? 0, thisWeek: week.count ?? 0, employers: employers.count ?? 0 };
}

/** Live job counts per LGA slug, for the LGA directory. */
export async function getLgaCounts(): Promise<Record<string, number>> {
  "use cache";
  cacheLife("minutes");
  cacheTag("jobs");
  if (!hasSupabase) return {};
  const { data } = await createPublicClient().from("jobs").select("lga:lgas(slug)").eq("status", "published").limit(5000);
  const out: Record<string, number> = {};
  for (const row of data ?? []) if (row.lga) out[row.lga.slug] = (out[row.lga.slug] ?? 0) + 1;
  return out;
}

export async function getCompanyBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("companies", `company:${slug}`);
  if (!hasSupabase) return null;
  const { data } = await createPublicClient()
    .from("companies")
    .select("id, name, slug, about, website, address, logo_path, verified_at, sector:categories(name), lga:lgas(name, slug)")
    .eq("slug", slug)
    .eq("verification_status", "verified")
    .maybeSingle();
  return data;
}

export async function getPlans(): Promise<Tables<"plans">[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("plans");
  if (!hasSupabase) return [];
  const { data } = await createPublicClient().from("plans").select("*").eq("active", true).order("sort_order");
  return data ?? [];
}

export async function getTips(limit = 50) {
  "use cache";
  cacheLife("hours");
  cacheTag("tips");
  if (!hasSupabase) return [];
  const { data } = await createPublicClient()
    .from("tips")
    .select("id, title, slug, excerpt, published_at")
    .not("published_at", "is", null)
    .lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false })
    .limit(limit);
  return data ?? [];
}

export async function getTipBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("tips", `tip:${slug}`);
  if (!hasSupabase) return null;
  const { data } = await createPublicClient().from("tips").select("*").eq("slug", slug).maybeSingle();
  return data;
}

/** Everything public, for sitemap.xml. */
export async function getSitemapData() {
  "use cache";
  cacheLife("hours");
  cacheTag("jobs", "tips", "companies");
  if (!hasSupabase) return { jobs: [], tips: [], companies: [] };
  const supabase = createPublicClient();
  const [jobs, tips, companies] = await Promise.all([
    supabase.from("jobs").select("slug, updated_at").eq("status", "published").limit(5000),
    supabase.from("tips").select("slug, published_at").not("published_at", "is", null).limit(1000),
    supabase.from("companies").select("slug, created_at").eq("verification_status", "verified").limit(5000),
  ]);
  return { jobs: jobs.data ?? [], tips: tips.data ?? [], companies: companies.data ?? [] };
}
