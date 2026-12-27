import type { Question, Resume } from "@/lib/jev";

export type RequirementDraft = {
  label: string;
  note: string | null;
  mustHave: boolean;
};

/** A requirement the recruiter added to a posting. */
export type AddedRequirement = RequirementDraft & {
  id: number;
  /** Jev's probability by contact id. Missing means not checked. */
  checks: Record<string, number>;
};

export const MAX_LABEL = 80;
export const MAX_NOTE = 300;
export const MAX_PER_ROLE = 20;

/** Asks Jev whether one resume meets each requirement. */
export function addedRequest(
  resume: Resume,
  requirements: Pick<AddedRequirement, "id" | "label" | "note">[],
) {
  return {
    state: { resume },
    questions: Object.fromEntries(
      requirements.map(({ id, label, note }): [string, Question] => [
        `added_${id}`,
        {
          type: "noul",
          instructions: `Does \`resume\` show that the person meets this requirement: "${label}"?`,
          ...(note && {
            criteria: {
              true: note,
              false: "The resume doesn't show this",
            },
          }),
        },
      ]),
    ),
  };
}
