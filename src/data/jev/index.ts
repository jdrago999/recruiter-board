import type { Answers, JevRole } from "@/lib/jev";
import recorded from "./answers.json";
import { consoleEngineer } from "./console";
import { dataPlatform } from "./data-platform";
import { forwardDeployed } from "./forward-deployed";
import { platformInfra } from "./platform-infra";
import { productDesigner } from "./product-designer";

// The Jev X-ray's data, one file per role. Every person, company and resume is
// invented and matches scripts/data/sample-candidates.ts. A role needs an entry
// here before its candidates get an X-ray.

export const jevRoles: JevRole[] = [
  platformInfra,
  dataPlatform,
  consoleEngineer,
  forwardDeployed,
  productDesigner,
];

export const getJevRole = (roleId: string) =>
  jevRoles.find((role) => role.id === roleId);

/** The year that current jobs are counted up to. */
export const AS_OF_YEAR = 2026;

/** The Jev version that answered, or null while answers are written by hand. */
export const answeredBy: string | null = recorded.model;
/** By role id, then contact id. */
export const answers: Record<string, Record<string, Answers>> = recorded.answers;
