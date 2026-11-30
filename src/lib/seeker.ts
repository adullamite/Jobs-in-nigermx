import "server-only";
import { createClient } from "./supabase/server";

export async function getSeekerProfile(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("seeker_profiles").select("*").eq("user_id", userId).maybeSingle();
  return data;
}

export async function getLgaOptions() {
  const supabase = await createClient();
  const { data } = await supabase.from("lgas").select("id, name").order("name");
  return (data ?? []).map((l) => ({ value: l.id, label: l.name }));
}

export async function getCategoryOptions() {
  const supabase = await createClient();
  const { data } = await supabase.from("categories").select("id, name").order("name");
  return (data ?? []).map((c) => ({ value: c.id, label: c.name }));
}

export function cvFileName(path: string | null | undefined) {
  if (!path) return undefined;
  return path.endsWith(".pdf") ? "CV.pdf" : "CV.docx";
}

/** 0–100 plus a checklist, shown on the dashboard. */
export function profileCompleteness(p: {
  full_name: string | null;
  phone: string | null;
  lga_id: number | null;
  headline?: string | null;
  cv_path?: string | null;
  skills?: string[];
  preferred_lga_ids?: number[];
}) {
  const items = [
    { label: "Name, phone and LGA", done: Boolean(p.full_name && p.phone && p.lga_id), href: "/dashboard/profile" },
    { label: "CV uploaded", done: Boolean(p.cv_path), href: "/dashboard/profile" },
    { label: "Headline and skills", done: Boolean(p.headline && p.skills?.length), href: "/dashboard/profile" },
    { label: "LGAs for job alerts", done: Boolean(p.preferred_lga_ids?.length), href: "/dashboard/alerts" },
  ];
  const percent = Math.round((items.filter((i) => i.done).length / items.length) * 100);
  return { percent, items };
}
