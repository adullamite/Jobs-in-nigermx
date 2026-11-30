import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/prose";

export const metadata: Metadata = { title: "Terms of use", alternates: { canonical: "/terms" } };

// Starting draft. Have it reviewed before launch.
export default function TermsPage() {
  return (
    <PageShell title="Terms of use" intro="Last updated: 30 November 2026">
      <p>By creating an account or using Jobs in NigerMx you agree to these terms.</p>
      <h2>For everyone</h2>
      <ul>
        <li>Give accurate information and keep your password private.</li>
        <li>Don&apos;t post anything false, offensive, discriminatory or illegal.</li>
        <li>Don&apos;t copy listings or contact details from the site in bulk.</li>
        <li>We may suspend accounts that break these terms.</li>
      </ul>
      <h2>For job seekers</h2>
      <ul>
        <li>Using the site is free. You will never be asked to pay to apply.</li>
        <li>When you apply, your profile and CV are shared with that employer.</li>
        <li>We don&apos;t guarantee that you will be hired or that an employer will reply.</li>
      </ul>
      <h2>For employers</h2>
      <ul>
        <li>Only post real vacancies that you are hiring for, with honest pay and conditions.</li>
        <li>Never ask applicants for money for any reason: forms, registration, training, uniforms or &quot;processing&quot;. Doing so means immediate removal and may be reported to the police.</li>
        <li>Use applicants&apos; data only to recruit for the job they applied to, and delete it when you no longer need it.</li>
        <li>We may edit, hold or remove adverts that break these rules. Credits used on removed adverts are not refunded.</li>
        <li>Payments are by bank transfer and are confirmed manually. Credits are added after confirmation.</li>
      </ul>
      <h2>Liability</h2>
      <p>
        We check employers and adverts, but we can&apos;t guarantee every detail of every job. Use your judgement, meet in
        public places, and never pay money to get a job. See the <Link href="/disclaimer">disclaimer</Link>.
      </p>
      <h2>Changes</h2>
      <p>We may update these terms. If the change is significant, we will tell you by email or on the site.</p>
    </PageShell>
  );
}
