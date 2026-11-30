import "server-only";

import { cookies, headers } from "next/headers";
import { z } from "zod";

import { BROWSER_SESSION_COOKIE, isBrowserSession, isInteractiveAccessRequest } from "@/lib/analytics/request";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function recordVisibleAccess(invitationId: string, eventType: "visible_visit" | "visible_cover"): Promise<void> {
  if (!z.uuid().safeParse(invitationId).success) return;

  try {
    const [request, store] = await Promise.all([headers(), cookies()]);
    const session = store.get(BROWSER_SESSION_COOKIE)?.value;
    if (!isBrowserSession(session) || !isInteractiveAccessRequest(request)) return;

    await createSupabaseAdminClient().rpc("record_visible_invitation_access", {
      p_invitation_id: invitationId,
      p_session_id: session,
      p_event_type: eventType,
    });
  } catch {
    // The invitation experience remains independent of analytics.
  }
}
