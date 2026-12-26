import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

const url = process.env.TURSO_DATABASE_URL;

// Both hosts set their own variable during builds and at runtime.
if (!url && (process.env.VERCEL || process.env.RENDER)) {
  throw new Error("Set TURSO_DATABASE_URL: local.db isn't deployed.");
}

export const db = drizzle({
  connection: {
    url: url ?? "file:local.db",
    authToken: process.env.TURSO_AUTH_TOKEN,
  },
  schema,
});
