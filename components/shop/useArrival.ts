"use client";

import { useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { dateLocale } from "@/lib/i18n/deviceDates";
import { arrivalWindow, christmasNote, christmasNoteKey } from "@/lib/shop/arrival";

/**
 * A piece's arrival in the reader's own dates (lib/shop/arrival.ts; 2.1, suggestions round 7, item 1): "Arrives about
 * Jan 6 to Jan 22" on its page, "Arrives Jan 6 to Jan 22" on its card, and until January 7 whether that is in time for
 * the Nativity, said plainly. The day is read once, on the reader's device.
 */
export function useArrival(dispatchMinDays: number, dispatchMaxDays: number) {
  const { t, locale } = useTranslate();
  const [now] = useState(() => new Date());
  const arrival = arrivalWindow(now, dispatchMinDays, dispatchMaxDays);
  const day = new Intl.DateTimeFormat(dateLocale(locale), { month: "short", day: "numeric", timeZone: "UTC" });
  // A date never breaks in the middle: its own spaces hold, and the line breaks between the two.
  const whole = (date: Date) => day.format(date).replace(/ /g, "\u00a0");
  const words = { from: whole(arrival.from), to: whole(arrival.to) };
  const note = christmasNote(now, arrival);
  return {
    about: t("shop.arrivesAbout", words),
    short: t("shop.arrivesShort", words),
    christmas: note ? t(christmasNoteKey(note)) : null,
  };
}
