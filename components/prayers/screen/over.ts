"use client";

import { createContext, useContext, type ReactNode } from "react";

import type { Place } from "@/lib/prayers/screenHistory";

/**
 * The prayer is drawn over another page and not in its own (OverPage.tsx): it has no head and no Begin there, it opens when
 * that page's Begin asks, and it waits again when it has closed. Null on a prayer's page.
 */
export type OverThis = {
  /** The prayer's own address. */
  href: string;
};
export const PrayerOver = createContext<OverThis | null>(null);
export const useOverThis = (): OverThis | null => useContext(PrayerOver);

/** A Begin's asking. Apart from the above, so that the tap draws the screen anew and not every word in it. */
export type Asked = {
  /** Where in the prayer it opens. */
  at: Place;
  /** It was open already when the reader came back to this page: it stands there, and does not rise again. */
  still: boolean;
  /** Which asking this is: each opens it once. */
  n: number;
};
export const PrayerAsked = createContext<Asked | null>(null);
export const usePrayerAsked = (): Asked | null => useContext(PrayerAsked);

/** What is said of an open prayer (it is kept in Opened lately, it keeps the week's day), and never of one that only waits. */
export function WhileOpen({ children }: { children: ReactNode }): ReactNode {
  const over = useOverThis();
  const asked = usePrayerAsked();
  return !over || asked ? children : null;
}
