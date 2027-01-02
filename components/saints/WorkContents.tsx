"use client";

import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChapterRow, widestLabel } from "@/components/reading/ChapterRows";
import css from "@/components/reading/front.module.css";
import { ShareWorkRow } from "@/components/reading/ShareWorkRow";
import { Book } from "@/components/ui/icons/Book";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { Sheet } from "@/components/ui/Sheet";
import { cn } from "@/lib/cn";
import { numberSaid, type ChapterLine, type PartLine } from "@/lib/reading/chapterLines";
import type { WorkShare } from "@/lib/reading/shareWork";

import { usePartWords } from "./partWords";

/** From this many chapters a book's contents can be searched. */
const SEARCHED = 12;
/** From this many rows only those near the screen are drawn. */
const MANY = 60;

/**
 * A book's contents, over the chapter being read (1.8, his pick A of r3-29; anew with N24): every chapter by its name, with
 * how long it takes, the one being read marked. Until now a numbered book was a grid of bare numbers, and The Abgar
 * Documents twenty of them (his photo). They are the same rows its own page begins with (components/reading/ChapterRows.tsx).
 *
 *  - A book in two levels lists its larger parts; a tap opens one at its chapters, in its place, and keeps the row where
 *    the finger is. The one being read stands open. A part the edition leaves out says so. So do the long books whose
 *    chapters stand inside their parts (the Confessions, On the Incarnation): a chapter there opens at its place.
 *  - A long book is searched, by a chapter's name or its number.
 *  - Over them, two small doors: About this book, and Share, the whole work to the phone's share sheet (1.9, build 95
 *    note 15: components/reading/ShareWorkRow.tsx).
 *  - A work of one part has nothing to choose, and no list.
 *
 * Choosing closes the sheet and opens the chapter, in the same page (its address, #sN).
 */
