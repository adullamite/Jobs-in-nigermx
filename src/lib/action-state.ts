import type { z } from "zod";

/** What every form server action returns. */
export type ActionState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  /** Set on success so forms can reset themselves. */
  at?: number;
  /** The session has expired: the form keeps its draft and offers a log-in link. */
  authRequired?: boolean;
  /** Suggested next step shown with a success message. */
  next?: { href: string; label: string };
};

export const initialState: ActionState = {};

/** Turns a Zod error into { field: "first message" }. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    out[key] ??= issue.message;
  }
  return out;
}

export const fail = (message: string, errors?: Record<string, string>): ActionState => ({ ok: false, message, errors });
/** The user isn't signed in (or the session expired). */
export const needLogin = (): ActionState => ({
  ok: false,
  authRequired: true,
  message: "Your session has ended. Log in again; what you typed here is kept on this device until you send it.",
});
export const done = (message: string, next?: ActionState["next"]): ActionState => ({ ok: true, message, at: Date.now(), next });

/** FormData → plain object of strings (files and repeated keys handled by callers). */
export function formObject(fd: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  fd.forEach((v, k) => {
    if (typeof v === "string" && !k.startsWith("$ACTION")) out[k] = v;
  });
  return out;
}
