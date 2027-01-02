"use client";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import type { TileCard } from "@/lib/reading/select";
import { useMounted } from "@/lib/useMounted";

import { CoverRow, CoverTile, cardMeta } from "./CoverRow";

/** A book like another: a council's document says where it opens (lib/councils/books.ts). */
export type LikeCard = TileCard & { href?: string };

/**
 * More like this: a shelf of the works that share a book's themes, its author or its tradition (lib/reading/select.ts,
 * moreLikeThis). It follows a book's last words (components/reading/PartEnd.tsx), so a finished book is not a dead end (his
 * pattern 4 of 2026-10-16), and stands at the foot of About this book.
 *
 * Drawn once the page has woken: written into the pages of all the works it would weigh on the apps' bundle
 * (lib/build/exportSize.ts).
 */
export function MoreLikeThis({ cards, inSheet = false }: { cards: LikeCard[]; /** In About this book's sheet: the shelf runs to the sheet's edges. */ inSheet?: boolean }) {
  const { t } = useTranslate();
  const mounted = useMounted();
  if (!mounted || cards.length === 0) return null;
  return (
    <div data-more-like-this="">
      <CoverRow id="more-like-this" title={t("reading.work.moreLikeThis")} bleed={inSheet ? "sheet" : "page"}>
        {cards.map((c) => (
          <CoverTile key={c.key} card={c} href={c.href} meta={cardMeta(c, t)} />
        ))}
      </CoverRow>
    </div>
  );
}
