"use client";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { traditionKey, type TraditionId } from "@/lib/reading/catalog";
import type { TileCard } from "@/lib/reading/select";

import { CoverRow, CoverTile, cardMeta } from "./CoverRow";

/** The Library by tradition (N24): a shelf for each, the whole of it behind its See all. */
export function TraditionsPage({ shelves }: { shelves: { id: TraditionId; total: number; cards: TileCard[] }[] }) {
  const { t } = useTranslate();
  return (
    <section className="bg-night px-5 pb-16 pt-4 md:px-8 md:pt-12">
      <div className="mx-auto w-full max-w-[1100px]">
        <h1 className="hidden text-heading leading-tight text-paper md:block native-md-hidden">{t("libraryNew.traditions")}</h1>
        {shelves.map((row, i) => (
          <CoverRow
            key={row.id}
            id={`tradition-${row.id}`}
            title={t(traditionKey(row.id))}
            seeAll={row.total > row.cards.length ? `/reading?tradition=${row.id}` : undefined}
            eager={i < 2}
            className={i === 0 ? "mt-0 md:mt-8" : undefined}
          >
            {row.cards.map((c) => (
              <CoverTile key={c.key} card={c} meta={cardMeta(c, t)} />
            ))}
          </CoverRow>
        ))}
      </div>
    </section>
  );
}
