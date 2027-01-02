"use client";

import Link from "next/link";

import { BookPicture } from "@/components/covers/BookPicture";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { cn } from "@/lib/cn";
import { partKey, themeKey, type SeasonId } from "@/lib/reading/catalog";
import { SEASON_PICTURES } from "@/lib/reading/seasonPictures";
import type { Card, ThemePick } from "@/lib/reading/select";
import { useArrivingImage } from "@/lib/ui/useArrivingImage";

import { openListInPlace, readingTime } from "./CoverRow";
import css from "./library.module.css";

type SeasonCardProps = {
  season: SeasonId;
  picks: ThemePick[];
  cards: ReadonlyMap<string, Card>;
  /** What lies on the table above: it comes here last. */
  onTable: ReadonlySet<string>;
};

/** As many readings as stand under the feast's icon; See all has the rest. */
const SHOWN = 4;

/**
 * The season of the Church's year (N24), with its feast's icon whole across the card and the Fathers' readings for it under
 * it. The icon is the one Today opens with on the feast itself; a season we have none for shows its readings alone.
 */
export function SeasonCard({ season, picks, cards, onTable }: SeasonCardProps) {
  const { t } = useTranslate();
  const picture = SEASON_PICTURES[season];
  const { ref, onArrive } = useArrivingImage(picture?.src ?? null);
  const known = picks.filter((p) => cards.has(p.key));
  const shown = [...known.filter((p) => !onTable.has(p.key)), ...known.filter((p) => onTable.has(p.key))].slice(0, SHOWN);
  const name = t(themeKey(season));
  const all = `?theme=${season}`;
  return (
    <section aria-labelledby="row-season" data-reading-row="season" className="mt-8 md:mt-10">
      <div className={cn("ui-group", css.season)}>
        {picture ? (
          <div className={css.feast}>
            {/* eslint-disable-next-line @next/next/no-img-element -- the feast's icon, carried in the build. */}
            <img
              ref={ref}
              src={picture.src}
              alt=""
              loading="lazy"
              decoding="async"
              onLoad={onArrive}
              className="img-arrive absolute inset-0 h-full w-full object-cover"
              style={{ objectPosition: picture.focus }}
            />
          </div>
        ) : null}
        <div className="flex items-baseline justify-between gap-4 px-4 pb-1 pt-4">
          <h2 id="row-season" className="ui-heading min-w-0">
            {name}
          </h2>
          <Link
            href={all}
            prefetch={false}
            onClick={(e) => openListInPlace(e, all)}
            className="tap-press hit-44 inline-flex shrink-0 items-center gap-0.5 font-sans text-ui font-semibold text-quiet hover:text-ink"
          >
            {t("common.seeAll")}
            <ChevronRight size={15} className="rtl:-scale-x-100" />
          </Link>
        </div>
        <ul className={css.covered}>
          {shown.map((p) => {
            const card = cards.get(p.key)!;
            const part = p.part ? t(partKey(p.part.kind, p.part.to !== undefined), { n: p.part.from, from: p.part.from, to: p.part.to ?? p.part.from }) : null;
            return (
              <li key={`${p.key}-${p.href}`}>
                <Link href={p.href} prefetch={false} className="ui-row">
                  <BookPicture title={card.title} cover={card.cover} className="w-11 rounded-[7px]" />
                  <span className="ui-words">
                    <span lang="en" dir="ltr" className="rtl:text-right">{card.title}</span>
                    <small>
                      {card.author ? <span lang="en" dir="ltr">{card.author}</span> : t("reading.work.anonymous")}
                      {part ? ` · ${part}` : ""}
                      {" · "}
                      <span className="whitespace-nowrap">{readingTime(p.minutes, t)}</span>
                    </small>
                  </span>
                  <ChevronRight size={16} className="rtl:-scale-x-100" />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
