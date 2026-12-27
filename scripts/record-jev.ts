import { writeFile } from "node:fs/promises";
import { jevRoles } from "@/data/jev";
import {
  type Answers,
  claimRequest,
  type JevRole,
  resumeRequest,
} from "@/lib/jev";
import { askJev, JEV_MODEL, type JevAnswer, noulFrom } from "@/lib/jev-client";

// Asks Jev the X-ray's questions and saves its answers in place of the
// handwritten ones. The resumes are invented, so no real person's data is sent.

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
    askJev(request),
    askJev(claimRequest(resume, claims)),
  ]);
  const depth = probabilities(first, "depth");
  return {
    nouls: Object.fromEntries(
      Object.entries(request.questions)
        .filter(([, question]) => question.type === "noul")
        .map(([key]) => [key, noulFrom(first, key)]),
    ),
    // Keys are level numbers; sort them so the order is certain.
    depth: Object.keys(depth)
      .sort((a, b) => Number(a) - Number(b))
      .map((level) => depth[level]),
    employer: probabilities(first, "employer"),
    claims: claims.map((_, i) => noulFrom(second, `claim_${i}`)),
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
  `${JSON.stringify({ model: JEV_MODEL, answers }, null, 2)}\n`,
);
