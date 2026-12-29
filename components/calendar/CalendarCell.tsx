"use client";

import Link from "next/link";
import { memo, type CSSProperties } from "react";
import type { MonthCell } from "@/lib/calendar/orthodox";
import { Cross } from "@/components/ui/icons/Cross";
import { cellName, nameInSquare, type NameRoom } from "@/lib/calendar/cellName";
import { toneFor, TONE_RGB } from "@/lib/calendar/tone";
import { FAST_META } from "./fastMeta";
import { cn } from "@/lib/cn";
import { useTranslate } from "@/components/i18n/MessagesProvider";

/**
 * `--tone` per liturgical register, built once at module scope.
 *
 * There are only as many distinct values here as there are tones, but this
 * was an inline object literal, so it allocated a fresh style object for all
 * 42 tiles on every render. That also defeats memo, since a new object is a
 * new prop by identity.
 */
const TONE_STYLE: Record<string, CSSProperties> = Object.fromEntries(
 Object.entries(TONE_RGB).map(([tone, rgb]) => [
 tone,
 Object.freeze({ ["--tone" as string]: rgb }) as CSSProperties,
 ]),
);

/**
 * One day in the month grid, a ruled rectangular tile (not a card), in the
 * idiom of a printed wall calendar. Feast days get a rubric-red day number
 * and a small saint icon when one is indexed; ordinary days stay quiet.
 * Today is marked by a single thick gold outline, not a tinted background.
 *
 * Memoized. A date tap changes the outline on exactly two tiles, and without
 * this all 42 re-render. Every prop is now a primitive except `cell`, whose
 * identity is stable for a given month because monthGrid is cached, and
 * `room`, one for the whole month, so the default shallow compare is enough.
 */
function CalendarCellImpl({
 cell,
 href,
 isSelected,
 room,
 replace,
 onClick,
}: {
 cell: MonthCell;
 href: string;
 isSelected: boolean;
 /** The room its name has (useNameRoom.ts). */
 room: NameRoom | null;
 /** Chosen in place, as the phone's days are (PhoneCalendar.tsx, stayInPlace): the address replaced, the page kept. */
 replace?: boolean;
 onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
 const { t } = useTranslate();
 if (!cell.inMonth) {
 return (
 <div
 aria-hidden
 className="aspect-square md:aspect-auto md:min-h-[84px] border-r border-b border-paper/8 bg-paper/[0.012]"
 />
 );
 }

 const tone = toneFor({ hasFeast: cell.hasFeast, fast: cell.fast });
 const meta = FAST_META[cell.fast];
 const FastIcon = meta.Icon;
 const label = cell.headlineName ? nameInSquare(cell.headlineName, room) : null;
 const toneStyle = TONE_STYLE[tone];

 // Square on a phone; on a computer as wide as its column and at least 84px
 // tall. Square with that floor, a 77px column (1032 wide) drew 84px tiles
 // that spilled 7px into the next and stood off the weekday heads (his
 // word, 2026-12-17). lib/ui/__tests__/calendarCellFits.test.ts.
 const baseClasses =
 "group relative aspect-square md:aspect-auto md:min-h-[84px] flex flex-col justify-center md:justify-start p-1.5 overflow-hidden border-r border-b transition-colors duration-150";

 return (
 <Link
 href={href}
 scroll={false}
 replace={replace}
 onClick={onClick}
 // Every tile is a distinct href, and /calendar is a static route, so the
 // default prefetch pulls the whole route including its data for each one:
 // roughly 47 fetches of the page payload for a screen where at most one
 // will be tapped. Same call made twice before for the same reason, both
 // with measurements: MobileChapterStrip (one page view fired 137 requests)
 // and the saints' cards (1,093 on the scroll thread). The month is already
 // on the device, so there is no latency here to hide. The three month-nav
 // links keep their prefetch; three is not a storm.
 prefetch={false}
 style={toneStyle}
 className={cn(
 baseClasses,
 // Today: one thick ring in the day's own liturgical tone, no tinted
 // background. The ring used to be outline-gold/65, the same neutral for
 // every day of the year, which threw away the one thing the cell already
 // knows. --tone is set on this element just above. A pool of the tone lay
 // in the square too, until 2.1 ("No spotlight, no glow").
 cell.isToday &&
 "outline outline-2 outline-offset-[-2px] outline-[rgb(var(--tone)/0.7)] z-[1]",
 // Selected (but not today): paper outline
 !cell.isToday &&
 isSelected &&
 "outline outline-2 outline-offset-[-2px] outline-paper/55 bg-paper/[0.05] z-[1]",
 // Default state, including hover
 !cell.isToday &&
 !isSelected &&
 (cell.hasFeast
 ? "border-paper/14 bg-paper/[0.045] hover:bg-paper/[0.075]"
 : "border-paper/8 bg-paper/[0.02] hover:bg-paper/[0.05]"),
 )}
 >
 <div className="flex flex-col items-center gap-0.5 md:flex-row md:items-start md:justify-between md:gap-1">
 {/* Today's date, on a day with no feast, is set in the page's own ink,
 as the phone's calendar sets it (PhoneCalendar.tsx); the ring
 carries the day's tone. In the tone itself it fell under 4.5:1
 wherever the tone sat near the page (2026-11-13, the final check):
 an ordinary day's muted tone at 3.2 to 3.9 on Light and the light
 looks, a fast-free day's green at 3.8 to 4.4 on six of them, and a
 fast day's crimson at 3.3 to 3.6 on every dark palette. The ink holds
 4.5:1 on every palette and look, whatever the day. A feast keeps its
 rubric. */}
 <span
 className={cn(
 "font-sans font-medium tabular-nums text-ui md:text-body leading-none",
 cell.hasFeast ? "rubric" : cell.isToday ? "text-paper" : "text-paper/85",
 )}
 >
 {cell.day}
 </span>
 {/* Markers cluster in the top-right: feast Cross + fast icon, side
 by side. Keeping them out of the bottom corner means the feast
 name below can use the full width without colliding. */}
 <span className="flex items-center gap-1 shrink-0">
 {FastIcon && (
 <span
 aria-hidden
 className="opacity-80 leading-none"
 style={{ color: `rgb(${meta.rgb})` }}
 >
 <FastIcon size={11} />
 </span>
 )}
 {cell.hasFeast && (
 // --color-festal, real liturgical gold, deliberately NOT --color-gold:
 // that token is a near-white grey in this scheme and a feast mark drawn
 // in it stops reading as gold at all.
 <Cross
 size={12}
 className="text-festal md:mt-[1px]"
 aria-label={t("calendar.feastAria")}
 />
 )}
 </span>
 </div>

 {label && (
 // English in every language: read from the left, and in an Arabic page set to the right, under its number. A
 // reader who hears the page hears a cut name whole.
 <span
 data-day-name
 lang="en"
 dir="ltr"
 className={cn(
 "mt-auto font-sans text-eyebrow leading-[1.25] hidden md:line-clamp-3 rtl:text-end",
 "[overflow-wrap:anywhere] hyphens-manual",
 cell.hasFeast ? "rubric opacity-90 [html[data-reading-mode=parchment][data-look]_&]:opacity-100 [html[data-reading-mode=cappadocian]_&]:opacity-100" : "text-paper/60",
 )}
 >
 {label.whole ? (
 label.text
 ) : (
 <>
 <span aria-hidden>{label.text}</span>
 <span className="sr-only">{cellName(cell.headlineName!)}</span>
 </>
 )}
 </span>
 )}
 </Link>
 );
}

export const CalendarCell = memo(CalendarCellImpl);
