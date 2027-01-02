"use client";

// One day of the journal, as a leaf (update notes, N13): whom the Church kept that day, in a small plate, the day's name and
// its line, and under them every page written on it. The journal was one long list between hairlines; now a day is a thing a
// reader can tell from the next, and it is known by its saint.
//
// Inside it the words come first: a page's title and its words in the reading face, then one small line that says what kind
// it is, what it is about and when. A page whose writer chose a cover wears it, upright, at its end, and the cover goes with
// the page as it opens. A tap opens a page; a swipe takes it away, with Undo.

import Link from "next/link";
import type { ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Check } from "@/components/ui/icons/Check";
import { SwipeRow } from "@/components/ui/SwipeRow";
import { cn } from "@/lib/cn";
import type { PastDay } from "@/lib/journal/dayFace";
import type { JournalItem } from "@/lib/journal/feed";
import { iconFace } from "@/lib/saints/iconFaces";

import { DayPlate } from "./DayPlate";
import { coverCarry, KIND_KEY } from "./kindKey";
import { DayNames } from "./TodayPage";

/** A page as the list shows it, worked out once for all of them (components/journal/JournalFeed.tsx). */
export type LeafPage = {
  title: string;
  text: string;
  /** The verse cards on it, named in the small line, so a reference never reads as the writer's words. */
  cards: string[];
  /** Everything a search reads. */
  all: string;
  notebook?: string;
  sans?: boolean;
  cover?: { id: string; src: string };
};

export function DayLeaf({
  id,
  name,
  /** The day in full, for paper, where "Today" means nothing a week later. */
  inFull,
  when,
  day,
  fast,
  lazy,
  items,
  pages,
  kept,
  hrefOf,
  onOpen,
  onRemove,
  lineOf,
}: {
  id: string;
  name: string;
  inFull?: string;
  /** Its date, as the line begins. */
  when: string | null;
  /** Whom it is of. Null for today, whose picture and line stand at the page's head, and for notes with no day. */
  day: PastDay | null;
  fast: string | null;
  lazy: boolean;
  items: readonly JournalItem[];
  pages: ReadonlyMap<string, LeafPage>;
  /** The page just kept: its check is drawn. */
  kept: string | null;
  /** Where a page opens. None where the pages are examples (components/billing/plusTry/TryJournal.tsx). */
  hrefOf?: (item: JournalItem) => string;
  onOpen?: (item: JournalItem) => void;
  onRemove: (item: JournalItem) => void;
  /** What a page is about and when it was written. */
  lineOf: (item: JournalItem, page: LeafPage | undefined) => string[];
}) {
  const { t } = useTranslate();
  const heading = `journal-day-${id}`;
  return (
    <section aria-labelledby={heading} data-journal-leaf={id} className="ui-group">
      <div className={cn("flex items-center gap-3 px-5 pt-5", items.length ? "pb-1" : "pb-5")}>
        {day ? <DayPlate number={day.date.getUTCDate()} picture={day.picture} lazy={lazy} /> : null}
        <div className="min-w-0 flex-1">
          <h2 id={heading} data-journal-day="" className="ui-heading">
            {name}
            {inFull ? <span className="hidden print:inline">{`, ${inFull}`}</span> : null}
          </h2>
          {when ? (
            <p data-journal-day-line="" className="ui-line">
              <DayNames before={when} names={day?.names ?? []} fast={fast} />
            </p>
          ) : null}
        </div>
      </div>
      <ul>
        {items.map((item, i) => {
          const page = pages.get(item.key);
          const done = kept === item.key;
          return (
            <SwipeRow
              key={item.key}
              onRemove={() => onRemove(item)}
              removeLabel={t("common.remove")}
              rowClassName="bg-card"
              // The line between two pages of a day begins where their words do.
              className={i ? "before:absolute before:end-0 before:start-5 before:top-0 before:z-[1] before:h-px before:bg-line before:content-['']" : undefined}
            >
              <Page href={hrefOf?.(item)} onClick={() => onOpen?.(item)} kept={done}>
                <span className="block min-w-0 flex-1 py-0">
                  {item.prompt ? (
                    <span dir="auto" className="ui-line block">
                      {item.prompt.text}
                    </span>
                  ) : null}
                  {page?.title ? (
                    <span dir="auto" data-journal-entry-title="" className={cn("block font-sans text-body font-semibold leading-[1.3]", item.prompt && "mt-1")}>
                      {page.title}
                    </span>
                  ) : null}
                  {page?.text ? (
                    <span
                      dir="auto"
                      // A reader's own words may be cut, and only they: the whole page is a tap away.
                      data-mock-allow="cut"
                      data-mock-why="a reader's own page in their journal's list, cut after its first lines; the whole of it opens with a tap"
                      className={cn("line-clamp-4 whitespace-pre-line text-body leading-[1.5] print:line-clamp-none", page.sans ? "font-sans" : "font-serif", (item.prompt || page.title) && "mt-1")}
                    >
                      {page.text}
                    </span>
                  ) : null}
                  <span data-journal-entry-line="" className="ui-caption mt-2 flex items-start gap-1.5">
                    {done ? (
                      <span role="status" className="inline-flex shrink-0 items-center gap-1 font-semibold text-ink">
                        <Check size={15} strokeWidth={2.4} className="check-draw finish-draw" />
                        {t("walk.kept")}
                      </span>
                    ) : null}
                    {/* A notebook, a place and the verses on the page, parted by middle dots: each by itself, so a name of the reader's own never turns the line. */}
                    <span className="min-w-0">
                      {[t(KIND_KEY[item.kind]), ...lineOf(item, page)].filter(Boolean).map((part, n) => (
                        <span key={`${n}-${part}`}>
                          {n || done ? " · " : null}
                          {/* Whole on its line: "9:07 PM" never parts from its "PM". */}
                          <bdi className="inline-block max-w-full">{part}</bdi>
                        </span>
                      ))}
                    </span>
                  </span>
                </span>
                {page?.cover ? (
                  <span data-carry={coverCarry(page.cover.id)} className="block h-[90px] w-[72px] shrink-0 overflow-hidden rounded-[10px] bg-fill print:hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element -- a file the apps carry; the export has no image server */}
                    <img src={page.cover.src} alt="" loading={lazy ? "lazy" : undefined} decoding="async" data-journal-entry-cover="" className="size-full object-cover" style={{ objectPosition: `50% ${iconFace(page.cover.src)}%` }} />
                  </span>
                ) : null}
              </Page>
            </SwipeRow>
          );
        })}
      </ul>
    </section>
  );
}

/** A page's row: the way to it, or, where the pages are examples, the page alone. */
function Page({ href, onClick, kept, children }: { href?: string; onClick: () => void; kept: boolean; children: ReactNode }) {
  const row = "ui-row items-start gap-4 px-5 py-4";
  if (!href)
    return (
      <div data-journal-entry="" className={row}>
        {children}
      </div>
    );
  return (
    <Link href={href} onClick={onClick} data-journal-entry="" data-journal-kept={kept ? "" : undefined} className={row}>
      {children}
    </Link>
  );
}
