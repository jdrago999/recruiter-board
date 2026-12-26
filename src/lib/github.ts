/** The activity types on the timeline, in stacking order from the bottom. */
export const ACTIVITY_TYPES = [
  { key: "commits", label: "Commits", color: "var(--series-1)" },
  { key: "pullRequests", label: "Pull requests", color: "var(--series-2)" },
  { key: "reviews", label: "Code reviews", color: "var(--series-3)" },
  { key: "issues", label: "Issues", color: "var(--series-4)" },
] as const;

export type ActivityCounts = Record<
  (typeof ACTIVITY_TYPES)[number]["key"],
  number
>;

/** `month` is YYYY-MM. */
export type MonthActivity = ActivityCounts & { month: string };
