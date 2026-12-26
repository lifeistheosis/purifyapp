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
  const words = { from: day.format(arrival.from), to: day.format(arrival.to) };
  // On its card the line may take two, and a day is never parted from its month.
  const whole = (date: string) => date.replace(/ /g, "\u00a0");
  const note = christmasNote(now, arrival);
  return {
    about: t("shop.arrivesAbout", words),
    short: t("shop.arrivesShort", { from: whole(words.from), to: whole(words.to) }),
    christmas: note ? t(christmasNoteKey(note)) : null,
  };
}
