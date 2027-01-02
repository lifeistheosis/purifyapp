"use client";

import { useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { cn } from "@/lib/cn";
import { tierLevel } from "@/lib/streak/tiers";
import { useStreak } from "@/lib/streak/useStreak";
import { LivingFlame } from "./LivingFlame";
import { StreakFlame } from "./StreakFlame";
import { StreakSheet } from "./StreakSheet";
import { WeekStrip } from "./WeekStrip";

/**
 * The streak on the You screen: the flame, the count, the best, and the
 * week. The count opens the streak sheet.
 *
 * `row`: on a computer's width (lg), the count and the week stand in one row,
 * so the card can run the whole width of a page without an empty half (the
 * account page, his word of 2026-11-29: "this section can use some
 * optimizing"). Below lg, and by default, the week stands under the count.
 *
 * Never a zero (2.1, his yes of 2026-12-14 to the minimalist batch, 1: no
 * "0-day streak" box on Today or the account). Nothing is drawn before a first
 * day is kept, as the bar's flame and the rope (TopBarStreak, StreakRow); its
 * height is held only where the device keeps a kept day (data-kept, set before
 * the first paint by lib/streak/streakPrepaint.ts), so nothing under it moves.
 * Once a streak has lapsed the card names the way back and the best, not a 0.
 */
export function StreakCard({ className, layout = "stack" }: { className?: string; layout?: "stack" | "row" }) {
  const { t, tn } = useTranslate();
  const view = useStreak();
  const [open, setOpen] = useState(false);
  if (!view.ready) return <div aria-hidden data-streak-card-hold="" className={cn("ui-card p-0 hidden h-[168px] [html[data-kept]_&]:block", className)} />;
  if (view.best === 0 && !view.keptToday) return null;
  const state = view.current === 0 ? "out" : view.keptToday ? "lit" : "pending";
  return (
    <div
      className={cn(
        "rounded-2xl border p-4",
        layout === "row" && "lg:flex lg:items-center lg:gap-10 lg:px-6 lg:py-5",
        view.current > 0 ? "border-streak/30 bg-streak/[0.07]" : "border-paper/10 bg-paper/[0.03]",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "tap-press -m-1 flex w-[calc(100%+0.5rem)] items-center gap-3.5 rounded-xl p-1 text-start transition-colors hover:bg-paper/[0.04]",
          layout === "row" && "lg:w-auto lg:shrink-0",
        )}
      >
        <span className={cn("inline-flex shrink-0", state === "out" && "text-paper")}>
          {view.atRisk ? (
            <LivingFlame size={46} tier={tierLevel(view.current)} fire="low" breaths={3} />
          ) : (
            <StreakFlame size={46} state={state} tier={tierLevel(view.current)} />
          )}
        </span>
        <span className="min-w-0">
          <span
            className={cn(
              "block font-sans text-title font-bold leading-none tabular-nums",
              view.current > 0 ? "text-streak" : "text-paper/45",
            )}
          >
            {view.current > 0 ? tn("streak.count", view.current) : t("streak.startShort")}
          </span>
          <span className="mt-1.5 block font-sans text-detail text-paper/60 first-letter:uppercase">
            {view.current > 0 ? `${view.keptToday ? t("streak.keptShort") : t("streak.notYetShort")} · ` : ""}
            {tn("streak.best", view.best)}
          </span>
        </span>
      </button>
      <WeekStrip strip={view.strip} className={cn("mt-3", layout === "row" && "lg:mt-0 lg:min-w-0 lg:flex-1")} />
      <StreakSheet open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
