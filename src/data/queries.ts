import { MAX_CANDIDATES, STRONG_MATCH } from "@/lib/scoring";
import { contacts, employers, matches, roles } from "./mock";

// The only module that reads data. Swap these bodies for Drizzle queries when
// Turso is connected; the pages already await them.

const candidatesFor = (roleId: string) =>
  matches
    .filter((m) => m.roleId === roleId)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_CANDIDATES)
    .map((match) => ({
      ...match,
      contact: contacts.find((c) => c.id === match.contactId)!,
    }));

export type Candidate = ReturnType<typeof candidatesFor>[number];

const summarize = (roleId: string) => {
  const found = candidatesFor(roleId);
  return {
    candidateCount: found.length,
    strongCount: found.filter((c) => c.score >= STRONG_MATCH).length,
  };
};

export async function listEmployers() {
  return employers.map((employer) => {
    const open = roles.filter((r) => r.employerId === employer.id);
    return {
      ...employer,
      roleCount: open.length,
      strongCount: open.reduce((n, r) => n + summarize(r.id).strongCount, 0),
    };
  });
}

export async function getEmployer(employerId: string) {
  return employers.find((e) => e.id === employerId);
}

export async function listRoles(employerId: string) {
  return roles
    .filter((r) => r.employerId === employerId)
    .sort((a, b) => b.postedOn.localeCompare(a.postedOn))
    .map((role) => ({ ...role, ...summarize(role.id) }));
}

export async function getRole(employerId: string, roleId: string) {
  return roles.find((r) => r.id === roleId && r.employerId === employerId);
}

export async function listCandidates(roleId: string) {
  return candidatesFor(roleId);
}
