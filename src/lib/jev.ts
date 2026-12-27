// Jev judges, this file ranks. Builds the questions sent to TypeSafe's Jev, and
// holds the arithmetic that turns answers into a rank. What differs from role to
// role is in src/data/jev/.
// Question types and formulas follow https://docs.typesafe.ai.

export type Job = {
  title: string;
  company: string;
  from: number;
  /** Null for the current job. */
  to: number | null;
  details: string[];
};

/** What Jev reads. Name, location and photo are left out on purpose. */
export type Resume = {
  history: Job[];
  /** Listed by the person, with nothing to back them up. */
  skills?: string[];
};

export type Question =
  | {
      type: "noul";
      instructions: string;
      criteria?: { true: string; false: string };
    }
  | { type: "score"; instructions: string; criteria: string[] }
  | { type: "choice"; instructions: string; criteria: Record<string, string> };

/** Jev's probabilities. Everything else is worked out from these. */
export type Answers = {
  /** Probability of yes, by question id. */
  nouls: Record<string, number>;
  /** Probability of each depth level, lowest first. */
  depth: number[];
  /** Probability of each employer type. */
  employer: Record<string, number>;
  /** Probability that the resume supports each claim, in order. */
  claims: number[];
};

type NoulQuestion = Extract<Question, { type: "noul" }>;
type ScoreQuestion = Extract<Question, { type: "score" }>;

export type Skill = {
  id: string;
  label: string;
  mustHave: boolean;
  question: NoulQuestion;
};

/** What the X-ray needs to know about one role. Labels match its requirements. */
export type JevRole = {
  id: string;
  skills: Skill[];
  /** The must-have that is a matter of degree. Level 3 of 0 to 4 meets it. */
  depth: { label: string; question: ScoreQuestion };
  /** Which past jobs count towards `minYears`. */
  job: {
    /** Completes "Is this job ...?" */
    kind: string;
    label: string;
  };
  /** Minimums the posting sets, if any. */
  minYears: {
    label: string;
    counts: "matching jobs" | "all jobs";
    years: number;
    mustHave: boolean;
  }[];
  /** Checked by code against the figure behind the `uptime` skill. */
  minUptime?: number;
  /** Candidates with no entry have no resume on file. */
  candidates: Record<
    string,
    {
      resume: Resume;
      /** Statements from the written summary, for Jev to check. */
      claims: string[];
    }
  >;
};

/** A yes/no question about the resume. */
export const noul = (
  ask: string,
  criteria?: NoulQuestion["criteria"],
): NoulQuestion => ({
  type: "noul",
  instructions: `Does \`resume\` show ${ask}?`,
  ...(criteria && { criteria }),
});

export const EMPLOYER_QUESTION = {
  type: "choice",
  instructions:
    "What does the company in `resume.history[0]` mainly sell, going by the job's details?",
  criteria: {
    ai_infrastructure: "Infrastructure or APIs for building AI products",
    developer_tools: "Other tools or APIs for software developers",
    payments: "Payments, billing or banking",
    media: "Video, music, games or news",
    insurance: "Insurance or claims handling",
    business_software: "Software that other businesses run their work on",
    healthcare: "Medical care, pharmacy or health records",
    other: "Something else, or the details don't say",
  },
} satisfies Question;

/** How close each employer type is to an AI lab. Our call, not Jev's. */
export const EMPLOYERS: Record<string, { label: string; closeness: number }> = {
  ai_infrastructure: { label: "AI infrastructure", closeness: 1 },
  developer_tools: { label: "Developer tools", closeness: 0.75 },
  payments: { label: "Payments", closeness: 0.5 },
  business_software: { label: "Business software", closeness: 0.5 },
  media: { label: "Media", closeness: 0.25 },
  insurance: { label: "Insurance", closeness: 0.25 },
  healthcare: { label: "Healthcare", closeness: 0.25 },
  other: { label: "Other or unclear", closeness: 0 },
};

export const jobQuestionId = (index: number) => `job_${index}`;

/** The first request: every question about one resume. */
export function resumeRequest(role: JevRole, resume: Resume) {
  const questions: Record<string, Question> = {
    depth: role.depth.question,
    employer: EMPLOYER_QUESTION,
  };
  for (const { id, question } of role.skills) questions[id] = question;
  resume.history.forEach((_, i) => {
    questions[jobQuestionId(i)] = {
      type: "noul",
      instructions: `Is \`resume.history[${i}]\` ${role.job.kind}?`,
    };
  });
  return { state: { resume }, questions };
}

/** The second request: checks the written summary against the resume. */
export function claimRequest(resume: Resume, claims: string[]) {
  return {
    state: { resume, claims },
    questions: Object.fromEntries(
      claims.map((_, i): [string, Question] => [
        `claim_${i}`,
        {
          type: "noul",
          instructions: `Does \`resume\` contain the facts needed to support \`claims[${i}]\`?`,
        },
      ]),
    ),
  };
}

/** A Score's position: each level times its probability. */
export const scoreOf = (levels: number[]) =>
  levels.reduce((sum, p, i) => sum + p * i, 0);

/** TypeSafe's Score confidence: probability far from the peak costs more. */
export function scoreConfidence(levels: number[]): number {
  const n = levels.length;
  const peak = levels.indexOf(Math.max(...levels));
  const spread = levels.reduce((sum, p, i) => sum + p * Math.abs(i - peak), 0);
  const even =
    levels.reduce((sum, _, i) => sum + Math.abs(i - (n - 1) / 2), 0) / n;
  return Math.max(0, 1 - spread / even);
}

