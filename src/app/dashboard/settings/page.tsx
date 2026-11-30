import { requireSeeker } from "@/lib/auth";
import { AccountSettings } from "@/components/account-settings";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const profile = await requireSeeker();
  return <AccountSettings email={profile.email} />;
}
