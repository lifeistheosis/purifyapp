"use client";

import Link from "next/link";
import { Fragment, useSyncExternalStore } from "react";

import { Reference } from "@/components/bible/Reference";
import { SavedBookMark } from "@/components/bible/SavedBookMark";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { SearchDoor } from "@/components/search/SearchField";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Print } from "@/components/ui/Print";
import { ART } from "@/lib/art/art";
import {
  NAMED_PASSAGES,
  getNewTestamentCategories,
  getOldTestamentCategories,
  localBookNames,
  referenceIn,
  type BookCategory,
} from "@/lib/bible/books";
import { FIRST_PLACE, bibleTabHref, placeHref, readLastRead, subscribeLastRead, type LastRead } from "@/lib/bible/lastRead";
import { readingsOptionsFor, readingsSourceOn } from "@/lib/calendar/orthodox";
import { useCalendarStyleDefault } from "@/lib/calendar/useCalendarStyleDefault";
import { useCourseOrder } from "@/lib/calendar/useChurch";
import { useChurchDay } from "@/lib/calendar/useChurchDay";
import { useSavedBooks } from "@/lib/readAloud/offline";
import { flowItemOf, goToReading, hrefOf, startReadingsFlow, type FlowItem } from "@/lib/readings/flow";

import "@/components/page/frame.css";
import "./front.css";

/**
 * The Bible's front page (note 70), one page for every width, in the page frame (components/page/frame.css).
 *
 * What to read now stands first: the day's readings with one way to begin, and the reader's own place beside it. Then all
 * seventy-eight books by their names, the Old Testament and the New side by side, so that both begin on the first screen. There
 * is no switch between them: he had it taken off this page in 1.8 (note 65). On a computer the first part stays in sight while
 * the books pass, as Job's icon does on his page.
 *
 * Every word is one the app had.
 */
export function BibleFront() {
  const { t } = useTranslate();
  return (
    <div className="pf-in">
      <div className="pf-row">
        <header className="pf-stay bf-head">
          <Picture />
          <h1 className="bf-name">{t("bible.h1")}</h1>
          <p className="bf-lead">{t("bible.lead")}</p>
          <Readings />
        </header>
        <div className="pf-rest bf-rest">
          {/* On a computer alone: a phone's bar has the glass. Its line says what can be typed. */}
          <SearchDoor place="bible" placeholderKey="bible.searchPlaceholder" className="bf-search" />
          <Books />
        </div>
      </div>
    </div>
  );
}

/** His own drawing, whole in width, melting into the page. It says nothing the words do not, so it is hidden from a screen reader. */
function Picture() {
  const art = ART.bible;
  return (
    <div aria-hidden className="bf-pic">
      <Print src={art.webp} avif={art.avif} at="var(--at)" />
      <picture>
        <source type="image/avif" srcSet={art.avif} />
        <img src={art.webp} alt="" width={art.width} height={art.height} fetchPriority="high" decoding="async" className="printed" />
      </picture>
    </div>
  );
}

const KIND: Record<FlowItem["kind"], string> = {
  epistle: "bible.kindEpistleLong",
  gospel: "bible.kindGospelLong",
  ot: "bible.kindOtLong",
};

/**
 * A reading's places, each with its book in the reader's language. Most have one. The Gospel of Holy Thursday has five, out of
 * three Gospels, and each keeps its line.
 */
function placesIn(item: FlowItem, books: Readonly<Record<string, string>>): string[] {
  return item.label.split("; ").map((part) => item.places.map((p) => referenceIn(part, p.book, books)).find((named) => named !== part) ?? part);
}

/**
 * The day's readings, in the order the Church reads them. Begin opens the first and leads on through the others, and a tap on one
 * begins there (lib/readings/flow.ts). On the website's first load the day is known a moment after the page, so their room is kept.
 */
