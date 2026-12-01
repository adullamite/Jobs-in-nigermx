"use client";

import { ActionForm, SubmitButton } from "@/components/form";
import { Checkbox, TextArea, TextField } from "@/components/fields";
import { approveJob, confirmOrder, grantCredits, rejectCompany, rejectJob, savePlan, saveTip } from "@/app/actions/admin";
import type { Tables } from "@/lib/database.types";

export function RejectForm({ id, kind }: { id: string; kind: "company" | "job" }) {
  return (
    <details className="w-full">
      <summary className="btn btn-outline cursor-pointer text-sm text-danger">Reject…</summary>
      <ActionForm action={kind === "company" ? rejectCompany : rejectJob} className="mt-3 space-y-2">
        {(state) =>
          state.ok ? null : (
            <>
              <input type="hidden" name="id" value={id} />
              <TextArea name="reason" label="Reason (sent to the employer)" required rows={2} state={state} />
              <SubmitButton className="btn bg-danger text-sm text-white">Reject and email</SubmitButton>
            </>
          )
        }
      </ActionForm>
    </details>
  );
}

export function ApproveJobForm({ id }: { id: string }) {
  return (
    <ActionForm action={approveJob}>
      {(state) =>
        state.ok ? null : (
          <>
            <input type="hidden" name="id" value={id} />
            <SubmitButton className="btn btn-primary text-sm">Approve and publish</SubmitButton>
          </>
        )
      }
    </ActionForm>
  );
}

export function ConfirmOrderForm({ id }: { id: string }) {
  return (
    <ActionForm action={confirmOrder}>
      {(state) =>
        state.ok ? null : (
          <>
            <input type="hidden" name="id" value={id} />
            <SubmitButton className="btn btn-primary text-sm">Confirm payment</SubmitButton>
          </>
        )
      }
    </ActionForm>
  );
}

export function PlanForm({ plan }: { plan: Tables<"plans"> }) {
  return (
    <ActionForm action={savePlan} className="flex flex-wrap items-end gap-3">
      {(state) => (
        <>
          <input type="hidden" name="id" value={plan.id} />
          <div className="min-w-40 flex-1">
            <p className="font-semibold">{plan.name}</p>
            <p className="text-xs text-muted">{plan.description}</p>
          </div>
          <div className="w-36">
            <TextField name="price_naira" label="Price (₦)" inputMode="numeric" required defaultValue={plan.price_kobo / 100} state={state} />
          </div>
          <Checkbox name="active" label="On sale" defaultChecked={plan.active} />
          <SubmitButton className="btn btn-outline text-sm">Save</SubmitButton>
        </>
      )}
    </ActionForm>
  );
}

export function GrantCreditsForm({ companies }: { companies: { id: string; name: string }[] }) {
  return (
    <ActionForm action={grantCredits} className="grid gap-3 sm:grid-cols-[1fr_6rem_1fr_auto] sm:items-end" resetOnSuccess>
      {(state) => (
        <>
          <div className="space-y-1">
            <label htmlFor="company_id" className="block text-sm font-semibold">Business</label>
            <select id="company_id" name="company_id" className="field" required defaultValue="">
              <option value="" disabled>Choose…</option>
              {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <TextField name="change" label="Credits" inputMode="numeric" required placeholder="+1" state={state} />
          <TextField name="reason" label="Why" required placeholder="e.g. Goodwill, paid in cash" state={state} />
          <SubmitButton className="btn btn-outline">Apply</SubmitButton>
        </>
      )}
    </ActionForm>
  );
}

export function TipForm({ tip }: { tip: Tables<"tips"> | null }) {
  return (
    <ActionForm action={saveTip} className="space-y-4" draftKey={`tip:${tip?.id ?? "new"}`}>
      {(state) => (
        <>
          {tip && <input type="hidden" name="id" value={tip.id} />}
          <TextField name="title" label="Title" required defaultValue={tip?.title} state={state} />
          <TextArea name="excerpt" label="Summary" rows={2} defaultValue={tip?.excerpt} hint="One or two sentences for the list page" state={state} />
          <TextArea
            name="body"
            label="Article"
            required
            rows={18}
            defaultValue={tip?.body}
            hint="Separate paragraphs with a blank line. Start a line with ## for a heading, or - for a bullet."
            state={state}
          />
          <Checkbox name="publish" label="Published" defaultChecked={Boolean(tip?.published_at)} />
          <SubmitButton>Save</SubmitButton>
        </>
      )}
    </ActionForm>
  );
}
