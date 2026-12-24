import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

const url = process.env.TURSO_DATABASE_URL;

if (!url && process.env.VERCEL) {
  throw new Error("Set TURSO_DATABASE_URL: local.db doesn't exist on Vercel.");
}

export const db = drizzle({
  connection: {
    url: url ?? "file:local.db",
    authToken: process.env.TURSO_AUTH_TOKEN,
  },
  schema,
});
