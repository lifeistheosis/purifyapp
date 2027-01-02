"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { usePartWords } from "@/components/saints/partWords";
import type { SeasonId } from "@/lib/reading/catalog";
import { onTheTable } from "@/lib/reading/deck";
import { keptPlace, readWords, useLastWords, wordsAt } from "@/lib/reading/lastWords";
import { shareRead, type Progress } from "@/lib/reading/progress";
import { cardHref, type Card, type Room } from "@/lib/reading/select";
import { asItStood } from "@/lib/reading/visit";

import type { Leaf } from "./OpenBook";
import { cardMeta, readingTime } from "./CoverRow";

/**
 * What lies open at the head of the Library (components/reading/OpenBook.tsx), as this reader finds it today: the books in
 * hand, each at the words it was left at; the day's book; and a few more to open, each at the words that say what it is
 * (lib/reading/deck.ts, lib/reading/openings.ts). The book read last is the one that lies open, `first`, and it lies where
 * it lay when the Library was opened: the row under it keeps its order for the visit (lib/reading/visit.ts). `touch` is
 * called when the reader reaches for the book, and the words of the other books in hand are read then, if they were not
 * kept: never all of them as the page opens.
 */
export function useDesk({
  room,
  openings,
  inHand,
  progress,
  featured,
  season,
  finished,
  today,
}: {
  room: Room;
  openings: Record<string, string>;
  inHand: Card[];
  progress: Record<string, Progress>;
  featured: { key: string; reason: string } | null;
  season: SeasonId | null;
  finished: (key: string) => boolean;
  today: Date | null;
}): { leaves: Leaf[]; first: number; touch: () => void } {
  const { t } = useTranslate();
  const { sayPill } = usePartWords();
  const kept = useLastWords();
  const [touched, setTouched] = useState(false);
  const touch = useCallback(() => setTouched(true), []);

  const { lying, first } = useMemo(() => {
    if (!today) return { lying: [], first: 0 };
    const day = featured ? (room.cards.find((c) => c.key === featured.key) ?? null) : null;
    const table = onTheTable(room, { inHand, day, season, finished, today });
    const lying = asItStood("table", today, table, (l) => l.card.key);
    return { lying, first: Math.max(0, lying.indexOf(table[0])) };
  }, [room, inHand, featured, season, finished, today]);

  const leaves = useMemo(
    () =>
      lying.map(({ card, why }): Leaf => {
        const author = card.author ?? t("reading.work.anonymous");
        const p = progress[card.key];
        if (why === "hand") {
          const share = shareRead(p);
          const place = keptPlace(card.key, p?.n);
          const left = share !== undefined && share < 1 && card.minutes > 0 ? Math.max(1, Math.round(card.minutes * (1 - share))) : null;
          return {
            card,
            author,
            head: t("libraryNew.stopped"),
            words: wordsAt(kept, card.key, place),
            place: p?.pill ? sayPill(p.pill) : p?.of && p.of > 1 ? t("saints.sectionOf", { n: p.i + 1, total: p.of }) : undefined,
            facts: left === null ? cardMeta(card, t) : t("libraryNew.left", { time: readingTime(left, t) }),
            share,
            href: p?.n !== undefined ? `${cardHref(card)}#s${p.n}` : cardHref(card),
            action: t("common.continue"),
          };
        }
        const info = room.featured.find((f) => f.key === card.key);
        return {
          card,
          author,
          head: why === "day" ? t(featured?.reason === "feast" ? "reading.featured.feast" : "libraryNew.today") : t("libraryNew.from"),
          words: openings[card.key] ?? card.subtitle ?? null,
          facts: cardMeta(card, t),
          href: info && info.first > 1 ? `${cardHref(card)}#s${info.first}` : cardHref(card),
          action: t("reading.featured.read"),
        };
      }),
    [lying, kept, progress, openings, featured, room.featured, sayPill, t],
  );

  // The words of a book begun before they were kept: the open one's once the page is quiet, the others' when it is touched.
  const wanting = lying.filter((l) => l.why === "hand" && !wordsAt(kept, l.card.key, keptPlace(l.card.key, progress[l.card.key]?.n)));
  const ask = wanting.filter((l) => touched || l === lying[first]).map((l) => l.card.key).join(" ");
  useEffect(() => {
    if (!ask) return;
    const read = () =>
      ask.split(" ").forEach((key) => {
        const p = progress[key];
        readWords(key, keptPlace(key, p?.n), p?.f !== undefined ? p.f * p.of - p.i : 0);
      });
    if (typeof window.requestIdleCallback !== "function") {
      const timer = setTimeout(read, 120);
      return () => clearTimeout(timer);
    }
    const idle = window.requestIdleCallback(read, { timeout: 600 });
    return () => window.cancelIdleCallback(idle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ask]);

  return { leaves, first, touch };
}
