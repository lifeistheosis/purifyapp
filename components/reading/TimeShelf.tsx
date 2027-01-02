"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import { warmCovers } from "@/components/covers/warmCovers";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { TIMES, forTime } from "@/lib/reading/deck";
import type { Room } from "@/lib/reading/select";
import { canGlide, glide } from "@/lib/ui/glide";

import { CoverRow, CoverTile, cardMeta, readingTime } from "./CoverRow";
import { drawAlong } from "./drawAlong";

/** The time chosen last, kept while the app is open, so Back finds the shelf as it was left. */
let chosen = 1;
const keep = (i: number) => {
  chosen = i;
};

/** As many books as show on a phone before the shelf is swept: these come along with their pictures. */
const IN_SIGHT = 3;

/**
 * "How long do you have?" (N24): the short reads he asked to see first (2026-10-17: "I want short reads at the top"), made
 * into the one question that decides what a reader opens. Four answers, one shelf. Whole works, in their writers' own words,
 * that fill the time and no more (lib/reading/deck.ts, forTime), so no book answers two of them: the shelf is drawn along to
 * the next, toward more time or back (drawAlong.ts), and what stands under it glides where the two are not as tall.
 */
export function TimeShelf({ room, eager = false }: { room: Room; eager?: boolean }) {
  const { t } = useTranslate();
  const [{ at, was }, setShelf] = useState<{ at: number; was: number | null }>({ at: chosen, was: null });
  const shelf = useRef<HTMLDivElement>(null);
  const books = useMemo(() => TIMES.map((time) => forTime(room, time)), [room]);
  const title = t("libraryNew.time");
  const name = (i: number) => readingTime(TIMES[i].minutes, t);
  const tiles = (i: number) => books[i].map((c) => <CoverTile key={c.key} card={c} meta={cardMeta(c, t)} />);

  // The first books of the other times are read ahead, so a tap brings them in with their pictures.
  useEffect(() => warmCovers(books.flatMap((b) => b.slice(0, IN_SIGHT).map((c) => c.cover?.src))), [books]);

  useLayoutEffect(() => {
    if (was === null || !shelf.current) return;
    return drawAlong(shelf.current, at > was ? 1 : -1, () => setShelf((s) => ({ ...s, was: null })));
  }, [at, was]);

  const choose = (i: number) => {
    if (i === at) return;
    keep(i);
    const under: Element[] = [];
    for (let el = shelf.current?.closest("section")?.nextElementSibling; el; el = el.nextElementSibling) under.push(el);
    glide(() => setShelf({ at: i, was: canGlide() ? at : null }), { moves: under });
  };

  return (
    <CoverRow
      id="short"
      title={title}
      seeAll={`?length=${TIMES[at].seeAll}`}
      eager={eager}
      at={name(at)}
      going={was === null ? null : { at: name(was), books: tiles(was) }}
      drawn={shelf}
      over={
        <div role="group" aria-label={title} className="ui-choice mt-3 md:max-w-[440px]">
          {TIMES.map((x, i) => (
            <button key={x.minutes} type="button" aria-pressed={i === at} onClick={() => choose(i)}>
              {name(i)}
            </button>
          ))}
        </div>
      }
    >
      {tiles(at)}
    </CoverRow>
  );
}
