"use client";

import { SourceLine } from "@/components/citations/SourceLine";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { CoverArt } from "@/components/player/CoverArt";
import { FatherFace } from "@/components/theology/FatherFace";
import { Book } from "@/components/ui/icons/Book";
import type { ShownPassage } from "@/lib/reading/collectionView";
import { collectionIntroKey, collectionNameKey, type CollectionSlug, type FeelingDoor } from "@/lib/reading/feelings";
import type { TileCard } from "@/lib/reading/select";

import { CoverRow, CoverTile, cardMeta } from "./CoverRow";
import { FeelingsRow } from "./FeelingsRow";

/**
 * A Purify collection (1.8; redrawn for 2.1 at his ask of 2026-12-19, "revamped designs for the how you feel
 * pages. better incorporate icons and imagery and revamped clean simplistic design"): a calm page to read.
 *
 * It opens with the icon its door wears on the reading room's row, carried in from the door as a band under the
 * clear bar, the feeling's name on its foot, as a reading plan's page opens with its tile's picture
 * (components/plans/PlanHead.tsx, the same band and shade). One line of introduction in our own words under it.
 *
 * Then the passages, each in the words of its text and in the reading face, with its exact place under it, the
 * line every quotation in the app has (components/citations/SourceLine.tsx), now beside the face of who wrote it:
 * the Father, or the writer of the Scripture book as the Calendar's readings wear him
 * (lib/calendar/readingWriters.ts), in the round frame the app's quotations use (components/theology/FatherFace.tsx).
 * A book with no writer whose picture the app has (the Psalms, Sirach) wears the book's plate, as a citation of a
 * work does (components/citations/CitationCard.tsx): never another saint's face over words that are not his.
 *
 * At the foot, one plain sentence on where the words are from, the books the Fathers' passages come from, to read
 * whole, and the other feelings' doors, as the room draws them.
 *
 * The passages are English in every language, as the app's texts are, and marked so; the foot says so in one line
 * to a reader in another language. The names of the books of the Bible are the reader's (bible.books.*).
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
  cover: { src: string; focusY: number; drawn: string; fallback: string | null } | null;
  others: FeelingDoor[];
}) {
  const { t, locale } = useTranslate();

  return (
    <article data-collection={slug} className="min-h-screen bg-night px-5 pb-24 md:px-8 md:pt-14">
      <div className="mx-auto w-full max-w-[680px]">
        <header className="cover-head relative" data-collection-head="">
          <div
            data-plan-picture="saint"
            data-carry-into={cover?.src}
            className="cover-head-picture under-topbar relative -mx-5 overflow-hidden bg-night-soft md:mx-0"
          >
            <CoverArt
              src={cover?.drawn ?? null}
              fallback={cover?.fallback ?? null}
              size={420}
              className="absolute inset-0 h-full w-full"
              style={cover ? { objectPosition: `50% ${cover.focusY}%` } : undefined}
            />
            <div aria-hidden className="cover-head-shade" />
          </div>
          <div className="cover-head-words relative">
            <h1 id="collection-title" className="text-balance font-serif text-heading font-bold leading-[1.1] tracking-[-0.01em] text-paper">
              {t(collectionNameKey(slug))}
            </h1>
          </div>
          <p className="mt-1 max-w-[46ch] text-pretty font-sans text-body leading-[1.55] text-paper/70">{t(collectionIntroKey(slug))}</p>
        </header>

        <ol className="mt-9 md:mt-12">
          {passages.map((p, i) => (
            <li key={`${p.href}-${i}`} data-passage="" className="py-8 first:pt-0 md:py-10">
              <figure>
                <blockquote lang="en" dir="ltr" className="font-serif text-[19px] leading-[1.7] text-paper/90 md:text-[21px]">
                  <p>{p.text}</p>
                </blockquote>
                <figcaption className="mt-4 flex items-center gap-3">
                  {p.face ? (
                    <FatherFace father={{ slug: p.face.slug, name: "", iconUrl: p.face.iconUrl }} size={34} centred />
                  ) : (
                    <span aria-hidden data-passage-mark="book" className="theology-plate grid size-[34px] shrink-0 place-items-center rounded-full text-paper/85">
                      <Book size={17} />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <SourceLine cite={p} />
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ol>

        <p className="mt-6 font-sans text-detail leading-[1.55] text-paper/55">
          {t("reading.collection.note")}
          {locale !== "en" ? ` ${t("reading.collection.english")}` : ""}
        </p>

        {sources.length ? (
          <CoverRow id="sources" title={t("reading.collection.sources")} className="mt-12">
            {sources.map((c) => (
              <CoverTile key={c.key} card={c} meta={cardMeta(c, t)} />
            ))}
          </CoverRow>
        ) : null}

        <FeelingsRow doors={others} className="mt-12" />
      </div>
    </article>
  );
}
