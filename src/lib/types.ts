import type { Enums } from "./database.types";

export type Lga = { id: number; name: string; slug: string };
export type Category = { id: number; name: string; slug: string };

export type JobType = Enums<"job_type">;
export type WorkMode = Enums<"work_mode">;
export type ApplyMethod = Enums<"apply_method">;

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
  is_government: boolean;
  published_at: string | null;
  deadline: string | null;
  lga: Pick<Lga, "name" | "slug"> | null;
  category: Pick<Category, "name" | "slug"> | null;
  company: { name: string; slug: string; logo_path: string | null; verification_status: string } | null;
};

export type JobDetail = Omit<JobListItem, "company"> & {
  requirements: string | null;
  benefits: string | null;
  apply_method: ApplyMethod;
  apply_email: string | null;
  apply_url: string | null;
  expires_at: string | null;
  status: Enums<"job_status">;
  category_id: number;
  company: {
    id: string;
    name: string;
    slug: string;
    logo_path: string | null;
    verification_status: string;
    about: string | null;
    website: string | null;
    lga: { name: string } | null;
  } | null;
};
