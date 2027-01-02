"use client";

// The field at the head of "What will you learn?": a verse by its reference, a line to be found in the Fathers, or a reader's
// own words, in one place (before N32 each had a field of its own behind a pill). Under it stands only what fits what was
// typed. A verse is shown from the Bible the app carries before it is taken, and is never typed. A line is learned under a
// saint's name only when "Who said it" finds it in a book, and then in the book's words; one it does not find may be learned
// as the reader's own, which name no one (the arbiter, 2026-11-11).

import { useEffect, useMemo, useRef, useState } from "react";

import { SourceLine } from "@/components/citations/SourceLine";
import { SourceMark } from "@/components/florilegium/Cover";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Close } from "@/components/ui/icons/Close";
import { Reference } from "@/components/bible/Reference";
import { apiFetch } from "@/lib/api/client";
import { localBookNames, referenceIn } from "@/lib/bible/books";
import { cn } from "@/lib/cn";
import { useIsNative } from "@/lib/platform/native";
import { useCoversVersion } from "@/lib/readAloud/useCovers";
import { learnPicture, quotePicture } from "@/lib/remember/faces";
import { OWN_MAX, ownItem, quoteItem, verseItem, type LearnItem, type LearnVerse } from "@/lib/remember/items";
import { citeUnder, foundQuote, type FoundAnswer } from "@/lib/remember/sources";
import { keptWordsOf, useVerseWords, verseWordsWhenHere } from "@/lib/saved/verseWords";
import { referencesIn } from "@/lib/search/references";
import { glide } from "@/lib/ui/glide";
import { HOLD_MS, partsAfter } from "@/lib/ui/inPageMove";
import { scrollBehavior } from "@/lib/ui/motion";

/**
 * The reader took this up: chosen from what they have, or kept and chosen. `from` holds the picture it opens from. `typed`
 * empties the field it was typed into, once that picture is on its way: its card stands in the list from then on.
 */
export type Take = (item: LearnItem, how: "choose" | "keep", from: Element, typed?: () => void) => void;

/** As many words as "Who said it" needs. */
const MIN_WORDS = 5;
/** A short text that ends in a number reads as a reference. */
const LIKE_A_PLACE = /\d\s*$/;

type Answer = { kind: "none" } | { kind: "busy" } | { kind: "done"; found: FoundAnswer[] } | { kind: "said"; key: string };
const NO_ANSWER: Answer = { kind: "none" };

const wordsIn = (line: string) => (line.match(/[\p{L}\p{N}]+/gu) ?? []).length;

/** The verse a text names; or that it names a chapter, or no place at all, though it reads as one. */
function placeIn(line: string, books: Readonly<Record<string, string>>): LearnVerse | "chapter" | "nowhere" | null {
  if (!/\d/.test(line)) return null;
  const named = referencesIn(line, books);
  const verse = named.find((r) => r.kind === "verse");
  if (verse?.kind === "verse") return verseItem({ book: verse.book.slug, chapter: verse.chapter, verse: verse.verse, label: `${verse.book.name} ${verse.chapter}:${verse.verse}` });
  if (line.length < 3 || wordsIn(line) >= MIN_WORDS || !LIKE_A_PLACE.test(line)) return null;
  return named.length ? "chapter" : "nowhere";
}

/** What stands under the field for a text, by name: while it is the same, a letter more moves nothing. */
const standsUnder = (line: string, books: Readonly<Record<string, string>>): string => {
  const place = placeIn(line, books);
  if (!line) return "";
  if (place) return typeof place === "string" ? place : place.key;
  return wordsIn(line) >= MIN_WORDS ? "line" : "words";
};

