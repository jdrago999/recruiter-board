// Jev judges, this file ranks. Holds the questions sent to TypeSafe's Jev for
// the Platform Infra role, and the arithmetic that turns answers into a rank.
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
export type Resume = { history: Job[] };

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
  /** Probability of each storage level, lowest first. */
  storage: number[];
  /** Probability of each employer type. */
  employer: Record<string, number>;
  /** Probability that the resume supports each claim, in order. */
  claims: number[];
};

export const SKILLS = [
  {
    id: "multi_cloud",
    label: "Multi-cloud",
    mustHave: true,
    question: {
      type: "noul",
      instructions:
        "Does `resume` show production work on two or more different cloud providers?",
      criteria: {
        true: "Names at least two cloud providers used in production",
        false: "Names one cloud provider, or none",
      },
    },
  },
  {
    id: "public_api",
    label: "Developer-facing API",
    mustHave: false,
    question: {
      type: "noul",
      instructions:
        "Does `resume` show building or running an API that developers outside the company use?",
    },
  },
  {
    id: "uptime",
    label: "99.9% uptime",
    mustHave: false,
    question: {
      type: "noul",
      instructions:
        "Does `resume` show responsibility for keeping a production service up?",
    },
  },
  {
    id: "llms",
    label: "Built with LLMs",
    mustHave: false,
    question: {
      type: "noul",
      instructions:
        "Does `resume` show building software that uses large language models?",
    },
  },
  {
    id: "python",
    label: "Python",
    mustHave: false,
    question: {
      type: "noul",
      instructions: "Does `resume` show Python used at work?",
    },
  },
  {
    id: "kubernetes",
    label: "Kubernetes",
    mustHave: false,
    question: {
      type: "noul",
      instructions: "Does `resume` show Kubernetes used at work?",
    },
  },
] as const satisfies {
  id: string;
  label: string;
  mustHave: boolean;
  question: Question;
}[];

// Each level is a situation Jev can match on its own, because it never sees
// the other levels or their numbers.
export const STORAGE_QUESTION = {
  type: "score",
  instructions: "What data storage work does `resume` show?",
  criteria: [
    "No data storage work is mentioned",
    "Used an existing database while building an application",
    "Designed the tables or records for a single application",
    "Designed a data store that other services rely on",
    "Designed and ran a storage engine or a distributed data store",
  ],
} satisfies Question;

export const EMPLOYER_QUESTION = {
  type: "choice",
  instructions:
    "What does the company in `resume.history[0]` mainly sell, going by the job's details?",
  criteria: {
    ai_infrastructure: "Infrastructure or APIs for building AI products",
    developer_tools: "Other tools or APIs for software developers",
    payments: "Payments, billing or banking",
    media: "Video, music, games or news",
    healthcare: "Medical care, pharmacy or health records",
    other: "Something else, or the details don't say",
  },
} satisfies Question;

/** How close each employer type is to this role. Our call, not Jev's. */
export const EMPLOYERS: Record<string, { label: string; closeness: number }> = {
  ai_infrastructure: { label: "AI infrastructure", closeness: 1 },
  developer_tools: { label: "Developer tools", closeness: 0.75 },
  payments: { label: "Payments", closeness: 0.5 },
  media: { label: "Media", closeness: 0.25 },
  healthcare: { label: "Healthcare", closeness: 0.25 },
  other: { label: "Other or unclear", closeness: 0 },
};

export const jobQuestionId = (index: number) => `backend_job_${index}`;

