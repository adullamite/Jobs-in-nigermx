"use client";

import { useActionState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { ActionState } from "@/lib/action-state";

type Action = (state: ActionState, formData: FormData) => Promise<ActionState>;

/** A form wired to a server action. Works without JavaScript; with it, shows errors inline. */
export function ActionForm({
  action,
  children,
  className,
  resetOnSuccess = false,
}: {
  action: Action;
  children: (state: ActionState) => ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
}) {
  const [state, formAction] = useActionState(action, {});
  return (
    <form
      action={formAction}
      className={className}
      key={resetOnSuccess && state.ok ? state.at : undefined}
      noValidate
    >
      {state.message && (
        <p
          role={state.ok ? "status" : "alert"}
          className={`mb-4 rounded-lg px-3 py-2 text-sm ${state.ok ? "bg-green-50 text-success" : "bg-red-50 text-danger"}`}
        >
          {state.message}
        </p>
      )}
      {children(state)}
    </form>
  );
}

export function SubmitButton({
  children,
  className = "btn btn-primary",
  name,
  value,
  pendingText,
}: {
  children: ReactNode;
  className?: string;
  name?: string;
  value?: string;
  pendingText?: ReactNode;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" name={name} value={value} disabled={pending} className={`${className} disabled:opacity-60`}>
      {pending ? pendingText ?? <span className="dots" role="status" aria-label="Please wait"><i /><i /><i /></span> : children}
    </button>
  );
}

export function FieldError({ state, name }: { state: ActionState; name: string }) {
  const msg = state.errors?.[name];
  return msg ? (
    <p id={`${name}-error`} className="mt-1 text-sm text-danger">
      {msg}
    </p>
  ) : null;
}
