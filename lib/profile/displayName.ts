"use client";

import { createClient } from "@/lib/supabase/client";

/** The longest a name may be typed. */
export const NAME_MAX = 60;

/**
 * Write a reader's new name to BOTH places it is read from, and throw when
 * either refuses.
 *
 * The app's own bar reads it from the session's user_metadata
 * (lib/profile/myPicture.ts), and other surfaces from profiles.display_name
 * through RLS. So a write that lands in auth and not in the table
 * looks, after one reload, exactly like a write that never happened. This
 * used to be that: the whole function hung on updateUser (see AppNav, which
 * held the auth lock against itself), so auth took the new name, the table
 * never did, and the reader saw the old one come back.
 *
 * Three silent failures were underneath it, each still live once the hang
 * was gone, so all four are fixed together:
 *   1. postgrest returns RLS refusals in `error`, it does not throw, and
 *      nothing here looked at `error`. A denied write reported success.
 *   2. the row was targeted with `getUser()?.id ?? ""`, so a failed user
 *      read updated zero rows and still reported success.
 *   3. `catch {}` was empty, so a thrown failure also reported success.
 * The reader is told now, in all three cases, and the name stays in the box
 * so nothing they typed is lost.
 *
 * Two screens change it: the card's editor, where it is the first field
 * (components/community/profile/ProfileEditor.tsx), and Profile's own top
 * while the website has not said what the card holds (ProfileHero.tsx).
 */
export async function saveDisplayName(name: string): Promise<void> {
  const supabase = createClient();
  const { data: auth, error: authErr } = await supabase.auth.updateUser({ data: { display_name: name } });
  if (authErr) throw new Error(authErr.message);

  const id = auth.user?.id;
  if (!id) throw new Error("Not signed in.");

  const { error: rowErr } = await supabase
    .from("profiles")
    .update({ display_name: name, updated_at: new Date().toISOString() })
    .eq("id", id);
  // Auth already has the new name at this point. Leaving the table behind
  // is the exact state that reads as "it did not save", so it is an error
  // here rather than something to shrug at.
  if (rowErr) throw new Error(rowErr.message);
}
