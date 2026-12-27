import { writeFile } from "node:fs/promises";
import { jevRoles } from "@/data/jev";
import type { Answers } from "@/lib/jev";
import { answersFor, JEV_MODEL } from "@/lib/jev-client";

// Asks Jev the X-ray's questions and saves its answers in place of the
// handwritten ones. The resumes are invented, so no real person's data is sent.

const answers: Record<string, Record<string, Answers>> = {};
for (const role of jevRoles) {
  answers[role.id] = {};
  for (const [id, candidate] of Object.entries(role.candidates)) {
    answers[role.id][id] = await answersFor(
      role,
      candidate.resume,
      candidate.claims,
    );
    console.log(`${role.id}, ${id}: answered`);
  }
}

// Written once at the end, so a failure leaves the old answers whole.
await writeFile(
  "src/data/jev/answers.json",
  `${JSON.stringify({ model: JEV_MODEL, answers }, null, 2)}\n`,
);
