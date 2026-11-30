import "server-only";

import { createHash, timingSafeEqual } from "node:crypto";

export function isCheckoutPilotEnabled(): boolean {
  const setting = process.env.TEMURAYA_CHECKOUT_PILOT;
  return setting !== undefined && setting !== "" && setting !== "0";
}

export function canPlaceCheckoutOrder(email: string, submittedCode: FormDataEntryValue | null): boolean {
  if (!isCheckoutPilotEnabled()) return true;
  if (typeof submittedCode !== "string") return false;

  const code = submittedCode.trim();
  if (!/^[A-Za-z0-9_-]{32}$/.test(code)) return false;

  let invites: unknown;
  try {
    invites = JSON.parse(process.env.TEMURAYA_CHECKOUT_PILOT_INVITES ?? "{}");
  } catch {
    return false;
  }

  if (!invites || typeof invites !== "object" || !Object.hasOwn(invites, email)) return false;
  const digest = (invites as Record<string, unknown>)[email];
  if (typeof digest !== "string" || !/^[a-f0-9]{64}$/.test(digest)) return false;

  return timingSafeEqual(createHash("sha256").update(code).digest(), Buffer.from(digest, "hex"));
}
