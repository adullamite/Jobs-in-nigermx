"use client";

import { useState } from "react";
import { ActionForm, SubmitButton } from "@/components/form";
import { Checkbox, FileField, SelectField, TextArea, TextField } from "@/components/fields";
import { addNote, renewJob, saveCompany, saveJob, setApplicationStatus, uploadReceipt } from "@/app/actions/employer";
import { JOB_TYPE_LABELS, WORK_MODE_LABELS } from "@/lib/format";
import type { Tables } from "@/lib/database.types";

type Opt = { value: number; label: string };

export function CompanyForm({ company, lgas, sectors }: { company: Tables<"companies"> | null; lgas: Opt[]; sectors: Opt[] }) {
  return (
    <ActionForm action={saveCompany} className="space-y-4" draftKey="company">
      {(state) => (
        <>
          <TextField name="name" label="Business name" required defaultValue={company?.name} state={state} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              name="cac_rc_number"
              label="CAC RC / BN number"
              defaultValue={company?.cac_rc_number}
              hint="Helps us verify you faster"
              state={state}
            />
            <SelectField name="sector_id" label="Sector" options={sectors} defaultValue={company?.sector_id} placeholder="Choose a sector" state={state} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField name="lga_id" label="LGA" required options={lgas} defaultValue={company?.lga_id} placeholder="Choose an LGA" state={state} />
            <TextField name="phone" label="Business phone" type="tel" inputMode="tel" defaultValue={company?.phone} state={state} />
          </div>
          <TextField name="address" label="Address" defaultValue={company?.address} state={state} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField name="email" label="Email for applications" type="email" defaultValue={company?.email} hint="We send new-applicant emails here" state={state} />
            <TextField name="website" label="Website" type="url" defaultValue={company?.website} placeholder="https://" state={state} />
          </div>
          <TextArea name="about" label="About the business" rows={5} defaultValue={company?.about} hint="Shown on your public page and job adverts" state={state} />
          <FileField name="logo" label={company?.logo_path ? "Replace logo" : "Logo"} accept="image/png,image/jpeg,image/webp" hint="PNG, JPG or WebP, up to 500 KB" state={state} />
          <SubmitButton>{company ? "Save changes" : "Submit for verification"}</SubmitButton>
        </>
      )}
    </ActionForm>
  );
}

export function JobForm({
  job,
  lgas,
  categories,
  defaultLgaId,
}: {
  job: Tables<"jobs"> | null;
  lgas: Opt[];
  categories: Opt[];
  defaultLgaId?: number | null;
}) {
  const [method, setMethod] = useState(job?.apply_method ?? "on_site");
  const options = (o: Record<string, string>) => Object.entries(o).map(([value, label]) => ({ value, label }));
  return (
    <ActionForm action={saveJob} className="space-y-5" draftKey={`job:${job?.id ?? "new"}`}>
      {(state) => (
        <>
          {job && <input type="hidden" name="job_id" value={job.id} />}
          <TextField name="title" label="Job title" required defaultValue={job?.title} placeholder="e.g. Secondary School Mathematics Teacher" state={state} />
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField name="category_id" label="Sector" required options={categories} defaultValue={job?.category_id} placeholder="Choose a sector" state={state} />
            <SelectField name="job_type" label="Job type" required options={options(JOB_TYPE_LABELS)} defaultValue={job?.job_type ?? "full_time"} state={state} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <SelectField name="lga_id" label="LGA" required options={lgas} defaultValue={job?.lga_id ?? defaultLgaId} placeholder="Choose an LGA" state={state} />
            <TextField name="town" label="Town or area" defaultValue={job?.town} placeholder="e.g. Tunga, Minna" state={state} />
            <SelectField name="work_mode" label="Where" required options={options(WORK_MODE_LABELS)} defaultValue={job?.work_mode ?? "onsite"} state={state} />
          </div>
          <TextArea name="description" label="About the job" required rows={8} defaultValue={job?.description} hint="What the person will do, hours, and who they report to" state={state} />
          <TextArea name="requirements" label="Requirements" rows={5} defaultValue={job?.requirements} hint="Qualifications, experience, skills" state={state} />
          <TextArea name="benefits" label="Benefits" rows={3} defaultValue={job?.benefits} placeholder="e.g. Accommodation, transport allowance" state={state} />

          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold">Monthly salary (₦)</legend>
            <div className="grid grid-cols-2 gap-4">
              <TextField name="salary_min" label="From" inputMode="numeric" defaultValue={job?.salary_min} placeholder="70000" state={state} />
              <TextField name="salary_max" label="To" inputMode="numeric" defaultValue={job?.salary_max} placeholder="120000" state={state} />
            </div>
            <Checkbox name="show_salary" defaultChecked={job?.show_salary ?? true} label="Show the salary on the advert (adverts with salary get more applicants)" />
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold">How should people apply?</legend>
            {[
              ["on_site", "On Jobs in NigerMx (recommended): you get CVs in your dashboard"],
              ["email", "By email"],
              ["external_link", "On our own website"],
            ].map(([v, l]) => (
              <label key={v} className="choice-card text-sm">
                <input type="radio" name="apply_method" value={v} checked={method === v} onChange={() => setMethod(v as typeof method)} />
                <span className="choice-dot" aria-hidden="true" />
                {l}
              </label>
            ))}
            {method === "email" && <TextField name="apply_email" label="Application email" required type="email" defaultValue={job?.apply_email} state={state} />}
            {method === "external_link" && <TextField name="apply_url" label="Application link" required type="url" defaultValue={job?.apply_url} placeholder="https://" state={state} />}
          </fieldset>

          <TextField name="deadline" label="Application deadline" type="date" defaultValue={job?.deadline} hint="Adverts close after 30 days, or on this date if sooner" state={state} />

          <p className="rounded-lg bg-amber-50 p-3 text-sm">
            Adverts that ask applicants for money (registration, form or training fees) are removed and the account is suspended.
          </p>
          <div className="flex flex-wrap gap-3">
            <SubmitButton name="intent" value="submit">
              {job?.status === "published" ? "Save changes" : "Submit for review"}
            </SubmitButton>
            {(!job || job.status === "draft") && (
              <SubmitButton name="intent" value="draft" className="btn btn-outline">Save as draft</SubmitButton>
            )}
          </div>
        </>
      )}
    </ActionForm>
  );
}

