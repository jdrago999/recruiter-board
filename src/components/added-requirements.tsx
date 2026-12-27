"use client";

import { type FormEvent, useId, useState, useTransition } from "react";
import {
  type ActionResult,
  checkRequirements,
  removeRequirement,
  saveRequirement,
} from "@/app/employers/[employerId]/roles/[roleId]/actions";
import {
  type AddedRequirement,
  MAX_LABEL,
  MAX_NOTE,
  type RequirementDraft,
} from "@/lib/added-requirements";
import { DEFAULT_CUTOFF, verdictOf } from "@/lib/jev";

const EMPTY: RequirementDraft = { label: "", note: null, mustHave: true };
const field =
  "w-full rounded-md border border-line bg-surface px-3 py-2 text-ink placeholder:text-muted";
const link = "cursor-pointer text-accent underline disabled:opacity-50";

type Run = (
  action: () => Promise<ActionResult>,
  onDone?: () => void,
) => void;

/** The recruiter's own requirements for a role, edited in place. */
export function AddedRequirements({
  roleId,
  requirements,
  resumeIds,
  editable,
}: {
  roleId: string;
  requirements: AddedRequirement[];
  /** Contact ids of the candidates whose resumes Jev can read. */
  resumeIds: string[];
  editable: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState<number | null>(null);
  /** The Edit button to return to once its form closes. */
  const [focusId, setFocusId] = useState<number | null>(null);
  const [removed, setRemoved] = useState<AddedRequirement | null>(null);

  const run: Run = (action, onDone) => {
    setMessage("");
    setRemoved(null);
    startTransition(async () => {
      try {
        const { error, warning } = await action();
        startTransition(() => {
          setMessage(error ?? warning ?? "");
          if (!error) onDone?.();
        });
      } catch {
        startTransition(() =>
          setMessage("That didn't go through. Reload the page and try again."),
        );
      }
    });
  };

  const closeEditor = (id: number) => {
    setEditing(null);
    setFocusId(id);
  };
  const unchecked = requirements.some((r) =>
    resumeIds.some((id) => r.checks[id] === undefined),
  );

  return (
    <section aria-labelledby="added-requirements" className="mt-6 px-1 pb-1 border-t border-line pt-5">
      <h3 id="added-requirements" className="font-bold">
        Added by you
      </h3>
      <p className="mb-3 text-sm text-muted">
        What the employer wants but didn&apos;t spell out
      </p>
      {requirements.length > 0 && (
        <ul className="mb-4 divide-y divide-line">
          {requirements.map((r) => (
            <li key={r.id} className="py-3 first:pt-0">
              {editing === r.id ? (
                <RequirementForm
                  initial={r}
                  submitLabel="Save"
                  pending={pending}
                  onCancel={() => closeEditor(r.id)}
                  onSubmit={(draft) =>
                    run(
                      () => saveRequirement(roleId, draft, r.id),
                      () => closeEditor(r.id),
                    )
                  }
                />
              ) : (
                <>
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="min-w-0 break-words">{r.label}</p>
                    <span className="shrink-0 text-sm text-muted">
                      {r.mustHave ? "Must have" : "Nice to have"}
                    </span>
                  </div>
                  {r.note && (
                    <p className="text-sm break-words text-muted">{r.note}</p>
                  )}
                  <div className="mt-1 flex items-baseline justify-between gap-4 text-sm">
                    <p className="text-muted">
                      <Result requirement={r} resumeIds={resumeIds} />
                    </p>
                    {editable && (
                      <span className="flex shrink-0 gap-3">
                        <button
                          type="button"
                          className={link}
                          disabled={pending}
                          autoFocus={focusId === r.id}
                          aria-label={`Edit ${r.label}`}
                          onClick={() => {
                            setMessage("");
                            setEditing(r.id);
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className={link}
                          disabled={pending}
                          aria-label={`Remove ${r.label}`}
                          onClick={() =>
                            run(
                              () => removeRequirement(roleId, r.id),
                              () => setRemoved(r),
                            )
                          }
                        >
                          Remove
                        </button>
                      </span>
                    )}
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      <div role="status" className="text-sm">
        {pending && <p className="mb-3 text-muted">Saving and checking resumes...</p>}
        {message && <p className="mb-3">{message}</p>}
        {removed && (
          <p className="mb-3">
            Removed &ldquo;{removed.label}&rdquo;.{" "}
            <button
              type="button"
              className={link}
              onClick={() => run(() => saveRequirement(roleId, removed))}
            >
              Undo
            </button>
          </p>
        )}
      </div>
      {editable && unchecked && !pending && (
        <button
          type="button"
          className={`${link} mb-3 text-sm`}
          onClick={() => run(() => checkRequirements(roleId))}
        >
          Check the remaining resumes
        </button>
      )}
      {!editable && (
        <p className="text-sm">
          Adding requirements is off until this site has a password. Set
          SITE_PASSWORD on the server to turn it on.
        </p>
      )}
      {editable && editing === null && (
        <NewRequirement roleId={roleId} pending={pending} run={run} />
      )}
    </section>
  );
}

function Result({
  requirement,
  resumeIds,
}: {
  requirement: AddedRequirement;
  resumeIds: string[];
}) {
  if (resumeIds.length === 0) return "No resumes to check yet";
  const checked = resumeIds.flatMap((id) => requirement.checks[id] ?? []);
  if (checked.length === 0) return "Not checked yet";
  const met = checked.filter((p) => verdictOf(p, DEFAULT_CUTOFF) === "yes");
  return `${met.length} of ${checked.length} resumes show this`;
}

/** Starts as one input. A new key after each save clears it. */
function NewRequirement({
  roleId,
  pending,
  run,
}: {
  roleId: string;
  pending: boolean;
  run: Run;
}) {
  const [saved, setSaved] = useState(0);
  return (
    <RequirementForm
      key={saved}
      initial={EMPTY}
      submitLabel="Add"
      pending={pending}
      autoFocus={saved > 0}
      onSubmit={(draft) =>
        run(
          () => saveRequirement(roleId, draft),
          () => setSaved((n) => n + 1),
        )
      }
    />
  );
}

function RequirementForm({
  initial,
  submitLabel,
  pending,
  autoFocus = true,
  onSubmit,
  onCancel,
}: {
  initial: RequirementDraft;
  submitLabel: string;
  pending: boolean;
  autoFocus?: boolean;
  onSubmit: (draft: RequirementDraft) => void;
  onCancel?: () => void;
}) {
  const id = useId();
  const [draft, setDraft] = useState<RequirementDraft>({
    label: initial.label,
    note: initial.note,
    mustHave: initial.mustHave,
  });
  const open = onCancel !== undefined || draft.label !== "";

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!pending) onSubmit(draft);
  }

  return (
    <form
      onSubmit={submit}
      onKeyDown={(event) => {
        if (event.key === "Escape") onCancel?.();
      }}
      className="space-y-3 text-sm"
    >
      <div>
        <label htmlFor={`${id}-label`} className="mb-1 block">
          {onCancel ? "Requirement" : "Add a requirement"}
        </label>
        <input
          id={`${id}-label`}
          className={field}
          value={draft.label}
          maxLength={MAX_LABEL}
          required
          autoComplete="off"
          autoFocus={autoFocus}
          placeholder="For example, zero-to-one builds"
          onChange={(e) => setDraft({ ...draft, label: e.target.value })}
        />
      </div>
      {open && (
        <>
          <div>
            <label htmlFor={`${id}-note`} className="mb-1 block">
              What counts as meeting it? (optional, helps Jev judge)
            </label>
            <textarea
              id={`${id}-note`}
              className={field}
              rows={2}
              maxLength={MAX_NOTE}
              value={draft.note ?? ""}
              placeholder="For example, built a product from nothing to launch"
              onChange={(e) => setDraft({ ...draft, note: e.target.value })}
            />
          </div>
          <fieldset className="flex gap-5">
            <legend className="sr-only">Importance</legend>
            {[true, false].map((mustHave) => (
              <label key={String(mustHave)} className="flex items-center gap-2">
                <input
                  type="radio"
                  name={`${id}-importance`}
                  className="accent-accent"
                  checked={draft.mustHave === mustHave}
                  onChange={() => setDraft({ ...draft, mustHave })}
                />
                {mustHave ? "Must have" : "Nice to have"}
              </label>
            ))}
          </fieldset>
          <div className="flex items-center gap-4">
            <button
              type="submit"
              disabled={pending}
              className="cursor-pointer rounded-md bg-accent px-4 py-2 font-bold text-surface hover:opacity-90 disabled:opacity-50"
            >
              {submitLabel}
            </button>
            {onCancel && (
              <button type="button" className={link} onClick={onCancel}>
                Cancel
              </button>
            )}
          </div>
        </>
      )}
    </form>
  );
}
