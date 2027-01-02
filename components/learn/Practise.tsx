"use client";

// Learning something by heart (1.8; drawn anew for N32). The picture of who wrote it, its name, and its words large: read
// whole the first time and then hidden, as it is done with a book, and from the second time on with blanks that grow with it
// (missing words, first letters, from memory: lib/remember/schedule.ts, stepOf). The plates are Today's card's (./Blanks.tsx),
// so a reader learns one thing once, and an answer here is the day's answer, as it is there.
//
// The one thing to do stands at the sheet's foot, in one place for all of it: hide them, show them, say how it went, done. An
// answer is a finish: the plates leave the words one after another, and the check is drawn.
//
// Checking the words is a Plus feature, shown with its lock and never hidden (his rule): without Plus the words are read and
// hidden, and "Show the words" opens the upgrade sheet named for it.

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import { PlusLock } from "@/components/billing/PlusMark";
import { useUpgradeModal } from "@/components/billing/UpgradeModal";
import { SourceLine } from "@/components/citations/SourceLine";
import { Laid } from "@/components/florilegium/Cover";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Check } from "@/components/ui/icons/Check";
import { Close } from "@/components/ui/icons/Close";
import { usePlusFeatures } from "@/lib/entitlements/usePlusFeatures";
import type { SourcePicture } from "@/lib/florilegium/pictures";
import { useIsNative } from "@/lib/platform/native";
import { useCoversVersion } from "@/lib/readAloud/useCovers";
import { stepWords } from "@/lib/remember/blanks";
import { faceName, learnPicture } from "@/lib/remember/faces";
import type { LearnItem } from "@/lib/remember/items";
import { answer, backWords, dayOf, rememberStore, stepOf, type Entry, type RememberStep } from "@/lib/remember/schedule";
import { setKnown, setOfKey, SETS_LIVE } from "@/lib/remember/sets";
import { citeUnder } from "@/lib/remember/sources";
import { learnName } from "@/lib/remember/useLearning";
import { haptic } from "@/lib/ui/motion";

import { BlankedVerse } from "./Blanks";
import { useLearnText } from "./LearnSheets";

type At = {
  /** What is practised, and the opening of it this belongs to: another one begins anew. */
  of: unknown;
  /** Read whole; then asked, with its blanks; then shown, to say how it went; then answered. */
  stand: "read" | "asked" | "shown" | "answered";
  step: RememberStep;
  /** The blanks a tap showed. */
  open: readonly number[];
  /** What the last tap did to the words, for how they move (./learn.css). */
  turn?: "hide" | "show" | "one" | "said";
  entry?: Entry;
  knew?: boolean;
  /** The answer that knows a set's last line (2.0). */
  finished?: boolean;
};

const begin = (item: LearnItem | null, of: unknown): At => {
  const entry = item ? rememberStore().entries[item.key] : undefined;
  return { of, stand: entry ? "asked" : "read", step: stepOf(entry?.box ?? 0), open: [] };
};

export type Practice = {
  item: LearnItem | null;
  text: ReturnType<typeof useLearnText>["text"];
  status: ReturnType<typeof useLearnText>["status"];
  /** The picture over it, or null: a reader's own words and a Father the app has no picture of stand under a plain title, and so does all of it on a low screen. */
  picture: SourcePicture | null;
  at: At;
  words: ReturnType<typeof stepWords>;
  locked: boolean;
  hide: () => void;
  show: () => void;
  word: (i: number) => void;
  reply: (knew: boolean) => void;
};

