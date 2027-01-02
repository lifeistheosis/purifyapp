"use client";

import { useMemo, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { TIMES, forTime } from "@/lib/reading/deck";
import type { Room } from "@/lib/reading/select";

import { CoverRow, CoverTile, cardMeta, readingTime } from "./CoverRow";

/** The time chosen last, kept while the app is open, so Back finds the shelf as it was left. */
let chosen = 1;

/**
 * "How long do you have?" (N24): the short reads he asked to see first (2026-10-17: "I want short reads at the top"), made
 * into the one question that decides what a reader opens. Four answers, one shelf, which changes in its place. Whole works,
 * in their writers' own words, that fill the time and no more (lib/reading/deck.ts, forTime).
 */
export function TimeShelf({ room, eager = false }: { room: Room; eager?: boolean }) {
  const { t } = useTranslate();
  const [at, setAt] = useState(chosen);
  const [changed, setChanged] = useState(false);
  const time = TIMES[at];
  const books = useMemo(() => forTime(room, time), [room, time]);
  const title = t("libraryNew.time");
  return (
    <CoverRow
      id="short"
      title={title}
      seeAll={`?length=${time.seeAll}`}
      eager={eager}
      turn={changed ? String(time.minutes) : undefined}
      over={
        <div role="group" aria-label={title} className="ui-choice mt-3 md:max-w-[440px]">
          {TIMES.map((x, i) => (
            <button
              key={x.minutes}
              type="button"
              aria-pressed={i === at}
              onClick={() => {
                chosen = i;
                setAt(i);
                setChanged(true);
              }}
            >
              {readingTime(x.minutes, t)}
            </button>
          ))}
        </div>
      }
    >
      {books.map((c) => (
        <CoverTile key={c.key} card={c} meta={cardMeta(c, t)} />
      ))}
    </CoverRow>
  );
}
