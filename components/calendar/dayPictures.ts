import { getImageProps } from "next/image";

import { commemorationsOn, dayReadings, readingsOptionsFor, shiftForStyle } from "@/lib/calendar/orthodox";
import { writerOf } from "@/lib/calendar/readingWriters";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";

/**
 * A day's pictures, asked for before the day is chosen (his word, 2026-12-17: "can we optimize the switching
 * between days on the calendar?").
 *
 * On the website each picture in the chosen day's panel comes through the image optimizer, a round trip of about
 * 0.2s (up to 0.4s for one not yet made since the last deploy), so a day chosen showed its words at once and its
 * icons a moment later, each arriving in its empty frame. Here the pictures of a day the pointer rests on (the
 * computer's month, CalendarGrid.tsx) and of the days either side of the chosen one (PhoneCalendar.tsx) are asked
 * for ahead, as the panel will ask for them: the same files at the same sizes, so the browser has them when the day
 * is drawn. The apps carry their pictures in the bundle, so nothing is asked for there.
 */

/** The day's first saint, drawn larger on a computer (PhoneCalendar.tsx, CommemorationItem). */
export const FIRST_SAINT_SIZES = "(min-width: 1024px) 72px, 42px";
/** Every other picture in the day's lists: a saint's, a reading's writer's. */
export const ROW_PICTURE_SIZES = "42px";

type CalStyle = "new" | "old";

/** The pictures the day's panel draws, in its order, each with the sizes it is drawn at. */
export function dayPictures(iso: string, style: CalStyle): { src: string; sizes: string }[] {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return [];
  // As CalendarClient.tsx reads a chosen day: noon UTC, so no zone moves it.
  const day = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12));
  if (Number.isNaN(day.getTime())) return [];
  const out: { src: string; sizes: string }[] = [];
  commemorationsOn(shiftForStyle(day, style)).forEach((c, i) => {
    const src = c.saint?.iconUrl;
    if (src) out.push({ src, sizes: i === 0 ? FIRST_SAINT_SIZES : ROW_PICTURE_SIZES });
  });
  const appointed = dayReadings(day, readingsOptionsFor(style));
  for (const r of [...appointed.readings, ...appointed.ordinary, ...appointed.commemoration]) {
    const src = writerOf(r.book)?.iconUrl;
    if (src) out.push({ src, sizes: ROW_PICTURE_SIZES });
  }
  return out;
}

const asked = new Set<string>();

/** Ask for a day's pictures once, on the website, as the panel's own images would. */
export function preloadDayPictures(iso: string, style: CalStyle): void {
  if (IS_STATIC_EXPORT || typeof window === "undefined") return;
  const key = `${style}:${iso}`;
  if (asked.has(key)) return;
  asked.add(key);
  for (const { src, sizes } of dayPictures(iso, style)) {
    const { props } = getImageProps({ src, alt: "", fill: true, sizes });
    const img = new window.Image();
    img.decoding = "async";
    if (props.sizes) img.sizes = props.sizes;
    if (props.srcSet) img.srcset = props.srcSet;
    img.src = props.src;
  }
}

/** The ISO day `days` away from `iso`. */
export function isoShift(iso: string, days: number): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return iso;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + days, 12));
  return d.toISOString().slice(0, 10);
}
