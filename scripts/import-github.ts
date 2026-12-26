import { isNotNull } from "drizzle-orm";
import { db } from "@/db/client";
import { contacts, githubActivity } from "@/db/schema";
import type { MonthActivity } from "@/lib/github";

// Loads public GitHub activity for every contact with a GitHub URL. Safe to
// re-run: it replaces each profile's activity. GitHub's rate limit makes a full
// run take minutes; name some usernames to load only those.

const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error("Set GITHUB_TOKEN to read GitHub activity.");

class GithubTimeout extends Error {}

async function query<T>(body: string, retries = 3): Promise<T> {
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ query: body }),
    signal: AbortSignal.timeout(60_000),
  });
  if (response.status >= 500) {
    throw new GithubTimeout(`GitHub returned ${response.status}`);
  }
  // GitHub limits bursts with a 403 or 429.
  const limited = response.status === 403 || response.status === 429;
  if (limited && retries > 0) {
    const wait = Number(response.headers.get("retry-after")) || 60;
    console.log(`GitHub asked us to slow down; waiting ${wait}s`);
    await new Promise((resolve) => setTimeout(resolve, wait * 1000));
    return query(body, retries - 1);
  }
  if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
  const { data, errors } = await response.json();
  if (errors) throw new Error(errors[0].message);
  return data;
}

type Contributions = {
  totalCommitContributions: number;
  totalPullRequestContributions: number;
  totalPullRequestReviewContributions: number;
  totalIssueContributions: number;
};

const now = new Date().toISOString();

async function fetchActivity(
  user: string,
  wanted: string[],
  retries = 2,
): Promise<MonthActivity[]> {
  const fields = wanted.map((month) => {
    const end = new Date(`${month}-01T00:00:00Z`);
    end.setUTCMonth(end.getUTCMonth() + 1);
    const to = new Date(end.getTime() - 1000).toISOString();
    return `m${month.slice(5)}: contributionsCollection(
      from: "${month}-01T00:00:00Z", to: "${to < now ? to : now}"
    ) {
      totalCommitContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
      totalIssueContributions
    }`;
  });
  try {
    const data = await query<{ user: Record<string, Contributions> }>(
      `{ ${user} { ${fields.join("\n")} } }`,
    );
    return wanted.map((month) => {
      const c = data.user[`m${month.slice(5)}`];
      return {
        month,
        commits: c.totalCommitContributions,
        pullRequests: c.totalPullRequestContributions,
        reviews: c.totalPullRequestReviewContributions,
        issues: c.totalIssueContributions,
      };
    });
  } catch (error) {
    if (!(error instanceof GithubTimeout)) throw error;
    // Too much activity for one request, so ask for half as much at a time.
    if (wanted.length > 1) {
      const half = Math.ceil(wanted.length / 2);
      return [
        ...(await fetchActivity(user, wanted.slice(0, half))),
        ...(await fetchActivity(user, wanted.slice(half))),
      ];
    }
    if (retries === 0) throw error;
    return fetchActivity(user, wanted, retries - 1);
  }
}

async function fetchMonths(login: string): Promise<MonthActivity[]> {
  const user = `user(login: ${JSON.stringify(login)})`;
  const created = await query<{ user: { createdAt: string } }>(
    `{ ${user} { createdAt } }`,
  );
  const firstMonth = created.user.createdAt.slice(0, 7);
  const months: MonthActivity[] = [];
  for (
    let year = Number(firstMonth.slice(0, 4));
    year <= Number(now.slice(0, 4));
    year++
  ) {
    const wanted = Array.from(
      { length: 12 },
      (_, i) => `${year}-${String(i + 1).padStart(2, "0")}`,
    ).filter((m) => m >= firstMonth && m <= now.slice(0, 7));
    months.push(...(await fetchActivity(user, wanted)));
  }
  return months;
}

const rows = await db
  .selectDistinct({ githubUrl: contacts.githubUrl })
  .from(contacts)
  .where(isNotNull(contacts.githubUrl));

async function importProfile(githubUrl: string) {
  const login = /^https:\/\/github\.com\/([\w-]+)\/?$/.exec(githubUrl)?.[1];
  if (!login) throw new Error("not a GitHub profile URL");
  const values = {
    githubUrl,
    fetchedOn: now.slice(0, 10),
    months: await fetchMonths(login),
  };
  await db.insert(githubActivity).values(values).onConflictDoUpdate({
    target: githubActivity.githubUrl,
    set: values,
  });
  return values.months.length;
}

/** More at once than this trips GitHub's burst limit. */
const CONCURRENCY = 3;
const only = process.argv.slice(2);
const queue = rows
  .map((row) => row.githubUrl!)
  .filter((url) => only.length === 0 || only.some((u) => url.endsWith(`/${u}`)));

async function work() {
  for (let url = queue.shift(); url; url = queue.shift()) {
    try {
      console.log(`${url}: ${await importProfile(url)} months`);
    } catch (error) {
      console.error(`${url}: ${(error as Error).message}`);
      process.exitCode = 1;
    }
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, work));
