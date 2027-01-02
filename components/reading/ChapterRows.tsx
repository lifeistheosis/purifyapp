"use client";

import type { CSSProperties, MouseEvent } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { usePartWords } from "@/components/saints/partWords";
import { cn } from "@/lib/cn";
import { addressOf, type FirstLine } from "@/lib/reading/chapterLines";

import { readingTime } from "./CoverRow";
import css from "./front.module.css";

/** The widest number of a list, in letters: every name of it starts on one line. */
export function widestLabel(lines: readonly { label?: string }[]): number {
  return lines.reduce((most, l) => Math.max(most, l.label?.length ?? 0), 0);
}

/**
 * Chapters by name, as a printed book's contents are: the number, the name whole, and at the end how long it takes. A title
 * is in the app's letters, a chapter's own first words in the letters of what is read (lib/reading/chapterLines.ts). A
 * larger part ("Conference 9") says how many chapters it has, and opens at its first.
 *
 * Each is a link to its own address, so it can be opened apart and found by a search engine; a plain tap turns the page.
 */
export function ChapterRows({ lines, current, digits, onGo }: { lines: readonly FirstLine[]; current?: number; digits?: number; onGo: (n: number, i?: number) => void }) {
  const wide = digits ?? widestLabel(lines.map((l) => ("part" in l ? {} : l)));
  return lines.map((l) => <ChapterRow key={"part" in l ? l.n : `${l.n}-${l.i}`} line={l} digits={wide} reading={l.n === current} onGo={onGo} />);
}

export function ChapterRow({ line, digits, reading = false, onGo }: { line: FirstLine; digits: number; reading?: boolean; onGo: (n: number, i?: number) => void }) {
  const { t, tn } = useTranslate();
  const { say } = usePartWords();
  const part = "part" in line;
  const i = part ? undefined : line.i;
  function open(e: MouseEvent) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
    e.preventDefault();
    onGo(line.n, i);
  }
  return (
    <li>
      <a href={addressOf(line.n, i)} onClick={open} data-chapter-row={line.n} data-active={reading ? "" : undefined} aria-current={reading ? "page" : undefined} className={cn("ui-row w-full text-start", !part && css.chapter)}>
        {!part && line.label ? (
          <span className={css.number} style={{ "--digits": digits } as CSSProperties}>
            {line.label}
          </span>
        ) : null}
        {part ? (
          <span className="ui-words">
            {say(line.part)}
            <small>
              {line.title ? (
                <span lang="en" dir="ltr">
                  {line.title}
                </span>
              ) : null}
              {line.title ? " · " : null}
              {tn("libraryNew.chapters", line.chapters)}
            </small>
          </span>
        ) : (
          <span lang="en" dir="ltr" className={cn("ui-words rtl:text-right", line.said && css.said)}>
            {line.name}
            {line.opens ? <small className={css.said}>{line.opens}</small> : null}
          </span>
        )}
        <span className={css.minutes}>{readingTime(line.minutes, t)}</span>
      </a>
    </li>
  );
}
