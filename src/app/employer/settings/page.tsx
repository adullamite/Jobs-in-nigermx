import { requireEmployer } from "@/lib/auth";
import { AccountSettings } from "@/components/account-settings";

export const metadata = { title: "Account" };

export default async function EmployerSettingsPage() {
  const profile = await requireEmployer();
  return <AccountSettings email={profile.email} />;
}
