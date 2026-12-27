import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { eq, inArray } from "drizzle-orm";
import { AS_OF_YEAR, jevRoles, resumeFor } from "@/data/jev";
import { db } from "@/db/client";
import {
  contacts,
  employers,
  matches,
  type NewContact,
  type NewMatch,
  roles,
} from "@/db/schema";
import {
  DEFAULT_CUTOFF,
  type JevRole,
  rate,
  type Resume,
  scoreOf,
} from "@/lib/jev";
import { answersFor, askJev, levelsFrom } from "@/lib/jev-client";
import type { Profile } from "@/lib/profile";
import { CRITERIA, type CriterionScores, overallScore } from "@/lib/scoring";

// Adds real people from a list of LinkedIn URLs, in three steps so that nothing
// is bought or saved by surprise. See the README. Everything about them stays
// in etc/, which git ignores, until --save writes it to the database.

const CSV = "etc/candidates.csv";
const LOOKUPS = "etc/lookups";
const PROPOSALS = "etc/proposals.json";
const PRICE = 0.28;
/** People Data Labs suggests at least 6 when accuracy matters. */
const MIN_LIKELIHOOD = 6;
/**
 * Lowest main score to propose. Not the X-ray's fit, which reads work that isn't
 * described as work that wasn't done, and these records have no descriptions.
 */
const MIN_SCORE = 50;
const WEIGHTS = { mustHave: 60, niceToHave: 30, employer: 10 };

type Row = { slug: string; linkedinUrl: string; githubUrl: string | null };
type PdlDate = string | null | undefined;
type PdlPerson = {
  first_name: string;
  last_name: string;
  linkedin_url: string;
  location_name: string | null;
  skills?: string[] | null;
  experience: {
    title: { name: string } | null;
    company: { name: string } | null;
    start_date: PdlDate;
    end_date: PdlDate;
    is_primary?: boolean;
  }[];
};
type Proposal = { contact: NewContact; matches: NewMatch[] };

const slugOf = (url: string) => {
  const slug = /linkedin\.com\/in\/([^/?#]+)/i.exec(url)?.[1];
  if (!slug) throw new Error(`Not a LinkedIn profile URL: ${url}`);
  return decodeURIComponent(slug).toLowerCase();
};

async function readRows(): Promise<Row[]> {
  const [header, ...lines] = (await readFile(CSV, "utf8")).trim().split(/\r?\n/);
  const columns = header.split(",").map((c) => c.trim());
  if (!columns.includes("linkedin_url")) {
    throw new Error(`${CSV} needs a linkedin_url column`);
  }
  return lines.filter(Boolean).map((line) => {
    const cells = line.split(",").map((c) => c.trim());
    const cell = (name: string) => cells[columns.indexOf(name)] || null;
    const slug = slugOf(cell("linkedin_url") ?? "");
    return {
      slug,
      linkedinUrl: `https://www.linkedin.com/in/${slug}`,
      githubUrl: cell("github_url"),
    };
  });
}

/** Buys one record. Null, and free, when there's no confident match. */
async function lookUp(row: Row): Promise<PdlPerson | null> {
  const token = process.env.GLASSER_API_KEY;
  if (!token) throw new Error("Set GLASSER_API_KEY to look people up.");
  const response = await fetch("https://api.glasser.ai/v1/runs", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "Idempotency-Key": randomUUID(),
    },
    body: JSON.stringify({
      provider: "pdl",
      endpoint: "/v5/person/enrich",
      input: {
        profile: row.linkedinUrl,
        min_likelihood: MIN_LIKELIHOOD,
        required: "experience",
      },
    }),
    signal: AbortSignal.timeout(90_000),
  });
  const run = await response.json();
  if (!response.ok || run.status !== "COMPLETED") {
    throw new Error(`Glasser returned ${response.status}: ${run.status}`);
  }
  if (run.provider_response?.http_status === 404) return null;
  const person = run.output?.data as PdlPerson | undefined;
  if (!person?.experience) {
    throw new Error(`Unexpected answer; see ${run.run_url}`);
  }
  return person;
}