/** TypeSafe's Choice confidence: how far the top option beats an even split. */
export function choiceConfidence(probabilities: number[]): number {
  const even = 1 / probabilities.length;
  return (Math.max(...probabilities) - even) / (1 - even);
}

/** Where TypeSafe suggests starting. */
export const DEFAULT_CUTOFF = 0.7;

export type Verdict = "yes" | "unsure" | "no";

/** `cutoff` is the lowest probability read as yes; no mirrors it. */
export function verdictOf(probability: number, cutoff: number): Verdict {
  if (probability >= cutoff) return "yes";
  // Rounded because 1 - 0.7 is a hair over 0.3 in floating point.
  return probability <= Math.round((1 - cutoff) * 100) / 100 ? "no" : "unsure";
}

/** Uptime figures such as 99.95%, read with a pattern instead of a model. */
export function uptimeFigures(resume: Resume): number[] {
  const text = resume.history.flatMap((job) => job.details).join("\n");
  return [...text.matchAll(/\b(99(?:\.\d+)?)%/g)].map((m) => Number(m[1]));
}

export type Weights = { mustHave: number; niceToHave: number; employer: number };

export type Signal = {
  label: string;
  mustHave: boolean;
  /** 0 to 1. */
  value: number;
  verdict: Verdict;
  from: "Noul" | "Score" | "Code" | "Noul and code";
};

/** Null when there is nothing to average. */
const average = (values: number[]) =>
  values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : null;

export function rate(
  role: JevRole,
  resume: Resume,
  answers: Answers,
  { cutoff, weights, year }: { cutoff: number; weights: Weights; year: number },
  /** The recruiter's own requirements, with Jev's probability for each. */
  added: { label: string; mustHave: boolean; probability: number }[] = [],
) {
  // Counts each calendar year once, however many jobs overlap in it.
  const yearsIn = (jobs: Job[]) =>
    new Set(
      jobs.flatMap((job) =>
        Array.from(
          { length: (job.to ?? year) - job.from },
          (_, i) => job.from + i,
        ),
      ),
    ).size;
  const years = yearsIn(resume.history);
  const jobVerdicts = resume.history.map((_, i) =>
    verdictOf(answers.nouls[jobQuestionId(i)], cutoff),
  );
  const yearsWhere = (...wanted: Verdict[]) =>
    yearsIn(resume.history.filter((_, i) => wanted.includes(jobVerdicts[i])));
  const matchingYears = yearsWhere("yes");
  const possibleYears = yearsWhere("yes", "unsure");
  const uptime = Math.max(0, ...uptimeFigures(resume));

  const depth = scoreOf(answers.depth) / (answers.depth.length - 1);
  const depthMet = answers.depth[3] + answers.depth[4];

  const signals: Signal[] = [
    {
      label: role.depth.label,
      mustHave: true,
      value: depth,
      verdict: verdictOf(depthMet, cutoff),
      from: "Score",
    },
    ...role.skills.map(({ id, label, mustHave }): Signal => {
      const checked = id === "uptime" && role.minUptime !== undefined;
      const value =
        checked && uptime < role.minUptime! ? 0 : answers.nouls[id];
      return {
        label,
        mustHave,
        value,
        verdict: verdictOf(value, cutoff),
        from: checked ? "Noul and code" : "Noul",
      };
    }),
    ...role.minYears.map(({ label, counts, years: needed, mustHave }): Signal => {
      const all = counts === "all jobs";
      const verdict: Verdict =
        (all ? years : matchingYears) >= needed
          ? "yes"
          : !all && possibleYears >= needed
            ? "unsure"
            : "no";
      return {
        label,
        mustHave,
        value: { yes: 1, unsure: 0.5, no: 0 }[verdict],
        verdict,
        from: all ? "Code" : "Noul and code",
      };
    }),
    ...added.map(({ label, mustHave, probability }): Signal => ({
      label,
      mustHave,
      value: probability,
      verdict: verdictOf(probability, cutoff),
      from: "Noul",
    })),
  ];

  const groups = {
    // Never empty: depth is always a must-have.
    mustHave: average(signals.filter((s) => s.mustHave).map((s) => s.value))!,
    /** Null when the posting has no nice-to-haves. */
    niceToHave: average(signals.filter((s) => !s.mustHave).map((s) => s.value)),
    employer: Object.entries(answers.employer).reduce(
      (sum, [key, p]) => sum + p * EMPLOYERS[key].closeness,
      0,
    ),
  };
  const niceToHaveWeight = groups.niceToHave === null ? 0 : weights.niceToHave;
  const total = weights.mustHave + niceToHaveWeight + weights.employer;
  const fit =
    total === 0
      ? 0
      : (100 *
          (groups.mustHave * weights.mustHave +
            (groups.niceToHave ?? 0) * niceToHaveWeight +
            groups.employer * weights.employer)) /
        total;

  return {
    signals,
    groups,
    fit,
    band: fit >= 75 ? "Strong" : fit >= 45 ? "Possible" : "Weak",
    years,
    matchingYears,
    possibleYears,
    uptime,
  };
}

export type Rating = ReturnType<typeof rate>;
