import type { ReactNode } from "react";
import type { ActionState } from "@/lib/action-state";

type Base = { name: string; label: string; state?: ActionState; hint?: ReactNode; required?: boolean };

function Wrap({ name, label, state, hint, required, children }: Base & { children: ReactNode }) {
  const err = state?.errors?.[name];
  return (
    <div className="space-y-1">
      <label htmlFor={name} className="block text-sm font-semibold">
        {label}
        {!required && <span className="ml-1 font-normal text-muted">(optional)</span>}
      </label>
      {children}
      {hint && !err && <p className="text-xs text-muted">{hint}</p>}
      {err && (
        <p id={`${name}-error`} className="text-sm text-danger">
          {err}
        </p>
      )}
    </div>
  );
}

export function TextField({
  type = "text",
  defaultValue,
  placeholder,
  autoComplete,
  inputMode,
  ...base
}: Base & {
  type?: string;
  defaultValue?: string | number | null;
  placeholder?: string;
  autoComplete?: string;
  inputMode?: "text" | "email" | "tel" | "numeric" | "url";
}) {
  const err = base.state?.errors?.[base.name];
  return (
    <Wrap {...base}>
      <input
        id={base.name}
        name={base.name}
        type={type}
        defaultValue={defaultValue ?? undefined}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        required={base.required}
        aria-invalid={err ? true : undefined}
        aria-describedby={err ? `${base.name}-error` : undefined}
        className="field"
      />
    </Wrap>
  );
}

export function TextArea({ defaultValue, rows = 5, placeholder, ...base }: Base & { defaultValue?: string | null; rows?: number; placeholder?: string }) {
  const err = base.state?.errors?.[base.name];
  return (
    <Wrap {...base}>
      <textarea
        id={base.name}
        name={base.name}
        rows={rows}
        defaultValue={defaultValue ?? undefined}
        placeholder={placeholder}
        required={base.required}
        aria-invalid={err ? true : undefined}
        className="field py-2 leading-relaxed"
      />
    </Wrap>
  );
}

export function SelectField({
  options,
  defaultValue,
  placeholder,
  ...base
}: Base & { options: { value: string | number; label: string }[]; defaultValue?: string | number | null; placeholder?: string }) {
  const err = base.state?.errors?.[base.name];
  return (
    <Wrap {...base}>
      <select
        id={base.name}
        name={base.name}
        defaultValue={defaultValue ?? ""}
        required={base.required}
        aria-invalid={err ? true : undefined}
        className="field"
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Wrap>
  );
}

export function Checkbox({ name, label, defaultChecked, state }: { name: string; label: ReactNode; defaultChecked?: boolean; state?: ActionState }) {
  const err = state?.errors?.[name];
  return (
    <div>
      <label className="flex min-h-11 items-start gap-3 text-sm">
        <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-1 h-5 w-5 accent-blue" />
        <span>{label}</span>
      </label>
      {err && <p className="text-sm text-danger">{err}</p>}
    </div>
  );
}

export function FileField({ accept, ...base }: Base & { accept: string }) {
  return (
    <Wrap {...base}>
      <input
        id={base.name}
        name={base.name}
        type="file"
        accept={accept}
        className="block w-full rounded-[10px] border border-dashed border-line-strong bg-white p-3 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:font-semibold file:text-blue"
      />
    </Wrap>
  );
}
