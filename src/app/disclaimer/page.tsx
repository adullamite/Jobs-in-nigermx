import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/prose";

export const metadata: Metadata = { title: "Disclaimer", alternates: { canonical: "/disclaimer" } };

export default function DisclaimerPage() {
  return (
    <PageShell title="Disclaimer">
      <p className="rounded-xl bg-amber-50 p-4 text-lg"><strong>Never pay to apply for a job.</strong></p>
      <p>
        Jobs in NigerMx is a platform that connects employers and job seekers. Adverts are written by employers. We verify
        employers and review adverts before they go live, but we are not the employer and cannot guarantee the accuracy of
        every advert or the outcome of any application.
      </p>
      <p>
        Government vacancies are listed only when we can match them to an official announcement. Always confirm with the
        official ministry, agency or LGA website, and remember that genuine government recruitment is free.
      </p>
      <h2>Stay safe</h2>
      <ul>
        <li>No real employer asks for registration, form, training or &quot;processing&quot; fees.</li>
        <li>Go to interviews in daytime, at a business address, and tell someone where you are going.</li>
        <li>Don&apos;t share your BVN, bank PIN or passwords with anyone.</li>
        <li>If something feels wrong, <Link href="/help#contact">tell us</Link> and report the job.</li>
      </ul>
    </PageShell>
  );
}
