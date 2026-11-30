import "server-only";
import { createAdminClient } from "./supabase/admin";
import { SITE_NAME, SITE_URL } from "./site";

type Email = { to: string | null | undefined; subject: string; heading: string; body: string[]; cta?: { label: string; url: string } };

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

function render({ heading, body, cta }: Email) {
  const paragraphs = body.map((p) => `<p style="margin:0 0 14px;line-height:1.5">${esc(p)}</p>`).join("");
  const button = cta
    ? `<p style="margin:22px 0"><a href="${cta.url}" style="background:#1F5FBF;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600">${esc(cta.label)}</a></p>`
    : "";
  return `<!doctype html><html><body style="margin:0;background:#F5F7FA;font-family:Arial,sans-serif;color:#0F1B2D">
  <div style="max-width:560px;margin:0 auto;padding:24px">
    <div style="background:#0F2A44;color:#fff;padding:16px 20px;border-radius:12px 12px 0 0;font-weight:700">${SITE_NAME}</div>
    <div style="background:#fff;padding:24px 20px;border:1px solid #DCE2EA;border-top:0;border-radius:0 0 12px 12px">
      <h1 style="font-size:20px;margin:0 0 16px">${esc(heading)}</h1>${paragraphs}${button}
      <p style="margin:24px 0 0;padding:12px;background:#FFF6DC;border-radius:8px;font-size:13px"><strong>Never pay to apply for a job.</strong> Real employers on ${SITE_NAME} will not ask you for money.</p>
    </div>
    <p style="font-size:12px;color:#4A5568;text-align:center">${SITE_URL.replace(/^https?:\/\//, "")}</p>
  </div></body></html>`;
}

/** Sends one email through Resend. Never throws: a failed email must not break the user's action.
 *  Failures are logged to email_log so they show up in /admin. */
export async function sendEmail(email: Email): Promise<void> {
  if (!email.to) return;
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.info(`[email skipped: no RESEND_API_KEY] to=${email.to} subject="${email.subject}"`);
    return;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM ?? `${SITE_NAME} <onboarding@resend.dev>`,
        to: [email.to],
        subject: email.subject,
        html: render(email),
        text: [email.heading, ...email.body, email.cta ? `${email.cta.label}: ${email.cta.url}` : ""].join("\n\n"),
      }),
    });
    if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("sendEmail failed", message);
    try {
      await createAdminClient().from("email_log").insert({ recipient: email.to, subject: email.subject, error: message });
    } catch {
      /* logging is best effort */
    }
  }
}

export const adminEmail = () => process.env.ADMIN_EMAIL;
export const url = (path: string) => `${SITE_URL}${path}`;
