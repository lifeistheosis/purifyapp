"use client";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { cn } from "@/lib/cn";
import type { StripDay } from "@/lib/streak/compute";
import { LivingFlame } from "./LivingFlame";
import { StreakFlame, type FlameState } from "./StreakFlame";
import { dateLocale } from "@/lib/i18n/deviceDates";

const FLAME: Record<StripDay["state"], FlameState> = {
  kept: "lit",
  saved: "ember",
  missed: "out",
  today: "pending",
};

// A day not kept is named by its day alone (2.1, his yes of 2026-12-14 to the
// minimalist batch, 1: no "missed" labels); its empty outline says the rest.
const LABEL: Record<Exclude<StripDay["state"], "missed">, string> = {
  kept: "streak.dayKept",
  saved: "streak.daySaved",
  today: "streak.dayToday",
};

/**
 * The last seven days under the flame: a lit flame for a day kept, an ember
 * for a day a save held, an empty outline for a day not kept, and today's
 * own shape with a small fire in it until it is kept. `catches`: today's flame
 * leaps into it, in the moment the day is kept (StreakSheet.tsx).
 */
export function WeekStrip({ strip, catches = false, className }: { strip: StripDay[]; catches?: boolean; className?: string }) {
  const { t, locale } = useTranslate();
  if (strip.length === 0) return null;
  const weekday = (date: string) => {
    try {
      return new Intl.DateTimeFormat(dateLocale(locale), { weekday: "narrow", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
    } catch {
      return "";
    }
  };
  const longDay = (date: string) => {
    try {
      return new Intl.DateTimeFormat(dateLocale(locale), { weekday: "long", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
    } catch {
      return date;
    }
  };
  return (
    <ol aria-label={t("streak.weekAria")} className={cn("grid grid-cols-7 gap-1", className)}>
      {strip.map((d, i) => {
        const last = i === strip.length - 1;
        return (
          <li
            key={d.date}
            className={cn(
              "flex flex-col items-center gap-1.5 rounded-[14px] py-2",
              last && "bg-[var(--fill)]",
            )}
            aria-label={d.state === "missed" ? longDay(d.date) : t(LABEL[d.state], { day: longDay(d.date) })}
          >
            <span aria-hidden className={cn("font-sans text-caption font-semibold", last ? "text-paper" : "text-paper/50")}>
              {weekday(d.date)}
            </span>
            <span aria-hidden className={cn("flex h-7 items-end", d.state === "missed" && "text-paper")}>
              {last && catches ? <LivingFlame size={24} fire="kept" /> : <StreakFlame size={d.state === "kept" ? 24 : 22} state={FLAME[d.state]} />}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
