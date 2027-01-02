"use client";

// The words of what is learned, with their blanks. A blank is a plate as wide as its word, so nothing moves when the word
// comes. Today's card (components/today/RememberCard.tsx) and the practice (./Practise.tsx) set out the same words the same way.

import { Fragment, type CSSProperties } from "react";

import type { BlankedWord } from "@/lib/remember/blanks";

import "@/components/today/learn-card.css";

/** How the words stand: some under their plates (asked); all of them to be read before they are hidden (read); all of them said, the plates gone (said). */
export type WordsStand = "read" | "asked" | "said";

/** The words come and go one just after another, and the last of a long passage waits no longer than this many of them. */
const LAST_STEP = 24;

export function BlankedVerse({
  words,
  shown,
  open,
  blank,
  firsts = false,
  stand = "asked",
  onWord,
}: {
  words: BlankedWord[];
  /** Every blank is shown. */
  shown: boolean;
  /** The blanks a tap showed, one by one. */
  open: readonly number[];
  /** "missing word", for a screen reader. */
  blank: string;
  /** The second step: a word's first letter stands on its plate. */
  firsts?: boolean;
  stand?: WordsStand;
  onWord: (at: number) => void;
}) {
  let nth = 0;
  return words.map((w, i) => {
    const step = w.blank ? ({ "--nth": Math.min(nth++, LAST_STEP) } as CSSProperties) : undefined;
    return (
      <Fragment key={i}>
        {i ? " " : null}
        {w.blank ? (
          <span className="whitespace-nowrap">
            {w.lead}
            {stand !== "asked" || shown || open.includes(i) ? (
              <span key={stand} className="learn-word" data-on={stand} style={step}>
                {/* The first letter that stood on the plate goes on standing there; the rest of its word comes to it. */}
                {firsts && stand === "asked" ? (
                  <>
                    <span className="learn-first">{w.first}</span>
                    {w.word.slice(w.first.length)}
                  </>
                ) : (
                  w.word
                )}
              </span>
            ) : (
              <button type="button" aria-label={firsts ? `${w.first}, ${blank}` : blank} onClick={() => onWord(i)} className="learn-word hit-44" style={step}>
                <span aria-hidden>
                  {firsts ? <span className="learn-first">{w.first}</span> : null}
                  {firsts ? w.word.slice(w.first.length) : w.word}
                </span>
              </button>
            )}
            {w.tail}
          </span>
        ) : (
          <>
            {w.lead}
            {w.word}
            {w.tail}
          </>
        )}
      </Fragment>
    );
  });
}
