"use client";

import { useLayoutEffect, useRef } from "react";

import { onPhoneLetters } from "@/lib/ui/phoneLetters";

/** Beside the button a name keeps at least this size (px); one that can not takes a line of its own. */
const BESIDE_MIN = 18;
/** No name is drawn smaller than this. */
const LEAST = 12;
/** The supporter's mark after the name, with its space (ReaderIdentity.tsx). */
const MARK = 25;

/**
 * Keeps a name's longest word whole. A handle can stand where a name does
 * (lib/profile/readerName.ts), one word of up to 24 letters, and at the full
 * size a phone broke it in the middle.
 *
 * A name whose words have room is not touched. Else the name is set as large
 * as its longest word has room for; and one that would be too small beside the
 * button stands under the picture, on a line of its own: the row carries
 * `data-own-line`, and its classes do the rest.
 *
 * Measured before the paint, so the full size is never seen first, and again
 * when the row's width, the letters or the phone's letter size change.
 */
export function useNameFits(name: string, mark: boolean, on: boolean) {
  const row = useRef<HTMLSpanElement>(null);
  const beside = useRef<HTMLSpanElement>(null);
  const word = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const line = row.current;
    const column = beside.current;
    const el = word.current;
    if (!on || !line || !column || !el) return;
    let width = -1;
    const fit = () => {
      width = line.clientWidth;
      delete line.dataset.ownLine;
      el.style.fontSize = "";
      el.style.width = "min-content";
      const need = el.offsetWidth + 1;
      el.style.width = "";
      let room = Math.floor(column.getBoundingClientRect().width);
      if (!room || need <= room) return;
      const full = parseFloat(getComputedStyle(el).fontSize);
      // A phone's larger letters (Android) multiply every size once more, the one set below too.
      el.style.fontSize = "100px";
      const phone = parseFloat(getComputedStyle(el).fontSize) / 100;
      const sized = () => Math.min(full, (full * (room - (mark ? MARK : 0))) / need);
      if (sized() < BESIDE_MIN) {
        line.dataset.ownLine = "";
        room = Math.floor(line.getBoundingClientRect().width);
      }
      el.style.fontSize = `${Math.max(LEAST, Math.floor(sized() * 10) / 10) / phone}px`;
    };
    fit();
    let gone = false;
    void document.fonts?.ready.then(() => {
      if (!gone) fit();
    });
    const watch = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => line.clientWidth !== width && fit());
    watch?.observe(line);
    const deaf = onPhoneLetters(fit);
    return () => {
      deaf();
      gone = true;
      watch?.disconnect();
    };
  }, [name, mark, on]);

  return { row, beside, word };
}
