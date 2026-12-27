"use client";

import { useLayoutEffect, useState, type RefObject } from "react";

import type { NameRoom } from "@/lib/calendar/cellName";

/** How wide the browser draws a line in `font`: each asked once. */
function widthIn(font: string): NameRoom["width"] {
  const pen = document.createElement("canvas").getContext("2d");
  if (pen) pen.font = font;
  const asked = new Map<string, number>();
  return (line) => {
    let width = asked.get(line);
    if (width === undefined) asked.set(line, (width = pen?.measureText(line).width ?? 0));
    return width;
  };
}

/**
 * The room a square of the month gives its day's name, by which the name is laid out (lib/calendar/cellName.ts,
 * nameInSquare). The names under `month` are asked for it before the month is first painted, when its width changes,
 * and again once the type itself has come. Null where no name is drawn, as on a phone.
 */
export function useNameRoom(month: RefObject<HTMLElement | null>): NameRoom | null {
  const [room, setRoom] = useState<NameRoom | null>(null);
  useLayoutEffect(() => {
    const el = month.current;
    if (!el) return;
    let type = "";
    let width: NameRoom["width"] | null = null;
    let known = 0;
    const ask = () => {
      const styles = [...el.querySelectorAll("[data-day-name]")].map((name) => getComputedStyle(name));
      // The width as laid out, which a page still moving into its place does not change. The seven columns differ by a
      // sixty-fourth of a pixel, so the narrowest speaks for all.
      const px = Math.min(...styles.map((style) => parseFloat(style.width)));
      if (!styles.length || !px) return;
      const { fontStyle, fontWeight, fontSize, fontFamily } = styles[0];
      const font = `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`;
      if (width && font === type && px === known) return;
      if (!width || font !== type) width = widthIn(font);
      type = font;
      known = px;
      setRoom({ px, width });
    };
    ask();
    const watch = new ResizeObserver(ask);
    watch.observe(el);
    const typeCame = () => {
      width = null;
      ask();
    };
    document.fonts?.addEventListener("loadingdone", typeCame);
    return () => {
      watch.disconnect();
      document.fonts?.removeEventListener("loadingdone", typeCame);
    };
  }, [month]);
  return room;
}
