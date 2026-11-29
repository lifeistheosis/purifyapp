"use client";

import { Fragment } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import type { Token } from "@/lib/bible/load";
import { greekOccurrences, type WordHover } from "@/lib/bible/wordAlign";
import { cn } from "@/lib/cn";

/**
 * The Greek beside a verse, when Interlinear is on: its words, each with a
 * Strong's number a button that opens the word's card, lit with the English
 * it renders while either is pointed at. Taken out of VerseRow (2.0) so the
 * World English Bible's verses draw the same line (components/bible/WebVerse.tsx);
 * its markup is VerseRow's as it was.
 */
export function GreekLine({
  label,
  text,
  tokens,
  hover,
  onHover,
  onOpen,
}: {
  /** The number before it: the verse's, or the Greek's own place where it is numbered otherwise ("50:3"). */
  label: number | string;
  /** The verse as running text, drawn when it has no words of its own. */
  text?: string;
  tokens?: readonly Token[];
  hover: WordHover;
  onHover: (hover: WordHover) => void;
  onOpen: (index: number, el: HTMLElement) => void;
}) {
  const { t } = useTranslate();
  const occurrences = tokens ? greekOccurrences(tokens) : [];
  return (
    <p
      lang="grc"
      dir="ltr"
      style={{ fontFamily: "var(--font-greek), serif" }}
      className="indent-0 min-w-0 text-paper/85"
    >
      <sup className="font-sans text-eyebrow font-medium text-paper/55 tracking-[0.05em] me-1.5 align-super">
        {label}
      </sup>
      {tokens?.length
        ? tokens.map((tk, i) => {
            // Tokens with a Strong's number become clickable buttons.
            // Plain punctuation / unmatched LXX words render as text.
            const clickable = !!tk.s;
            const isWord = /\p{L}/u.test(tk.w);
            const needsSpaceBefore = i > 0 && isWord;
            // This Greek token is "matched" when it shares the hovered
            // Strong's number AND occurrence index, set either by its
            // own hover or by hovering the corresponding English word
            // (bidirectional link). Repeated words (e.g. ἐγέννησεν)
            // light only the matching occurrence, never all at once.
            const gMatched = !!hover && !!tk.s && tk.s === hover.s && (occurrences[i] ?? 0) === hover.occ;
            return (
              <Fragment key={i}>
                {needsSpaceBefore ? " " : ""}
                {clickable ? (
                  <button
                    type="button"
                    // A word in the verse's own line, as a link in a sentence is: the
                    // 44px rule's own exception, named (the store pictures' run, 2026-11-12).
                    data-mock-allow="target"
                    data-mock-why="a word in the verse's own line"
                    onClick={(e) => onOpen(i, e.currentTarget)}
                    onMouseEnter={() => onHover(tk.s ? { s: tk.s, occ: occurrences[i] ?? 0 } : null)}
                    onMouseLeave={() => onHover(null)}
                    onFocus={() => onHover(tk.s ? { s: tk.s, occ: occurrences[i] ?? 0 } : null)}
                    onBlur={() => onHover(null)}
                    className={cn(
                      "font-[inherit] inline border-b border-dotted transition-colors duration-150 cursor-pointer text-left rounded-[3px]",
                      gMatched
                        // text-paper, not text-white: the token follows the palette, so the
                        // matched word stays legible on the light ground too.
                        ? "border-transparent text-paper px-[1px]"
                        : "border-paper/25 hover:border-paper/70 hover:text-paper",
                    )}
                    style={
                      gMatched
                        ? {
                            backgroundColor: "rgba(183,176,163,0.45)",
                            boxShadow: "0 0 10px rgba(183,176,163,0.55)",
                          }
                        : undefined
                    }
                    aria-label={t("bible.lookUpWord", { word: tk.w })}
                  >
                    {tk.w}
                  </button>
                ) : (
                  <span className="text-paper/70">{tk.w}</span>
                )}
              </Fragment>
            );
          })
        : text}
    </p>
  );
}
