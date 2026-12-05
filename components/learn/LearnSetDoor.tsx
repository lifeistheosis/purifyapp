"use client";

// The way from a page to its set (2.0; docs/plans/v2.0/learn-sets.md). At the end of the Creed's
// page, a council's document and a theology page, one quiet row opens the Learn sheet on the sets,
// this one first. A door at the end of what was read, not a pop-up over it (his "it could pop up",
// answered in the plan): it is there when the reader finishes, and breaks no reading. Nothing about
// what a reader reads is kept. Behind SETS_LIVE, on since his yes of 2026-11-30.

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { cn } from "@/lib/cn";
import { setById, SETS_LIVE } from "@/lib/remember/sets";

import { useLearnSheets } from "./LearnSheets";

export function LearnSetDoor({ set: id, className }: { set: string; className?: string }) {
  const { t, tn } = useTranslate();
  const learn = useLearnSheets();
  const set = setById(id);
  if (!SETS_LIVE || !set) return null;
  return (
    <>
      <button
        type="button"
        data-learn-set-door={set.id}
        // The Creed's door is the last stop of 2.0's tour (lib/whatsNew/tour.ts).
        data-tour={set.id === "creed" ? "learn" : undefined}
        onClick={() => learn.offer(set.id)}
        className={cn(
          "tap-press flex min-h-[60px] w-full items-center gap-3 rounded-[14px] bg-paper/[0.05] ps-5 pe-4 py-3 text-start hover:bg-paper/[0.08] motion-safe:transition-colors",
          className,
        )}
      >
        <span className="min-w-0 flex-1">
          <span className="block font-sans text-ui font-semibold text-paper">{t("you.verse.learn")}</span>
          <span className="mt-0.5 block font-sans text-caption text-paper/60">
            <span lang="en" dir="ltr">{set.title}</span>, {tn("learn.setLines", set.lines.length)}
          </span>
        </span>
        <ChevronRight size={15} aria-hidden className="shrink-0 text-paper/60 rtl:-scale-x-100" />
      </button>
      {learn.sheets}
    </>
  );
}
