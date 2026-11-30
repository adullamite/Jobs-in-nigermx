import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { ResetForm } from "@/components/forms/auth-forms";

export const metadata: Metadata = { title: "Reset your password" };

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title="Reset your password"
      subtitle={<>Remembered it? <Link href="/login" className="text-blue underline">Log in</Link></>}
    >
      <ResetForm />
    </AuthShell>
  );
}
