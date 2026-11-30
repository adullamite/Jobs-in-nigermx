import { NewPasswordForm } from "@/components/forms/auth-forms";
import { DeleteAccountForm } from "@/components/forms/seeker-forms";
import { logOut } from "@/app/actions/auth";

export function AccountSettings({ email }: { email: string | null }) {
  return (
    <div className="grid max-w-3xl gap-6">
      <section className="card p-5 sm:p-6">
        <h1 className="text-xl font-bold">Account</h1>
        <p className="mt-1 text-sm text-muted">Signed in as {email}</p>
        <form action={logOut} className="mt-4">
          <button className="btn btn-outline">Log out</button>
        </form>
      </section>
      <section className="card p-5 sm:p-6">
        <h2 className="mb-4 text-lg font-bold">Change password</h2>
        <NewPasswordForm />
      </section>
      <section className="card p-5 sm:p-6">
        <h2 className="text-lg font-bold">Your data</h2>
        <p className="mt-1 text-sm text-muted">
          Download everything we hold about you (profile, applications, saved jobs) as a file.
        </p>
        <a href="/account/export" className="btn btn-outline mt-4">Download my data</a>
      </section>
      <section className="card border-danger/40 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-danger">Delete account</h2>
        <p className="mb-4 mt-1 text-sm text-muted">
          This permanently deletes your profile, CV and applications. Employers will no longer see your applications. It can&apos;t be undone.
        </p>
        <DeleteAccountForm />
      </section>
    </div>
  );
}
