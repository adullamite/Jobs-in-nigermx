"use client";

import Link from "next/link";
import { ActionForm, SubmitButton } from "@/components/form";
import { CheckMark, Checkbox, FileField, SelectField, TextArea, TextField } from "@/components/fields";
import { applyToJob, deleteAccount, reportJob, saveAlerts, saveSeekerProfile } from "@/app/actions/seeker";

type Opt = { value: number; label: string };

export type SeekerDefaults = {
  full_name: string | null;
  phone: string | null;
  lga_id: number | null;
  headline: string | null;
  bio: string | null;
  skills: string[];
  hasCv: boolean;
};

export function SeekerProfileForm({ lgas, defaults, onboarding = false }: { lgas: Opt[]; defaults: SeekerDefaults; onboarding?: boolean }) {
  return (
    <ActionForm action={saveSeekerProfile} className="space-y-4" draftKey="seeker-profile">
      {(state) => (
        <>
          {onboarding && <input type="hidden" name="onboarding" value="1" />}
          <TextField name="full_name" label="Full name" required defaultValue={defaults.full_name} autoComplete="name" state={state} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField name="phone" label="Phone number" type="tel" inputMode="tel" defaultValue={defaults.phone} placeholder="0803 123 4567" autoComplete="tel" state={state} />
            <SelectField name="lga_id" label="Your LGA" options={lgas} defaultValue={defaults.lga_id} placeholder="Choose your LGA" state={state} />
          </div>
          <TextField name="headline" label="Headline" defaultValue={defaults.headline} placeholder="e.g. Secondary school maths teacher, 4 years" state={state} />
          {!onboarding && (
            <>
              <TextArea name="bio" label="About you" rows={4} defaultValue={defaults.bio} state={state} />
              <TextField name="skills" label="Skills" defaultValue={defaults.skills.join(", ")} hint="Separate with commas, e.g. Excel, customer service, driving" state={state} />
            </>
          )}
          <FileField
            name="cv"
            label={defaults.hasCv ? "Replace your CV" : "Your CV"}
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            hint="PDF or Word (.docx), up to 2 MB. Only employers you apply to can see it."
            state={state}
          />
          <SubmitButton className="btn btn-primary w-full sm:w-auto">{onboarding ? "Finish and find jobs" : "Save profile"}</SubmitButton>
        </>
      )}
    </ActionForm>
  );
}

export function AlertsForm({ lgas, optIn, selected }: { lgas: Opt[]; optIn: boolean; selected: number[] }) {
  return (
    <ActionForm action={saveAlerts} className="space-y-5">
      {(state) => (
        <>
          <Checkbox name="alerts_opt_in" defaultChecked={optIn} label="Email me new jobs every day" state={state} />
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Only jobs in these LGAs</legend>
            <p className="mb-3 text-xs text-muted">Leave all unticked to get jobs from anywhere in Niger State.</p>
            <div className="grid grid-cols-2 gap-x-4 sm:grid-cols-3">
              {lgas.map((l) => (
                <label key={l.value} className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
                  <CheckMark name="lga_ids" value={l.value} defaultChecked={selected.includes(l.value)} />
                  {l.label}
                </label>
              ))}
            </div>
          </fieldset>
          <SubmitButton>Save alerts</SubmitButton>
        </>
      )}
    </ActionForm>
  );
}

export function ApplyForm({ jobId, hasCv, cvName }: { jobId: string; hasCv: boolean; cvName?: string }) {
  return (
    <ActionForm action={applyToJob} className="space-y-4" draftKey={`apply:${jobId}`}>
      {(state) => (
        <>
          <input type="hidden" name="job_id" value={jobId} />
          {hasCv ? (
            <div className="rounded-lg bg-blue-50 p-3 text-sm">
              We&apos;ll send your saved CV{cvName ? ` (${cvName})` : ""}.{" "}
              <span className="text-muted">Upload a new one below to replace it.</span>
            </div>
          ) : null}
          <FileField
            name="cv"
            label={hasCv ? "Use a different CV" : "Upload your CV"}
            required={!hasCv}
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            hint="PDF or Word (.docx), up to 2 MB"
            state={state}
          />
          <TextArea name="cover_note" label="Short note to the employer" rows={5} placeholder="Why you're a good fit, and when you can start" state={state} />
          <p className="rounded-lg bg-amber-50 p-3 text-sm">
            <strong>Never pay to apply.</strong> If this employer asks you for money, stop and{" "}
            <Link href="report" className="text-blue underline">report the job</Link>.
          </p>
          <SubmitButton className="btn btn-primary w-full">Send application</SubmitButton>
        </>
      )}
    </ActionForm>
  );
}

export function ReportForm({ jobId }: { jobId: string }) {
  const reasons = [
    { value: "asks_for_money", label: "They asked me for money" },
    { value: "fake_or_misleading", label: "Fake or misleading" },
    { value: "offensive", label: "Offensive or discriminatory" },
    { value: "already_filled", label: "Already filled" },
    { value: "other", label: "Something else" },
  ];
  return (
    <ActionForm action={reportJob} className="space-y-4" draftKey={`report:${jobId}`}>
      {(state) =>
        state.ok ? null : (
          <>
            <input type="hidden" name="job_id" value={jobId} />
            <fieldset className="space-y-1">
              <legend className="mb-2 text-sm font-semibold">What&apos;s wrong?</legend>
              <div className="grid gap-2">
                {reasons.map((r) => (
                  <label key={r.value} className="choice-card text-sm">
                    <input type="radio" name="reason" value={r.value} />
                    <span className="choice-dot" aria-hidden="true" />
                    {r.label}
                  </label>
                ))}
              </div>
              {state.errors?.reason && <p className="text-sm text-danger">{state.errors.reason}</p>}
            </fieldset>
            <TextArea name="details" label="Details" rows={3} state={state} />
            <SubmitButton className="btn btn-primary w-full">Send report</SubmitButton>
          </>
        )
      }
    </ActionForm>
  );
}

export function DeleteAccountForm() {
  return (
    <ActionForm action={deleteAccount} className="space-y-3">
      {(state) => (
        <>
          <TextField name="confirm" label='Type "DELETE" to confirm' required state={state} />
          <SubmitButton className="btn bg-danger text-white">Delete my account</SubmitButton>
        </>
      )}
    </ActionForm>
  );
}
