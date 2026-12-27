"use client";

import { useRef } from "react";

import type { MonthCell } from "@/lib/calendar/orthodox";
import { Cross } from "@/components/ui/icons/Cross";
import { Drop } from "@/components/ui/icons/Drop";
import { FishSimple } from "@/components/ui/icons/FishSimple";
import { NoMeals } from "@/components/ui/icons/NoMeals";
import { Restaurant } from "@/components/ui/icons/Restaurant";
import { CalendarCell } from "./CalendarCell";
import { preloadDayPictures } from "./dayPictures";
import { FAST_META } from "./fastMeta";
import { useNameRoom } from "./useNameRoom";
import type { FastKind } from "@/lib/calendar/orthodox";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { dateLocale } from "@/lib/i18n/deviceDates";

/** The fasting registers the legend explains, in the order a reader meets
 * them through the year. Icons and hues come from FAST_META; only the order
 * and the label keys live here. The phone's month (PhoneCalendar.tsx) reads
 * the same list. */
export const LEGEND: { kind: FastKind; Icon: typeof NoMeals; labelKey: string }[] = [
  { kind: "strict", Icon: NoMeals, labelKey: "calendar.fastShort.strict" },
  { kind: "wine-oil", Icon: Drop, labelKey: "calendar.fastShort.wine-oil" },
  { kind: "fish", Icon: FishSimple, labelKey: "calendar.fastShort.fish" },
  { kind: "fast-free", Icon: Restaurant, labelKey: "calendar.fastShort.fast-free" },
];

/** Sunday-first short weekday names in the active locale (Jan 2023
 * started on a Sunday, so day 1+i gives Sun..Sat).
 *
 * Cached per locale at module scope. This used to run inside the JSX on every
 * render, and constructing an Intl.DateTimeFormat is one of the more
 * expensive things a render body can do; the seven Date allocations beside it
 * were the cheap part. A reader has at most a handful of locales in a
 * session, so the map never grows. */
const WEEKDAY_CACHE = new Map<string, string[]>();

export function weekdayNames(locale: string): string[] {
  const hit = WEEKDAY_CACHE.get(locale);
  if (hit) return hit;
  const fmt = new Intl.DateTimeFormat(dateLocale(locale), { weekday: "short", timeZone: "UTC" });
  const names = Array.from({ length: 7 }, (_, i) =>
    fmt.format(new Date(Date.UTC(2023, 0, 1 + i))),
  );
  WEEKDAY_CACHE.set(locale, names);
  return names;
}

/**
 * The illuminated month grid: a header of weekday names, 42 day-tiles, and a
 * legend keyed by the bespoke icons. Client so the weekday header and
 * legend follow the active locale (native switches included).
 */
export function CalendarGrid({
  grid,
  year,
  month,
  selectedIso,
  style,
  inPlace,
}: {
  grid: MonthCell[];
  year: number;
  month: number;
  /** `YYYY-MM-DD`. A string, not a Date, so the selection compare is one
   * string equality instead of three getUTC* calls per cell, and so nothing
   * has to revive a Date on the client. */
  selectedIso: string;
  style: "new" | "old";
  /** A day chosen without leaving the page (PhoneCalendar.tsx's chooseDayHere: the day's panel moves alone). */
  inPlace?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
  const { locale, t } = useTranslate();
  const days = useRef<HTMLDivElement>(null);
  const room = useNameRoom(days);
  const mm = String(month + 1).padStart(2, "0");
  const styleQS = style === "old" ? "&style=old" : "";

  // A day the pointer rests on, or the keyboard reaches, has its pictures asked for, so they are there when it is
  // chosen (dayPictures.ts; the website alone). One listener for the month, so the tiles stay as they were.
  const askAhead = (e: React.SyntheticEvent) => {
    const href = (e.target as Element | null)?.closest?.("a[href]")?.getAttribute("href");
    const iso = href?.match(/[?&]d=(\d{4}-\d{2}-\d{2})/)?.[1];
    if (iso) preloadDayPictures(iso, style);
  };

  // monthGrid always returns 6 weeks (42 cells); a 30-day month that starts
  // early needs only 5, leaving a blank trailing row. Drop any trailing
  // week whose cells are all out-of-month so the grid fits with no empty row.
  let cells = grid;
  while (cells.length > 7 && cells.slice(-7).every((c) => !c.inMonth)) {
    cells = cells.slice(0, -7);
  }

  return (
    <div>
      <div className="grid grid-cols-7 border-t border-l border-paper/12">
        {/* These names come from Intl, not from our message files, so their
            length is not something translation can control. At 360px a column
            is 44.7px, and the 1.8px tracking alone adds 10.8px to a six-letter
            name: Polish "NIEDZ." overflowed into its neighbour. The tracking is
            an eyebrow flourish that costs more than it earns at this width, so
            it starts at the sm breakpoint. min-w-0 lets the grid child actually
            shrink, and truncate is the backstop for ar, ur and ne, which are
            long on glyph width alone and take no benefit from uppercase. */}
        {weekdayNames(locale).map((d) => (
          <div
            key={d}
            className="min-w-0 truncate border-r border-b border-paper/8 py-1.5 font-sans text-caption font-semibold tracking-normal text-gold/70 text-center"
          >
            {d}
          </div>
        ))}
      </div>

      <div ref={days} data-mock-allow="stripe" data-mock-why="the month grid's lines" className="grid grid-cols-7 border-l border-paper/12" onPointerOver={askAhead} onFocus={askAhead}>
        {cells.map((cell) => {
          const isSelected = cell.inMonth && cell.iso === selectedIso;
          return (
            <CalendarCell
              key={cell.iso}
              cell={cell}
              isSelected={isSelected}
              room={room}
              href={`/calendar?m=${year}-${mm}&d=${cell.iso}${styleQS}`}
              replace={Boolean(inPlace)}
              onClick={inPlace}
            />
          );
        })}
      </div>

      {/* Legend. The house panel idiom, a full hairline and a faint fill, the
          same one components/account/security/* uses; it was a second black
          card painted on a black section, which left an 8%-white outline as
          the only thing describing it. Each chip colours its icon AND its
          label together through currentColor.

          The five hues come from FAST_META, which is what the tiles and the
          badges read, rather than being hand-typed here a second time. They
          were duplicated, and the duplicate had already drifted. */}
      <div className="mt-6 rounded-xl border border-paper/12 bg-paper/[0.03] px-4 py-3">
        <div className="flex flex-wrap gap-x-5 gap-y-2.5 font-sans text-caption">
          <span className="inline-flex items-center gap-1.5 text-festal">
            <Cross size={14} />
            {t("calendar.legend.majorFeast")}
          </span>
          {LEGEND.map(({ kind, Icon, labelKey }) => (
            <span
              key={kind}
              className="fast-words inline-flex items-center gap-1.5"
              style={{ "--fast-tone": FAST_META[kind].rgb } as React.CSSProperties}
            >
              <Icon size={14} style={{ color: `rgb(${FAST_META[kind].rgb})` }} />
              {t(labelKey)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
