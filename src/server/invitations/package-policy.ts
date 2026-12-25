import type { PackageKey } from "@/lib/packages/entitlements";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function updateInvitationPackage(input: {
  invitationId: string;
  packageKey: PackageKey;
}): Promise<{ error: string } | null> {
  // The invitation update and its database trigger share one transaction. The
  // trigger locks this row and reports all conflicts from the current snapshot.
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("invitations")
    .update({ package_key: input.packageKey })
    .eq("id", input.invitationId);

  return error ? { error: error.message } : null;
}
