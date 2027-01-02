"use client";

// A verse to learn by heart (1.7, Purify Plus; drawn again in 2.1's Today,
// docs/plans/update-notes/system/today/, his Yes of January 1, 2027): one
// thing a day, to say from memory.
//
// Each blank is a plate as wide as its word, and the word shows on its plate,
// so nothing moves. It learns in three steps, which the bar at the head
// counts: some of the words, then each word by its first letter, then none
// (lib/remember/blanks.ts). "Show the words" shows them, and a tap on one
// plate shows that word alone. Then the card has two answers in the same row:
// "I know it", and "Not yet", which brings it back tomorrow
// (lib/remember/schedule.ts says when it comes back). Answered, the card says
// when in one line.
//
// Since build 93 note 11 the card asks whatever the reader is learning
// (lib/remember/items.ts): a saved verse, a verse taken by its place, a quote
// from a text the app carries, under whose words they are, or their own
// words, named as theirs. The one they chose is asked first when it is new or
// due (lib/remember/schedule.ts, askedOn), and "Change" at the card's head
// opens the sheet that chooses (components/learn/ChooseSheet.tsx), at any time.
//
// A Plus feature is never hidden (the owner's rule, components/billing/
// UpgradeModal.tsx): a reader without Plus sees the card, its blanks and its
// name, and "Show the words" opens the upgrade sheet named for it.

import Link from "next/link";
import { Fragment, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

import { PlusLock } from "@/components/billing/PlusMark";
import { useUpgradeModal } from "@/components/billing/UpgradeModal";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useLearnSheets } from "@/components/learn/LearnSheets";
import { Check } from "@/components/ui/icons/Check";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiFetch } from "@/lib/api/client";
import { localBookNames } from "@/lib/bible/books";
import { cn } from "@/lib/cn";
import { usePlusFeatures } from "@/lib/entitlements/usePlusFeatures";
import { stepWords, type BlankedWord } from "@/lib/remember/blanks";
import { advanceSet, setById, setKnown, setOfKey, SETS_LIVE } from "@/lib/remember/sets";
import { textDir } from "@/lib/i18n/textDir";
import { learnName, useLearning } from "@/lib/remember/useLearning";
import {
  answer,
  askedOn,
  backWords,
  dayOf,
  keepText,
  stepOf,
  rememberStore,
  type Entry,
  type RememberStep,
} from "@/lib/remember/schedule";

import "./learn-card.css";

const noop = () => () => {};

