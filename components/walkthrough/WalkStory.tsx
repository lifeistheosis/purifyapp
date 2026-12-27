"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Check } from "@/components/ui/icons/Check";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { movePage } from "@/lib/ui/inPageMove";
import { useTakingOver } from "@/lib/ui/useTakingOver";
import { foldAt, standsAt, type Stands, type StoryPart } from "@/lib/walkthroughs/story";

/** What the reader opened or closed by hand, by the book, kept for the visit: back from a chapter, the part it is in stands as it did. */
const BY_HAND = new Map<string, Readonly<Record<string, boolean>>>();

/**
 * The walk as the story it is (note 74): the book's parts in order, each a name and one line that says what happens in it. The
 * part in hand stands open at its chapters, and the next chapter says how it begins. What is behind is its name and a check,
 * so the way walked grows short and the way ahead is what one reads. Any part opens at a tap.
 *
 * As the server writes it nothing is hidden: a page whose script never runs, and a search engine, have all the chapters and
 * their links. A script on its way marks the page before the first paint (lib/ui/motionPrepaint.ts), and by that mark
 * ./walk.css closes the parts from the first, so nothing moves when this takes over.
 *
 * No road, no stations and no drawing (his note of 2026-10-16): the walk is seen in the words.
 */
export function WalkStory({
  book,
  parts,
  walked,
  next,
}: {
  book: string;
  parts: StoryPart[];
  walked: ReadonlySet<number>;
  /** The chapter to walk next; null once every one is walked. */
  next: number | null;
}) {
  const stands = parts.map((p) => standsAt(p, walked, next));
  // Walked in full, the story is told whole again, each part with its line and its check.
  const whole = stands.every((s) => s === "behind");
  const fold = foldAt(parts.map((p, i) => ({ stands: whole ? "ahead" : stands[i], chapters: p.chapters.length })));
  // The part in hand is open until the reader closes it, and the others are closed until they open one.
  const [byHand, setByHand] = useState(() => BY_HAND.get(book) ?? {});
  const turn = (part: string, open: boolean) => {
    const now = { ...byHand, [part]: open };
    BY_HAND.set(book, now);
    setByHand(now);
  };

  const column = (from: number, to: number) => (
    <ol className="wk-parts">
      {parts.slice(from, to).map((p, i) => (
        <Part
          key={p.id}
          book={book}
          part={p}
          stands={stands[from + i]}
          told={whole || stands[from + i] !== "behind"}
          open={byHand[p.id] ?? stands[from + i] === "here"}
          walked={walked}
          next={next}
          onToggle={(open) => turn(p.id, open)}
        />
      ))}
    </ol>
  );
  return (
    <div className="wk-story">
      {column(0, fold)}
      {fold < parts.length ? column(fold, parts.length) : null}
    </div>
  );
}

function Part({
  book,
  part,
  stands,
  told,
  open,
  walked,
  next,
  onToggle,
}: {
  book: string;
  part: StoryPart;
  stands: Stands;
  /** Whether it says its line while it is closed: what is behind is its name alone. */
  told: boolean;
  open: boolean;
  walked: ReadonlySet<number>;
  next: number | null;
  onToggle: (open: boolean) => void;
}) {
  const { t } = useTranslate();
  const plain = useTakingOver();
  const id = useId();
  const chapters = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLParagraphElement>(null);
  const first = part.chapters[0].n;
  const last = part.chapters[part.chapters.length - 1].n;
  // Every open part says one line: the part in hand how its next chapter begins, any other its own, which stays where it was
  // while the chapters are let down under it.
  const says = open ? stands !== "here" : told;
  // The arrow stands on the line the name's last word stands on. On a page read from the right it stands before the name, so
  // that the name's edge is its line's edge there too.
  const [, words, word] = /^(.*?)\s*(\S+)$/.exec(part.title)!;

  return (
    <li className="wk-part" data-told={told || undefined} data-open={open || undefined}>
      <h2>
        <button
          type="button"
          aria-expanded={plain ? undefined : open}
          aria-controls={`${id}-chapters`}
          aria-describedby={told && !open ? `${id}-line` : undefined}
          onClick={() => movePage(() => onToggle(!open), { grows: [chapters.current, line.current] })}
          className="wk-part-door"
        >
          <span lang="en" dir="ltr" className="wk-part-name">
            <ChevronDown size={18} className="wk-turn wk-turn-rtl" />
            {words ? `${words} ` : null}
            <span className="whitespace-nowrap">
              {word}
              <ChevronDown size={18} className="wk-turn wk-turn-ltr" />
            </span>
          </span>
          {stands === "behind" ? (
            <>
              <Check size={20} className="wk-check" />
              <span className="sr-only">{t("walk.walked")}</span>
            </>
          ) : (
            <span className="wk-part-from">
              <span className="sr-only">{t("walk.chapterNav")} </span>
              <span dir="ltr">{first === last ? first : `${first}–${last}`}</span>
            </span>
          )}
        </button>
      </h2>
      <p ref={line} id={`${id}-line`} lang="en" dir="ltr" hidden={!says} className="wk-part-line">
        {part.line}
      </p>
      <div ref={chapters} id={`${id}-chapters`} hidden={!open && !plain} className="wk-part-chapters">
        <ol start={first} className="wk-chapters">
          {part.chapters.map((c) => {
            const done = walked.has(c.n);
            const up = c.n === next;
            return (
              <li key={c.n} data-next={up || undefined}>
                <Link href={`/walkthroughs/${book}/${c.n}`} prefetch={false} className="wk-chapter min-h-[44px] tap-press">
                  <span className="wk-n">{c.n}</span>
                  <span lang="en" dir="ltr" className="wk-chapter-name">
                    {c.title}
                  </span>
                  {done ? (
                    <>
                      <Check size={18} className="wk-check" />
                      <span className="sr-only">{t("walk.walked")}</span>
                    </>
                  ) : null}
                  {/* The way on over the story already names it: here it is only seen, and said to a screen reader. */}
                  {up ? <span className="sr-only">{t("walk.upNext")}</span> : null}
                  {up && c.line ? (
                    <span lang="en" dir="ltr" className="wk-chapter-line">
                      {c.line}
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </li>
  );
}
