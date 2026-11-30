import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/prose";

export const metadata: Metadata = {
  title: "About",
  description: "Jobs in NigerMx is a job board for Niger State, Nigeria, with verified employers in all 25 LGAs.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <PageShell title="About Jobs in NigerMx" intro="Good jobs, close to home, for everyone in Niger State.">
      <p>
        Jobs in NigerMx is a job board made for Niger State. Job seekers can search by their own Local Government Area, from
        Chanchaga and Bosso in Minna to Borgu, Suleja and Lapai, and apply for free with one profile and CV.
      </p>
      <h2>Why we built it</h2>
      <p>
        Most job sites in Nigeria focus on Lagos and Abuja. Vacancies in Niger State are often shared in WhatsApp groups with no
        way to check who posted them, and fake adverts that ask for &quot;registration fees&quot; are common. We wanted one place
        where every employer is checked first.
      </p>
      <h2>How we keep it safe</h2>
      <ul>
        <li>Every employer is verified before their jobs go live.</li>
        <li>Every advert is reviewed, and wording that asks for money is held back.</li>
        <li>Anyone can report a job. Three reports hide it until we check.</li>
        <li>Your CV is only shown to employers you apply to.</li>
      </ul>
      <p className="rounded-xl bg-amber-50 p-4"><strong>Never pay to apply for a job.</strong> Real employers don&apos;t ask for money.</p>
      <p>
        Hiring? <Link href="/pricing">See how posting works</Link>. Questions? <Link href="/help#contact">Contact us</Link>.
      </p>
    </PageShell>
  );
}
