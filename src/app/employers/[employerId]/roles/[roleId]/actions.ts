"use server";

import { and, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { headers } from "next/headers";
import { getJevRole, resumeFor } from "@/data/jev";
import { db } from "@/db/client";
import {
  addedRequirements,
  contacts,
  matches,
  requirementChecks,
  roles,
} from "@/db/schema";
import {
  addedRequest,
  MAX_LABEL,
  MAX_NOTE,
  MAX_PER_ROLE,
  type RequirementDraft,
} from "@/lib/added-requirements";
import { askJev, noulFrom } from "@/lib/jev-client";
import { canEdit, hasPassword } from "@/lib/site-password";

/** `error`: nothing was saved. `warning`: saved, but Jev's check failed. */
export type ActionResult = { error?: string; warning?: string };

const NOT_CHECKED =
  "Saved, but Jev couldn't check every resume. Try again in a minute.";
/** Requests to Jev at a time, to stay under its rate limit. */
const BATCH = 4;

// Server actions can be called directly, so each one checks for itself.
async function requireEditor() {
  if (!canEdit() || !hasPassword((await headers()).get("authorization"))) {
    throw new Error("Not allowed to edit");
  }
}

/** Tidies a draft, or says what's wrong with it. The input is untrusted. */
function clean(draft: RequirementDraft): RequirementDraft | string {
  const label = String(draft?.label ?? "").trim().replace(/\s+/g, " ");
  const note = String(draft?.note ?? "").trim().replace(/\s+/g, " ");
  if (!label) return "Give the requirement a name.";
  if (label.length > MAX_LABEL) return `Keep the name under ${MAX_LABEL} characters.`;
  if (note.length > MAX_NOTE) return `Keep the description under ${MAX_NOTE} characters.`;
  return { label, note: note || null, mustHave: draft.mustHave === true };
}

/** Asks Jev about every resume it hasn't checked yet. False if any failed. */
async function checkResumes(roleId: string): Promise<boolean> {
  const [added, checks, matched] = await Promise.all([
    db.select().from(addedRequirements).where(eq(addedRequirements.roleId, roleId)),
    db
      .select({
        requirementId: requirementChecks.requirementId,
        contactId: requirementChecks.contactId,
      })
      .from(requirementChecks)
      .innerJoin(
        addedRequirements,
        eq(addedRequirements.id, requirementChecks.requirementId),
      )
      .where(eq(addedRequirements.roleId, roleId)),
    db
      .select({ contact: contacts })
      .from(matches)
      .innerJoin(contacts, eq(contacts.id, matches.contactId))
      .where(eq(matches.roleId, roleId)),
  ]);
  const done = new Set(checks.map((c) => `${c.requirementId} ${c.contactId}`));
  const jevRole = getJevRole(roleId);
  const jobs = matched.flatMap(({ contact }) => {
    const contactId = contact.id;
    const resume = jevRole && resumeFor(jevRole, contact);
    const due = added.filter((r) => !done.has(`${r.id} ${contactId}`));
    return resume && due.length > 0 ? [{ contactId, resume, due }] : [];
  });

  let complete = true;
  for (let i = 0; i < jobs.length; i += BATCH) {
    const results = await Promise.allSettled(
      jobs.slice(i, i + BATCH).map(async ({ contactId, resume, due }) => {
        const answers = await askJev(addedRequest(resume, due));
        await db
          .insert(requirementChecks)
          .values(
            due.map((r) => ({
              requirementId: r.id,
              contactId,
              probability: noulFrom(answers, `added_${r.id}`),
            })),
          )
          .onConflictDoNothing();
      }),
    );
    for (const result of results) {
      if (result.status === "rejected") {
        console.error("Jev check failed:", result.reason);
        complete = false;
      }
    }
  }
  return complete;
}

/** Adds a requirement, or changes the one with `id`, then has Jev check it. */
export async function saveRequirement(
  roleId: string,
  draft: RequirementDraft,
  id?: number,
): Promise<ActionResult> {
  await requireEditor();
  const cleaned = clean(draft);
  if (typeof cleaned === "string") return { error: cleaned };

  const [role] = await db.select().from(roles).where(eq(roles.id, roleId));
  if (!role) return { error: "This role no longer exists." };
  const existing = await db
    .select()
    .from(addedRequirements)
    .where(eq(addedRequirements.roleId, roleId));
  const others = existing.filter((r) => r.id !== id);
  const taken = [...role.requirements, ...others.map((r) => r.label)];
  if (taken.some((t) => t.toLowerCase() === cleaned.label.toLowerCase())) {
    return { error: `"${cleaned.label}" is already on the list.` };
  }

  if (id === undefined) {
    if (existing.length >= MAX_PER_ROLE) {
      return { error: `A role can have up to ${MAX_PER_ROLE} additions.` };
    }
    await db.insert(addedRequirements).values({ roleId, ...cleaned });
  } else {
    const current = existing.find((r) => r.id === id);
    if (!current) return { error: "This requirement was already removed." };
    await db.transaction(async (tx) => {
      await tx
        .update(addedRequirements)
        .set(cleaned)
        .where(eq(addedRequirements.id, current.id));
      // New wording is a new question, so the old answers no longer apply.
      if (current.label !== cleaned.label || current.note !== cleaned.note) {
        await tx
          .delete(requirementChecks)
          .where(eq(requirementChecks.requirementId, current.id));
      }
    });
  }
  const complete = await checkResumes(roleId);
  refresh();
  return complete ? {} : { warning: NOT_CHECKED };
}

export async function removeRequirement(
  roleId: string,
  id: number,
): Promise<ActionResult> {
  await requireEditor();
  await db
    .delete(addedRequirements)
    .where(
      and(eq(addedRequirements.id, id), eq(addedRequirements.roleId, roleId)),
    );
  refresh();
  return {};
}

/** Checks whatever an earlier failure, or a new candidate, left unchecked. */
export async function checkRequirements(roleId: string): Promise<ActionResult> {
  await requireEditor();
  const complete = await checkResumes(roleId);
  refresh();
  return complete ? {} : { warning: NOT_CHECKED };
}
