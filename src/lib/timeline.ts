import type { ActivityCounts, MonthActivity } from "./github";
import type { Profile } from "./profile";

export type Quarter = ActivityCounts & { label: string; total: number };

/** `start` and `end` count quarters from the left edge; `end` is exclusive. */
export type JobBlock = {
  title: string;
  company: string;
  years: string;
  start: number;
  end: number;
  /** Jobs that overlap in time go in separate lanes. */
  lane: number;
};

export type Timeline = {
  startYear: number;
  quarters: Quarter[];
  jobs: JobBlock[];
};

/** Puts GitHub activity and jobs on one axis that ends at `today`'s quarter. */
export function buildTimeline(
  months: MonthActivity[],
  history: Profile["history"],
  today: string,
): Timeline {
  // Job dates are only known to the year, so blocks start and end in January.
  const spans = history
    .flatMap((job) => {
      const match = /^(\d{4}) to (\d{4}|now)$/.exec(job.years);
      if (!match) return [];
      const from = Number(match[1]);
      const to = match[2] === "now" ? null : Math.max(Number(match[2]), from + 1);
      return [{ ...job, from, to }];
    })
    .sort((a, b) => a.from - b.from);

  const firstActive = months.find(
    (m) => m.commits + m.pullRequests + m.reviews + m.issues > 0,
  );
  const startYear = Math.min(
    Number((firstActive?.month ?? today).slice(0, 4)),
    ...spans.map((s) => s.from),
  );
  const quarterAt = (date: string) =>
    (Number(date.slice(0, 4)) - startYear) * 4 +
    Math.floor((Number(date.slice(5, 7)) - 1) / 3);

  const length = quarterAt(today) + 1;
  const quarters = Array.from({ length }, (_, i): Quarter => ({
    label: `Q${(i % 4) + 1} ${startYear + Math.floor(i / 4)}`,
    total: 0,
    commits: 0,
    pullRequests: 0,
    reviews: 0,
    issues: 0,
  }));
  for (const { month, commits, pullRequests, reviews, issues } of months) {
    const quarter = quarters[quarterAt(month)];
    if (!quarter) continue;
    quarter.commits += commits;
    quarter.pullRequests += pullRequests;
    quarter.reviews += reviews;
    quarter.issues += issues;
    quarter.total += commits + pullRequests + reviews + issues;
  }

  const laneEnds: number[] = [];
  const jobs = spans.map(({ title, company, years, from, to }): JobBlock => {
    const start = (from - startYear) * 4;
    const end = to === null ? length : Math.min((to - startYear) * 4, length);
    const free = laneEnds.findIndex((laneEnd) => laneEnd <= start);
    const lane = free === -1 ? laneEnds.length : free;
    laneEnds[lane] = end;
    return { title, company, years, start, end, lane };
  });

  return { startYear, quarters, jobs };
}
