// Hand-written for now. Once the Supabase project exists, replace with generated types:
//   npx supabase gen types typescript --project-id <id> > src/lib/database.types.ts

export type Lga = { id: number; name: string; slug: string };
export type Category = { id: number; name: string; slug: string };

export type JobType = "full_time" | "part_time" | "contract" | "internship" | "nysc" | "temporary";
export type WorkMode = "onsite" | "remote" | "hybrid";
export type ApplyMethod = "on_site" | "email" | "external_link";

export type JobListItem = {
  id: string;
  title: string;
  slug: string;
  description: string;
  job_type: JobType;
  work_mode: WorkMode;
  town: string | null;
  salary_min: number | null;
  salary_max: number | null;
  show_salary: boolean;
  is_featured: boolean;
  published_at: string | null;
  deadline: string | null;
  lga: Pick<Lga, "name" | "slug"> | null;
  category: Pick<Category, "name" | "slug"> | null;
  company: { name: string; slug: string; logo_path: string | null; verification_status: string } | null;
};

export type JobDetail = JobListItem & {
  requirements: string | null;
  benefits: string | null;
  apply_method: ApplyMethod;
  apply_email: string | null;
  apply_url: string | null;
  expires_at: string | null;
  status: string;
};
