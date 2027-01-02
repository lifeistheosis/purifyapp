"use client";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Search } from "@/components/ui/icons/Search";
import { placesBefore, useBookPlaces } from "@/lib/bible/bookPlaces";
import { localBookNames } from "@/lib/bible/books";
import { placeHref } from "@/lib/bible/lastRead";
import type { PickerHit } from "@/lib/bible/pickerFind";

import { BookPicture } from "./BookPicture";

/**
 * Under the field while it is in use. Before a word is typed: the chapters the reader was in last, each at its verse. Then the book,
 * the chapter, the verse or the named passage the words say (lib/bible/pickerFind.ts), and last the way to the one search with the
 * same words, for whoever looks for what a verse says.
 */
export function Found({
  typed,
  hits,
  here,
  onHit,
  onGo,
  onSearch,
  onMove,
}: {
  typed: string;
  hits: readonly PickerHit[];
  here: { book: string; chapter: number };
  onHit: (hit: PickerHit) => void;
  onGo: (href: string) => void;
  onSearch: () => void;
  /** The finger moves over the rows: the keyboard steps away, so that they have its room. */
  onMove: () => void;
}) {
  const { t } = useTranslate();
  const places = useBookPlaces();
  const names = localBookNames(t);
  const words = typed.trim();
  const before = words ? [] : placesBefore(places, here);
  return (
    <div data-book-found="" className="bp-found" onTouchMove={onMove}>
      {before.length ? (
        <section aria-labelledby="bp-before">
          <h3 id="bp-before" className="bp-testament">
            {t("pickerNew.whereYouWere")}
          </h3>
          <ul className="ui-group">
            {before.map(({ book, place }) => (
              <li key={book}>
                <button type="button" onClick={() => onGo(placeHref({ book, ...place }) ?? `/bible/${book}/${place.chapter}`)} className="ui-row">
                  <BookPicture slug={book} className="bp-plate" />
                  <span className="ui-words">
                    {names[book]} {place.chapter}
                    {place.totalVerses ? (
                      <small>{t("player.verseOf", { verse: place.verse, total: place.totalVerses })}</small>
                    ) : place.verse > 1 ? (
                      <small>{t("bible.verseN", { verse: place.verse })}</small>
                    ) : null}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {words || before.length ? null : <p className="ui-line">{t("bible.tryExamples")}</p>}
      {words ? (
        <ul className="ui-group">
          {hits.map((hit) => (
            <li key={hit.id}>
              <button type="button" data-book-hit={hit.id} onClick={() => onHit(hit)} className="ui-row">
                {hit.slug ? <BookPicture slug={hit.slug} className="bp-plate" /> : <span className="bp-plate bp-glass"><Search size={20} /></span>}
                <span className="ui-words">
                  {hit.label}
                  {hit.line ? <small>{hit.line}</small> : null}
                </span>
              </button>
            </li>
          ))}
          <li>
            <button type="button" data-book-search="" onClick={onSearch} className="ui-row">
              <span className="bp-plate bp-glass">
                <Search size={20} />
              </span>
              <span className="ui-words">{t("pickerNew.searchFor", { words })}</span>
            </button>
          </li>
        </ul>
      ) : null}
    </div>
  );
}
