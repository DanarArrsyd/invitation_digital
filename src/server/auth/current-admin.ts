import "server-only";

import { cache } from "react";
import type { User } from "@supabase/supabase-js";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export type CurrentAdmin = { id: string; email: string | null };

export function hasAdminRole(user: User | null): user is User {
  return user !== null && !user.is_anonymous && user.app_metadata.temuraya_role === "admin";
}

/** Use the current Auth record so role changes take effect without a JWT refresh. */
export const getCurrentAdmin = cache(async (): Promise<CurrentAdmin | null> => {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();
  const user = data.user;
  if (error || !hasAdminRole(user)) return null;
  return { id: user.id, email: user.email ?? null };
});
