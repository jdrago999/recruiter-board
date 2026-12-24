import { eq, inArray } from "drizzle-orm";
import { db } from "@/db/client";
import { contacts, matches, roles } from "@/db/schema";
import { sampleContacts, sampleMatches } from "./data/sample-candidates";

// Replaces the invented candidates. Real contacts are never touched.

const requirementsByRole = new Map(
  (await db.select().from(roles)).map((r) => [r.id, r.requirements]),
);

for (const match of sampleMatches) {
  const known = requirementsByRole.get(match.roleId);
  if (!known) throw new Error(`No role "${match.roleId}". Run db:import first.`);
  for (const { requirement } of match.evidence) {
    if (!known.includes(requirement)) {
      throw new Error(`${match.roleId} has no requirement "${requirement}"`);
    }
  }
}

await db.transaction(async (tx) => {
  const samples = tx
    .select({ id: contacts.id })
    .from(contacts)
    .where(eq(contacts.isSample, true));
  await tx.delete(matches).where(inArray(matches.contactId, samples));
  await tx.delete(contacts).where(eq(contacts.isSample, true));
  await tx.insert(contacts).values(sampleContacts);
  await tx.insert(matches).values(sampleMatches);
});

console.log(
  `${sampleContacts.length} sample contacts, ${sampleMatches.length} matches`,
);
