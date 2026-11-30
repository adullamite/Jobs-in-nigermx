"use client";

import Link from "next/link";
import { ActionForm, SubmitButton } from "@/components/form";
import { Checkbox, TextField } from "@/components/fields";
import { logIn, requestPasswordReset, sendMagicLink, signUp, updatePassword } from "@/app/actions/auth";

export function SignUpForm({ defaultRole }: { defaultRole: "seeker" | "employer" }) {
  return (
    <ActionForm action={signUp} className="space-y-4">
      {(state) =>
        state.ok ? null : (
          <>
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">I want to…</legend>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { v: "seeker", t: "Find work", d: "Apply for jobs" },
                  { v: "employer", t: "Hire people", d: "Post jobs for my business" },
                ].map((o) => (
                  <label
                    key={o.v}
                    className="card cursor-pointer p-3 has-[:checked]:border-blue has-[:checked]:bg-blue-50 has-[:focus-visible]:outline has-[:focus-visible]:outline-amber"
                  >
                    <input type="radio" name="role" value={o.v} defaultChecked={defaultRole === o.v} className="sr-only" />
                    <span className="block font-semibold">{o.t}</span>
                    <span className="block text-xs text-muted">{o.d}</span>
                  </label>
                ))}
              </div>
              {state.errors?.role && <p className="mt-1 text-sm text-danger">{state.errors.role}</p>}
            </fieldset>
            <TextField name="full_name" label="Full name" required autoComplete="name" placeholder="e.g. Amina Yusuf" state={state} />
            <TextField name="email" label="Email" type="email" required autoComplete="email" inputMode="email" state={state} />
            <TextField name="password" label="Password" type="password" required autoComplete="new-password" hint="At least 8 characters" state={state} />
            <Checkbox
              name="consent"
              state={state}
              label={
                <>
                  I agree to the <Link href="/terms" className="text-blue underline">Terms</Link> and{" "}
                  <Link href="/privacy" className="text-blue underline">Privacy policy</Link>, and to my details being stored to provide this service.
                </>
              }
            />
            <SubmitButton className="btn btn-primary w-full">Create account</SubmitButton>
          </>
        )
      }
    </ActionForm>
  );
}

export function LoginForm({ next }: { next?: string }) {
  return (
    <ActionForm action={logIn} className="space-y-4">
      {(state) => (
        <>
          {next && <input type="hidden" name="next" value={next} />}
          <TextField name="email" label="Email" type="email" required autoComplete="email" inputMode="email" state={state} />
          <TextField name="password" label="Password" type="password" required autoComplete="current-password" state={state} />
          <div className="text-right text-sm">
            <Link href="/reset-password" className="text-blue underline">Forgot password?</Link>
          </div>
          <SubmitButton className="btn btn-primary w-full">Log in</SubmitButton>
        </>
      )}
    </ActionForm>
  );
}

export function MagicLinkForm() {
  return (
    <ActionForm action={sendMagicLink} className="space-y-3">
      {(state) => (
        <>
          <TextField name="email" label="Or get a login link by email" type="email" required autoComplete="email" state={state} />
          <SubmitButton className="btn btn-outline w-full">Email me a login link</SubmitButton>
        </>
      )}
    </ActionForm>
  );
}

export function ResetForm() {
  return (
    <ActionForm action={requestPasswordReset} className="space-y-4">
      {(state) => (
        <>
          <TextField name="email" label="Email" type="email" required autoComplete="email" state={state} />
          <SubmitButton className="btn btn-primary w-full">Send reset link</SubmitButton>
        </>
      )}
    </ActionForm>
  );
}

export function NewPasswordForm() {
  return (
    <ActionForm action={updatePassword} className="space-y-4">
      {(state) => (
        <>
          <TextField name="password" label="New password" type="password" required autoComplete="new-password" state={state} />
          <TextField name="confirm" label="Type it again" type="password" required autoComplete="new-password" state={state} />
          <SubmitButton className="btn btn-primary w-full">Save password</SubmitButton>
          {state.ok && (
            <Link href="/account" className="btn btn-outline w-full">Continue</Link>
          )}
        </>
      )}
    </ActionForm>
  );
}
