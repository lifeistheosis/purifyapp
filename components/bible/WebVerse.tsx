"use client";

// The World English Bible with the Greek beside it (2.0; lib/bible/webGreek.ts
// says what the Greek is and how a verse finds it; the plan is
// docs/plans/v2.0/web-interlinear.md).
//
// A WEB chapter with its Greek reads as the English does with Interlinear on:
// each verse the WEB's words and, beside them, the Greek of the verse it stands
// at in the app's own numbering (GreekLine, VerseRow's own line). A Greek word
// opens its card; in the New Testament a WEB word linked to the Greek lights
// its Greek word while either is pointed at, and a tap on it opens that word's
// card with the English word over it, as a word tapped in the English does.
// Words with no link are plain words: nothing is offered that does nothing.

import { Fragment, startTransition, useEffect, useRef, useState, type MouseEvent, type MutableRefObject, type ReactNode } from "react";

import { loadInterlinear, loadStrongs, loadWebGreek, peekInterlinear, peekStrongs, peekWebGreek } from "@/lib/bible/chapterData";
import type { OpenedInterlinear } from "@/lib/bible/interlinearColumns";
import type { Token } from "@/lib/bible/load";
import type { StrongsEntry } from "@/lib/bible/strongs";
import { appChaptersOf, webWordParts, type WebGreekBook } from "@/lib/bible/webGreek";
import { highlightVars } from "@/lib/bible/highlightPalette";
import { plainMeaning } from "@/lib/bible/plainMeaning";
import { webWordsGreek, webWordsThatOpen } from "@/lib/bible/webGreekWords";
import { englishOccurrences, greekFor, openWordHover, WORD_LIT, type WordHover } from "@/lib/bible/wordAlign";

import { MarkedWords, VerseLabel, type FathersMark, type VerseLook, type WordGreek } from "./DownloadedVerse";
import { GreekLine } from "./GreekLine";
import { WordPopover } from "./WordPopover";

/** A WEB verse's Greek: the app's verse it stands at, its words, and (New Testament) its words' links. */
export type WebGreekVerse = {
  /** The Greek's number before it: the verse's own, or the app's place where that is otherwise ("50:1"). */
  label: number | string;
  text?: string;
  tokens?: Token[];
  links?: number[];
};

export type WebGreekPage = {
  strongs: Record<string, StrongsEntry>;
  /** By the WEB's own chapter, then its verse. */
  chapters: Map<number, Map<number, WebGreekVerse>>;
};

/**
 * The Greek for the WEB chapters on a page, read when `enabled`: the book's
 * places (/bible-data/web-greek), then the Greek of the app's chapters they
 * point to and the lexicon. Null while it is read, or where none of the
 * page's chapters has its Greek.
 */
export function useWebGreek(book: string, chapters: readonly number[], enabled: boolean): WebGreekPage | null {
  const key = enabled && chapters.length ? `${book}|${chapters.join(",")}` : null;
  const [read, setRead] = useState<{ key: string; page: WebGreekPage | null } | null>(null);
  // Where every part is already read (the ••• sheet reads them ahead,
  // lib/bible/warmInterlinear.ts), the page is drawn with its Greek in the
  // same turn as the switch (build 102 note 7), not English rows first.
  if (key && read?.key !== key) {
    const [slug, list] = key.split("|");
    const ready = webGreekReady(slug, list.split(",").map(Number));
    if (ready) setRead({ key, page: ready.page });
  }
  useEffect(() => {
    if (!key) return;
    const [slug, list] = key.split("|");
    const wantedChapters = list.split(",").map(Number);
    let live = true;
    // Drawn as a transition React can pause for each frame, as the switch is (useInterlinearDrawn).
    const done = (page: WebGreekPage | null) => {
      if (live) startTransition(() => setRead((had) => (had?.key === key ? had : { key, page })));
    };
    void (async () => {
      const file = await loadWebGreek(slug);
      const wanted = wantedChapters.filter((c) => file?.chapters[String(c)]);
      if (!file || !wanted.length) return done(null);
      const appChapters = appChaptersFor(file, wanted);
      const [lines, strongs] = await Promise.all([Promise.all(appChapters.map((c) => loadInterlinear(slug, c))), loadStrongs()]);
      done(webGreekPage(file, wanted, new Map(appChapters.map((c, i) => [c, lines[i]] as const)), strongs));
    })();
    return () => {
      live = false;
    };
  }, [key]);
  if (!key) return null;
  return read?.key === key ? read.page : null;
}

const appChaptersFor = (file: WebGreekBook, wanted: readonly number[]) => [...new Set(wanted.flatMap((c) => appChaptersOf(file.chapters[String(c)])))];

