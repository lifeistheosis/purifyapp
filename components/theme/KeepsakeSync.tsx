"use client";

import { useEffect } from "react";

import { KEEPSAKES_ATTR } from "@/lib/reader/christmas";
import { joinKept, keptLooks } from "@/lib/reader/keepsakes";
import { KEPT_EVENT, layFloor } from "@/lib/reader/marble";
import { createClient } from "@/lib/supabase/client";

/**
 * The looks a reader keeps, kept with their account (lib/reader/keepsakes.ts):
 * 2026 Marble, from their Purify 2026 Wrapped, and before it 2026 Christmas (2.0; his word, 2026-12-06:
 * "make it saved with every persons account that uses v2.0 Christmas
 * version", then "Theirs for good" and, for a reader with no account, "Kept on
 * the phone"). The device keeps it from the moment the app opens in the
 * season (lib/reader/prepaint.ts); this joins the device and the account
 * whenever a session is known: a keepsake on the device goes into the
 * account, one in the account comes onto the device, and neither is ever
 * taken away (joinKept). The floor under 2026 Marble is laid here too, from the
 * days of whoever is signed in.
 *
 * The account's own record (user_metadata) holds it, under its own name. It
 * is every signed-in reader's, Plus or not, needs no table of ours, and no
 * copy of the app that does not know the name ever writes over it: Supabase
 * merges a record's names one by one. A reader can write their own record,
 * so a keepsake proves nothing to the server; it is a look, and nothing is ever
 * decided by it but whether its page stands.
 *
 * The session is read from the events themselves, and the one auth call (the
 * write) is made after the event, never inside it: an auth method called from
 * the callback waits on the lock the callback holds (lib/profile/myPicture.ts).
 */
export function KeepsakeSync() {
  useEffect(() => {
    const supabase = createClient();
    let writing = false;
    let live = true;
    const join = (meta: unknown) => {
      const toAccount = joinKept(meta);
      const kept = keptLooks();
      if (kept) document.documentElement.setAttribute(KEEPSAKES_ATTR, kept);
      if (Object.keys(toAccount).length && !writing) {
        writing = true;
        window.setTimeout(() => {
          if (!live) return;
          void supabase.auth
            .updateUser({ data: toAccount })
            .catch(() => {
              /* offline or refused: the device still keeps it, and the next session event tries again */
            })
            .finally(() => {
              writing = false;
            });
        }, 0);
      }
    };
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) join(session.user.user_metadata);
      void layFloor(session?.user.id ?? null);
    });
    // A look that has just been given goes to the account at once.
    const given = () =>
      void supabase.auth.getSession().then(({ data: now }) => {
        if (live) join(now.session?.user.user_metadata);
      });
    window.addEventListener(KEPT_EVENT, given);
    return () => {
      live = false;
      data.subscription.unsubscribe();
      window.removeEventListener(KEPT_EVENT, given);
    };
  }, []);
  return null;
}
