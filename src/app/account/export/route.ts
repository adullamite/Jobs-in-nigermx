import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Data download (Nigeria Data Protection Act): everything the user can see about themselves.
export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.redirect(new URL("/login", request.url));
  const uid = auth.user.id;

  const [profile, seeker, applications, saved, companies, reports] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", uid).maybeSingle(),
    supabase.from("seeker_profiles").select("*").eq("user_id", uid).maybeSingle(),
    supabase.from("applications").select("id, status, cover_note, created_at, job:jobs(title, slug)").eq("seeker_id", uid),
    supabase.from("saved_jobs").select("created_at, job:jobs(title, slug)").eq("seeker_id", uid),
    supabase.from("companies").select("*, jobs(*), orders(*)").eq("owner_id", uid),
    supabase.from("reports").select("job_id, reason, created_at").eq("reporter_id", uid),
  ]);

  const body = JSON.stringify(
    {
      exported_at: new Date().toISOString(),
      account: { id: uid, email: auth.user.email, created_at: auth.user.created_at },
      profile: profile.data,
      seeker_profile: seeker.data,
      applications: applications.data,
      saved_jobs: saved.data,
      companies: companies.data,
      reports: reports.data,
    },
    null,
    2,
  );
  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="jobs-in-nigermx-data.json"`,
      "Cache-Control": "no-store",
    },
  });
}
