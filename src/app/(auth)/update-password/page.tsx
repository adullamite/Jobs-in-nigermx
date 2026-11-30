import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-shell";
import { NewPasswordForm } from "@/components/forms/auth-forms";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };

export default function UpdatePasswordPage() {
  return (
    <AuthShell title="Choose a new password">
      <NewPasswordForm />
    </AuthShell>
  );
}
