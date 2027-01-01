"use client";

import Link from "next/link";
import { useSyncExternalStore, type ComponentProps, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ArtPlate } from "@/components/prayers/ArtPlate";
import { TodayHeading } from "@/components/prayers/TodayHeading";
import { PrayerDoorLink } from "@/components/prayers/screen/PrayerDoorLink";
import { Check } from "@/components/ui/icons/Check";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { cn } from "@/lib/cn";
import { dateLocale } from "@/lib/i18n/deviceDates";
import { dayTimeline, hoursTimeline, litAt, type TimelineSlot } from "@/lib/prayers/dayTimeline";
import { PRAYER_SCREEN } from "@/lib/prayers/screen";
import { PRAYER_EVENT } from "@/lib/prayers/storage";
import { useHour } from "@/lib/prayers/useHour";
import { isKept } from "@/lib/rhythm/marks";

/**
 * The day as a timeline (1.7, the owner's note 16): the Hours, or the whole
 * day's prayers, down one quiet line, the one the clock is in lit.
 *
 * The line is the timeline itself, a hairline with a small round mark at each
 * prayer, not a stripe on a box. The lit prayer's mark is filled, its name is
 * followed by the word for now, and it carries a Begin; the others are a step
 * back, with nothing crossed out and nothing red. A prayer kept today says so
 * quietly, never with a count.
 *
 * The clock is read after mount (lib/prayers/dayTimeline.ts says why): until
 * then nothing is lit and every row reads as it will, so nothing moves when
 * the answer arrives.
 */
