import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

// Opens an applicant's CV for the employer who owns the job, through a 2-minute signed link.
// Opening a CV marks a new application as "viewed" so the seeker sees progress.
export async function GET(request: NextRequest, ctx: RouteContext<"/employer/applications/[id]/cv">) {
  const { id } = await ctx.params;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.redirect(new URL("/login", request.url));

  // RLS returns the application only to the seeker, the job owner or an admin.
  const { data: app } = await supabase
    .from("applications")
    .select("id, status, cv_path, seeker_id, job:jobs(id, company:companies(owner_id))")
    .eq("id", id)
    .maybeSingle();
  const isOwner = app?.job?.company?.owner_id === auth.user.id;
  if (!app?.cv_path || !(isOwner || app.seeker_id === auth.user.id)) {
    return new NextResponse("Not found", { status: 404 });
  }
  if (isOwner && app.status === "applied") {
    await supabase.from("applications").update({ status: "viewed" }).eq("id", app.id);
    revalidatePath(`/employer/jobs/${app.job?.id}/applicants`);
  }
  const { data: signed } = await createAdminClient().storage.from("cvs").createSignedUrl(app.cv_path, 120);
  if (!signed) return new NextResponse("CV not available", { status: 404 });
  return NextResponse.redirect(signed.signedUrl);
}
