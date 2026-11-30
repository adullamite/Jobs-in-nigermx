// Public reads, cached with "use cache". After publishing, editing or closing a job,
// call revalidateTag("jobs") (and `job:<slug>`) from the server action.
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "./supabase/public";
import { hasSupabase } from "./supabase/env";
import type { Category, JobDetail, JobListItem, JobType, Lga } from "./types";

const LIST_COLUMNS = `
  id, title, slug, description, job_type, work_mode, town,
  salary_min, salary_max, show_salary, is_featured, published_at, deadline,
  lga:lgas(name, slug),
  category:categories(name, slug),
  company:companies(name, slug, logo_path, verification_status)`;

export const PAGE_SIZE = 20;

export async function getLgas(): Promise<Lga[]> {
  "use cache";
  cacheLife("max");
  if (!hasSupabase) return [];
  const supabase = createPublicClient();
  const { data } = await supabase.from("lgas").select("id, name, slug").order("name");
  return data ?? [];
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("days");
  if (!hasSupabase) return [];
  const supabase = createPublicClient();
  const { data } = await supabase.from("categories").select("id, name, slug").order("name");
  return data ?? [];
}

export type JobFilters = {
  q?: string;
  lga?: string; // slug
  category?: string; // slug
  type?: JobType;
  salaryOnly?: boolean;
  sort?: "newest" | "salary";
  page?: number;
};

export async function searchJobs(
  filters: JobFilters,
): Promise<{ jobs: JobListItem[]; total: number }> {
  "use cache";
  cacheLife("minutes");
  cacheTag("jobs");
  if (!hasSupabase) return { jobs: [], total: 0 };
  const supabase = createPublicClient();
  const page = Math.max(1, filters.page ?? 1);

  // !inner turns the embedded filter into a real filter on jobs.
  const lgaJoin = filters.lga ? "lga:lgas!inner(name, slug)" : "lga:lgas(name, slug)";
  const catJoin = filters.category
    ? "category:categories!inner(name, slug)"
    : "category:categories(name, slug)";
  const columns = LIST_COLUMNS.replace("lga:lgas(name, slug)", lgaJoin).replace(
    "category:categories(name, slug)",
    catJoin,
  );

  let query = supabase
    .from("jobs")
    .select(columns, { count: "exact" })
    .eq("status", "published");

  if (filters.q) query = query.textSearch("search", filters.q, { type: "websearch", config: "english" });
  if (filters.lga) query = query.eq("lga.slug", filters.lga);
  if (filters.category) query = query.eq("category.slug", filters.category);
  if (filters.type) query = query.eq("job_type", filters.type);
  if (filters.salaryOnly) query = query.eq("show_salary", true).not("salary_max", "is", null);

  query =
    filters.sort === "salary"
      ? query.order("salary_max", { ascending: false, nullsFirst: false })
      : query.order("is_featured", { ascending: false }).order("published_at", { ascending: false });

  const from = (page - 1) * PAGE_SIZE;
  const { data, count, error } = await query.range(from, from + PAGE_SIZE - 1);
  if (error) {
    console.error("searchJobs", error.message);
    return { jobs: [], total: 0 };
  }
  return { jobs: (data ?? []) as unknown as JobListItem[], total: count ?? 0 };
}

export async function getJobBySlug(slug: string): Promise<JobDetail | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("jobs", `job:${slug}`);
  if (!hasSupabase) return null;
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("jobs")
    .select(
      `${LIST_COLUMNS}, requirements, benefits, apply_method, apply_email, apply_url, expires_at, status`,
    )
    .eq("slug", slug)
    .maybeSingle();
  return (data as unknown as JobDetail) ?? null;
}

export async function getHomeStats(): Promise<{ open: number; thisWeek: number }> {
  "use cache";
  cacheLife("minutes");
  cacheTag("jobs");
  if (!hasSupabase) return { open: 0, thisWeek: 0 };
  const supabase = createPublicClient();
  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString();
  const [open, week] = await Promise.all([
    supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", "published"),
    supabase
      .from("jobs")
      .select("id", { count: "exact", head: true })
      .eq("status", "published")
      .gte("published_at", weekAgo),
  ]);
  return { open: open.count ?? 0, thisWeek: week.count ?? 0 };
}
