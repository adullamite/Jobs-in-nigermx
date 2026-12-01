import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth-shell";
import { LoginForm, MagicLinkForm } from "@/components/forms/auth-forms";
import { safeNext } from "@/lib/auth";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthShell
      title="Welcome back"
      subtitle={<>New here? <Link href="/signup" className="text-blue underline">Create an account</Link></>}
    >
      <Suspense fallback={<LoginForm />}>
        <Forms searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

async function Forms({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? safeNext(sp.next, "") : "";
  return (
    <>
      {sp.error === "link" && (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-danger">
          That link has expired or was already used. Log in, or ask for a new link.
        </p>
      )}
      {next && sp.error !== "link" && (
        <p role="status" className="mb-4 rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue">
          Log in to continue. You&apos;ll go straight back to the page you were on.
        </p>
      )}
      <LoginForm next={next || undefined} />
      <hr className="my-6 border-line" />
      <MagicLinkForm />
    </>
  );
}