/** The page's Greek from what was read: each wanted WEB chapter's verses, at their places in the app's chapters. */
function webGreekPage(
  file: WebGreekBook,
  wanted: readonly number[],
  byApp: Map<number, OpenedInterlinear | null>,
  strongs: Record<string, StrongsEntry> | null,
): WebGreekPage {
  const out = new Map<number, Map<number, WebGreekVerse>>();
  for (const c of wanted) {
    const chapter = file.chapters[String(c)];
    const verses = new Map<number, WebGreekVerse>();
    for (const [first, last, ac, af] of chapter.at) {
      for (let v = first; v <= last; v += 1) {
        const av = af + (v - first);
        const greek = byApp.get(ac);
        verses.set(v, {
          label: ac === c && av === v ? v : `${ac}:${av}`,
          text: greek?.text[av],
          tokens: greek?.tokens[av],
          links: chapter.links?.[String(v)],
        });
      }
    }
    out.set(c, verses);
  }
  return { strongs: strongs ?? {}, chapters: out };
}

/**
 * The page's Greek if every part of it is already read: the book's places,
 * each app chapter's Greek and the lexicon. Null when any is still to be read
 * (a chapter that has no Greek is never kept, so it is read as before).
 */
function webGreekReady(slug: string, wantedChapters: readonly number[]): { page: WebGreekPage | null } | null {
  const file = peekWebGreek(slug);
  if (!file) return null;
  const wanted = wantedChapters.filter((c) => file.chapters[String(c)]);
  if (!wanted.length) return { page: null };
  const appChapters = appChaptersFor(file, wanted);
  const lines = appChapters.map((c) => peekInterlinear(slug, c));
  const strongs = peekStrongs();
  if (!strongs || lines.some((l) => !l)) return null;
  return { page: webGreekPage(file, wanted, new Map(appChapters.map((c, i) => [c, lines[i]] as const)), strongs) };
}