export function Ask({ onTake }: { onTake: Take }) {
  const { t } = useTranslate();
  const books = useMemo(() => localBookNames(t), [t]);
  const [text, setText] = useState("");
  // What stands under the field answers to this: what is typed, but for a verse whose own words are still on their way.
  const [told, setTold] = useState("");
  const [answer, setAnswer] = useState<Answer>(NO_ANSWER);
  const field = useRef<HTMLTextAreaElement>(null);
  const under = useRef<HTMLDivElement>(null);

  const line = told.trim();
  const place = useMemo(() => placeIn(line, books), [line, books]);
  const verse = place && typeof place === "object" ? place : null;
  const enough = wordsIn(line) >= MIN_WORDS;
  const tooLong = [...line].length > OWN_MAX;

  /** What opens under the field is let down, and what follows it glides. */
  const gently = (change: () => void) => glide(change, { moves: partsAfter(under.current), opens: () => [under.current] });

  const type = (next: string) => {
    setText(next);
    const show = () => {
      setTold(next);
      setAnswer(NO_ANSWER);
    };
    const now = next.trim();
    if (answer.kind === "none" && standsUnder(line, books) === standsUnder(now, books)) return show();
    const named = placeIn(now, books);
    if (!named || typeof named !== "object" || keptWordsOf(named.book, named.chapter, named.verse)) return gently(show);
    // A verse's card comes down whole, its words in it: they are waited for, a moment at the most.
    const moment = new Promise((past) => window.setTimeout(past, HOLD_MS));
    void Promise.race([verseWordsWhenHere(named.book, named.chapter, named.verse), moment]).then(() => {
      if (field.current?.value === next) gently(show);
    });
  };

  const say = (next: Answer) => {
    gently(() => setAnswer(next));
    if (next.kind === "done" || next.kind === "said") under.current?.scrollIntoView({ block: "nearest", behavior: scrollBehavior() });
  };

  async function find() {
    if (answer.kind === "busy") return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return say({ kind: "said", key: "learn.offline" });
    // The keyboard goes down, so the answer has the screen.
    field.current?.blur();
    setAnswer({ kind: "busy" });
    const asked = line;
    // An answer that comes after the line was changed is not its answer.
    const reply = (next: Answer) => {
      if (field.current?.value.trim() === asked) say(next);
    };
    try {
      const res = await apiFetch(`/api/quotes/find?q=${encodeURIComponent(asked)}`);
      if (res.status === 429) return reply({ kind: "said", key: "whoSaidIt.slow" });
      if (res.status === 400) return reply({ kind: "said", key: "whoSaidIt.tooShort" });
      if (!res.ok) return reply({ kind: "said", key: "whoSaidIt.error" });
      const body = (await res.json()) as { found: FoundAnswer[] };
      reply({ kind: "done", found: body.found ?? [] });
    } catch {
      // No answer at all: the request never reached the website.
      reply({ kind: "said", key: "learn.offline" });
    }
  }

  const empty = () => {
    setText("");
    setTold("");
    setAnswer(NO_ANSWER);
  };
  const take: Take = (item, how, from) => onTake(item, how, from, empty);
  const takeOwn = (from: Element) => {
    const item = ownItem(line);
    if (item) take(item, "keep", from);
  };

  return (
    <div data-learn-ask="">
      <div className="learn-field" data-words={text || t("learnNew.field")}>
        <textarea
          ref={field}
          data-learn-field=""
          dir="auto"
          rows={1}
          value={text}
          maxLength={600}
          enterKeyHint="done"
          autoComplete="off"
          spellCheck={false}
          aria-label={t("learnNew.field")}
          placeholder={t("learnNew.field")}
          onChange={(e) => type(e.target.value)}
          onKeyDown={(e) => {
            // It holds one line of words: Enter puts the keyboard down.
            if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
            e.preventDefault();
            e.currentTarget.blur();
          }}
          className="ui-field"
        />
        {text ? (
          <button
            type="button"
            data-learn-clear=""
            aria-label={t("study.clear")}
            onClick={() => {
              type("");
              field.current?.focus();
            }}
            className="ui-icon learn-field-clear"
          >
            <Close size={18} />
          </button>
        ) : null}
      </div>

      <div ref={under} aria-live="polite" className="learn-under">
        {!line ? null : verse ? (
          <Offered key={verse.key} item={verse} gently={gently} onTake={take} />
        ) : answer.kind === "done" && answer.found.length ? (
          <ol className="learn-found">
            {answer.found.map((f, at) => (
              <Found key={f.cite.href} answer={f} first={at === 0} onTake={take} />
            ))}
          </ol>
        ) : answer.kind === "done" ? (
          <div data-learn-found="none" className="ui-card mt-3">
            <p className="ui-line">{t("whoSaidIt.none")}</p>
            {tooLong ? (
              <p className="ui-line mt-3">{t("learn.tooLong")}</p>
            ) : (
              <button type="button" data-learn-as-own="" onClick={(e) => takeOwn(e.currentTarget)} className="ui-quiet learn-on-card tap-press mt-4 w-full">
                {t("learn.asOwn")}
              </button>
            )}
          </div>
        ) : (
          <>
            {place === "nowhere" ? (
              <p data-learn-none="" className="ui-line mt-3">
                {t("learn.verseNone")}
              </p>
            ) : place === "chapter" ? (
              <p data-learn-hint="" className="ui-line mt-3">
                {t("learn.verseHint")}
              </p>
            ) : null}
            {answer.kind === "said" ? (
              <p data-learn-said={answer.key} className="ui-line mt-3">
                {t(answer.key)}
              </p>
            ) : null}
            {place ? null : (
              <ul className="ui-group mt-1">
                {enough ? (
                  <li>
                    <button type="button" data-learn-find="" aria-busy={answer.kind === "busy" || undefined} onClick={() => void find()} className="ui-row">
                      <span className="flex-1">{t("whoSaidIt.title")}</span>
                      <span className="learn-do">{t(answer.kind === "busy" ? "whoSaidIt.searching" : "whoSaidIt.find")}</span>
                    </button>
                  </li>
                ) : null}
                <li>
                  {tooLong ? (
                    <p className="ui-row">
                      <span className="ui-words">
                        {t("remember.own")}
                        <small>{t("learn.tooLong")}</small>
                      </span>
                    </p>
                  ) : (
                    <button type="button" data-learn-take="own" onClick={(e) => takeOwn(e.currentTarget)} className="ui-row">
                      <span className="flex-1">{t("remember.own")}</span>
                      <span className="learn-do">{t("learn.take")}</span>
                    </button>
                  )}
                </li>
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/** The verse a reference names, in the words of the Bible the app carries. */
function Offered({ item, gently, onTake }: { item: LearnVerse; gently: (change: () => void) => void; onTake: Take }) {
  const { t } = useTranslate();
  const native = useIsNative();
  useCoversVersion();
  const now = useVerseWords(item.book, item.chapter, item.verse, true);
  const card = useRef<HTMLDivElement>(null);
  // Words that come after the card has come let it down to its height.
  const [words, setWords] = useState(now);
  useEffect(() => {
    if (words === now) return;
    const at = requestAnimationFrame(() => gently(() => setWords(now)));
    return () => cancelAnimationFrame(at);
  }, [words, now, gently]);
  return (
    <div ref={card} data-learn-offered="" className="ui-card mt-3">
      <p className="learn-who">
        <span data-learn-face={item.key} className="learn-mark">
          <SourceMark picture={learnPicture(item, native)} book />
        </span>
        <Reference>{referenceIn(item.label, item.book, localBookNames(t))}</Reference>
      </p>
      {words.text ? (
        <p className="learn-said" dir="auto">
          {words.text}
        </p>
      ) : (
        <p className="ui-line mt-3">{t(words.status === "missing" ? "remember.offline" : "common.loading")}</p>
      )}
      <button
        type="button"
        data-learn-take="verse"
        disabled={!words.text}
        onClick={() => {
          if (card.current) onTake({ ...item, addedAt: Date.now() }, "keep", card.current);
        }}
        className="ui-full tap-press mt-4 w-full"
      >
        {t("learn.take")}
      </button>
    </div>
  );
}

/** A line found in a book: the book's own words, under the author on its cover, with the place they stand at. The nearest stands first, and has the main button. */
function Found({ answer, first, onTake }: { answer: FoundAnswer; first: boolean; onTake: Take }) {
  const { t } = useTranslate();
  const native = useIsNative();
  const card = useRef<HTMLLIElement>(null);
  const offer = useMemo(() => foundQuote(answer), [answer]);
  const item = useMemo(() => (offer ? quoteItem(offer) : null), [offer]);
  if (!offer || !item) return null;
  return (
    <li ref={card} data-learn-found={answer.match} className="ui-card mt-3">
      <p className="ui-line">{t(answer.match === "exact" ? "whoSaidIt.exact" : "whoSaidIt.close")}</p>
      <p className="learn-who mt-3">
        <span data-learn-face={item.key} className="learn-mark">
          <SourceMark picture={quotePicture(offer.by, native)} book={false} />
        </span>
        <span lang="en" dir="ltr">
          {offer.by}
        </span>
      </p>
      <blockquote lang="en" dir="ltr" className="learn-said">
        {offer.text}
      </blockquote>
      <SourceLine cite={citeUnder(offer.by, offer.cite)} className="mt-2" />
      <button
        type="button"
        data-learn-take="quote"
        onClick={() => {
          if (card.current) onTake({ ...item, addedAt: Date.now() }, "keep", card.current);
        }}
        className={cn("ui-quiet tap-press mt-4 w-full", first ? "ui-on" : "learn-on-card")}
      >
        {t("learn.take")}
      </button>
    </li>
  );
}
