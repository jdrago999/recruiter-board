import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import type { Profile } from "@/lib/profile";
import type { CriterionScores, MatchExplanation } from "@/lib/scoring";

export const employers = sqliteTable("employers", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  industry: text("industry").notNull(),
  location: text("location").notNull(),
});

export const roles = sqliteTable(
  "roles",
  {
    id: text("id").primaryKey(),
    employerId: text("employer_id")
      .notNull()
      .references(() => employers.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    team: text("team").notNull(),
    location: text("location").notNull(),
    postedOn: text("posted_on").notNull(),
    /** Skills the description asks for, spelled as in Profile.skills. */
    keywords: text("keywords", { mode: "json" }).$type<string[]>().notNull(),
    /** Plain text: "## " starts a heading, "- " a bullet. */
    description: text("description").notNull(),
  },
  (t) => [index("roles_employer_idx").on(t.employerId)],
);

/** One row of LinkedIn's Connections.csv, plus a profile built from other sources. */
export const contacts = sqliteTable("contacts", {
  id: text("id").primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  /** Blank in the export unless the contact chose to share it. */
  email: text("email"),
  linkedinUrl: text("linkedin_url").notNull().unique(),
  company: text("company").notNull(),
  position: text("position").notNull(),
  connectedOn: text("connected_on").notNull(),
  /** Null when the LinkedIn export row is all we have. */
  profile: text("profile", { mode: "json" }).$type<Profile>(),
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
    /** Proof points relevant to this role, strongest first. */
    highlights: text("highlights", { mode: "json" })
      .$type<string[]>()
      .notNull(),
    /** Written by Claude. Null until generated. */
    explanation: text("explanation", { mode: "json" }).$type<MatchExplanation>(),
  },
  (t) => [
    uniqueIndex("matches_role_contact_idx").on(t.roleId, t.contactId),
    index("matches_role_score_idx").on(t.roleId, t.score),
  ],
);

export type Employer = typeof employers.$inferSelect;
export type Role = typeof roles.$inferSelect;
export type Contact = typeof contacts.$inferSelect;
export type Match = typeof matches.$inferSelect;