/** A screen too low for a picture over the words: a phone on its side. */
const LOW = "(max-height: 479px)";
function useLowScreen(): boolean {
  const [low, setLow] = useState(() => typeof window !== "undefined" && window.matchMedia(LOW).matches);
  useEffect(() => {
    const mq = window.matchMedia(LOW);
    const on = () => setLow(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return low;
}

export function usePractice(item: LearnItem | null, of: unknown, settle: (change: () => void) => void): Practice {
  const native = useIsNative();
  useCoversVersion();
  const low = useLowScreen();
  const locked = usePlusFeatures() === false;
  const upgrade = useUpgradeModal();
  const { text, status } = useLearnText(item);
  const [at, setAt] = useState<At>(() => begin(item, of));
  if (at.of !== of) setAt(begin(item, of));
  const inSet = SETS_LIVE && item ? setOfKey(item.key) : null;
  const blanks = inSet?.line.blanks;
  const words = useMemo(() => (text ? stepWords(text.text, at.step, blanks) : []), [text, at.step, blanks]);
  // The two answers come where the finger still is: the tap that asked for the words, made twice, never gives one.
  const asked = useRef(0);

  return {
    item,
    text,
    status,
    picture: item && !low ? learnPicture(item, native) : null,
    at,
    words,
    locked,
    hide: () => setAt((a) => ({ ...a, stand: "asked", turn: "hide" })),
    show: () => {
      if (locked) return upgrade.open("remember");
      asked.current = performance.now();
      setAt((a) => ({ ...a, stand: "shown", turn: "show" }));
    },
    word: (i) => {
      if (locked) return upgrade.open("remember");
      const open = [...at.open, i];
      // The last blank shown by hand: nothing is left to show.
      const all = words.every((w, n) => !w.blank || open.includes(n));
      if (all) asked.current = performance.now();
      setAt((a) => ({ ...a, open, turn: "one", stand: all ? "shown" : a.stand }));
    },
    reply: (knew) => {
      if (!item || performance.now() - asked.current < 500) return;
      const wasKnown = inSet ? setKnown(inSet.set, rememberStore().entries) : true;
      if (knew) haptic("light");
      settle(() => {
        const entry = answer(item.key, knew, dayOf(new Date()));
        const finished = Boolean(inSet && knew && !wasKnown && setKnown(inSet.set, rememberStore().entries));
        setAt((a) => ({ ...a, stand: "answered", turn: "said", entry, knew, finished }));
      });
    },
  };
}

// ── Over it ───────────────────────────────────────────────────────────────

/** His picture's shapes, the tallest first: as much of him as leaves the words their room. */
const SHAPES = [4 / 3, 3 / 2, 5 / 3, 2] as const;
/** And never more of the sheet than this. */
const MOST = 0.4;

export function PracticeBand({ practice, onClose }: { practice: Practice; onClose: () => void }) {
  const { t } = useTranslate();
  const { item, picture } = practice;
  const band = useRef<HTMLDivElement>(null);
  const [shape, setShape] = useState<number>(SHAPES[SHAPES.length - 1]);
  const ready = practice.text !== null;

  const measure = useCallback(() => {
    const el = band.current;
    const sheet = el?.closest<HTMLElement>(".ui-sheet");
    const words = sheet?.querySelector<HTMLElement>("[data-practice]");
    const scroller = words?.parentElement?.parentElement;
    if (!el || !sheet || !words || !scroller) return;
    // What the picture and the words have between them, whichever shape it has now.
    const room = el.offsetHeight + scroller.clientHeight;
    const most = Math.min(room - words.offsetHeight - 24, sheet.clientHeight * MOST);
    setShape(SHAPES.find((s) => el.offsetWidth / s <= most) ?? SHAPES[SHAPES.length - 1]);
  }, []);
  // Before it is seen, and again when the phone is turned or the words come.
  useLayoutEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure, item, ready]);

  if (!item || !picture) return null;
  return (
    <div ref={band} className="learn-band" style={{ aspectRatio: String(shape) }}>
      <div data-learn-face={faceName(item)} className="learn-band-picture">
        <Laid key={picture.key} picture={picture} frame={shape} />
      </div>
      <button type="button" data-over="" data-mock-allow="palette" data-mock-why="the design's own button over a picture: half black and white on every look" aria-label={t("common.close")} onClick={onClose} className="ui-icon learn-band-close">
        <Close size={20} />
      </button>
    </div>
  );
}

// ── Its words ─────────────────────────────────────────────────────────────

/** How large its words are, by how many letters there are: the shorter, the larger. */
const sizeOf = (letters: number): "s" | "m" | "l" | "xl" => (letters <= 95 ? "xl" : letters <= 190 ? "l" : letters <= 320 ? "m" : "s");

export function PracticeWords({ practice, onChange }: { practice: Practice; onChange: () => void }) {
  const { t } = useTranslate();
  const { item, text, status, at, words, picture } = practice;
  if (!item) return null;
  const inSet = SETS_LIVE ? setOfKey(item.key) : null;
  // Each thing once (his rule of 2026-11-22): the Creed's own name stands under this line, so the line says only the place.
  const title = inSet
    ? inSet.line.by === inSet.set.title
      ? t("learn.setPlaceOnly", { n: inSet.index + 1, total: inSet.set.lines.length })
      : t("learn.setPlace", { set: inSet.set.title, n: inSet.index + 1, total: inSet.set.lines.length })
    : picture
      ? t("you.verse.learn")
      : null;
  const english = item.kind === "quote" ? { lang: "en", dir: "ltr" as const } : undefined;
  // A step gained is seen at once; one lost is not rubbed in.
  const step = at.knew && at.entry ? Math.max(at.step, stepOf(at.entry.box)) : at.step;
  return (
    <div data-practice={at.stand} className="learn-practice">
      <div className="learn-head">
        {title ? <p className="ui-line">{title}</p> : null}
        <span aria-hidden className="ui-track learn-step">
          {[1, 2, 3].map((n) => (
            <i key={n} data-on={n <= step || undefined} />
          ))}
        </span>
        <button type="button" data-learn-change="" onClick={onChange} className="ui-line learn-change tap-press hit-44">
          {t("learn.change")}
        </button>
      </div>
      <h2 data-practise-name="" tabIndex={-1} className="ui-heading learn-name" {...english}>
        {learnName(item, t)}
      </h2>
      {text ? (
        <p className="learn-verse learn-words" data-size={sizeOf(text.text.length)} data-turn={at.turn} {...(english ?? { dir: "auto" })}>
          <BlankedVerse
            words={words}
            shown={at.stand === "shown"}
            open={at.open}
            blank={t("remember.blank")}
            firsts={at.step === 2}
            stand={at.stand === "read" ? "read" : at.stand === "answered" ? "said" : "asked"}
            onWord={practice.word}
          />
        </p>
      ) : (
        <p role="status" className="ui-line mt-3">
          {t(status === "missing" ? "remember.offline" : "common.loading")}
        </p>
      )}
      {/* A quote's place, as every quotation wears it: the line opens the words where they stand. */}
      {text?.cite ? <SourceLine cite={citeUnder(text.name, text.cite)} className="mt-3" /> : null}
      {/* What a tap shows, said for a screen reader. */}
      <p aria-live="polite" className="sr-only">
        {at.stand === "shown" ? words.filter((w) => w.blank).map((w) => w.word).join(", ") : at.turn === "one" ? (words[at.open[at.open.length - 1]]?.word ?? "") : ""}
      </p>
    </div>
  );
}

// ── What to do ────────────────────────────────────────────────────────────

export function PracticeActs({ practice, onDone }: { practice: Practice; onDone: () => void }) {
  const { t } = useTranslate();
  const { at, text, locked } = practice;
  const row = useRef<HTMLDivElement>(null);
  const regain = useRef(false);

  // What there was to do before this, in the same practice: it fades from over what there is to do now (./learn.css).
  const [turned, setTurned] = useState<{ of: unknown; stand: At["stand"]; gone: At["stand"] | null }>({ of: at.of, stand: at.stand, gone: null });
  if (turned.of !== at.of || turned.stand !== at.stand) setTurned({ of: at.of, stand: at.stand, gone: turned.of === at.of ? turned.stand : null });

  // Keyboard focus stays at the foot when its buttons change.
  useEffect(() => {
    if (!regain.current) return;
    regain.current = false;
    row.current?.querySelector<HTMLButtonElement>("button")?.focus();
  }, [at.stand]);
  const turn = (act: () => void) => () => {
    regain.current = row.current?.contains(document.activeElement) ?? false;
    act();
  };

  const set = at.finished && practice.item ? setOfKey(practice.item.key)?.set : undefined;
  const back = at.stand === "answered" && at.entry ? backWords(t, at.entry, dayOf(new Date())) : null;
  const hint = at.stand === "read" ? "learnNew.read" : at.step === 3 ? "remember.lineMemory" : at.step === 2 ? "remember.lineFirst" : "remember.lineBlanks";

  const acts = (stand: At["stand"]) =>
    stand === "answered" ? (
      <button type="button" onClick={onDone} className="ui-full tap-press">
        {t("common.done")}
      </button>
    ) : stand === "shown" ? (
      <>
        <button type="button" onClick={turn(() => practice.reply(false))} className="ui-quiet tap-press">
          {t("remember.notYet")}
        </button>
        <button type="button" onClick={turn(() => practice.reply(true))} className="ui-quiet tap-press">
          <Check size={18} aria-hidden />
          {t("remember.knew")}
        </button>
      </>
    ) : stand === "asked" ? (
      <button type="button" disabled={!text} onClick={turn(practice.show)} className="ui-full tap-press">
        {t("remember.show")}
        {locked ? <PlusLock size={14} /> : null}
      </button>
    ) : (
      <button type="button" disabled={!text} onClick={turn(practice.hide)} className="ui-full tap-press">
        {t("remember.hide")}
      </button>
    );

  return (
    <div className="learn-foot">
      {set ? (
        // A set known by heart is a finish of its own (his rule of 2026-11-22; .set-finish-*, app/globals.css).
        <div data-set-finish="" role="status">
          <p lang="en" dir="ltr" className="set-finish-title ui-heading">
            {set.title}
          </p>
          <p className="set-finish-line ui-line mt-1">{t("learn.setKnown")}</p>
        </div>
      ) : back ? (
        <p role="status" className="learn-back">
          {at.knew ? <Check size={20} className="check-draw shrink-0" /> : null}
          {back}
        </p>
      ) : text ? (
        <p className="ui-line">{t(hint)}</p>
      ) : null}
      <div className="learn-do-now">
        <div key={at.stand} ref={row} data-practise-acts="" data-wide={turned.gone === "shown" ? "" : undefined} className="learn-answers">
          {acts(at.stand)}
        </div>
        {turned.gone ? (
          <div key={`${turned.gone}, gone`} aria-hidden inert data-two={turned.gone === "shown" ? "" : undefined} className="learn-answers learn-gone">
            {acts(turned.gone)}
          </div>
        ) : null}
      </div>
    </div>
  );
}
