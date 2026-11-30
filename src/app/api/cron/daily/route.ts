import { NextResponse, type NextRequest } from "next/server";
import { revalidateTag } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendEmail, url } from "@/lib/email";
import { formatDate } from "@/lib/format";

// Runs every morning (07:00 Nigeria time, see vercel.json). Vercel sends CRON_SECRET as a Bearer token.
// 1. Refreshes cached job lists after the nightly database expiry job.
// 2. Warns employers whose jobs end in about 3 days.
// 3. Emails opted-in seekers the jobs posted in the last 24 hours, filtered by their LGAs.
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const db = createAdminClient();
  revalidateTag("jobs", "max");

  // ---- Expiry reminders
  const from = new Date(Date.now() + 2 * 86400000).toISOString();
  const to = new Date(Date.now() + 3 * 86400000).toISOString();
  const { data: expiring } = await db
    .from("jobs")
    .select("id, title, expires_at, company:companies(name, email, owner:profiles!companies_owner_id_fkey(email))")
    .eq("status", "published")
    .gte("expires_at", from)
    .lt("expires_at", to);
  for (const job of expiring ?? []) {
    await sendEmail({
      to: job.company?.owner?.email ?? job.company?.email,
      subject: `"${job.title}" ends on ${formatDate(job.expires_at)}`,
      heading: "Your job ends in 3 days",
      body: [`"${job.title}" stops taking applications on ${formatDate(job.expires_at)}.`, "If you still need people, renew it after it ends for another 30 days."],
      cta: { label: "Manage the job", url: url(`/employer/jobs/${job.id}`) },
    });
  }

  // ---- Daily job alerts
  const since = new Date(Date.now() - 86400000).toISOString();
  const { data: fresh } = await db
    .from("jobs")
    .select("title, slug, lga_id, town, lga:lgas(name), company:companies(name)")
    .eq("status", "published")
    .gte("published_at", since)
    .order("published_at", { ascending: false })
    .limit(200);
  let alerts = 0;
  if (fresh?.length) {
    const { data: seekers } = await db
      .from("seeker_profiles")
      .select("preferred_lga_ids, profile:profiles!seeker_profiles_user_id_fkey(email, full_name)")
      .eq("alerts_opt_in", true)
      .limit(2000);
    for (const s of seekers ?? []) {
      const wanted = s.preferred_lga_ids ?? [];
      const matches = fresh.filter((j) => wanted.length === 0 || wanted.includes(j.lga_id)).slice(0, 10);
      if (!matches.length || !s.profile?.email) continue;
      await sendEmail({
        to: s.profile.email,
        subject: `${matches.length} new job${matches.length > 1 ? "s" : ""} for you in Niger State`,
        heading: `New jobs${s.profile.full_name ? ` for ${s.profile.full_name.split(" ")[0]}` : ""}`,
        body: [
          ...matches.map((j) => `• ${j.title} — ${j.company?.name ?? ""}, ${j.town ?? j.lga?.name ?? ""}: ${url(`/jobs/${j.slug}`)}`),
          "Change or stop these emails in your dashboard under Job alerts.",
        ],
        cta: { label: "See all new jobs", url: url("/jobs?posted=1") },
      });
      alerts++;
    }
  }

  return NextResponse.json({ ok: true, reminders: expiring?.length ?? 0, alerts });
}
