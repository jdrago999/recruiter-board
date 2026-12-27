import { writeFile } from "node:fs/promises";
import { jevRoles } from "@/data/jev";
import {
  type Answers,
  claimRequest,
  type JevRole,
  resumeRequest,
} from "@/lib/jev";

// Asks Jev the X-ray's questions and saves its answers in place of the
// handwritten ones. The resumes are invented, so no real person's data is sent.

const MODEL = "jev-1.16.0";
const token = process.env.TYPESAFE_API_KEY;
if (!token) throw new Error("Set TYPESAFE_API_KEY to ask Jev.");

type JevAnswer = { noul?: number; probabilities?: Record<string, number> };

async function ask(body: object): Promise<Record<string, JevAnswer>> {
  const response = await fetch("https://api.typesafe.ai/v1/systemone", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ model: MODEL, ...body }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) {
    throw new Error(`Jev returned ${response.status}: ${await response.text()}`);
  }
  return (await response.json()).answers;
}

function noul(answers: Record<string, JevAnswer>, id: string): number {
  const value = answers[id]?.noul;
  if (value === undefined) throw new Error(`Jev didn't answer "${id}"`);
  return value;
}

function probabilities(answers: Record<string, JevAnswer>, id: string) {
  const value = answers[id]?.probabilities;
  if (!value) throw new Error(`Jev didn't answer "${id}"`);
  return value;
}

async function answersFor(
  role: JevRole,
  { resume, claims }: JevRole["candidates"][string],
): Promise<Answers> {
  const request = resumeRequest(role, resume);
  const [first, second] = await Promise.all([
    ask(request),
    ask(claimRequest(resume, claims)),
  ]);
  const depth = probabilities(first, "depth");
  return {
    nouls: Object.fromEntries(
      Object.entries(request.questions)
        .filter(([, question]) => question.type === "noul")
        .map(([key]) => [key, noul(first, key)]),
    ),
    // Keys are level numbers; sort them so the order is certain.
    depth: Object.keys(depth)
      .sort((a, b) => Number(a) - Number(b))
      .map((level) => depth[level]),
    employer: probabilities(first, "employer"),
    claims: claims.map((_, i) => noul(second, `claim_${i}`)),
  };
}

const answers: Record<string, Record<string, Answers>> = {};
for (const role of jevRoles) {
  answers[role.id] = {};
  for (const [id, candidate] of Object.entries(role.candidates)) {
    answers[role.id][id] = await answersFor(role, candidate);
    console.log(`${role.id}, ${id}: answered`);
  }
}

// Written once at the end, so a failure leaves the old answers whole.
await writeFile(
  "src/data/jev/answers.json",
  `${JSON.stringify({ model: MODEL, answers }, null, 2)}\n`,
);
