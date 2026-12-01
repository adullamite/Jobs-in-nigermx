import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/auth";

// Opens the signed-in seeker's own CV through a short-lived signed link.
export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) return NextResponse.redirect(new URL("/login?next=/dashboard/profile", request.url));
  const { data } = await supabase.from("seeker_profiles").select("cv_path").eq("user_id", user.id).maybeSingle();
  if (!data?.cv_path) return NextResponse.redirect(new URL("/dashboard/profile", request.url));
  const { data: signed } = await supabase.storage.from("cvs").createSignedUrl(data.cv_path, 120);
  if (!signed) return NextResponse.redirect(new URL("/dashboard/profile", request.url));
  return NextResponse.redirect(signed.signedUrl);
}