const ACRONYMS = new Set(["ai", "cto", "ceo", "ibm", "io", "ml", "qa", "ui", "unsw", "ux", "vp"]);
const SMALL = new Set(["and", "at", "by", "for", "in", "of", "the"]);
/** People Data Labs sends everything in lowercase. */
const titleCase = (text: string) =>
  text.replace(/[\p{L}\p{N}']+/gu, (word, at: number) =>
    ACRONYMS.has(word)
      ? word.toUpperCase()
      : at > 0 && SMALL.has(word)
        ? word
        : word[0].toUpperCase() + word.slice(1),
  );

function toContact(row: Row, person: PdlPerson): NewContact {
  const jobs = person.experience
    .filter((job) => job.title && job.company && job.start_date)
    .sort(
      (a, b) =>
        Number(!b.end_date) - Number(!a.end_date) ||
        b.start_date!.localeCompare(a.start_date!),
    );
  const [latest] = jobs;
  if (!latest) throw new Error(`${row.slug}: no dated jobs`);
  const history = jobs.map((job) => ({
    title: titleCase(job.title!.name),
    company: titleCase(job.company!.name),
    years: `${job.start_date!.slice(0, 4)} to ${job.end_date?.slice(0, 4) ?? "now"}`,
  }));
  const worked = new Set(
    jobs.flatMap((job) => {
      const from = Number(job.start_date!.slice(0, 4));
      const to = Number(job.end_date?.slice(0, 4) ?? AS_OF_YEAR);
      return Array.from({ length: to - from }, (_, i) => from + i);
    }),
  );
  const profile: Profile = {
    location: titleCase(person.location_name?.replace(/, united states$/, "") ?? "Unknown"),
    yearsExperience: worked.size,
    sources: ["People Data Labs"],
    history,
    skills: person.skills ?? [],
  };
  const firstName = titleCase(person.first_name);
  const lastName = titleCase(person.last_name);
  return {
    id: `${firstName} ${lastName}`.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-"),
    firstName,
    lastName,
    email: null,
    linkedinUrl: row.linkedinUrl,
    githubUrl: row.githubUrl,
    company: history[0].company,
    // The card reads "position at company", which would suggest a current job.
    position: latest.end_date
      ? `Previously ${history[0].title}`
      : history[0].title,
    connectedOn: "",
    profile,
    isSample: false,
  };
}

/** The rubric behind the main score, asked of Jev. */
async function rubricScores(
  resume: Resume,
  role: { title: string; requirements: string[] },
  employer: { name: string; industry: string },
): Promise<CriterionScores> {
  const instructions = {
    role: "How much of what `role.requirements` asks for does `resume` show?",
    seniority:
      "How close is the seniority of the most recent job in `resume.history` to the seniority of `role.title`?",
    domain:
      "How close is the industry of the most recent employer in `resume.history` to `employer.industry`?",
  };
  const answers = await askJev({
    state: { resume, role, employer },
    questions: Object.fromEntries(
      CRITERIA.map(({ key, levels }) => [
        key,
        { type: "score", instructions: instructions[key], criteria: levels },
      ]),
    ),
  });
  const score = (key: string) => scoreOf(levelsFrom(answers, key));
  return {
    role: score("role"),
    seniority: score("seniority"),
    domain: score("domain"),
  };
}

/** Why a requirement counts as met, without overstating it. */
function reasonFor(label: string, resume: Resume, years: number, matching: number) {
  if (/\byrs\b/.test(label)) {
    return `${/engineering$|experience$/.test(label) ? years : matching} yrs`;
  }
  const listed = resume.skills?.some(
    (skill) => skill.toLowerCase() === label.toLowerCase(),
  );
  if (listed) return "Listed as a skill";
  return resume.skills?.length
    ? "Suggested by jobs and listed skills"
    : "Suggested by job history";
}

async function propose(contact: NewContact, jevRole: JevRole) {
  const [found] = await db
    .select()
    .from(roles)
    .innerJoin(employers, eq(employers.id, roles.employerId))
    .where(eq(roles.id, jevRole.id));
  const resume = resumeFor(jevRole, {
    id: contact.id,
    isSample: false,
    profile: contact.profile ?? null,
  });
  if (!found || !resume) return null;
  const { title, requirements } = found.roles;
  const { name, industry } = found.employers;
  const [answers, criteria] = await Promise.all([
    answersFor(jevRole, resume),
    rubricScores(resume, { title, requirements }, { name, industry }),
  ]);
  const rating = rate(jevRole, resume, answers, {
    cutoff: DEFAULT_CUTOFF,
    weights: WEIGHTS,
    year: AS_OF_YEAR,
  });
  const met = rating.signals.filter((s) => s.verdict === "yes");
  const match: NewMatch = {
    roleId: jevRole.id,
    contactId: contact.id,
    criteria,
    score: overallScore(criteria),
    evidence: requirements
      .filter((r) => met.some((s) => s.label === r))
      .map((requirement) => ({
        requirement,
        detail: reasonFor(requirement, resume, rating.years, rating.matchingYears),
      })),
    highlights: [],
    explanation: null,
    jevAnswers: answers,
  };
  return { match, fit: rating.fit, title };
}

async function readLookup(slug: string): Promise<PdlPerson | null | undefined> {
  const path = `${LOOKUPS}/${slug}.json`;
  if (!existsSync(path)) return undefined;
  return JSON.parse(await readFile(path, "utf8"));
}

async function buyMissing(rows: Row[]) {
  await mkdir(LOOKUPS, { recursive: true });
  for (const row of rows) {
    if ((await readLookup(row.slug)) !== undefined) continue;
    const person = await lookUp(row);
    await writeFile(`${LOOKUPS}/${row.slug}.json`, JSON.stringify(person, null, 2));
    console.log(`${row.slug}: ${person ? `found, $${PRICE}` : "no match, free"}`);
  }
}

async function preview(rows: Row[]) {
  const proposals: Proposal[] = [];
  for (const row of rows) {
    const person = await readLookup(row.slug);
    if (!person) {
      console.log(
        person === null
          ? `\n${row.slug}: no record found, skipped`
          : `\n${row.slug}: not looked up yet. Run with --lookup ($${PRICE} if found)`,
      );
      continue;
    }
    if (slugOf(person.linkedin_url) !== row.slug) {
      console.log(`\n${row.slug}: the record is for another profile, skipped`);
      continue;
    }
    const contact = toContact(row, person);
    const results = (
      await Promise.all(jevRoles.map((role) => propose(contact, role)))
    )
      .filter((r) => r !== null)
      .sort((a, b) => b.match.score - a.match.score);
    console.log(
      `\n${contact.firstName} ${contact.lastName}, ${contact.position} at ${contact.company}` +
        ` (${contact.profile!.yearsExperience} yrs, GitHub: ${contact.githubUrl ?? "none"})`,
    );
    for (const { match, fit, title } of results) {
      const kept = match.score >= MIN_SCORE;
      const parts = CRITERIA.map(
        (c) => `${c.label.toLowerCase()} ${match.criteria[c.key].toFixed(1)}`,
      );
      console.log(
        `  ${kept ? "+" : " "} ${title}: ${match.score} (${parts.join(", ")} of 4), X-ray ${Math.round(fit)}` +
          (kept ? `. Met: ${match.evidence.map((e) => `${e.requirement} (${e.detail})`).join(", ") || "none"}` : ""),
      );
    }
    proposals.push({
      contact,
      matches: results
        .filter((r) => r.match.score >= MIN_SCORE)
        .map((r) => r.match),
    });
  }
  await writeFile(PROPOSALS, JSON.stringify(proposals, null, 2));
  console.log("\nNothing saved. To add the matches marked +, run with --save.");
}

async function save() {
  if (!existsSync(PROPOSALS)) throw new Error("Preview the matches first.");
  const all: Proposal[] = JSON.parse(await readFile(PROPOSALS, "utf8"));
  const proposals = all.filter((p) => p.matches.length > 0);
  const ids = proposals.map((p) => p.contact.id);
  if (ids.length === 0) return console.log("No matches to save.");

  const existing = await db.select().from(contacts).where(inArray(contacts.id, ids));
  for (const { id, linkedinUrl } of existing) {
    const same = proposals.find((p) => p.contact.id === id)!.contact;
    if (same.linkedinUrl !== linkedinUrl) {
      throw new Error(`A different contact already uses the id "${id}"`);
    }
  }
  await db.transaction(async (tx) => {
    for (const { contact, matches: found } of proposals) {
      await tx
        .insert(contacts)
        .values(contact)
        .onConflictDoUpdate({ target: contacts.id, set: contact });
      await tx.delete(matches).where(eq(matches.contactId, contact.id));
      await tx.insert(matches).values(found);
    }
  });
  console.log(
    `Saved ${proposals.length} contacts, ${proposals.flatMap((p) => p.matches).length} matches`,
  );
}

const [flag] = process.argv.slice(2);
if (flag === "--save") {
  await save();
} else if (flag === "--lookup") {
  await buyMissing(await readRows());
} else if (flag) {
  throw new Error(`Unknown option ${flag}`);
} else {
  await preview(await readRows());
}
