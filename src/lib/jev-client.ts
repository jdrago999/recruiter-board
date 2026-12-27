// Sends requests to TypeSafe's Jev. Server only: it reads the API key.

import {
  type Answers,
  claimRequest,
  type JevRole,
  type Resume,
  resumeRequest,
} from "@/lib/jev";

export const JEV_MODEL = "jev-1.16.0";

export type JevAnswer = {
  noul?: number;
  probabilities?: Record<string, number>;
};

const ATTEMPTS = 3;

export async function askJev(body: object): Promise<Record<string, JevAnswer>> {
  const token = process.env.TYPESAFE_API_KEY;
  if (!token) throw new Error("Set TYPESAFE_API_KEY to ask Jev.");
  for (let attempt = 1; ; attempt++) {
    const response = await fetch("https://api.typesafe.ai/v1/systemone", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ model: JEV_MODEL, ...body }),
      signal: AbortSignal.timeout(15_000),
    });
    if (response.ok) return (await response.json()).answers;
    // Rate limited or overloaded: TypeSafe asks callers to wait and retry.
    const busy = response.status === 429 || response.status === 529;
    if (!busy || attempt === ATTEMPTS) {
      throw new Error(
        `Jev returned ${response.status}: ${await response.text()}`,
      );
    }
    await new Promise((resolve) => setTimeout(resolve, 500 * 2 ** attempt));
  }
}

export function noulFrom(answers: Record<string, JevAnswer>, id: string) {
  const value = answers[id]?.noul;
  if (value === undefined) throw new Error(`Jev didn't answer "${id}"`);
  return value;
}

/** Probabilities of a Score's levels, lowest first. */
export function levelsFrom(answers: Record<string, JevAnswer>, id: string) {
  const levels = probabilities(answers, id);
  // Keys are level numbers; sort them so the order is certain.
  return Object.keys(levels)
    .sort((a, b) => Number(a) - Number(b))
    .map((level) => levels[level]);
}

function probabilities(answers: Record<string, JevAnswer>, id: string) {
  const value = answers[id]?.probabilities;
  if (!value) throw new Error(`Jev didn't answer "${id}"`);
  return value;
}

/** Asks everything the X-ray needs to know about one resume. */
export async function answersFor(
  role: JevRole,
  resume: Resume,
  claims: string[] = [],
): Promise<Answers> {
  const request = resumeRequest(role, resume);
  const [first, second] = await Promise.all([
    askJev(request),
    claims.length > 0 ? askJev(claimRequest(resume, claims)) : {},
  ]);
  return {
    nouls: Object.fromEntries(
      Object.entries(request.questions)
        .filter(([, question]) => question.type === "noul")
        .map(([key]) => [key, noulFrom(first, key)]),
    ),
    depth: levelsFrom(first, "depth"),
    employer: probabilities(first, "employer"),
    claims: claims.map((_, i) => noulFrom(second, `claim_${i}`)),
  };
}
