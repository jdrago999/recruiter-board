import {
  index,
  integer,
  primaryKey,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import type { MonthActivity } from "@/lib/github";
import type { Answers } from "@/lib/jev";
import type { Evidence, Profile } from "@/lib/profile";
import type { CriterionScores, MatchExplanation } from "@/lib/scoring";

export const employers = sqliteTable("employers", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  industry: text("industry").notNull(),
  location: text("location").notNull(),
  careersUrl: text("careers_url").notNull(),
});

export const roles = sqliteTable(
  "roles",
  {
    /** Used in URLs. Stays the same if the title changes. */
    id: text("id").primaryKey(),
    employerId: text("employer_id")
      .notNull()
      .references(() => employers.id, { onDelete: "cascade" }),
    /** The posting's id on the employer's job board. */
    externalId: text("external_id").notNull(),
    url: text("url").notNull(),
    title: text("title").notNull(),
    department: text("department").notNull(),
    location: text("location").notNull(),
    salary: text("salary"),
    postedOn: text("posted_on").notNull(),
    /** Set when the posting leaves the job board. */
    closedOn: text("closed_on"),
    /** Short, checkable requirements from the description, most important first. */
    requirements: text("requirements", { mode: "json" })
      .$type<string[]>()
      .notNull(),
    /** The entries of `requirements` that aren't must-haves. */
    niceToHaves: text("nice_to_haves", { mode: "json" })
      .$type<string[]>()
      .notNull()
      .default([]),
    /** Plain text: "## " starts a heading, "- " a bullet, "  - " a nested one. */
    description: text("description").notNull(),
  },
  (t) => [uniqueIndex("roles_employer_external_idx").on(t.employerId, t.externalId)],
);

/** One row of LinkedIn's Connections.csv, plus a profile built from other sources. */
export const contacts = sqliteTable("contacts", {
  id: text("id").primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  /** Blank in the export unless the contact chose to share it. */
  email: text("email"),
  linkedinUrl: text("linkedin_url").notNull().unique(),
  /** Not in the LinkedIn export, so null unless added from another source. */
  githubUrl: text("github_url"),
  company: text("company").notNull(),
  position: text("position").notNull(),
  /** Blank when unknown, as for contacts added from a list of URLs. */
  connectedOn: text("connected_on").notNull(),
  /** Null when the LinkedIn export row is all we have. */
  profile: text("profile", { mode: "json" }).$type<Profile>(),
  /** True for invented people. The seed script replaces only these. */
  isSample: integer("is_sample", { mode: "boolean" }).notNull().default(false),
});

/** Public GitHub activity, keyed by profile so reseeding contacts keeps it. */
export const githubActivity = sqliteTable("github_activity", {
  githubUrl: text("github_url").primaryKey(),
  fetchedOn: text("fetched_on").notNull(),
  /** Every month since the account was created, oldest first. */
  months: text("months", { mode: "json" }).$type<MonthActivity[]>().notNull(),
});

export const matches = sqliteTable(
  "matches",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    roleId: text("role_id")
      .notNull()
      .references(() => roles.id, { onDelete: "cascade" }),
    contactId: text("contact_id")
      .notNull()
      .references(() => contacts.id, { onDelete: "cascade" }),
    /** 0-100, from overallScore() in lib/scoring. */
    score: integer("score").notNull(),
    /** Raw Jev rubric scores. */
    criteria: text("criteria", { mode: "json" })
      .$type<CriterionScores>()
      .notNull(),
    evidence: text("evidence", { mode: "json" }).$type<Evidence[]>().notNull(),
    /** Proof points relevant to this role, strongest first. */
    highlights: text("highlights", { mode: "json" })
      .$type<string[]>()
      .notNull(),
    /** Written by Claude. Null until generated. */
    explanation: text("explanation", { mode: "json" }).$type<MatchExplanation>(),
    /** For the X-ray. Null for samples, whose answers are in src/data/jev. */
    jevAnswers: text("jev_answers", { mode: "json" }).$type<Answers>(),
  },
  (t) => [
    uniqueIndex("matches_role_contact_idx").on(t.roleId, t.contactId),
    index("matches_role_score_idx").on(t.roleId, t.score),
  ],
);

/** What the recruiter added to a posting. Kept apart so imports can't erase it. */
export const addedRequirements = sqliteTable(
  "added_requirements",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    roleId: text("role_id")
      .notNull()
      .references(() => roles.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    /** What counts as meeting it. Jev reads this too. */
    note: text("note"),
    mustHave: integer("must_have", { mode: "boolean" }).notNull(),
  },
  (t) => [index("added_requirements_role_idx").on(t.roleId)],
);

/** Jev's answers. No row means Jev hasn't checked that contact. */
export const requirementChecks = sqliteTable(
  "requirement_checks",
  {
    requirementId: integer("requirement_id")
      .notNull()
      .references(() => addedRequirements.id, { onDelete: "cascade" }),
    contactId: text("contact_id")
      .notNull()
      .references(() => contacts.id, { onDelete: "cascade" }),
    /** Probability from 0 to 1 that the resume meets it. */
    probability: real("probability").notNull(),
  },
  (t) => [primaryKey({ columns: [t.requirementId, t.contactId] })],
);

export type Contact = typeof contacts.$inferSelect;
export type NewContact = typeof contacts.$inferInsert;
export type NewMatch = typeof matches.$inferInsert;
