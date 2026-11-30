import type { Metadata } from "next";
import { PageShell } from "@/components/prose";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy policy", alternates: { canonical: "/privacy" } };

// Starting draft written for the Nigeria Data Protection Act 2023. Have it reviewed before launch.
export default function PrivacyPage() {
  return (
    <PageShell title="Privacy policy" intro="Last updated: 30 November 2026">
      <p>
        This policy explains what personal data Jobs in NigerMx collects, why, and your rights under the Nigeria Data
        Protection Act 2023. Jobs in NigerMx is operated by Moses, Niger State, Nigeria (the &quot;data controller&quot;).
      </p>
      <h2>What we collect</h2>
      <ul>
        <li>Account details: name, email address, password (stored encrypted by our provider), account type.</li>
        <li>Profile details you choose to add: phone number, LGA, headline, skills, short bio and your CV.</li>
        <li>Activity on the site: jobs you apply for, save or report, and notes you send with applications.</li>
        <li>For employers: business name, CAC number, address, contact details, logo, adverts, orders and payment receipts.</li>
        <li>Basic, privacy-friendly usage statistics that don&apos;t identify you.</li>
      </ul>
      <p>We do not collect your NIN, BVN or bank card details.</p>
      <h2>Why we use it</h2>
      <ul>
        <li>To run your account and show you jobs (performance of our agreement with you).</li>
        <li>To send your application and CV to the employer you apply to (at your request).</li>
        <li>To email you about your applications and, if you opt in, job alerts (consent, which you can withdraw).</li>
        <li>To verify employers and prevent scams and abuse (legitimate interest).</li>
        <li>To keep records of payments as the law requires.</li>
      </ul>
      <h2>Who can see your data</h2>
      <ul>
        <li>Employers only see your profile and CV when you apply to one of their jobs.</li>
        <li>Our service providers: Supabase (database and file storage), Vercel (hosting) and Resend (email). They process data only on our instructions.</li>
        <li>Authorities, only where the law requires it.</li>
      </ul>
      <p>We never sell your personal data.</p>
      <h2>How long we keep it</h2>
      <p>
        We keep your account while it is active. If you delete your account, your profile, CV and applications are deleted
        straight away. Payment records are kept for as long as tax law requires.
      </p>
      <h2>Your rights</h2>
      <p>
        You can see, correct, download or delete your data at any time from your dashboard settings. You can also withdraw
        consent to emails, object to processing, or complain to the Nigeria Data Protection Commission. To ask us anything about
        your data, email {CONTACT_EMAIL || "us"}.
      </p>
      <h2>Security</h2>
      <p>
        Data is encrypted in transit. CVs and receipts are stored privately and opened only through short-lived links. Access to
        the admin panel is limited to the site owner.
      </p>
    </PageShell>
  );
}
