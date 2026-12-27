import { and, asc, count, desc, eq, isNull, sql } from "drizzle-orm";
import { cacheLife } from "next/cache";
import { connection } from "next/server";
import { cache } from "react";
import { db } from "@/db/client";
import {
  addedRequirements,
  contacts,
  employers,
  githubActivity,
  matches,
  requirementChecks,
  roles,
} from "@/db/schema";
import type { AddedRequirement } from "@/lib/added-requirements";
import { MAX_CANDIDATES, STRONG_MATCH } from "@/lib/scoring";

// The only module pages read data through. Results are cached, so the site
// can take a few minutes to show a new import. What the recruiter adds is the
// exception: it's read on every visit, so an edit shows up straight away.

const strongMatches = sql<number>`count(case when ${matches.score} >= ${STRONG_MATCH} then 1 end)`;

export async function listEmployers() {
  "use cache";
  cacheLife("minutes");
  return db
    .select({
      id: employers.id,
      name: employers.name,
      industry: employers.industry,
      location: employers.location,
      roleCount: sql<number>`count(distinct ${roles.id})`,
      strongCount: strongMatches,
    })
    .from(employers)
    .leftJoin(
      roles,
      and(eq(roles.employerId, employers.id), isNull(roles.closedOn)),
    )
    .leftJoin(matches, eq(matches.roleId, roles.id))
    .groupBy(employers.id)
    .orderBy(asc(employers.name));
}

export async function getEmployer(employerId: string) {
  "use cache";
  cacheLife("minutes");
  const [employer] = await db
    .select()
    .from(employers)
    .where(eq(employers.id, employerId));
  return employer ?? null;
}

export async function listRoles(employerId: string) {
  "use cache";
  cacheLife("minutes");
  return db
    .select({
      id: roles.id,
      employerId: roles.employerId,
      title: roles.title,
      department: roles.department,
      location: roles.location,
      salary: roles.salary,
      postedOn: roles.postedOn,
      candidateCount: count(matches.id),
      strongCount: strongMatches,
    })
    .from(roles)
    .leftJoin(matches, eq(matches.roleId, roles.id))
    .where(and(eq(roles.employerId, employerId), isNull(roles.closedOn)))
    .groupBy(roles.id)
    .orderBy(desc(roles.postedOn), asc(roles.title));
}

export async function getRole(employerId: string, roleId: string) {
  "use cache";
  cacheLife("minutes");
  const [role] = await db
    .select()
    .from(roles)
    .where(
      and(
        eq(roles.id, roleId),
        eq(roles.employerId, employerId),
        isNull(roles.closedOn),
      ),
    );
  return role ?? null;
}

export async function listCandidates(roleId: string) {
  "use cache";
  cacheLife("minutes");
  const rows = await db
    .select()
    .from(matches)
    .innerJoin(contacts, eq(contacts.id, matches.contactId))
    .where(eq(matches.roleId, roleId))
    .orderBy(desc(matches.score), asc(matches.id))
    .limit(MAX_CANDIDATES);
  return rows.map((row) => ({ ...row.matches, contact: row.contacts }));
}

/** Call this inside <Suspense>. Runs once per request, however often it's used. */
export const listAddedRequirements = cache(async (
  roleId: string,
): Promise<AddedRequirement[]> => {
  await connection();
  const rows = await db
    .select()
    .from(addedRequirements)
    .leftJoin(
      requirementChecks,
      eq(requirementChecks.requirementId, addedRequirements.id),
    )
    .where(eq(addedRequirements.roleId, roleId))
    .orderBy(asc(addedRequirements.id));
  const byId = new Map<number, AddedRequirement>();
  for (const { added_requirements: r, requirement_checks: check } of rows) {
    const entry = byId.get(r.id) ?? {
      id: r.id,
      label: r.label,
      note: r.note,
      mustHave: r.mustHave,
      checks: {},
    };
    if (check) entry.checks[check.contactId] = check.probability;
    byId.set(r.id, entry);
  }
  return [...byId.values()];
});

export async function getGithubActivity(githubUrl: string) {
  "use cache";
  cacheLife("minutes");
  const [activity] = await db
    .select()
    .from(githubActivity)
    .where(eq(githubActivity.githubUrl, githubUrl));
  return activity ?? null;
}

export type Candidate = Awaited<ReturnType<typeof listCandidates>>[number];
