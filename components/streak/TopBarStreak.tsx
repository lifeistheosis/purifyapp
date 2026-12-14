"use client";

import { useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { StreakFlame, type FlameState } from "@/components/streak/StreakFlame";
import { StreakSheet } from "@/components/streak/StreakSheet";
import { tierLevel } from "@/lib/streak/tiers";
import { useStreak } from "@/lib/streak/useStreak";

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
 */
export function TopBarStreak() {
  const { t, tn } = useTranslate();
  const view = useStreak();
  const [open, setOpen] = useState(false);
  if (!view.ready) return <span aria-hidden data-bar-streak-hold="" className="hidden h-11 w-[52px] [html[data-kept]_&]:inline-block" />;
  if (view.best === 0 && !view.keptToday) return null;
  const state: FlameState = view.keptToday ? "lit" : view.current > 0 ? "pending" : "out";
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={view.current > 0 ? tn("streak.count", view.current) : t("streak.title")}
        data-bar-streak={state}
        className="tap-press inline-flex h-11 min-w-11 items-center justify-center gap-1 rounded-full px-1.5 font-sans text-ui font-semibold tabular-nums"
      >
        <StreakFlame size={20} state={state} tier={tierLevel(view.current)} />
        {view.current > 0 ? <span className={view.keptToday ? "text-paper" : "text-paper/75"}>{view.current}</span> : null}
      </button>
      <StreakSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}
