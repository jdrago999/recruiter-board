import { and, eq, isNull, notInArray } from "drizzle-orm";
import { db } from "@/db/client";
import { employers, roles } from "@/db/schema";
import { requirements } from "./data/requirements";
import { htmlToDescription } from "./html-to-description";

// Loads open roles from an employer's public Ashby job board. Safe to re-run:
// it updates roles in place and closes any that left the board.

const EMPLOYER = {
  id: "typesafe",
  name: "TypeSafe",
  industry: "AI models",
  location: "San Francisco, CA",
  careersUrl: "https://jobs.ashbyhq.com/typesafe-ai",
};
const FEED =
  "https://api.ashbyhq.com/posting-api/job-board/typesafe-ai?includeCompensation=true";
/** Joke posting: "Safety Jevroni (Contract, 6 weeks)". */
const SKIP = new Set(["9a94651c-5d63-4e82-8854-d1177b22e87a"]);

type AshbyJob = {
  id: string;
  title: string;
  department: string;
  location: string;
  workplaceType: "OnSite" | "Hybrid" | "Remote" | null;
  publishedAt: string;
  isListed: boolean;
  jobUrl: string;
  descriptionHtml: string;
  compensation?: { compensationTierSummary: string | null };
};

const WORKPLACE = { OnSite: "on-site", Hybrid: "hybrid", Remote: "remote" };

const slugify = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function toRole(job: AshbyJob) {
  const place = job.location.replace(/ Office$/, "");
  return {
    externalId: job.id,
    url: job.jobUrl,
    title: job.title.trim(),
    department: job.department,
    location: job.workplaceType
      ? `${place}, ${WORKPLACE[job.workplaceType]}`
      : place,
    salary:
      job.compensation?.compensationTierSummary?.replace(
        " • Offers Equity",
        " plus equity",
      ) ?? null,
    postedOn: job.publishedAt.slice(0, 10),
    description: htmlToDescription(job.descriptionHtml),
  };
}

const response = await fetch(FEED, { signal: AbortSignal.timeout(30_000) });
if (!response.ok) throw new Error(`Job feed returned ${response.status}`);
const { jobs } = (await response.json()) as { jobs: AshbyJob[] };
const open = jobs.filter((j) => j.isListed && !SKIP.has(j.id));
// An empty feed is more likely a fault than a hiring freeze; don't close everything.
if (open.length === 0) throw new Error("Job feed has no open roles; stopping.");

/** The requirement columns for a role, or nothing if none are written. */
function requirementColumns(roleId: string) {
  const written = requirements[roleId];
  if (!written) return {};
  const { mustHave, niceToHave } = written;
  return {
    requirements: [...mustHave, ...niceToHave],
    niceToHaves: niceToHave,
  };
}

const tally = { added: 0, updated: 0, closed: 0 };
const review: string[] = [];

await db.transaction(async (tx) => {
  await tx
    .insert(employers)
    .values(EMPLOYER)
    .onConflictDoUpdate({ target: employers.id, set: EMPLOYER });

  const existing = await tx
    .select()
    .from(roles)
    .where(eq(roles.employerId, EMPLOYER.id));
  const usedIds = new Set(existing.map((r) => r.id));

  for (const job of open) {
    const role = toRole(job);
    const current = existing.find((r) => r.externalId === job.id);
    if (current) {
      if (current.description !== role.description) {
        review.push(`${role.title}: description changed`);
      }
      await tx
        .update(roles)
        .set({
          ...role,
          closedOn: null,
          ...requirementColumns(current.id),
        })
        .where(eq(roles.id, current.id));
      tally.updated++;
    } else {
      const slug = slugify(role.title);
      const id = usedIds.has(slug) ? `${slug}-${job.id.slice(0, 8)}` : slug;
      usedIds.add(id);
      if (!requirements[id]) review.push(`${role.title}: no requirements yet`);
      await tx.insert(roles).values({
        ...role,
        id,
        employerId: EMPLOYER.id,
        requirements: [],
        ...requirementColumns(id),
      });
      tally.added++;
    }
  }

  const closed = await tx
    .update(roles)
    .set({ closedOn: new Date().toISOString().slice(0, 10) })
    .where(
      and(
        eq(roles.employerId, EMPLOYER.id),
        isNull(roles.closedOn),
        notInArray(
          roles.externalId,
          open.map((j) => j.id),
        ),
      ),
    )
    .returning({ id: roles.id });
  tally.closed = closed.length;
});

console.log(
  `${EMPLOYER.name}: ${tally.added} added, ${tally.updated} updated, ${tally.closed} closed`,
);
if (review.length > 0) {
  console.log("Review scripts/data/requirements.ts for:");
  for (const line of review) console.log(`- ${line}`);
}
