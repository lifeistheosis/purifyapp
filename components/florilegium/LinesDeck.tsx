"use client";

// The first thing on the Florilegium's first page: the reader's own lines, a card each, to be gone through with a thumb
// (update notes, N12). The page opened on a list of names; what was gathered was two taps away. The first card is the line
// Today shows that day (lib/florilegium/deck.ts).
//
// A tap opens the line whole, with all that can be done with it. Sharing it is on the card, as on Today.

import { useMemo, useRef } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useFolds } from "@/components/theology/useFolds";
import { Share } from "@/components/ui/icons/Share";
import { cn } from "@/lib/cn";
import type { DeckLine } from "@/lib/florilegium/deck";
import { linePicture } from "@/lib/florilegium/pictures";
import { useRowsNow } from "@/lib/ui/useRowsNow";

import { LineBand, overPicture, sourceOf } from "./LineBand";

/** The most lines a card's words take before they fold: the cards share one height, and the first two covers under them stay on the screen. */
const FOLD = 8;

export function LinesDeck({ lines, native, onOpen, onShare }: { lines: readonly DeckLine[]; native: boolean; onOpen: (line: DeckLine) => void; onShare: (line: DeckLine) => void }) {
  const { t } = useTranslate();
  const root = useRef<HTMLUListElement>(null);
  // The cards share one height, so all their words are there at once; the faces a phone does not show yet come after the page.
  const faces = useRowsNow(lines.length, 2);
  const key = useMemo(() => lines.map((l) => l.item.id).join(" "), [lines]);
  useFolds(root, key);
  if (lines.length === 0) return null;
  const one = lines.length === 1;
  return (
    <ul
      ref={root}
      data-florilegium-deck={lines.length}
      className={cn("no-scrollbar -mx-5 flex items-stretch gap-3 px-5 md:-mx-8 md:px-8", !one && "snap-x snap-mandatory scroll-px-5 overflow-x-auto overscroll-x-contain md:scroll-px-8")}
    >
      {lines.map((line, i) => (
        <li key={line.item.id} className={cn("flex shrink-0 snap-start", one ? "w-full max-w-[520px]" : "w-[min(calc(100%-28px),400px)]")}>
          <article data-deck-line={line.item.kind} className="ui-card today-band relative isolate grid w-full grid-cols-1 p-0">
            <button
              type="button"
              aria-haspopup="dialog"
              aria-label={sourceOf(line.item).name}
              onClick={() => onOpen(line)}
              data-deck-open=""
              className="today-band-link absolute inset-0 z-[1] rounded-[22px]"
            />
            <LineBand
              item={line.item}
              picture={linePicture(line.item, native)}
              fold={FOLD}
              faceLater={i >= faces}
              eyebrow={
                line.today ? (
                  t("nav.today")
                ) : (
                  <span dir="auto" className="line-clamp-2" data-mock-allow="cut" data-mock-why="a reader's own name for a gathering, after two lines">
                    {line.florilegium.title}
                  </span>
                )
              }
              tools={(over) => (
                <button
                  type="button"
                  aria-haspopup="dialog"
                  aria-label={t("today.verse.shareAsPicture")}
                  onClick={() => onShare(line)}
                  data-deck-share=""
                  {...overPicture(over)}
                  className="ui-icon tap-press relative z-[2]"
                >
                  <Share size={20} />
                </button>
              )}
            />
          </article>
        </li>
      ))}
    </ul>
  );
}
