import { createHash, timingSafeEqual } from "node:crypto";

// One shared password for the whole site, sent by the browser as HTTP Basic
// auth. Any username works.

const sha256 = (text: string) => createHash("sha256").update(text).digest();

/** Editing spends money on Jev, so a deployed site without a password is read-only. */
export const canEdit = () =>
  Boolean(process.env.SITE_PASSWORD) || process.env.NODE_ENV !== "production";

/** Checks an Authorization header. Always true when no password is set. */
export function hasPassword(authorization: string | null): boolean {
  const password = process.env.SITE_PASSWORD;
  if (!password) return true;
  const encoded = authorization?.match(/^Basic (.+)$/i)?.[1];
  if (!encoded) return false;
  const given = Buffer.from(encoded, "base64").toString("utf8");
  // Everything after the first colon; a password may contain colons itself.
  const sent = given.slice(given.indexOf(":") + 1);
  return timingSafeEqual(sha256(sent), sha256(password));
}
