"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

/**
 * Shows the row of the visitor's own day, of the two or three the page carries (lib/marketing/frontDays.ts). The script
 * after it (ownDayPrepaint) has done this already on a page that was just loaded, before it was painted; this does it
 * for a page reached from another. Which row shows is in app/globals.css, [data-own-day].
 */
export function OwnDay({ days, children }: { days: readonly string[]; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const list = days.join(" ");
  useLayoutEffect(() => {
    const now = new Date();
    const two = (n: number) => String(n).padStart(2, "0");
    const at = list.split(" ").indexOf(`${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`);
    box.current?.setAttribute("data-own-day", String(Math.max(0, at)));
  }, [list]);
  return (
    <div ref={box} data-own-day="0" suppressHydrationWarning>
      {children}
    </div>
  );
}
