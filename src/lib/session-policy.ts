import { randomBytes, createHmac } from "node:crypto";

const production = process.env.NODE_ENV === "production";
export const requireAuth =
  process.env.VERBA_REQUIRE_AUTH === "true" || (production && process.env.VERBA_LOCAL_ONLY !== "true");
export const secureCookies = production && requireAuth;
export const lifetime = 30 * 86400;
export const idleMs = 7 * 86400_000;
const secret = process.env.VERBA_AUTH_SECRET?.trim();

export function validateSessionConfig() {
  if (
    requireAuth &&
    (!secret ||
      secret.length < 32 ||
      /^<.*>$/.test(secret) ||
      secret === "verba-local-dev-secret-change-in-prod")
  )
    throw new Error(
      "Set VERBA_AUTH_SECRET to a private random value of at least 32 characters before starting Verba.",
    );
}

// Local previews only. A restart invalidates sessions without a configured key.
declare global {
  var __verbaPreviewSecret: string | undefined;
}
export function fingerprint(value: string) {
  validateSessionConfig();
  const key = secret || (global.__verbaPreviewSecret ??= randomBytes(32).toString("hex"));
  return createHmac("sha256", key).update(value).digest("hex");
}
