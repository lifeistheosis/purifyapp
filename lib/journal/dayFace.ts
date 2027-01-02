// Who stands for a day in the journal (update notes, N13): the same saint or feast Today shows on it, by Today's own rule
// (lib/today/firstScreen.ts), so one day never has two faces in the app. Where the app has no icon of anyone kept that day
// there is no picture, and the day's number stands in its place (components/journal/DayPlate.tsx).
//
// Pure: the day, the reader's calendar and the device are handed in.

import type { ChurchDay } from "@/lib/calendar/churchDay";
import { commemorationsOn, type CalStyle, type FastingStatus, type PaschaReckoning } from "@/lib/calendar/orthodox";
import { plainPictureUrl } from "@/lib/media/streamed";
import { firstFeast, firstSaint } from "@/lib/today/firstScreen";
import { ICON_FOCUS, saintPicture, type SaintPicture } from "@/lib/today/saintFaces";

import { churchDayLine } from "./churchDay";

/** What of a day its face is known by: the day, and whom the Church keeps on it. */
export type DayKept = Pick<ChurchDay, "today" | "headline" | "commemorations">;

export type DayFace = {
  picture: SaintPicture | null;
  /** Whom the day is of, in the order they are said: a feast before the saint who stands for it, and he before the day's others. */
  names: string[];
};

/** How far down a great feast's icon its middle is, for an upright frame: the two with a dark headroom begin lower. */
const FEAST_FOCUS: Readonly<Record<string, number>> = { "nativity-of-christ": 36, pentecost: 40, pascha: 62, dormition: 62 };

/**
 * `large`: the picture stands at the page's head, where his portrait is worth asking the website for. In the small plate of a
 * day gone by it is the icon the app carries, so a long journal asks for nothing and is whole with no signal.
 */
export function dayFace(kept: DayKept, style: CalStyle, reckoning: PaschaReckoning, native: boolean, large = false): DayFace {
  // Today's two rules read these three things of a day and nothing else of it.
  const day = kept as ChurchDay;
  const first = day.headline?.name;
  const feast = firstFeast(day, style, reckoning);
  if (feast) {
    const src = feast.picture?.src;
    return { picture: src ? { kind: "icon", src: plainPictureUrl(src, native), focusY: FEAST_FOCUS[feast.key] ?? 40 } : null, names: [feast.name] };
  }
  const row = firstSaint(day, style, reckoning);
  if (!row) return { picture: null, names: first ? [first] : [] };
  const names = [row.above, row.name, row.also].filter((n): n is string => !!n);
  if (row.icon) return { picture: { kind: "icon", src: plainPictureUrl(row.icon, native), focusY: ICON_FOCUS }, names };
  const carried = row.saint?.iconUrl;
  if (!large && carried) return { picture: { kind: "icon", src: carried, focusY: ICON_FOCUS }, names };
  return { picture: saintPicture(row.saint, native), names };
}

/** A day something was written on: its face, and its fast where it kept one. */
export type PastDay = DayFace & { date: Date; fast: FastingStatus | null };

/**
 * A day gone by, from its key ("2026-11-08", lib/journal/feed.ts). Its date is the day itself at noon in UTC, as the calendar
 * reads every day: said and counted in UTC, it is the same day wherever the reader is. Only whom the day keeps and its fast
 * are worked out, not its readings, so a year of days costs little.
 */
export function pastDay(key: string, style: CalStyle, reckoning: PaschaReckoning, native: boolean): PastDay | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return null;
  const date = new Date(`${key}T12:00:00Z`);
  const commemorations = commemorationsOn(date, style);
  const headline = commemorations.find((c) => c.kind === "feast") ?? commemorations[0];
  return { ...dayFace({ today: date, headline, commemorations }, style, reckoning, native), date, fast: churchDayLine(date, style, reckoning).fast };
}
