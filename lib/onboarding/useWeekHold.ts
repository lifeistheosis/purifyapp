"use client";

// Keeps the words of the reader's next cards on their own device while their first week runs, for the place of the card on
// the website's Today (./weekHold.ts). Called where a day is met and where it is kept: Today, and the day's own page.

import { useEffect } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { isNativeClient, nativePlatform } from "@/lib/platform/native";
import { pushSupported } from "@/lib/push/client";
import { readLocalSessionUser } from "@/lib/supabase/localSession";

import { keptOnPage } from "./dayFrame";
import { mayRemindHere } from "./mayRemind";
import { mayPromiseReminders } from "./reminderPromise";
import { readKeep, readOnboardedDay, readWeek } from "./state";
import { inTheirWeek, todayAsk } from "./todayAsk";
import type { WeekDay } from "./useWeek";
import { localDay } from "./week";
import { longestWord } from "./longestWord";
import { HOLD_KEY, type HoldWords } from "./weekHold";
import { WEEK_PICTURES } from "./weekPicture";

/** `answered`: whatever the page knows that changes the offer, so the words are kept again when it does. */
export function useWeekHold(day: WeekDay | null, answered = ""): void {
  const { t } = useTranslate();
  useEffect(() => {
    if (isNativeClient() || !day || !inTheirWeek(readWeek(), readOnboardedDay(), localDay(new Date()))) return;
    let alive = true;
    const keep = readKeep();
    const signedIn = !!readLocalSessionUser();
    const write = (mayRemind: boolean) => {
      if (!alive) return;
      const next = todayAsk({ inWeek: true, waiting: false, kept: true, behind: 1, keep, signedIn, mayRemind, streakAsks: false, passed: false });
      const second = mayPromiseReminders(nativePlatform()) && pushSupported() ? t("onboard.reminders.needsAccount") : "";
      const offer: HoldWords | null =
        next === "account"
          ? ["a", "", t("onboard.account.title"), t("account.publicBody"), second, t("common.signIn")]
          : next === "reminders"
            ? ["r", t("onboard.reminders.eyebrow"), t("onboard.reminders.title"), t("onboard.reminders.body"), "", t("onboard.reminders.enable")]
            : null;
      const tomorrow = (key: string) => t("onboard.week.tomorrow", { title: t(key) });
      const hold = {
        days: day.steps.map((s): HoldWords => ["d", t("onboard.week.title"), t(s.titleKey), "", "", t("onboard.day1.open"), longestWord(t(s.titleKey)), WEEK_PICTURES[s.key].wide ? 1 : 0]),
        kept: day.steps.map((s, i): HoldWords | null => {
          if (!keptOnPage(s)) return null;
          const after = day.steps[i + 1];
          // The card's name, then the line under it.
          return after
            ? ["k", "", t("onboard.week.kept", { n: i + 1 }), tomorrow(after.titleKey), "", ""]
            : // The week's end is as tall as a day that waits.
              ["d", "", t("onboard.week.close"), day.beyond ? tomorrow(day.beyond.titleKey) : "", "", "", longestWord(t("onboard.week.close")), 1];
        }),
        offer,
      };
      try {
        window.localStorage.setItem(HOLD_KEY, JSON.stringify(hold));
      } catch {
        // A device that keeps nothing: the card comes as it did, and pushes the page once.
      }
    };
    if (keep === "in" && signedIn) void mayRemindHere().then(write);
    else write(false);
    return () => {
      alive = false;
    };
  }, [day, t, answered]);
}