export function WorkContents({
  open,
  onClose,
  title,
  lines,
  current,
  onGo,
  onAbout,
  share,
}: {
  open: boolean;
  onClose: () => void;
  /** The work's title, the sheet's. */
  title: string;
  /** Its parts and chapters by name (lib/reading/chapterLines.ts). */
  lines: readonly (ChapterLine | PartLine)[];
  /** The part being read, and the paragraph of it; none while the book has not been begun. */
  current: { n: number; paragraph: number } | null;
  onGo: (n: number, i?: number) => void;
  /** About this book; none where the work has no book's page. */
  onAbout?: () => void;
  /** The work, as Share hands it on (lib/reading/shareWork.ts). */
  share?: WorkShare;
}) {
  const { t, tn } = useTranslate();
  const { say } = usePartWords();
  const chapters = useMemo(() => lines.flatMap((l) => ("part" in l ? l.lines : [l])), [lines]);
  const reading = useMemo(() => (current ? chapters.findLast((c) => c.n === current.n && (c.i ?? 0) <= current.paragraph) ?? null : null), [chapters, current]);
  const group = lines.find((l): l is PartLine => "part" in l && reading !== null && l.lines.includes(reading))?.key ?? null;
  // The part whose chapters show. Each opening starts on the one being read, with nothing searched.
  const [openKey, setOpenKey] = useState<string | null>(group);
  const [asked, setAsked] = useState("");
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setOpenKey(group);
      setAsked("");
    }
  }

  const list = useRef<HTMLDivElement | null>(null);
  const tapped = useRef<{ key: string; top: number } | null>(null);

  // As the sheet opens: the chapter being read in the middle of what it shows.
  const placeList = useCallback((el: HTMLDivElement | null) => {
    list.current = el;
    const scroller = el?.parentElement;
    const row = el?.querySelector<HTMLElement>("[aria-current='page']");
    if (!scroller || !row) return;
    const s = scroller.getBoundingClientRect();
    const r = row.getBoundingClientRect();
    scroller.scrollTop = Math.max(0, r.top - s.top + scroller.scrollTop - Math.max(0, (s.height - r.height) / 2));
  }, []);

  function toggle(key: string, row: HTMLElement) {
    tapped.current = { key, top: row.getBoundingClientRect().top };
    setOpenKey((now) => (now === key ? null : key));
  }

  // Chapters closing above the row would lift it from under the finger: put it back. The app brings what opened into view
  // itself, in this sheet's own scroll (lib/ui/showOpened.ts).
  useLayoutEffect(() => {
    const was = tapped.current;
    tapped.current = null;
    const scroller = list.current?.parentElement;
    const row = was ? list.current?.querySelector<HTMLElement>(`[data-part="${was.key}"]`) : null;
    if (!was || !scroller || !row) return;
    scroller.scrollBy({ top: row.getBoundingClientRect().top - was.top, behavior: "instant" });
  }, [openKey]);

  function go(n: number, i?: number) {
    onClose();
    if (reading?.n !== n || reading.i !== i) onGo(n, i);
  }

  const digits = useMemo(() => widestLabel(chapters), [chapters]);
  const words = asked.trim().toLowerCase();
  const found = useMemo(() => {
    if (!words) return null;
    const number = /^\d+$/.test(words) ? Number(words) : null;
    return chapters.filter((c) => c.label?.toLowerCase() === words || (number !== null && numberSaid(c.label ?? c.name) === number) || `${c.name} ${c.opens ?? ""}`.toLowerCase().includes(words));
  }, [chapters, words]);
  const far = chapters.length >= MANY ? css.far : undefined;

  const lead =
    onAbout || share || chapters.length >= SEARCHED ? (
      <div className="grid gap-3 pb-3">
        <div className={css.doors}>
          {onAbout ? (
            <button
              type="button"
              aria-haspopup="dialog"
              data-about-book=""
              onClick={() => {
                onClose();
                onAbout();
              }}
              className="ui-quiet"
            >
              <Book size={20} className="shrink-0" />
              <span>{t("bible.aboutThisBook")}</span>
            </button>
          ) : null}
          {share ? <ShareWorkRow share={share} className="ui-quiet" onShared={onClose} /> : null}
        </div>
        {chapters.length >= SEARCHED ? (
          <input
            type="search"
            dir="auto"
            value={asked}
            onChange={(e) => setAsked(e.target.value)}
            placeholder={t("common.search")}
            aria-label={t("common.search")}
            enterKeyHint="search"
            autoComplete="off"
            className="ui-field"
          />
        ) : null}
      </div>
    ) : undefined;

  return (
    // One that can be searched stands at its full height from the first: it sank with every letter typed, as fewer chapters answered.
    <Sheet open={open} onClose={onClose} title={title} openFull desktop lead={lead} panelClassName={chapters.length >= SEARCHED ? "h-[85dvh]" : undefined}>
      <div ref={placeList} data-work-contents="">
        {/* A work of one part lists nothing: no group, not even its edge. */}
        {chapters.length ? (
          <div className="ui-group">
            <ol className={far}>
              {found
                ? found.map((c) => <ChapterRow key={`${c.n}-${c.i}`} line={c} digits={digits} reading={c === reading} onGo={go} />)
                : lines.flatMap((l) => {
                    if (!("part" in l)) return [<ChapterRow key={`${l.n}-${l.i}`} line={l} digits={digits} reading={l === reading} onGo={go} />];
                    if (l.omitted) {
                      return [
                        <li key={l.key} data-omitted="">
                          <div className="ui-row">
                            <span className="ui-words text-quiet">
                              {say(l.part)}
                              <small>{t("reading.part.notInEdition")}</small>
                            </span>
                          </div>
                        </li>,
                      ];
                    }
                    const shown = openKey === l.key;
                    const inside = `part-${l.key}`;
                    return [
                      <li key={l.key}>
                        <button
                          type="button"
                          data-part={l.key}
                          aria-expanded={shown}
                          aria-controls={inside}
                          onClick={(e) => toggle(l.key, e.currentTarget)}
                          className="ui-row w-full text-start"
                        >
                          <span className={cn("ui-words", shown && "font-semibold")}>
                            {say(l.part)}
                            <small className="font-normal">
                              {l.title ? (
                                <span lang="en" dir="ltr">
                                  {l.title}
                                </span>
                              ) : null}
                              {l.title ? " · " : null}
                              {tn("libraryNew.chapters", l.lines.length)}
                            </small>
                          </span>
                          <ChevronDown size={18} className={cn("motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-house", shown && "rotate-180")} />
                        </button>
                        {shown ? (
                          <ol id={inside} className={css.within}>
                            {l.lines.map((c) => (
                              <ChapterRow key={`${c.n}-${c.i}`} line={c} digits={digits} reading={c === reading} onGo={go} />
                            ))}
                          </ol>
                        ) : null}
                      </li>,
                    ];
                  })}
            </ol>
            {found && !found.length ? <p className="ui-line px-5 py-4">{t("libraryNew.noChapter")}</p> : null}
          </div>
        ) : null}
      </div>
    </Sheet>
  );
}
