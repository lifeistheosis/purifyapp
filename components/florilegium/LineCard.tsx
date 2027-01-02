"use client";

// What a gathering is made of, a card each (update notes, N12). A line by itself: the first from each voice stands beside his
// face, as on Today, and the next from him has his words over the whole width with his face small beside his name, so one
// face is large once on a page. Verses gathered one after another: one passage, set as the Bible sets it, and a verse is
// touched for its own tools as it is there.
//
// Under a line stood its source and three buttons in words. Now there is one button, and the note lies in the card.

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { More } from "@/components/ui/icons/More";
import { cn } from "@/lib/cn";
import type { FlorilegiumItem } from "@/lib/florilegium/florilegium";
import { passageReference, type VerseItem } from "@/lib/florilegium/groupLines";
import { lineHref } from "@/lib/florilegium/href";
import type { SourcePicture } from "@/lib/florilegium/pictures";

import { SourceMark } from "./Cover";
import { Leads, LineBand, overPicture, SourceLink, sourceOf, wordsSaid } from "./LineBand";

/** A note beside a line, in the reader's own words: the app's sans, on the card's second ground. Touched, it is written on. */
export function LineNote({ note, onEdit, className }: { note: string; onEdit?: () => void; className?: string }) {
  const { t } = useTranslate();
  const inside = (
    <>
      <span className="ui-caption block">{t("bible.yourNote")}</span>
      <span dir="auto" className="mt-0.5 block whitespace-pre-line text-ui leading-[1.5] text-ink">
        {note}
      </span>
    </>
  );
  const look = cn("block w-full rounded-[14px] bg-fill px-3 py-3 text-start", className);
  return onEdit ? (
    <button type="button" aria-haspopup="dialog" onClick={onEdit} data-gathered-note="" className={cn(look, "tap-press")}>
      {inside}
    </button>
  ) : (
    <div data-gathered-note="" className={look}>
      {inside}
    </div>
  );
}

/** The one button of a card. */
function MoreButton({ name, over = false, onClick }: { name: string; over?: boolean; onClick: () => void }) {
  const { t } = useTranslate();
  return (
    <button type="button" aria-haspopup="dialog" aria-label={`${t("journal.page.more")}: ${name}`} onClick={onClick} data-line-more="" data-print-hide="" {...overPicture(over)} className="ui-icon tap-press relative z-[1] shrink-0">
      <More size={20} />
    </button>
  );
}

export function LineCard({
  item,
  picture,
  large,
  textLang,
  onMore,
  onNote,
}: {
  item: FlorilegiumItem;
  picture: SourcePicture | null;
  /** The first line on the page from this voice, and short enough to stand beside his face. */
  large: boolean;
  textLang?: string;
  /** Open what can be done with it; nothing where it is only read. */
  onMore?: () => void;
  onNote?: () => void;
}) {
  const { name } = sourceOf(item);
  return (
    <article data-gathered-line={item.kind} className="ui-card today-band relative isolate flex flex-col p-0">
      <LineBand
        item={item}
        picture={picture}
        small={!large}
        textLang={textLang}
        href={lineHref(item)}
        tools={(over) => (onMore ? <MoreButton name={name} over={over} onClick={onMore} /> : null)}
      />
      {item.note ? (
        // Its words begin where the line's own begin: two steps to the note's ground, three inside it, five as in the card.
        <div className="px-2 pb-2">
          <LineNote note={item.note} onEdit={onNote} />
        </div>
      ) : null}
    </article>
  );
}

export function PassageCard({
  verses,
  picture,
  bare = false,
  textLang,
  onMore,
  onVerse,
  onNote,
}: {
  verses: readonly VerseItem[];
  picture?: SourcePicture | null;
  /** The verses alone, on a page whose own head has already said whose they are and where they stand. */
  bare?: boolean;
  textLang?: string;
  onMore?: () => void;
  onVerse?: (item: VerseItem) => void;
  onNote?: (item: VerseItem) => void;
}) {
  const reference = passageReference(verses);
  return (
    <article data-gathered-line="passage" className={cn("ui-card p-0", bare ? "py-3" : "pb-3")}>
      {bare ? null : (
        <header className="flex items-center gap-3 px-5 pb-1 pt-4">
          <SourceMark picture={picture ?? null} book />
          <div className="min-w-0 flex-1">
            <SourceLink href={lineHref(verses[0])}>
              <bdi className="text-ui font-semibold leading-[1.3] text-ink">
                {reference}
                {lineHref(verses[0]) ? <Leads /> : null}
              </bdi>
            </SourceLink>
          </div>
          {onMore ? <MoreButton name={reference} onClick={onMore} /> : null}
        </header>
      )}
      <ol>
        {verses.map((v) => {
          const words = (
            <>
              <span aria-hidden className="w-6 shrink-0 pt-[5px] text-end text-caption tabular-nums text-quiet">
                {v.verse}
              </span>
              <span {...wordsSaid(v, textLang)} className="min-w-0 flex-1 font-serif text-body leading-[1.6] text-ink">
                {v.text}
              </span>
            </>
          );
          return (
            <li key={v.id} data-gathered-verse={v.verse}>
              {onVerse ? (
                <button type="button" aria-haspopup="dialog" onClick={() => onVerse(v)} className="flex w-full gap-3 px-4 py-2 text-start transition-colors duration-100 active:bg-fill">
                  {words}
                </button>
              ) : (
                <div className="flex gap-3 px-4 py-2">{words}</div>
              )}
              {v.note ? (
                <div className="pb-2 pe-4 ps-10">
                  <LineNote note={v.note} onEdit={onNote ? () => onNote(v) : undefined} />
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
    </article>
  );
}
