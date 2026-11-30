export const INVITATION_ACCESS_ENDPOINT = "/api/invitation-access";
export const BROWSER_SESSION_COOKIE = "session_id";

export function isBrowserSession(value: string | undefined): value is string {
  return Boolean(value && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value));
}

export function isInteractiveAccessRequest(headers: Pick<Headers, "get">): boolean {
  const agent = headers.get("user-agent") ?? "";
  const purpose = `${headers.get("purpose") ?? ""} ${headers.get("sec-purpose") ?? ""}`;
  return Boolean(agent) && !/bot\b|crawler|spider|slurp|facebookexternalhit/i.test(agent) && !/^whatsapp\//i.test(agent) &&
    !/prefetch|prerender/i.test(purpose) && headers.get("next-router-prefetch") !== "1";
}