/** One WEB verse: its words, and the Greek beside them where it has any. */
export function WebVerse({
  label,
  at,
  words,
  greek,
  strongs,
  onWordStudy,
  look,
  wordsOpenGreek = true,
  greekOpenerRef,
  mark: fathersMark = null,
}: {
  label: number | string;
  /** The verse's place, "john 1:1", for what the card of one of its words says first (lib/bible/plainMeaning.ts). */
  at: string;
  words: string;
  greek: WebGreekVerse | undefined;
  strongs: Record<string, StrongsEntry>;
  onWordStudy: (s: string, lemma?: string) => void;
  /** How the verse wears its marks: the whole verse's highlight and the words marked (2.0, components/bible/DownloadedVerse.tsx). */
  look?: VerseLook;
  /** A tap on a linked word opens its Greek. Off where the verse's tools take the tap (2.0): the window's card opens it instead. */
  wordsOpenGreek?: boolean;
  /** Filled with the way to open the Greek of the verse's nth word, for the window's card (2.0). */
  greekOpenerRef?: MutableRefObject<WordGreek | null>;
  /** The Fathers' mark on the verse's number, where they comment on the app's verse it stands for (2.0). */
  mark?: FathersMark | null;
}) {
  const [hover, setHover] = useState<WordHover>(null);
  const [open, setOpen] = useState<{ index: number; rect: DOMRect; english?: string } | null>(null);
  const tokens = greek?.tokens;
  const hasGreek = !!greek && (!!greek.text || (tokens?.length ?? 0) > 0);
  const parts = webWordParts(words);
  const tags =
    hasGreek && tokens?.length && greek.links?.length === parts.length
      ? parts.map((p, k) => ({ w: p.word, s: greek.links![k] ? String(greek.links![k]) : undefined }))
      : null;
  const occurrences = tags ? englishOccurrences(tags) : [];
  // The word whose card is open stays lit, with its English, while the chapter moves under the card (build 102 note 8).
  const linked = openWordHover(tokens, open?.index) ?? hover;
  const matched = (k: number) => !!linked && !!tags?.[k]?.s && tags[k].s === linked.s && occurrences[k] === linked.occ;

  // The window's card opens a word's Greek here, at the word on the page (2.0), by the
  // card's own count of the words (lib/bible/webGreekWords.ts). Kept current on every draw.
  const wordsRef = useRef<HTMLParagraphElement | null>(null);
  useEffect(() => {
    if (!greekOpenerRef) return;
    const list = () => webWordsGreek(words, hasGreek ? greek : undefined);
    greekOpenerRef.current = {
      opens: () => webWordsThatOpen(list()),
      open: (word) => {
        const w = list()[word];
        const el = w ? wordsRef.current?.querySelector<HTMLElement>(`[data-web-word="${w.part}"]`) : null;
        if (!w || !el) return false;
        setOpen({ index: w.greek, rect: el.getBoundingClientRect(), english: parts[w.part].word.replace(/[^\p{L}\p{N}'’-]/gu, "") });
        return true;
      },
    };
    return () => {
      greekOpenerRef.current = null;
    };
  });

  const number = label !== "" ? <VerseLabel label={label} mark={fathersMark} /> : null;

  // The verse's highlight, worn as the default Bible's words wear it.
  const highlight = look?.verseColor ?? null;
  const lit = (inner: ReactNode) =>
    highlight ? (
      <span data-hl-color={highlight} style={highlightVars(highlight)} className="box-decoration-clone rounded-[6px] bg-[var(--hl-verse)]">
        {inner}
      </span>
    ) : (
      inner
    );

  if (!hasGreek) {
    return look ? (
      <MarkedWords label={label} words={words} look={look} mark={fathersMark} />
    ) : (
      <p data-verse-words="" className="indent-0 min-w-0">
        {number}
        {words}
      </p>
    );
  }
  // The words marked (2.0): each word part that has a word is a word of the verse, counted as the window's card counts them.
  const marked = look?.words;
  const tint = look?.wordColor ? { ...(highlightVars(look.wordColor) as React.CSSProperties), backgroundColor: "var(--hl-word)" } : undefined;
  const wordAt: number[] = [];
  let counted = 0;
  for (const p of parts) wordAt.push(p.word ? counted++ : -1);
  const isMarked = (k: number) => !!marked && wordAt[k] >= 0 && marked.has(wordAt[k]);

  // A tap on a linked word opens its Greek word's card, the word itself said over it.
  function openPart(k: number, el: HTMLElement): boolean {
    if (!tags || !tokens || !tags[k]?.s) return false;
    const g = greekFor(tags, tokens, k);
    if (g === null) return false;
    setOpen({ index: g, rect: el.getBoundingClientRect(), english: parts[k].word.replace(/[^\p{L}\p{N}'’-]/gu, "") });
    return true;
  }
  function onWordsClick(e: MouseEvent<HTMLParagraphElement>) {
    const el = (e.target as Element).closest("[data-web-word]") as HTMLElement | null;
    const k = el ? Number(el.dataset.webWord) : NaN;
    if (el && Number.isFinite(k)) openPart(k, el);
  }

  const token = open && tokens ? tokens[open.index] : null;
  return (
    <div className="grid grid-cols-2 gap-x-3 md:gap-x-6 gap-y-2">
      {/* The words are the WEB's, as they stand; a linked word answers a tap with its Greek
          (the Greek line beside it is the keyboard's way to every card). */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events */}
      <p ref={wordsRef} data-verse-words="" lang="en" dir="ltr" className="indent-0 min-w-0" onClick={tags && wordsOpenGreek ? onWordsClick : undefined}>
        {number}
        {lit(tags
          ? parts.map((p, k) => {
              const lit = matched(k);
              const bridge = lit && matched(k + 1);
              const mark = isMarked(k);
              const markBridge = mark && isMarked(k + 1);
              const markAttrs = mark && look?.wordColor ? { "data-hl-color": look.wordColor } : {};
              return (
                <Fragment key={k}>
                  {tags[k].s ? (
                    <span
                      data-web-word={k}
                      data-word-idx={wordAt[k]}
                      {...markAttrs}
                      className="cursor-pointer rounded-[3px] transition-colors duration-100"
                      style={lit ? WORD_LIT : mark ? tint : undefined}
                      onMouseEnter={() => setHover({ s: tags[k].s!, occ: occurrences[k] })}
                      onMouseLeave={() => setHover(null)}
                    >
                      {p.word}
                    </span>
                  ) : p.word ? (
                    <span data-word-idx={wordAt[k]} {...markAttrs} className="rounded-[3px] transition-colors" style={mark ? tint : undefined}>
                      {p.word}
                    </span>
                  ) : null}
                  {p.after ? (
                    <span
                      {...(markBridge && look?.wordColor ? { "data-hl-color": look.wordColor } : {})}
                      style={bridge ? { backgroundColor: WORD_LIT.backgroundColor } : markBridge ? tint : undefined}
                    >
                      {p.after}
                    </span>
                  ) : null}
                </Fragment>
              );
            })
          : words)}
      </p>
      <GreekLine
        label={greek.label}
        text={greek.text}
        tokens={tokens}
        hover={linked}
        onHover={setHover}
        onOpen={(index, el) => setOpen({ index, rect: el.getBoundingClientRect() })}
      />
      {open && token ? (
        <WordPopover
          token={token}
          entry={token.s ? (strongs[token.s] ?? null) : null}
          plain={plainMeaning(strongs[token.s ?? ""], token.s, at, words)}
          anchorRect={open.rect}
          english={open.english}
          onClose={() => setOpen(null)}
          onWordStudy={
            token.s
              ? () => {
                  const s = token.s!;
                  setOpen(null);
                  onWordStudy(s, strongs[s]?.l);
                }
              : undefined
          }
        />
      ) : null}
    </div>
  );
}
