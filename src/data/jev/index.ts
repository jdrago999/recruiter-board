import type { Contact } from "@/db/schema";
import type { Answers, JevRole, Resume } from "@/lib/jev";
import recorded from "./answers.json";
import { consoleEngineer } from "./console";
import { dataPlatform } from "./data-platform";
import { forwardDeployed } from "./forward-deployed";
import { platformInfra } from "./platform-infra";
import { productDesigner } from "./product-designer";

// The Jev X-ray's data, one file per role. Every person, company and resume is
// invented and matches scripts/data/sample-candidates.ts. A role needs an entry
// here before its candidates get an X-ray.

export const jevRoles: JevRole[] = [
  platformInfra,
  dataPlatform,
  consoleEngineer,
  forwardDeployed,
  productDesigner,
];

export const getJevRole = (roleId: string) =>
  jevRoles.find((role) => role.id === roleId);

/** The year that current jobs are counted up to. */
export const AS_OF_YEAR = 2026;

/** The Jev version that answered, or null while answers are written by hand. */
export const answeredBy: string | null = recorded.model;
/** By role id, then contact id. */
export const answers: Record<string, Record<string, Answers>> = recorded.answers;

/**
 * What Jev reads about a contact: the invented resume for a sample, or the
 * work history on file for a real person. Null when there's neither.
 */
export function resumeFor(
  role: JevRole,
  contact: Pick<Contact, "id" | "isSample" | "profile">,
): Resume | null {
  if (contact.isSample) return role.candidates[contact.id]?.resume ?? null;
  const history = (contact.profile?.history ?? []).flatMap((job) => {
    const years = /^(\d{4}) to (\d{4}|now)$/.exec(job.years);
    if (!years) return [];
    return [
      {
        title: job.title,
        company: job.company,
        from: Number(years[1]),
        to: years[2] === "now" ? null : Number(years[2]),
        details: [],
      },
    ];
  });
  if (history.length === 0) return null;
  return { history, skills: contact.profile?.skills ?? [] };
}