function subscribe(cb: () => void): () => void {
  window.addEventListener(PRAYER_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(PRAYER_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** Which of these were kept today, as one string so the snapshot is stable. */
function useKept(ids: string[]): Set<string> {
  const key = ids.join(" ");
  const raw = useSyncExternalStore(
    subscribe,
    () => key.split(" ").filter((id) => isKept(id)).join(" "),
    () => "",
  );
  return new Set(raw ? raw.split(" ") : []);
}

/**
 * `columns`: the website's Today on a computer (2.1, designs-2, his yes of 2026-12-18) sets the parts of the day
 * side by side, five columns, each row its picture, name and minutes, with no second Begin (the page's head has
 * it). `held`: the prayer the head's band holds leaves its column there, so it stands once (the overseer's fix in
 * his yes: Morning prayers in the top band only). `waiting`: the clock is not read yet, so which prayer the band
 * holds is not known; the columns keep their room unseen until it is, and a part the band is about to hold never
 * shows, not even for a moment on load (the overseer's note the same night). Below a computer's width the day
 * reads down one line as before, and nothing waits.
 */
export function DayTimeline({
  variant,
  className,
  columns = false,
  held = null,
  waiting = false,
}: {
  variant: "hours" | "day";
  className?: string;
  columns?: boolean;
  held?: string | null;
  waiting?: boolean;
}) {
  const { t } = useTranslate();
  const at = useHour();
  const now = at === null ? null : litAt(at);

  if (variant === "hours") {
    const slots = hoursTimeline();
    return (
      <Rows slots={slots} lit={(s) => now?.hour === s.id} nowWord={t("prayers.hoursIndex.nowMark")} className={className} />
    );
  }

  const groups = dayTimeline();
  return (
    <div
      data-day-columns-waiting={columns && waiting ? "" : undefined}
      className={cn("space-y-7", columns && "lg:grid lg:auto-cols-fr lg:grid-flow-col lg:gap-x-8 lg:space-y-0", columns && waiting && "lg:invisible", className)}
    >
      {groups.map(({ part, slots }) => {
        const lit = now?.part === part;
        const label = `day-part-${part}`;
        // A part whose one prayer the head holds (the evening, from 17:00) leaves the row on a computer, a
        // heading with nothing under it being no part of the day there; the others share the width.
        const allHeld = columns && held !== null && slots.every((s) => s.id === held);
        return (
          <section key={part} aria-labelledby={label} className={cn(allHeld && "lg:hidden")}>
            <TodayHeading id={label} level={3} className={cn("flex items-baseline gap-2", lit && "text-paper")}>
              {t(`prayers.timeline.part.${part}`)}
              {lit ? <span className="font-normal text-paper/65">{t("prayers.timeline.now")}</span> : null}
            </TodayHeading>
            <Rows slots={slots} lit={(s) => lit && s.id === slots[0].id} quiet={!lit && now !== null} compact={columns} held={columns ? held : null} className="mt-1" />
          </section>
        );
      })}
    </div>
  );
}

/** The lit prayer's Begin. */
const BEGIN = "mt-1 inline-flex min-h-9 shrink-0 items-center gap-1 self-center rounded-pill bg-paper px-3.5 font-sans text-caption font-semibold text-night";

/** A row is one link. With a Begin of its own the two stand side by side, where they stood. */
function Row({ begin, className, ...link }: ComponentProps<typeof Link> & { begin: ReactNode }) {
  if (!begin) return <Link {...link} className={className} />;
  return (
    <div className="flex items-start gap-4">
      <Link {...link} className={cn("min-w-0 flex-1", className as string)} />
      {begin}
    </div>
  );
}

function Rows({
  slots,
  lit,
  nowWord,
  quiet = false,
  compact = false,
  held = null,
  className,
}: {
  slots: TimelineSlot[];
  lit: (slot: TimelineSlot) => boolean;
  /** Said after the lit prayer's name. */
  nowWord?: string;
  /** A part of the day the clock is not in: a step back. */
  quiet?: boolean;
  /** On a computer, a row in a column: no mark, no Begin, no arrow, the name a size down. */
  compact?: boolean;
  /** On a computer, the row the page's head holds: gone from its column there. */
  held?: string | null;
  className?: string;
}) {
  const { t, locale } = useTranslate();
  const kept = useKept(slots.map((s) => s.id));
  const time = new Intl.DateTimeFormat(dateLocale(locale), { hour: "numeric" });

  const beginWords = (
    <>
      {t("today.prayNow.begin")}
      <ChevronRight size={13} className="shrink-0 rtl:-scale-x-100" />
    </>
  );

  // The rows a computer shows, for the line's ends there: the held one has left its column.
  const shown = slots.filter((s) => s.id !== held);
  return (
    <ol className={cn("relative", className)}>
      {slots.map((slot, i) => {
        const on = lit(slot);
        const at = shown.indexOf(slot);
        const meta = [
          slot.hour !== undefined ? t("prayers.timeline.around", { time: time.format(new Date(2000, 0, 1, slot.hour)) }) : null,
          slot.minutes ? t("today.minRead", { count: slot.minutes }) : null,
        ].filter(Boolean);
        return (
          <li key={slot.id} className={cn("relative ps-7", compact && "lg:ps-0", held === slot.id && "lg:hidden")}>
            {/* The line, from the mark above to the mark below; on a computer, among the rows it shows. */}
            <span
              aria-hidden
              className={cn(
                "absolute start-[7px] w-px bg-paper/15",
                i === 0 ? "top-[27px]" : "top-0",
                i === slots.length - 1 ? "h-[27px]" : "bottom-0",
                slots.length === 1 && "hidden",
                held && at >= 0 && [
                  at === 0 ? "lg:top-[27px]" : "lg:top-0",
                  at === shown.length - 1 ? "lg:bottom-auto lg:h-[27px]" : "lg:bottom-0 lg:h-auto",
                  shown.length === 1 ? "lg:hidden" : "lg:block",
                ],
              )}
            />
            <span
              aria-hidden
              className={cn(
                "absolute start-[3px] top-[23px] size-[9px] rounded-full",
                on ? "bg-paper ring-4 ring-paper/15" : "bg-night ring-1 ring-inset ring-paper/40",
                compact && "lg:hidden",
              )}
            />
            <Row
              href={slot.href}
              // The prayer in a screen of its own (2.1, his note 83): Begin opens it here, and the rest of the row its page.
              begin={
                on && PRAYER_SCREEN ? (
                  <PrayerDoorLink
                    href={slot.href}
                    aria-label={`${t("today.prayNow.begin")}: ${t(slot.titleKey)}`}
                    className={cn("hit-44 tap-press", BEGIN, compact && "lg:hidden")}
                  >
                    {beginWords}
                  </PrayerDoorLink>
                ) : null
              }
              aria-current={on ? "time" : undefined}
              // A part of the day the clock is not in steps back in its words alone, as
              // drawn (his pick "Lifted", the photo page's 9, 2026-11-09): its icon in
              // full colour, its name and its "prayed today" at 70 percent of the ink,
              // its small line at the caption share. A faded row took the captions
              // under 4.5:1 on every palette.
              className="press-card flex items-start gap-4 py-3"
            >
              <ArtPlate id={slot.id} size="sm" />
              <span className="flex min-w-0 flex-1 flex-col pt-1">
                <span className="flex flex-wrap items-baseline gap-x-2">
                  <span className={cn("font-heading text-lede font-semibold leading-tight", compact && "lg:text-ui", on ? "text-paper" : quiet ? "text-paper/70" : "text-paper/85")}>
                    {t(slot.titleKey)}
                  </span>
                  {on && nowWord ? <span className="font-sans text-caption font-semibold text-paper/70">{nowWord}</span> : null}
                </span>
                {meta.length ? <span className="mt-1 font-sans text-caption text-paper/55">{meta.join(" · ")}</span> : null}
                {kept.has(slot.id) ? (
                  <span className={cn("mt-1 inline-flex items-center gap-1.5 font-sans text-caption font-semibold", quiet && !on ? "text-paper/70" : "text-paper/80")}>
                    <Check size={13} className="shrink-0" />
                    {t("shop.prayedToday")}
                  </span>
                ) : null}
              </span>
              {on ? (
                PRAYER_SCREEN ? null : <span className={cn(BEGIN, compact && "lg:hidden")}>{beginWords}</span>
              ) : (
                <ChevronRight size={16} className={cn("shrink-0 self-center text-paper/35 rtl:-scale-x-100", compact && "lg:hidden")} />
              )}
            </Row>
          </li>
        );
      })}
    </ol>
  );
}
