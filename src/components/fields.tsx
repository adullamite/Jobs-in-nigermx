"use client";

import { useRef, useState } from "react";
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

/** Checkbox styled after a Uiverse.io element (see uiverse.css). */
export function CheckMark({ name, value, defaultChecked }: { name: string; value?: string | number; defaultChecked?: boolean }) {
  return (
    <span className="check mt-0.5">
      <input type="checkbox" name={name} value={value} defaultChecked={defaultChecked} />
      <span className="check-box" aria-hidden="true" />
    </span>
  );
}

export function Checkbox({ name, label, defaultChecked, state }: { name: string; label: ReactNode; defaultChecked?: boolean; state?: ActionState }) {
  const err = state?.errors?.[name];
  return (
    <div>
      <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm">
        <CheckMark name={name} defaultChecked={defaultChecked} />
        <span>{label}</span>
      </label>
      {err && <p className="text-sm text-danger">{err}</p>}
    </div>
  );
}

/** Drag-and-drop file picker. Still a normal file input, so it works in forms without extra code. */
export function FileField({ accept, ...base }: Base & { accept: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);
  const err = base.state?.errors?.[base.name];
  return (
    <Wrap {...base}>
      <label
        className="dropzone"
        data-drag={drag}
        data-filled={Boolean(file)}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          if (input.current && e.dataTransfer.files.length) {
            input.current.files = e.dataTransfer.files;
            setFile(e.dataTransfer.files[0].name);
          }
        }}
      >
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={file ? "text-success" : "text-blue"}>
          {file ? (
            <path d="M20 6 9 17l-5-5" />
          ) : (
            <>
              <path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 9.5a4 4 0 0 1-1 7.9" />
              <path d="M12 12v8M9 15l3-3 3 3" />
            </>
          )}
        </svg>
        <span className="text-sm">
          {file ? (
            <><strong className="break-all">{file}</strong><br /><span className="text-muted">Tap to choose a different file</span></>
          ) : (
            <><strong className="text-blue">Tap to choose a file</strong> or drag it here</>
          )}
        </span>
        <input
          ref={input}
          id={base.name}
          name={base.name}
          type="file"
          accept={accept}
          className="sr-only"
          aria-invalid={err ? true : undefined}
          onChange={(e) => setFile(e.target.files?.[0]?.name ?? null)}
        />
      </label>
    </Wrap>
  );
}
