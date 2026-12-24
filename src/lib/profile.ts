/** What we know about a contact beyond their LinkedIn export row. */
export type Profile = {
  location: string;
  yearsExperience: number;
  /** Where the facts came from, such as "Resume". */
  sources: string[];
  /** Skill name to years of use. */
  skills: Record<string, number>;
  /** Most recent first. */
  history: { title: string; company: string; years: string }[];
};

/** Splits a role's keywords into those the profile shows and those it doesn't. */
export function matchKeywords(keywords: string[], profile: Profile) {
  return {
    found: keywords
      .filter((k) => k in profile.skills)
      .map((name) => ({ name, years: profile.skills[name] })),
    missing: keywords.filter((k) => !(k in profile.skills)),
  };
}
