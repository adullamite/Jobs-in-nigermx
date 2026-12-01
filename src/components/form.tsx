"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { ActionState } from "@/lib/action-state";

type Action = (state: ActionState, formData: FormData) => Promise<ActionState>;

const DRAFT_PREFIX = "nmx-draft:";
type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

// Files and the hidden fields Next.js adds are never copied. Passwords are only kept in
// memory for the current page, never written to storage.
function storable(el: Element, withPasswords = false): el is Field {
  if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement)) return false;
  if (!el.name || el.name.startsWith("$")) return false;
  if (el instanceof HTMLInputElement && el.type === "password") return withPasswords;
  return !(el instanceof HTMLInputElement && ["file", "hidden", "submit"].includes(el.type));
}
const isToggle = (f: Field): f is HTMLInputElement => f instanceof HTMLInputElement && (f.type === "checkbox" || f.type === "radio");

type Values = Record<string, string[]>;

function snapshot(form: HTMLFormElement, withPasswords = false): Values {
  const values: Values = {};
  for (const el of Array.from(form.elements)) {
    if (!storable(el, withPasswords)) continue;
    values[el.name] ??= [];
    if (!isToggle(el) || el.checked) values[el.name].push(el.value);
  }
  return values;
}

function apply(form: HTMLFormElement, values: Values) {
  for (const el of Array.from(form.elements)) {
    if (!storable(el, true) || !values[el.name]) continue;
    if (isToggle(el)) el.checked = values[el.name].includes(el.value);
    else el.value = values[el.name][0] ?? "";
  }
}

function readDraft(form: HTMLFormElement, key: string) {
  try {
    const saved = sessionStorage.getItem(DRAFT_PREFIX + key);
    if (!saved) return false;
    apply(form, JSON.parse(saved));
    return true;
  } catch {
    return false; // storage blocked (private mode) or bad data
  }
}

function writeDraft(form: HTMLFormElement, key: string) {
  try {
    sessionStorage.setItem(DRAFT_PREFIX + key, JSON.stringify(snapshot(form)));
  } catch {
    /* storage full or blocked: drafts are a convenience only */
  }
}

/**
 * A form wired to a server action. Works without JavaScript; with it:
 * - field errors appear next to the field and focus moves to the first one
 * - after a failed send the answers are put back (React clears forms on submit)
 * - offline submits are stopped before they fail, with the answers left in place
 * - with `draftKey`, typing is saved in this browser tab, so an expired session or an
 *   accidental refresh doesn't lose a long form (cleared once it's sent). Tab storage,
 *   not permanent storage, so nothing lingers on a shared or cybercafé computer.
 */
export function ActionForm({
  action,
  children,
  className,
  resetOnSuccess = false,
  draftKey,
}: {
  action: Action;
  children: (state: ActionState) => ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
  draftKey?: string;
}) {
  const [state, formAction] = useActionState(action, {});
  const formRef = useRef<HTMLFormElement>(null);
  const [offline, setOffline] = useState(false);
  const [restored, setRestored] = useState(false);
  // React clears a form after every submit. Keep what was sent so a failed send can put it back.
  const sent = useRef<Values | null>(null);
  const here = usePathname();

  // Once, after the first render, restore any saved draft. Tab storage only exists in the
  // browser, so this can't be read during render.
  useEffect(() => {
    if (draftKey && formRef.current && readDraft(formRef.current, draftKey)) setRestored(true);
  }, [draftKey]);

  // After each reply: clear the draft on success, or move focus to the first field with a problem.
  useEffect(() => {
    if (state.ok && draftKey) {
      try {
        sessionStorage.removeItem(DRAFT_PREFIX + draftKey);
      } catch {
        /* ignore */
      }
    }
    if (!state.ok && sent.current && formRef.current) apply(formRef.current, sent.current);
    if (state.errors) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state, draftKey]);

  const showOffline = offline;
  const message = showOffline
    ? "You're offline. Nothing was sent and your answers are still here. Try again when you're connected."
    : state.message;
  const good = state.ok && !showOffline;
  const errorCount = state.errors ? Object.keys(state.errors).length : 0;

  return (
    <form
      ref={formRef}
      action={formAction}
      className={className}
      key={resetOnSuccess && state.ok ? state.at : undefined}
      noValidate
      onInput={draftKey ? (e) => writeDraft(e.currentTarget, draftKey) : undefined}
      onSubmit={(e) => {
        if (!navigator.onLine) {
          e.preventDefault();
          setOffline(true);
        } else {
          sent.current = snapshot(e.currentTarget, true);
          setOffline(false);
        }
      }}
    >
      {restored && !message && (
        <p role="status" className="mb-4 rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue">
          We kept what you were typing earlier.
        </p>
      )}
      {message && (
        <div
          role={good ? "status" : "alert"}
          className={`mb-4 rounded-lg px-3 py-2 text-sm ${good ? "bg-green-50 text-success" : "bg-red-50 text-danger"}`}
        >
          {message}
          {state.authRequired && !showOffline && (
            <Link href={`/login?next=${encodeURIComponent(here)}`} className="ml-2 font-semibold underline">
              Log in
            </Link>
          )}
          {good && state.next && (
            <Link href={state.next.href} className="ml-2 font-semibold underline">
              {state.next.label} →
            </Link>
          )}
          {errorCount > 1 && !showOffline && <span className="block text-xs">{errorCount} fields need attention below.</span>}
        </div>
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
    <button
      type="submit"
      name={name}
      value={value}
      disabled={pending}
      aria-busy={pending || undefined}
      className={`${className} disabled:opacity-60`}
    >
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
