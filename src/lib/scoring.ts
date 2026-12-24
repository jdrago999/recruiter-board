/**
 * The rubric. Each criterion maps to one Jev "score" question whose levels run
 * from worst (0) to best (4). Jev returns a probability-weighted mean, so
 * scores can be fractional.
 */
export const CRITERIA = [
  {
    key: "role",
    label: "Skills and experience",
    weight: 0.5,
    levels: [
      "No sign of the required skills or work",
      "A few related skills",
      "Some of the required skills and work",
      "Most of the required skills and work",
      "Nearly every required skill, with proof",
    ],
  },
  {
    key: "seniority",
    label: "Seniority",
    weight: 0.25,
    levels: [
      "Several levels away from this role",
      "Two levels away from this role",
      "One level away from this role",
      "Close to this role's level",
      "At this role's level",
    ],
  },
  {
    key: "domain",
    label: "Industry",
    weight: 0.25,
    levels: [
      "Current employer is in an unrelated industry",
      "Current employer has little in common with this one",
      "Current employer faces some of the same problems",
      "Current employer is in a closely related industry",
      "Current employer is in the same industry",
    ],
  },
] as const;

export const MAX_LEVEL = 4;
export const STRONG_MATCH = 80;
export const MAX_CANDIDATES = 10;

export type CriterionKey = (typeof CRITERIA)[number]["key"];
export type CriterionScores = Record<CriterionKey, number>;
export type MatchExplanation = { summary: string; askAbout: string };

export function overallScore(scores: CriterionScores): number {
  const weighted = CRITERIA.reduce(
    (sum, c) => sum + (scores[c.key] / MAX_LEVEL) * c.weight,
    0,
  );
  return Math.round(weighted * 100);
}
