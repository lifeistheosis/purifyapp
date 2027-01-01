"use client";

// The week's day, and the offer to keep one's place, on the website's Today, right under its first screen (December 27, by
// the first steps' promise: a week named by its days; under the picture by his word of December 29). The cards are the apps' own (FirstStepsNudge.tsx, RoadCards.tsx); which
// of them stands, and when none does, is lib/onboarding/todayAsk.ts. On a phone they are as in the apps. On a computer the
// card is one band across the page's own grid (app/globals.css, [data-week-on-today]).

import { useEffect, useState, useSyncExternalStore } from "react";

import { dayFrameEnabled } from "@/lib/onboarding/flags";
import { ONBOARDING_EVENT, keptCardAway, readKeep, readOnboardedDay, readWeek, type KeepState } from "@/lib/onboarding/state";
import { inTheirWeek, isQuestion, todayAsk, type TodayAsk } from "@/lib/onboarding/todayAsk";
import { useRoads } from "@/lib/onboarding/useRoads";
import { useWeekDay, useWeekToday } from "@/lib/onboarding/useWeek";
import { localDay } from "@/lib/onboarding/week";
import { letHoldGo } from "@/lib/onboarding/weekHold";
import { useWeekHold } from "@/lib/onboarding/useWeekHold";
import { keptOnPage } from "@/lib/onboarding/dayFrame";
import { mayRemindHere, mayRemindSaid } from "@/lib/onboarding/mayRemind";
import { isNativeClient, useIsNative } from "@/lib/platform/native";
import { atRiskShown } from "@/lib/streak/rope";
import { useStreak } from "@/lib/streak/useStreak";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { mayTakeTurn, passTurn, takeTurn } from "@/lib/ui/windowTurns";

import { FirstStepsNudge } from "./FirstStepsNudge";
import { KeepCard } from "./RoadCards";

function subscribe(onChange: () => void): () => void {
  window.addEventListener(ONBOARDING_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(ONBOARDING_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** What of the week stands on Today now. Null on the server, on the hydration render, and for every reader not in their first week. */
export function useTodayAsk(): TodayAsk {
  const roads = useRoads();
  const week = useWeekToday();
  const day = useWeekDay();
  const streak = useStreak();
  // Who is signed in is read with the rest, before the page is painted, so the card comes with it.
  const kept = useSyncExternalStore(subscribe, () => `${readKeep()}|${readWeek().at}|${readWeek().day},${readWeek().passed}|${readOnboardedDay()},${keptCardAway(localDay(new Date()))}|${readLocalSessionUser() ? "in" : ""}`, () => "");
  const [keep, behind, , , signedIn] = kept.split("|") as [KeepState | "", string, string, string, string];
  // Whether this browser can hold reminders takes a moment longer. Null until then: nothing stands there meanwhile, since a
  // card that gives way to another at once is a flash.
  const [mayRemind, setMayRemind] = useState<boolean | null>(mayRemindSaid);
  useEffect(() => {
    if (keep !== "in" || !signedIn) return;
    let alive = true;
    void mayRemindHere().then((may) => alive && setMayRemind(may));
    return () => {
      alive = false;
    };
  }, [keep, signedIn]);

  useWeekHold(day, `${kept}|${mayRemind}`);

  // The apps' own Today has its cards already: on this page nothing is wanted there, and no turn is taken.
  const now = localDay(new Date());
  const inWeek = roads && kept !== "" && !isNativeClient() && inTheirWeek(readWeek(), readOnboardedDay(), now);
  const keptToday = inWeek && !keptCardAway(now) && dayFrameEnabled() && day !== null && day.kept !== null && keptOnPage(day.steps[day.kept]);
  const wants = todayAsk({
    inWeek,
    waiting: week !== null,
    kept: keptToday,
    behind: Number(behind || 0),
    keep: keep || "done",
    signedIn: signedIn === "in",
    mayRemind: mayRemind === true,
    streakAsks: atRiskShown(streak, false),
    passed: inWeek && readWeek().passed > 0 && readWeek().day === now,
  });

  // A question waits for a window that is up, is due, or was put away within the minute, and while it stands none comes
  // over it. Looked at before the page is painted, and settled once the windows' own hosts have said that they are due.
  const asks = isQuestion(wants);
  const free = useSyncExternalStore(subscribe, () => mayTakeTurn("today"), () => false);
  const [refused, setRefused] = useState(false);
  useEffect(() => {
    if (!asks) return;
    const id = window.setTimeout(() => setRefused(!takeTurn("today")), 0);
    return () => {
      window.clearTimeout(id);
      passTurn("today");
      setRefused(false);
    };
  }, [asks]);
  if (wants !== "day" && keep === "in" && signedIn && mayRemind === null) return null;
  if (!asks || (free && !refused)) return wants;
  // Its turn has not come: the day they have kept is said meanwhile.
  return keptToday ? "kept" : null;
}

/**
 * The card, and the place it is held in a page that was opened from outside: an unseen card with the due one's own words,
 * drawn only while <html> carries them (lib/onboarding/weekHold.ts; app/globals.css, the week's hold). It is taken by the
 * real card in the same frame, or given back when none came.
 */
export function WeekOnToday({ ask }: { ask: TodayAsk }) {
  const native = useIsNative();
  useEffect(() => {
    const id = window.setTimeout(letHoldGo, ask === null ? 1000 : 100);
    return () => window.clearTimeout(id);
  }, [ask]);
  useEffect(() => letHoldGo, []);
  if (native) return null;
  return (
    <div data-week-slot={ask === null ? "" : "asks"} className="mb-8 md:mb-12">
      {ask === null ? null : <div data-week-on-today={ask}>{ask === "day" || ask === "kept" ? <FirstStepsNudge /> : <KeepCard />}</div>}
      <div data-week-place aria-hidden>
        {/* The week's own card (./WeekCard.tsx), for a day that waits or is kept. */}
        <div data-week-unseen="week" className="week-card">
          <span className="week-card-words">
            <span data-w="small" className="week-card-line" />
            <span data-w="name" className="week-card-title" />
            <span data-w="after" className="week-card-line week-card-after" />
            <span data-w="go" className="week-card-go" />
            <span className="week-card-marks">
              <i />
            </span>
          </span>
        </div>
        {/* The tip card (./RoadCards.tsx), for what is offered once a day is kept. */}
        <div data-week-unseen="tip" className="p-5">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <p data-w="eyebrow" className="font-sans text-caption font-semibold" />
              <p data-w="title" className="font-heading text-title-sm font-semibold leading-tight" />
              <p data-w="line" className="mt-1.5 font-sans text-detail leading-[1.55]" />
              <p data-w="second" className="mt-1.5 font-sans text-detail leading-[1.55]" />
            </div>
            <span data-w="close" className="-me-2 -mt-2 size-11 shrink-0" />
          </div>
          <div data-w="foot" className="mt-4 flex">
            <span data-w="button" className="inline-flex min-h-11 items-center gap-2 border px-5 font-sans text-ui font-semibold" />
          </div>
        </div>
      </div>
    </div>
  );
}
