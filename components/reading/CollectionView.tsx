"use client";

import Link from "next/link";

import { BookPicture } from "@/components/covers/BookPicture";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { cn } from "@/lib/cn";
import type { ShownPassage } from "@/lib/reading/collectionView";
import { collectionHref, collectionIntroKey, collectionNameKey, type CollectionSlug, type FeelingDoor } from "@/lib/reading/feelings";
import type { Card, TileCard } from "@/lib/reading/select";

import { CoverRow, CoverTile, cardMeta } from "./CoverRow";
import { PassageWords, SaidBy } from "./Passage";
import front from "./front.module.css";
import { leafTitle } from "./leafTitle";
import css from "./library.module.css";

/**
 * A feeling's own page (1.8, his word of 2026-10-17: "a section for emotions ... collection of quotes from the things we
 * have"; anew with the Library, N24): it opens as every book of the Library does, the open book with its picture on the left
 * leaf, whole, and its name once on the right, with one line of what it holds and how many passages. Until now the picture
 * was a band under the bar, cut to a strip, with the name on a shade over its foot.
 *
 * Then the passages, each a card as the Library's front page shows one: the words, and who said them, whose line opens them
 * where they stand (components/reading/Passage.tsx). At the foot, the books the Fathers' passages come from, to read whole,
 * and the other feelings, each with its picture, which travels into the page it opens.
 *
 * The passages are English in every language, as the app's texts are, and marked so; the foot says so in one line to a reader
 * in another language. The names of the books of the Bible are the reader's (bible.books.*).
 */
export function CollectionView({
  slug,
  passages,
  sources,
  cover,
  others,
}: {
  slug: CollectionSlug;
  passages: ShownPassage[];
  sources: TileCard[];
  cover: NonNullable<Card["cover"]> | null;
  others: FeelingDoor[];
}) {
  const { t, tn, locale } = useTranslate();
  const name = t(collectionNameKey(slug));

  return (
    <article data-collection={slug} className="min-h-screen px-5 pb-24 pt-2 md:px-8 md:pt-14">
      <div className="mx-auto w-full max-w-[680px]">
        <header data-collection-head="" className={front.book}>
          <div className={front.picture}>
            <BookPicture title={name} cover={cover ?? undefined} priority className="absolute inset-0 aspect-auto h-full w-full" />
          </div>
          <div className={front.title}>
            <h1 id="collection-title" className={cn("ui-heading", front.fits, front.name)} style={leafTitle(name)}>
              {name}
            </h1>
            <p className="ui-line mt-2 text-pretty">{t(collectionIntroKey(slug))}</p>
            <p className={cn("ui-caption", front.facts)}>{tn("reading.collection.passages", passages.length)}</p>
          </div>
        </header>

        <ol className="mt-8 grid gap-3">
          {passages.map((p, i) => (
            <li key={`${p.href}-${i}`} data-passage="" className="ui-card">
              <figure>
                <PassageWords passage={p} />
                <figcaption className="pt-4">
                  <SaidBy passage={p} whole />
                </figcaption>
              </figure>
            </li>
          ))}
        </ol>

        <p className="ui-caption mt-4">
          {t("reading.collection.note")}
          {locale !== "en" ? ` ${t("reading.collection.english")}` : ""}
        </p>

        {sources.length ? (
          <CoverRow id="sources" title={t("reading.collection.sources")}>
            {sources.map((c) => (
              <CoverTile key={c.key} card={c} meta={cardMeta(c, t)} />
            ))}
          </CoverRow>
        ) : null}

        <section aria-labelledby="row-feelings" data-reading-row="feelings" className="mt-8 md:mt-10">
          <h2 id="row-feelings" className="ui-heading">
            {t("reading.row.feelings")}
          </h2>
          <ul className={cn("ui-group mt-3", css.covered)}>
            {others.map((door) => (
              <li key={door.slug}>
                <Link href={collectionHref(door.slug)} prefetch={false} data-feeling={door.slug} className="ui-row">
                  <BookPicture title={t(collectionNameKey(door.slug))} cover={door.cover ? { focusY: 50, ...door.cover } : undefined} className="w-11 rounded-[7px]" />
                  <span className="ui-words">
                    {t(collectionNameKey(door.slug))}
                    <small>{tn("reading.collection.passages", door.count)}</small>
                  </span>
                  <ChevronRight size={16} className="rtl:-scale-x-100" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </article>
  );
}
