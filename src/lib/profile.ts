/** What we know about a contact beyond their LinkedIn export row. */
export type Profile = {
  location: string;
  yearsExperience: number;
  /** Where the facts came from, such as "Resume". */
  sources: string[];
  /** Most recent first. */
  history: { title: string; company: string; years: string }[];
  /** As the person lists them, so a claim and not proof. */
  skills?: string[];
};

/** Shows that a contact meets one of a role's requirements. */
export type Evidence = {
  /** Spelled exactly as in roles.requirements. */
  requirement: string;
  /** Short proof, such as "5 yrs" or "3 open-source SDKs". */
  detail: string;
};
