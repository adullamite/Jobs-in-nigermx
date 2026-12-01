import Link from "next/link";
import { LogoMark } from "./logo";
import { homeFor } from "@/lib/auth";
import type { Profile } from "@/lib/auth";

const AREA: Record<Profile["role"], string> = { seeker: "job seekers", employer: "employers", admin: "admins" };

/** Shown when a signed-in user opens an area meant for a different kind of account. */
export function AccessDenied({ role, needed }: { role: Profile["role"]; needed: Profile["role"] }) {
  return (
    <div className="card mx-auto flex max-w-xl flex-col items-center p-8 text-center">
      <LogoMark size={48} />
      <h1 className="mt-4 text-2xl font-bold">This area is for {AREA[needed]}</h1>
      <p className="mt-2 text-muted">
        You&apos;re signed in with a {role === "seeker" ? "job seeker" : role} account, so you can&apos;t open this page.
        {needed === "employer" && " To post jobs, create a separate employer account with a different email."}
        {needed === "seeker" && " To apply for jobs, create a separate job seeker account with a different email."}
        {needed === "admin" && " Only the site administrator can use this area."}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link href={homeFor(role)} className="btn btn-primary">Go to my account</Link>
        {needed !== "admin" && (
          <Link href={`/signup?role=${needed}`} className="btn btn-outline">Create {needed === "employer" ? "an employer" : "a job seeker"} account</Link>
        )}
      </div>
    </div>
  );
}
