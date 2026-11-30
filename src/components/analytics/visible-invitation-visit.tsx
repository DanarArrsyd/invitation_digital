"use client";

import { useEffect } from "react";

import { INVITATION_ACCESS_ENDPOINT } from "@/lib/analytics/request";

export function VisibleInvitationVisit({ invitationId }: { invitationId: string }) {
  useEffect(() => {
    function record() {
      if (document.visibilityState !== "visible") return;
      document.removeEventListener("visibilitychange", record);
      void fetch(INVITATION_ACCESS_ENDPOINT, {
        method: "POST", body: invitationId, keepalive: true,
      }).catch(() => undefined);
    }

    document.addEventListener("visibilitychange", record);
    record();
    return () => document.removeEventListener("visibilitychange", record);
  }, [invitationId]);

  return null;
}
