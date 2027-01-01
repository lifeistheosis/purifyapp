// What stands here in place of the app around the streak: the count, the hour, the way to other pages, and the sheet's drag.
// make.mjs gives each of these to the app's own components (components/streak/) under the names they ask for.
import { useLayoutEffect, useRef, useState, useSyncExternalStore, type ComponentProps } from "react";

import { interpolate, resolvePluralKey } from "@/lib/i18n/plural";
import type { StreakView } from "@/lib/streak/useStreak";
import words from "virtual:words";

/** The day that is shown: January 2, 2027, St. Seraphim of Sarov. */
const DAY = "2027-01-02";

export type Stage = {
  days: number;
  kept: boolean;
  evening: boolean;
  /** The sheet is open. */
  open: boolean;
  /** Each play of a movement is a new take: the bar and the sheet are drawn anew. */
  take: number;
  /** A sheet that was open before this take does not rise again. */
  rises: boolean;
};
let stage: Stage = { days: 5, kept: true, evening: false, open: true, take: 0, rises: false };
/** Where the moment a day is kept has still to be seen (lib/streak/moment.ts). */
const due = { bar: false, sheet: false };
const heard = new Set<() => void>();
const listen = (f: () => void) => {
  heard.add(f);
  return () => void heard.delete(f);
};
export const getStage = () => stage;
export const useStage = () => useSyncExternalStore(listen, getStage, getStage);
export function setStage(next: Partial<Stage>, moment = false) {
  if (next.take !== undefined) due.bar = due.sheet = moment;
  stage = { ...stage, ...next };
  heard.forEach((f) => f());
}

// lib/streak/useStreak
const back = (d: number) => new Date(Date.parse(`${DAY}T12:00:00Z`) - d * 86_400_000).toISOString().slice(0, 10);
export function useStreak(): StreakView {
  const { days, kept, evening } = useStage();
  const before = kept ? days - 1 : days;
  return {
    ready: true,
    signedIn: true,
    saved: false,
    current: days,
    best: Math.max(days, 23),
    keptToday: kept,
    atRisk: !kept && evening,
    strip: [6, 5, 4, 3, 2, 1, 0].map((d) => ({ date: back(d), state: d === 0 ? (kept ? "kept" : "today") : d <= before ? "kept" : "missed" })),
  };
}

// lib/streak/moment
export const momentDue = (place: "bar" | "sheet") => due[place];
export const momentSeen = (place: "bar" | "sheet") => void (due[place] = false);

/** How long the sheet waits before the moment begins: in the app, until it has risen. Where it stands already, one breath. */
export const RISES = { valueOf: () => (stage.rises ? 420 : 160) };

/** The bar's own `open`, kept from one take to the next (components/streak/TopBarStreak.tsx). */
export const useStageOpen = () => [useStage().open, (open: boolean) => setStage({ open, rises: true })] as const;

// lib/prayers/ruleForHour, lib/rhythm/dayKey
export const ruleIdForHour = () => (stage.evening ? "evening" : "morning");
export const todayKey = () => `${DAY}#${stage.take}`;

// The day's next thing (components/streak/StreakSheet.tsx, useNext): the prayer, and after it the Gospel.
export const useKeptToday = () => (rule: string) => rule !== "readings" && stage.kept;
export const useChurchDay = () => ({ today: new Date(`${DAY}T12:00:00Z`), headlineSaint: null });
export const READINGS_RULE = "readings";
export const dayWalk = () => [{}];
export const firstReadings = () => [{ kind: "gospel" }];
export const hrefOf = () => "#";
export const leadsOn = () => false;
export const goToReading = () => {};
export const startReadingsFlow = () => {};
export const ymdOf = () => DAY;
export const OPEN_STORY = "open-story";
export const storyOf = () => null;
export const useStoryRead = () => [false, () => {}] as const;
export const readLastRead = () => null;

// next/navigation, next/link. The prayer's own button plays the movement that the prayer would: page.tsx gives it `prayed`.
export const usePathname = () => "/";
export const useRouter = () => ({ push: () => {} });
export const onward: { prayed: () => void } = { prayed: () => {} };
export default function Link({ href, onClick, ...rest }: ComponentProps<"a">) {
  return (
    <a
      href={href}
      onClick={(e) => {
        e.preventDefault();
        if (stage.kept) onClick?.(e);
        else onward.prayed();
      }}
      {...rest}
    />
  );
}

// components/i18n/MessagesProvider, with the app's own English
const t = (key: string, put?: Record<string, string | number>) => interpolate(words[key] ?? key, put);
const tn = (key: string, count: number, put?: Record<string, string | number>) => interpolate(resolvePluralKey(words, key, count, "en"), { ...put, count });
export const useTranslate = () => ({ locale: "en" as const, t, tn });

// lib/ui/motion: the one switch, on <html>
export const useReducedMotion = () => useSyncExternalStore(listen, () => document.documentElement.dataset.motion === "reduce");
export const heardMotion = () => heard.forEach((f) => f());

// lib/ui/useDraggableSheet: it rises and leaves as the app's does (440 and 300 ms, the same curve), and cannot be dragged here.
export function useDraggableSheet({ open, reduced }: { open: boolean; reduced: boolean }) {
  const [mounted, setMounted] = useState(open);
  const panelRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLButtonElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  if (open && !mounted) setMounted(true);
  useLayoutEffect(() => {
    const panel = panelRef.current;
    const scrim = scrimRef.current;
    if (!panel || !scrim) return;
    const down = { transform: "translateY(100%)" };
    const up = { transform: "translateY(0)" };
    if (open) {
      scrim.style.opacity = "1";
      if (!stage.rises || reduced) return;
      const time = { duration: 440, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };
      panel.animate([down, up], time);
      scrim.animate([{ opacity: 0 }, { opacity: 1 }], time);
      return;
    }
    const time = { duration: reduced ? 1 : 300, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" as const };
    panel.animate([up, down], time);
    scrim.animate([{ opacity: 1 }, { opacity: 0 }], time).finished.then(() => setMounted(false), () => {});
  }, [open, reduced, mounted]);
  return { mounted, panelRef, scrimRef, bodyRef, grab: {} };
}
export const useVisibleFrame = () => null;
export const useAndroidBack = () => {};
export const isNativeClient = () => true;
export const lockBodyScroll = () => {};
export const unlockBodyScroll = () => {};