function Readings() {
  const { t } = useTranslate();
  const books = localBookNames(t);
  const day = useChurchDay();
  const [style] = useCalendarStyleDefault();
  const order = useCourseOrder();
  // On most days these are the lectionary's. Where they are the day's saints' own, the page says so.
  const saints = day ? readingsSourceOn(day.today, readingsOptionsFor(style, order)) === "fixed" : false;
  const walk = day?.readings.map(flowItemOf) ?? [];
  const begin = (at: number) => () => {
    startReadingsFlow(walk);
    if (at > 0) goToReading(at);
  };
  return (
    <section aria-labelledby="bible-today" className="bf-today">
      <h2 id="bible-today">{t("readingsFlow.startLabel")}</h2>
      {saints ? <p className="bf-quiet">{t("bible.readForCommemoration")}</p> : null}
      <ul data-bible-readings="" className="bf-readings">
        {walk.map((item, i) => (
          <li key={`${item.kind} ${item.label}`}>
            <Link href={hrefOf(item)} onClick={begin(i)} className="bf-reading tap-press">
              <span className="bf-quiet">{t(KIND[item.kind])}</span>
              <span className="bf-ref">
                {placesIn(item, books).map((place, n, all) => (
                  <Fragment key={place}>
                    <span className="bf-verses">
                      <Reference>{n < all.length - 1 ? `${place};` : place}</Reference>
                    </span>{" "}
                  </Fragment>
                ))}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="bf-act">
        {walk.length ? (
          <Link href={hrefOf(walk[0])} onClick={begin(0)} data-bible-begin="" className="bf-begin tap-press">
            {t("today.prayNow.begin")}
          </Link>
        ) : null}
        <OwnPlace />
      </div>
    </section>
  );
}

/** The reader's place as text, so that React can tell when it has changed. */
const keptPlace = () => JSON.stringify(readLastRead());
const noPlaceOnTheServer = () => undefined;

/**
 * Where the reader stopped, or John 1 for whoever has read nothing yet, where the Bible tab begins too. It is known in the first
 * frame wherever the page is drawn on the device, as the day is, so nothing stands in for it and nothing moves when it comes.
 */
function OwnPlace() {
  const { t } = useTranslate();
  const kept = useSyncExternalStore<string | undefined>(subscribeLastRead, keptPlace, noPlaceOnTheServer);
  const last: LastRead | null = kept ? JSON.parse(kept) : null;
  const begun = placeHref(last) ? last : null;
  const at = begun ?? FIRST_PLACE;
  const verse = at.verse > 1 ? at.verse : 0;
  return (
    <Link href={bibleTabHref(last)} data-bible-continue="" data-known={kept !== undefined || undefined} className="bf-place tap-press">
      <span className="bf-place-name">
        {localBookNames(t)[at.book] ?? begun?.bookName}{" "}
        <span className="whitespace-nowrap">
          {at.chapter}
          <ChevronRight size={16} className="bf-arrow" />
        </span>
      </span>
      <span className="bf-quiet">
        {!begun
          ? t("onboard.day1.startHere.title")
          : !verse
            ? t("bible.continueReading")
            : begun.totalVerses
              ? t("bible.continueAtVerseOf", { verse, total: begun.totalVerses })
              : t("bible.continueAtVerse", { verse })}
      </span>
    </Link>
  );
}

/** A row of the lists: a name, a finger tall. */
const ROW = "bf-book min-h-[44px]";

/**
 * Passages the Church knows by a name of their own, each a door under its book: a reader looking for Susanna found only "Daniel"
 * and thought it missing (2026-09-23). The Prayer of Azariah opens the same passage as the Song, so it is left to the search.
 */
const NAMED = NAMED_PASSAGES.filter((p) => p.id !== "azariah");

function Books() {
  const { t } = useTranslate();
  const old = getOldTestamentCategories();
  return (
    <div className="bf-books">
      <section id="ot" aria-labelledby="bible-old" className="bf-old">
        <h2 id="bible-old">{t("bible.oldTestamentShort")}</h2>
        {/* The Law and the histories, then the Wisdom books and the Prophets: two columns where there is room, one after the other on a phone. */}
        <div className="bf-halves">
          <Groups of={old.slice(0, 2)} />
          <Groups of={old.slice(2)} />
        </div>
      </section>
      <section id="nt" aria-labelledby="bible-new" className="bf-new">
        <h2 id="bible-new">{t("bible.newTestamentShort")}</h2>
        <Groups of={getNewTestamentCategories()} />
      </section>
      <nav aria-labelledby="bible-study" data-bible-study="" className="bf-study">
        <h2 id="bible-study" className="bf-of">
          {t("plans.studyTools")}
        </h2>
        <ul>
          <li>
            <Link href="/plans" className={ROW}>
              {t("plans.title")}
            </Link>
          </li>
          <li>
            <Link href="/journal" className={ROW}>
              {t("journal.title")}
            </Link>
          </li>
        </ul>
      </nav>
      <section id="sources" aria-labelledby="bible-sources" className="bf-sources">
        <h2 id="bible-sources" className="bf-of">
          {t("bible.sourcesNotes")}
        </h2>
        <p>{t("bible.sourceOt")}</p>
        <p>{t("bible.sourceNt")}</p>
        <p>{t("bible.sourceCommentary")}</p>
        <p>{t("bible.sourcePsalmNumbering")}</p>
        <p>
          {t("bible.sourceTrademark")} <em>Orthodox Study Bible</em> {t("bible.sourceTrademarkTail")}
        </p>
      </section>
    </div>
  );
}

function Groups({ of }: { of: BookCategory[] }) {
  const { t } = useTranslate();
  const saved = useSavedBooks();
  return (
    <div>
      {of.map((group) => (
        <div key={group.label} className="bf-group">
          {/* A group of one book, Acts and Revelation, has its book's own name: said once. */}
          {group.books.length > 1 ? <h3 className="bf-of">{t(`bible.category.${group.label.toLowerCase().replace(/ /g, "-")}`)}</h3> : null}
          <ul>
            {group.books.map((b) => {
              const named = NAMED.filter((p) => p.book === b.slug);
              return (
                <li key={b.slug}>
                  <Link href={`/bible/${b.slug}/1`} className={ROW}>
                    <span>
                      {t(`bible.books.${b.slug}`)}
                      {/* Saved to hear offline, in the apps (1.9): the mark keeps to the name's last word. */}
                      {saved.has(b.slug) ? (
                        <>
                          {"\u00a0"}
                          <SavedBookMark book={b.slug} className="bf-saved" />
                        </>
                      ) : null}
                    </span>
                  </Link>
                  {named.length ? (
                    <ul className="bf-named">
                      {named.map((p) => (
                        <li key={p.id}>
                          <Link href={`/bible/${p.book}/${p.chapter}${p.verse ? `#v${p.verse}` : ""}`} className={ROW}>
                            {t(`bible.passages.${p.id}`)}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
