"use client";

import type { SupabaseClient, User, UserResponse } from "@supabase/supabase-js";

import { getSeenSnapshot, markWhatsNewSeen, subscribeSeen } from "@/lib/whatsNew/seenStore";
import { toldVersion } from "@/lib/whatsNew/opens";
import { writeTourMark } from "@/lib/whatsNew/tourState";
import { CURRENT_VERSION, compareVersions, featureRelease, whatsNewUnseen } from "@/lib/whatsNew/version";

import { accountCopy, accountSilent, forgetAccount, marksLeft, openMarks, subscribeMarks, takeAccountSeen } from "./newMarks";
import { NOTHING_SEEN, SEEN_META, readSeen, storeSeen, type SeenRecord } from "./seenRecord";

/**
 * What a reader has seen of an update, kept with their account, so it is told once and not once a device (2.1; his
 * word, 2026-12-25, in ./newMarks.ts): the outlines, the numbers on the doors, the bell's light for the version's
 * notes, and its pop-up when it has one.
 *
 * In the account's own record (user_metadata), as 2026 Christmas is (components/theme/KeepsakeSync.tsx): every
 * signed-in reader's, Plus or not, with no table of ours. The sign-in a device keeps carries a copy as old as itself,
 * so the account is asked once an open, and again when the page is come back to, while there is anything left to
 * tell; after that nothing is asked at all.
 *
 * Only joined, never replaced: seen on either is seen. What this device adds is sent a moment after the last of it,
 * and at once when the page is left; never before the account has answered, so nothing it holds is written over.
 */

const SEND_AFTER_MS = 1500;
const ASK_AGAIN_MS = 30_000;
/** How long the marks wait for the account before the device shows what it keeps. */
const SILENT_AFTER_MS = 3000;

/** The version whose notes this device opened, when it is one this build knows (a test's "99" is not). */
function toldHere(): string | null {
  const told = getSeenSnapshot();
  return told && (compareVersions(told, CURRENT_VERSION) ?? 1) <= 0 ? told : null;
}

const somethingLeft = () => marksLeft() || whatsNewUnseen(getSeenSnapshot(), toldVersion());

/** `askUser`: how the account is asked for. The app shares the question with its other parts (lib/supabase/askWho.ts). */
export function startSeenSync(
  supabase: SupabaseClient,
  askUser: () => Promise<UserResponse> = () => supabase.auth.getUser(),
): () => void {
  let who: string | null = null;
  let theirs: SeenRecord = NOTHING_SEEN;
  let answeredAt = 0;
  let asking = false;
  let sending = 0;
  let live = true;

  openMarks();

  const take = (user: User, fresh: boolean) => {
    if (!live || user.id !== who) return;
    theirs = readSeen((user.user_metadata as Record<string, unknown> | undefined)?.[SEEN_META]);
    // The version's notes were opened, or its pop-up shown, on another device: neither tells of it again here.
    if (theirs.told) {
      if (whatsNewUnseen(getSeenSnapshot(), theirs.told)) markWhatsNewSeen(theirs.told);
      writeTourMark(featureRelease(theirs.told), "seen");
    }
    if (fresh) answeredAt = Date.now();
    takeAccountSeen(theirs, user.id, fresh);
    if (fresh) sendSoon();
  };

  /** Never inside an auth event: a method called from its callback waits on the lock the callback holds. */
  const ask = () => {
    if (asking) return;
    asking = true;
    const silent = window.setTimeout(accountSilent, SILENT_AFTER_MS);
    window.setTimeout(() => {
      void askUser()
        .then(({ data }) => {
          if (data.user) take(data.user, true);
        })
        .catch(() => {
          /* no signal: asked again when the page is come back to */
        })
        .finally(() => {
          asking = false;
          if (answeredAt) window.clearTimeout(silent);
        });
    }, 0);
  };

  const send = () => {
    window.clearTimeout(sending);
    sending = 0;
    if (!live || !who || !answeredAt) return;
    const copy = accountCopy(theirs, toldHere());
    if (!copy || JSON.stringify(copy) === JSON.stringify(storeSeen(theirs))) return;
    void supabase.auth
      .updateUser({ data: { [SEEN_META]: copy } })
      .then(({ data }) => {
        if (data.user) take(data.user, true);
      })
      .catch(() => {
        /* the device keeps it, and the next open sends it */
      });
  };
  const sendSoon = () => {
    if (!who || !answeredAt) return;
    window.clearTimeout(sending);
    sending = window.setTimeout(send, SEND_AFTER_MS);
  };

  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    const user = session?.user ?? null;
    if ((user?.id ?? null) !== who) {
      who = user?.id ?? null;
      theirs = NOTHING_SEEN;
      answeredAt = 0;
      forgetAccount();
    }
    if (!user) return;
    take(user, false);
    if (!answeredAt && somethingLeft()) ask();
  });
  const stopMarks = subscribeMarks(sendSoon);
  const stopTold = subscribeSeen(sendSoon);
  const onVisibility = () => {
    if (document.visibilityState === "hidden") {
      if (sending) send();
    } else if (who && Date.now() - answeredAt > ASK_AGAIN_MS && somethingLeft()) ask();
  };
  document.addEventListener("visibilitychange", onVisibility);
  return () => {
    live = false;
    window.clearTimeout(sending);
    data.subscription.unsubscribe();
    stopMarks();
    stopTold();
    document.removeEventListener("visibilitychange", onVisibility);
  };
}
