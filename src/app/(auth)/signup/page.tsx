import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth-shell";
import { SignUpForm } from "@/components/forms/auth-forms";

export const metadata: Metadata = { title: "Create an account" };

export default function SignUpPage({ searchParams }: PageProps<"/signup">) {
  return (
    <AuthShell
      title="Create your account"
      subtitle={<>Already have one? <Link href="/login" className="text-blue underline">Log in</Link></>}
    >
      <Suspense fallback={<SignUpForm defaultRole="seeker" />}>
        <RoleAwareForm searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

async function RoleAwareForm({ searchParams }: Pick<PageProps<"/signup">, "searchParams">) {
  const { role } = await searchParams;
  return <SignUpForm defaultRole={role === "employer" ? "employer" : "seeker"} />;
}