export function RenewForm({ jobId }: { jobId: string }) {
  return (
    <ActionForm action={renewJob}>
      {() => (
        <>
          <input type="hidden" name="job_id" value={jobId} />
          <SubmitButton className="btn btn-amber w-full">Renew for 30 days (1 credit)</SubmitButton>
        </>
      )}
    </ActionForm>
  );
}

const STATUS_OPTIONS = [
  { value: "viewed", label: "Viewed" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "interview", label: "Interview" },
  { value: "offered", label: "Offered" },
  { value: "rejected", label: "Not selected" },
];

export function ApplicantStatusForm({ applicationId, status }: { applicationId: string; status: string }) {
  return (
    <ActionForm action={setApplicationStatus} className="space-y-3">
      {() => (
        <>
          <input type="hidden" name="application_id" value={applicationId} />
          <div className="flex flex-wrap gap-2">
            {STATUS_OPTIONS.filter((o) => o.value !== "viewed").map((o) => (
              <SubmitButton
                key={o.value}
                name="status"
                value={o.value}
                className={`btn text-sm ${
                  status === o.value ? "btn-primary" : o.value === "rejected" ? "btn-outline text-danger" : "btn-outline"
                }`}
              >
                {o.label}
              </SubmitButton>
            ))}
          </div>
          <p className="text-xs text-muted">The applicant gets an email when you change their status.</p>
        </>
      )}
    </ActionForm>
  );
}

export function NoteForm({ applicationId }: { applicationId: string }) {
  return (
    <ActionForm action={addNote} className="space-y-2" resetOnSuccess draftKey={`note:${applicationId}`}>
      {(state) => (
        <>
          <input type="hidden" name="application_id" value={applicationId} />
          <TextArea name="body" label="Private note (only you see this)" rows={3} placeholder="e.g. Strong WAEC results, call on Monday" required state={state} />
          <SubmitButton className="btn btn-outline text-sm">Save note</SubmitButton>
        </>
      )}
    </ActionForm>
  );
}

export function ReceiptForm({ orderId }: { orderId: string }) {
  return (
    <ActionForm action={uploadReceipt} className="space-y-3">
      {(state) =>
        state.ok ? null : (
          <>
            <input type="hidden" name="order_id" value={orderId} />
            <FileField name="receipt" label="Upload your payment receipt" required accept="image/png,image/jpeg,application/pdf" hint="Screenshot or PDF, up to 2 MB" state={state} />
            <SubmitButton>Send receipt</SubmitButton>
          </>
        )
      }
    </ActionForm>
  );
}
