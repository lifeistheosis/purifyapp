import type { SupabaseClient } from "@supabase/supabase-js";

import { signOutHere } from "@/lib/accounts/signOutHere";

/**
 * Signing out on every device, this one last. The accounts server is asked with this device's own sign-in, and its answer
 * is the answer: only a yes lets this device go too (signOutHere.ts). False when it was not a yes; the reader stays
 * signed in here and is told so.
 */
export async function signOutEverywhere(auth: SupabaseClient["auth"], native: boolean): Promise<boolean> {
  const token = (await auth.getSession()).data.session?.access_token;
  if (!token) return false;
  const answered = await auth.admin.signOut(token, "global").then(({ error }) => !error).catch(() => false);
  if (answered) await signOutHere(auth, native);
  return answered;
}