export function RememberCard({ className }: { className?: string }) {
  const { t } = useTranslate();
  const plus = usePlusFeatures();
  const upgrade = useUpgradeModal();
  const { list, store } = useLearning();
  const learn = useLearnSheets();
  // The schedule lives on the device: nothing is drawn until the page is.
  const client = useSyncExternalStore(noop, () => true, () => false);
  const [today] = useState(() => dayOf(new Date()));
  // Answered before this visit: Today is left clear, as it was. Answered during it, here or in the sheet, the card says when it comes back.
  const [doneAtOpen] = useState(() => rememberStore().answeredOn === dayOf(new Date()));
  const [shownFor, setShownFor] = useState<string | null>(null);
  const [knewKey, setKnewKey] = useState<string | null>(null);
  const [fetched, setFetched] = useState<{ key: string; text: string | null } | null>(null);
  // A set known by heart this visit (2.0): the card shows its finish in place of when the line comes back.
  const [finished, setFinished] = useState<string | null>(null);

  // A set's next line, on a day it has room (lib/remember/sets.ts, nextLineDue).
  useEffect(() => {
    if (SETS_LIVE && client) advanceSet(today);
  }, [client, today]);

  const answeredKey = store.answeredOn === today ? store.answeredKey : undefined;
  const answeredEntry: Entry | undefined = answeredKey ? store.entries[answeredKey] : undefined;
  const back = !doneAtOpen && answeredEntry ? backWords(t, answeredEntry, today) : null;
  const due = useMemo(
    () => (client && store.answeredOn !== today ? askedOn(list, store.entries, store.chosen?.key || undefined, today) : null),
    [client, list, store, today],
  );
  const verse = due?.kind === "verse" ? due : null;
  // A verse's words are kept beside the schedule once fetched; a quote's and the reader's own are the item.
  const kept = due ? (due.kind === "verse" ? (store.texts[due.key] ?? null) : due.text) : null;
  // 1.9: missing words, first letters, then from memory, as it moves up its boxes.
  const step = due ? stepOf(store.entries[due.key]?.box ?? 0) : 1;
  const text = kept ?? (fetched && due && fetched.key === due.key ? fetched.text : null);
  const shown = Boolean(due && shownFor === due.key);

  // A verse's words, the first time: from the website, then kept on the device.
  useEffect(() => {
    if (!verse || kept) return;
    let cancelled = false;
    apiFetch(`/api/bible/verse?book=${encodeURIComponent(verse.book)}&chapter=${verse.chapter}&verse=${verse.verse}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { verses?: { text: string }[] } | null) => {
        const verseText = json?.verses?.map((v) => v.text).join(" ") ?? null;
        if (verseText) keepText(verse.key, verseText);
        if (!cancelled) setFetched({ key: verse.key, text: verseText });
      })
      .catch(() => {
        if (!cancelled) setFetched({ key: verse.key, text: null });
      });
    return () => {
      cancelled = true;
    };
  }, [verse, kept]);

  if (!client || (!due && !back)) return null;
  const books = localBookNames(t);
  const inSet = SETS_LIVE && due ? setOfKey(due.key) : null;
  const finishedSet = finished ? setById(finished) : null;

  return (
    <>
      <RememberCardView
        className={className}
        // "Remember the verse" is a verse's name; a quote and the reader's own words are learned by heart;
        // a line of a set (2.0) says its set and its place in it.
        title={
          finishedSet
            ? t("you.verse.learn")
            : inSet
            ? // Each thing once (his rule of 2026-11-22): the Symbol of Faith's card names it in its title, so its eyebrow says only the place.
              inSet.line.by === inSet.set.title
              ? t("learn.setPlaceOnly", { n: inSet.index + 1, total: inSet.set.lines.length })
              : t("learn.setPlace", { set: inSet.set.title, n: inSet.index + 1, total: inSet.set.lines.length })
            : due && due.kind !== "verse"
              ? t("you.verse.learn")
              : undefined
        }
        blanks={inSet?.line.blanks}
        finished={finishedSet ? { title: finishedSet.title } : undefined}
        reference={due ? learnName(due, t, books) : ""}
        referenceLang={due?.kind === "quote" ? "en" : undefined}
        href={due ? (due.kind === "verse" ? `/bible/${due.book}/${due.chapter}#v${due.verse}` : due.kind === "quote" ? due.cite.href : undefined) : undefined}
        text={text}
        // A quote is the edition's English; a verse kept from a downloaded Bible, and the reader's own words, run as they are written.
        textLang={due?.kind === "quote" ? "en" : due?.kind === "own" || kept ? null : "en"}
        step={step}
        failed={Boolean(fetched) && !text}
        shown={shown}
        back={back}
        knew={Boolean(answeredKey && knewKey === answeredKey)}
        locked={plus === false}
        onShow={(open) => {
          if (due) setShownFor(open ? due.key : null);
        }}
        onReply={(knew) => {
          if (!due) return;
          // The answer that knows a set's last line is its finish (his rule of 2026-11-22: a finish is a moment of its own).
          const wasKnown = inSet ? setKnown(inSet.set, rememberStore().entries) : true;
          setKnewKey(knew ? due.key : null);
          answer(due.key, knew, today);
          if (inSet && knew && !wasKnown && setKnown(inSet.set, rememberStore().entries)) setFinished(inSet.set.id);
        }}
        onLocked={() => upgrade.open("remember")}
        onChange={learn.change}
      />
      {learn.sheets}
    </>
  );
}

/**
 * The card itself, as Today draws it: the reference large, the verse with
 * its blanks, and Show the words, Not yet and I know it. Drawn from what it
 * is given, so the card on Today and the Plus page's preview of Remember the
 * verse (components/billing/plusTry/TryRemember.tsx) are the one card.
 */
export function RememberCardView({
  title,
  reference,
  referenceLang,
  href,
  text,
  textLang = "en",
  step = 1,
  failed,
  shown,
  back,
  knew,
  locked,
  onShow,
  onReply,
  onLocked,
  badge,
  className,
  onChange,
  blanks,
  finished,
}: {
  /** The card's name; "Remember the verse" unless said (a quote and the reader's own words are "Learn by heart"). */
  title?: string;
  /** The verse's reference, as the reader's language writes it; for a quote, whose words they are; for the reader's own words, that they are theirs. */
  reference: string;
  /** The reference's language when it is not the reader's (a Father's name, as the edition has it). */
  referenceLang?: string;
  /** Where the reference leads; with none it is not a link. */
  href?: string;
  /** The verse's words, or null while they come (or when they could not). */
  text: string | null;
  /**
   * The words' language (build 90 note 4): the app's English, unless the verse was kept from a
   * downloaded Bible, whose language is not recorded with it (null: it runs as it is written).
   */
  textLang?: string | null;
  /** Which of the three steps (1.9): missing words, first letters, from memory. The first, unless said. */
  step?: RememberStep;
  /** The words could not be read (no signal the first time). */
  failed: boolean;
  /** The blanked words are shown. */
  shown: boolean;
  /** Once answered: when the verse comes back. */
  back: string | null;
  /** The answer was "I know it". */
  knew: boolean;
  /** No Plus: Show the words carries the lock and opens the upgrade sheet. */
  locked: boolean;
  onShow: (open: boolean) => void;
  onReply: (knew: boolean) => void;
  onLocked: () => void;
  /** Beside the card's name: a mark the place showing it adds (the preview's Example). */
  badge?: ReactNode;
  className?: string;
  /** Opens the sheet that chooses what to learn; with none, there is no Change on the card (the Plus page's preview). */
  onChange?: () => void;
  /** The words a set names to blank (2.0, lib/remember/sets.ts); with none, the card's own rule. */
  blanks?: readonly string[];
  /** A set just known by heart (2.0): its finish, in place of when the line comes back. */
  finished?: { title: string };
}) {
  const { t } = useTranslate();
  const words = useMemo(() => (text ? stepWords(text, step, blanks) : []), [text, step, blanks]);
  // A blank is a plate: a tap shows that one word, for a reader who only stopped at it.
  const [given, setGiven] = useState<{ of: string | null; at: readonly number[] }>({ of: null, at: [] });
  const open = given.of === text ? given.at : [];
  // Keyboard focus stays in the card when the buttons under it change.
  const rowRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const regain = useRef(false);
  // The two answers come where the finger still is: the tap that asked for the words, made twice, never gives one.
  const asked = useRef(0);
  // Its own name: Today and the Plus page's preview may both draw one.
  const titleId = useId();

  useEffect(() => {
    if (!regain.current) return;
    regain.current = false;
    if (back) statusRef.current?.focus();
    else rowRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
  }, [back, shown]);

  // Only when the buttons the reader is on are about to be replaced.
  const holdFocus = () => {
    regain.current = rowRef.current?.contains(document.activeElement) ?? false;
  };

  const reply = (knew: boolean) => {
    if (performance.now() - asked.current < 500) return;
    holdFocus();
    onReply(knew);
  };

  return (
    <section data-learn-card="" aria-labelledby={titleId} className={cn("learn ui-card", className)}>
      <div className="learn-head">
        <p id={titleId} className="ui-line">
          {title ?? t("you.verse.learn")}
          {badge}
        </p>
        {/* Which of the three steps this is: missing words, first letters, from memory. The line under the verse says it in words. */}
        {text && !back && !finished ? (
          <span aria-hidden className="ui-track learn-step">
            {[1, 2, 3].map((n) => (
              <i key={n} data-on={n <= step || undefined} />
            ))}
          </span>
        ) : null}
        {/* What is learned can be changed at any time (build 93 note 11). */}
        {onChange && !back && !finished ? (
          <button type="button" data-learn-change="" onClick={onChange} className="ui-line learn-change tap-press hit-44">
            {t("learn.change")}
          </button>
        ) : null}
      </div>

      {finished ? (
        // The finish (2.0; his rule of 2026-11-22, "a high quality smooth finish animation"): the set's
        // name rises into place and the line comes in under it, in the house's motion (.set-finish-*,
        // app/globals.css). Motion off, it is all there at once.
        <div data-set-finish="" role="status">
          <p lang="en" dir="ltr" className="set-finish-title ui-heading">
            {finished.title}
          </p>
          <p className="set-finish-line ui-line mt-1">{t("learn.setKnown")}</p>
        </div>
      ) : back ? (
        <p ref={statusRef} tabIndex={-1} role="status" className="learn-back">
          {knew ? <Check size={20} className="check-draw shrink-0" /> : null}
          {back}
        </p>
      ) : (
        <>
          {href ? (
            <Link href={href} className="ui-heading tap-press hit-44 inline-block" {...(referenceLang ? { lang: referenceLang, dir: textDir(referenceLang) } : {})}>
              {reference}
            </Link>
          ) : (
            <p className="ui-heading">{reference}</p>
          )}

          {text ? (
            <>
              <p className="learn-verse" {...(textLang ? { lang: textLang, dir: textDir(textLang) } : { dir: "auto" })}>
                <BlankedVerse
                  words={words}
                  shown={shown}
                  open={open}
                  blank={t("remember.blank")}
                  firsts={step === 2}
                  onWord={(i) => (locked ? onLocked() : setGiven({ of: text, at: [...open, i] }))}
                />
              </p>
              <p className="ui-line learn-hint">{t(step === 3 ? "remember.lineMemory" : step === 2 ? "remember.lineFirst" : "remember.lineBlanks")}</p>
            </>
          ) : failed ? (
            <p className="ui-line mt-2">{t("remember.offline")}</p>
          ) : (
            <div aria-hidden className="mt-3 space-y-3 pb-1">
              <Skeleton className="h-5 w-full" weight="faint" />
              <Skeleton className="h-5 w-2/3" weight="faint" />
            </div>
          )}

          {/* What Show the words shows, said for a screen reader. */}
          <p aria-live="polite" className="sr-only">
            {shown ? words.filter((w) => w.blank).map((w) => w.word).join(", ") : ""}
          </p>

          {/* One thing to do at a time: say it, then see it, then say how it went. */}
          {text || !failed ? (
            <div ref={rowRef} className="learn-acts">
              {shown ? (
                <>
                  <button
                    type="button"
                    onClick={() => reply(false)}
                    className="ui-quiet tap-press"
                  >
                    {t("remember.notYet")}
                  </button>
                  <button
                    type="button"
                    onClick={() => reply(true)}
                    className="ui-quiet tap-press"
                  >
                    <Check size={18} aria-hidden />
                    {t("remember.knew")}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={!text}
                  onClick={() => {
                    if (locked) return onLocked();
                    holdFocus();
                    asked.current = performance.now();
                    onShow(true);
                  }}
                  className="ui-quiet tap-press"
                >
                  {t("remember.show")}
                  {locked ? <PlusLock size={14} /> : null}
                </button>
              )}
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}

/**
 * The verse with its blanks. Each is a plate as wide as its word, so nothing moves when the word comes: with
 * `firsts` (the second step) its first letter stands on it.
 */
function BlankedVerse({
  words,
  shown,
  open,
  blank,
  firsts = false,
  onWord,
}: {
  words: BlankedWord[];
  shown: boolean;
  open: readonly number[];
  blank: string;
  firsts?: boolean;
  onWord: (at: number) => void;
}) {
  return words.map((w, i) => (
    <Fragment key={i}>
      {i ? " " : null}
      {w.blank ? (
        <span className="whitespace-nowrap">
          {w.lead}
          {shown || open.includes(i) ? (
            <span className="learn-word" data-on="">
              {w.word}
            </span>
          ) : (
            <button type="button" aria-label={firsts ? `${w.first}, ${blank}` : blank} onClick={() => onWord(i)} className="learn-word hit-44">
              <span aria-hidden>
                {firsts ? <span className="learn-first">{w.first}</span> : null}
                {firsts ? w.word.slice(w.first.length) : w.word}
              </span>
            </button>
          )}
          {w.tail}
        </span>
      ) : (
        <>
          {w.lead}
          {w.word}
          {w.tail}
        </>
      )}
    </Fragment>
  ));
}
