"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { LivingFlame } from "@/components/streak/LivingFlame";
import { StreakFlame } from "@/components/streak/StreakFlame";
import { StreakSheet } from "@/components/streak/StreakSheet";
import { todayKey } from "@/lib/rhythm/dayKey";
import { momentDue, momentSeen } from "@/lib/streak/moment";
import { tierLevel } from "@/lib/streak/tiers";
import { useStreak, type StreakView } from "@/lib/streak/useStreak";
import { useReducedMotion } from "@/lib/ui/motion";
import { useOverlayOpen } from "@/lib/ui/overlay";

/**
 * The streak at the top right of the one bar, beside the Premium pill (2.0;
 * his word of 2026-12-05: "bring back the streak on the app ... put it
 * visually on the top right"), as it rode there from 1.7.1 (his word of
 * 2026-10-17, "put the streak at the top, like right next to plus") until
 * 1.8's lighter bar. The flame of the reader's tier and the count of days; a
 * tap opens the streak's sheet, as the rope did.
 *
 * Lit once today is kept; waiting, dark red, while the streak is going and
 * today is not kept yet; grey once it is out. Nothing before a first day is
 * kept (no zero as a first sight, 1.9), and no zero once a streak has lapsed
 * either: the grey flame alone (2.1, the fifty, 14, his yes of 2026-12-14; the
 * sheet it opens says how to begin again). Until the streak is read it holds its
 * room where the device keeps a kept day (data-kept, set before the first
 * paint by lib/streak/streakPrepaint.ts), so the title beside it never moves.
 *
 * It moves at two moments, and else it stands still. The day is kept: it leaps
 * once, when the reader is back from the prayer and can see it. The evening,
 * and the day is not kept: on Today it asks three times, and then stands low.
 */
export function TopBarStreak() {
  const { t, tn } = useTranslate();
  const view = useStreak();
  const moment = useBarMoment(view);
  const today = usePathname() === "/";
  const [open, setOpen] = useState(false);
  if (!view.ready) return <span aria-hidden data-bar-streak-hold="" className="hidden h-11 w-[52px] [html[data-kept]_&]:inline-block" />;
  if (view.best === 0 && !view.keptToday) return null;
  const waits = moment === "before";
  const state = view.keptToday && !waits ? "lit" : view.current > 0 ? "pending" : "out";
  const days = waits ? view.current - 1 : view.current;
  const tier = tierLevel(Math.max(days, 1));
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={view.current > 0 ? tn("streak.count", view.current) : t("streak.title")}
        data-bar-streak={state}
        data-bar-button=""
        className="tap-press inline-flex h-11 min-w-11 items-center justify-center gap-1 rounded-full px-1.5 font-sans text-ui font-semibold tabular-nums"
      >
        {state === "out" ? (
          <StreakFlame size={20} state="out" />
        ) : moment === null && !view.atRisk ? (
          <StreakFlame size={20} state={state} tier={tier} />
        ) : (
          <LivingFlame size={20} tier={tier} fire={waits ? "day" : moment ? "kept" : "low"} breaths={today ? 3 : 0} />
        )}
        {days > 0 ? <span className={state === "lit" ? "text-paper" : "text-paper/75"}>{days}</span> : null}
      </button>
      <StreakSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}

/** The reader is back, and the page has come to rest, before the flame leaps; and how long that takes (flame.css). */
const BACK_MS = 350;
const LEAP_MS = 1500;

/** The moment the day is kept, in the bar: as it was while something lies over it, then the leap, once. */
function useBarMoment(view: StreakView): "before" | "now" | null {
  const still = useReducedMotion();
  const covered = useOverlayOpen();
  const [leapt, setLeapt] = useState<{ day: string; over: boolean } | null>(null);
  const now = leapt?.day === todayKey() ? leapt : null;
  const due = view.ready && view.keptToday && !still && now === null && momentDue("bar");
  const leaps = now !== null && !now.over;
  useEffect(() => {
    if (!due || covered) return;
    const timer = window.setTimeout(() => {
      momentSeen("bar");
      setLeapt({ day: todayKey(), over: false });
    }, BACK_MS);
    return () => window.clearTimeout(timer);
  }, [due, covered]);
  useEffect(() => {
    if (!leaps) return;
    const timer = window.setTimeout(() => setLeapt((l) => (l ? { ...l, over: true } : l)), LEAP_MS);
    return () => window.clearTimeout(timer);
  }, [leaps]);
  return due ? "before" : leaps ? "now" : null;
}