/** The first request: every question about one resume. */
export function resumeRequest(resume: Resume) {
  const questions: Record<string, Question> = {
    storage: STORAGE_QUESTION,
    employer: EMPLOYER_QUESTION,
  };
  for (const { id, question } of SKILLS) questions[id] = question;
  resume.history.forEach((_, i) => {
    questions[jobQuestionId(i)] = {
      type: "noul",
      instructions: `Is \`resume.history[${i}]\` a backend or infrastructure engineering job?`,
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

export const REQUIRED_UPTIME = 99.9;
export const REQUIRED_YEARS = 5;
export const REQUIRED_BACKEND_YEARS = 3;

export type Weights = { mustHave: number; niceToHave: number; employer: number };

export type Signal = {
  label: string;
  mustHave: boolean;
  /** 0 to 1. */
  value: number;
  verdict: Verdict;
  from: "Noul" | "Score" | "Code" | "Noul and code";
};

const average = (values: number[]) =>
  values.reduce((sum, v) => sum + v, 0) / values.length;

export function rate(
  resume: Resume,
  answers: Answers,
  { cutoff, weights, year }: { cutoff: number; weights: Weights; year: number },
) {
  const lengths = resume.history.map((job) => (job.to ?? year) - job.from);
  const years = lengths.reduce((sum, n) => sum + n, 0);
  const jobVerdicts = resume.history.map((_, i) =>
    verdictOf(answers.nouls[jobQuestionId(i)], cutoff),
  );
  const yearsWhere = (...wanted: Verdict[]) =>
    lengths.reduce(
      (sum, n, i) => (wanted.includes(jobVerdicts[i]) ? sum + n : sum),
      0,
    );
  const backendYears = yearsWhere("yes");
  const possibleBackendYears = yearsWhere("yes", "unsure");
  const backendVerdict: Verdict =
    backendYears >= REQUIRED_BACKEND_YEARS
      ? "yes"
      : possibleBackendYears >= REQUIRED_BACKEND_YEARS
        ? "unsure"
        : "no";
  const uptime = Math.max(0, ...uptimeFigures(resume));

  const storage = scoreOf(answers.storage) / (answers.storage.length - 1);
  // Reaching level 3 is what the posting asks for.
  const storageMet = answers.storage[3] + answers.storage[4];

  const signals: Signal[] = [
    {
      label: "Storage design",
      mustHave: true,
      value: storage,
      verdict: verdictOf(storageMet, cutoff),
      from: "Score",
    },
    ...SKILLS.map(({ id, label, mustHave }): Signal => {
      const checked = id === "uptime";
      const value =
        checked && uptime < REQUIRED_UPTIME ? 0 : answers.nouls[id];
      return {
        label,
        mustHave,
        value,
        verdict: verdictOf(value, cutoff),
        from: checked ? "Noul and code" : "Noul",
      };
    }),
    {
      label: "3+ yrs infra or backend",
      mustHave: false,
      value: { yes: 1, unsure: 0.5, no: 0 }[backendVerdict],
      verdict: backendVerdict,
      from: "Noul and code",
    },
    {
      label: "5+ yrs engineering",
      mustHave: false,
      value: years >= REQUIRED_YEARS ? 1 : 0,
      verdict: years >= REQUIRED_YEARS ? "yes" : "no",
      from: "Code",
    },
  ];

  const groups = {
    mustHave: average(signals.filter((s) => s.mustHave).map((s) => s.value)),
    niceToHave: average(signals.filter((s) => !s.mustHave).map((s) => s.value)),
    employer: Object.entries(answers.employer).reduce(
      (sum, [key, p]) => sum + p * EMPLOYERS[key].closeness,
      0,
    ),
  };
  const total = weights.mustHave + weights.niceToHave + weights.employer;
  const fit =
    total === 0
      ? 0
      : (100 *
          (groups.mustHave * weights.mustHave +
            groups.niceToHave * weights.niceToHave +
            groups.employer * weights.employer)) /
        total;

  return {
    signals,
    groups,
    fit,
    band: fit >= 75 ? "Strong" : fit >= 45 ? "Possible" : "Weak",
    years,
    backendYears,
    possibleBackendYears,
    jobVerdicts,
    uptime,
  };
}

export type Rating = ReturnType<typeof rate>;
