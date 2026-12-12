import { createHash, timingSafeEqual } from "node:crypto";

export type PasscodeCheck = "ok" | "missing" | "wrong" | "not-configured";

const digest = (value: string) => createHash("sha256").update(value).digest();

/**
 * Check a scan request's passcode against SCAN_PASSCODE.
 *
 * In production a missing SCAN_PASSCODE fails closed, so the photo scan can never
 * run open to the internet. In local development it is optional.
 */
export function checkPasscode(
  sent: string | null,
  expected = process.env.SCAN_PASSCODE,
  production = process.env.NODE_ENV === "production",
): PasscodeCheck {
  if (!expected) return production ? "not-configured" : "ok";
  if (!sent) return "missing";
  // Compare fixed-length hashes so the check takes the same time whatever was sent.
  return timingSafeEqual(digest(sent), digest(expected)) ? "ok" : "wrong";
}
