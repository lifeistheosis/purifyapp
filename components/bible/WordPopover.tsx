"use client";

import { Close } from "@/components/ui/icons/Close";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Token } from "@/lib/bible/load";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import type { StrongsEntry } from "@/lib/bible/strongs";
import { StrongsDefinition } from "@/components/bible/StrongsDefinition";
import { sayTheSame } from "@/lib/bible/plainMeaning";
import { cn } from "@/lib/cn";
import { useAndroidBack } from "@/lib/platform/useAndroidBack";
import { useReducedMotion } from "@/lib/ui/motion";
import { setOverlayOpen } from "@/lib/ui/overlay";
import { useDraggableSheet } from "@/lib/ui/useDraggableSheet";

// Friendly long-form labels for Robinson-Pierpont parse codes.
// Only the most common bits, enough so a casual reader can guess what
// the part of speech means.
const POS_KEYS: Record<string, string> = {
 N: "bible.parse.noun",
 V: "bible.parse.verb",
 A: "bible.parse.adjective",
 T: "bible.parse.article",
 D: "bible.parse.demonstrative",
 P: "bible.parse.pronoun",
 R: "bible.parse.relative",
 K: "bible.parse.correlative",
 I: "bible.parse.interrogative",
 X: "bible.parse.indefinite",
 F: "bible.parse.reflexive",
 S: "bible.parse.possessive",
 Q: "bible.parse.indefinite",
 C: "bible.parse.reciprocal",
 ADV: "bible.parse.adverb",
 CONJ: "bible.parse.conjunction",
 COND: "bible.parse.conditional",
 PRT: "bible.parse.particle",
 PREP: "bible.parse.preposition",
 INJ: "bible.parse.interjection",
 ARAM: "bible.parse.aramaic",
 HEB: "bible.parse.hebrew",
};

const TENSE_KEYS: Record<string, string> = {
 P: "bible.parse.present",
 I: "bible.parse.imperfect",
 F: "bible.parse.future",
 A: "bible.parse.aorist",
 R: "bible.parse.perfect",
 L: "bible.parse.pluperfect",
 X: "bible.parse.futurePerfect",
 "2A": "bible.parse.secondAorist",
 "2P": "bible.parse.secondPerfect",
 "2R": "bible.parse.secondPerfect",
 "2X": "bible.parse.secondFuturePerfect",
};
const VOICE_KEYS: Record<string, string> = {
 A: "bible.parse.active",
 M: "bible.parse.middle",
 P: "bible.parse.passive",
 D: "bible.parse.deponent",
 N: "bible.parse.middlePassive",
 X: "bible.parse.middleDeponent",
 O: "bible.parse.passiveDeponent",
};
const MOOD_KEYS: Record<string, string> = {
 I: "bible.parse.indicative",
 S: "bible.parse.subjunctive",
 O: "bible.parse.optative",
 M: "bible.parse.imperative",
 N: "bible.parse.infinitive",
 P: "bible.parse.participle",
};
// Person and number ship as one key per pair, so a language that inflects
// them together is not forced to glue two fragments in English order.
const PERSON_NUMBER_KEYS: Record<string, string> = {
 "1S": "bible.parse.person1Sing",
 "1P": "bible.parse.person1Pl",
 "2S": "bible.parse.person2Sing",
 "2P": "bible.parse.person2Pl",
 "3S": "bible.parse.person3Sing",
 "3P": "bible.parse.person3Pl",
};
const NUMBER_KEYS: Record<string, string> = {
 S: "bible.parse.numberSing",
 P: "bible.parse.numberPl",
};

/**
 * Render a friendly parse string from a Robinson-Pierpont code.
 * N-NSM -> "noun · nominative · singular · masculine"
 * V-AAI-3S -> "verb · aorist · active · indicative · 3rd person singular"
 * PREP -> "preposition"
 * ADV -> "adverb"
 */
function friendlyParse(code: string, t: (key: string) => string): string {
 if (!code) return "";
 // Top-level pos abbreviations.
 if (POS_KEYS[code]) return t(POS_KEYS[code]);
 const parts = code.split("-");
 const head = parts[0];
 const headLabel = POS_KEYS[head] ? t(POS_KEYS[head]) : head.toLowerCase();
 const pieces: string[] = [headLabel];

 if (head === "V" && parts[1]) {
 // Verb: tense + voice + mood (TVM) like AAI / RPP
 const tvm = parts[1];
 // tense may be two chars (2A)
 let tense = TENSE_KEYS[tvm[0]];
 let i = 1;
 if (tvm[0] === "2" && TENSE_KEYS["2" + tvm[1]]) {
 tense = TENSE_KEYS["2" + tvm[1]];
 i = 2;
 }
 const voice = VOICE_KEYS[tvm[i]];
 const mood = MOOD_KEYS[tvm[i + 1]];
 if (tense) pieces.push(t(tense));
 if (voice) pieces.push(t(voice));
 if (mood) pieces.push(t(mood));
 // Person + number (3S, 1P, etc.)
 if (parts[2]) {
 const pn = parts[2];
 const personNumber = PERSON_NUMBER_KEYS[pn.slice(0, 2)] ?? null;
 const number = NUMBER_KEYS[pn[1]] ?? null;
 if (personNumber) pieces.push(t(personNumber));
 else if (number) pieces.push(t(number));
 }
 } else if (parts[1]) {
 // Nominal: case + number + gender
 const caseGenderNumber = parts[1];
 const cases: Record<string, string> = {
 N: "bible.parse.nominative",
 G: "bible.parse.genitive",
 D: "bible.parse.dative",
 A: "bible.parse.accusative",
 V: "bible.parse.vocative",
 };
 const numbers: Record<string, string> = NUMBER_KEYS;
 const genders: Record<string, string> = {
 M: "bible.parse.masculine",
 F: "bible.parse.feminine",
 N: "bible.parse.neuter",
 };
 if (cases[caseGenderNumber[0]]) pieces.push(t(cases[caseGenderNumber[0]]));
 if (numbers[caseGenderNumber[1]]) pieces.push(t(numbers[caseGenderNumber[1]]));
 if (genders[caseGenderNumber[2]]) pieces.push(t(genders[caseGenderNumber[2]]));
 }
 return pieces.join(" · ");
}

type WordPopoverProps = {
 token: Token;
 entry: StrongsEntry | null;
 /** The word's plain meaning, said first (N60; lib/bible/plainMeaning.ts). None where Strong's stands alone, and in Hebrew. */
 plain?: string | null;
 anchorRect: DOMRect;
 onClose: () => void;
 /** Opens every place this word stands (the Plus word study). Set only for
  *  a word with a Strong's number; the reader decides Plus. */
 onWordStudy?: () => void;
 /** The English word the card was opened from (1.9, a word tapped in the
  *  verse strip's selected verse), said over the Greek on a phone. */
 english?: string;
  /** The word's own script (2.1): the Greek, or the Hebrew of the Old Testament, which reads right to left. */
  script?: "greek" | "hebrew";
};

/** How the word and its dictionary form are read: the Greek left to right, the Hebrew right to left. */
const scriptOf = (script: WordPopoverProps["script"]) =>
  script === "hebrew" ? ({ lang: "hbo", dir: "rtl" } as const) : ({ lang: "grc", dir: "ltr" } as const);

const GREEK = { fontFamily: "var(--font-greek), serif" } as const;

/**
 * A Greek word's card. On a phone it is a bottom sheet that follows the
 * finger like every pop-up card (lib/ui/useDraggableSheet). Unlike the rest it
 * hides nothing (build 102 note 8, his word of 2026-12-04: "the user actually
 * wants to see the word being clicked and the English word being highlighted
 * ... allow the background to be seen and also be controlled"): no dimming and
 * no blur behind it, the chapter scrolls under the finger while it stays, and
 * it closes only when pulled down by its top, or by its close button. Wider
 * screens keep the small card beside the word, where it does not cover the
 * verse. Mounted on a tap, so reading the width here never meets a server render.
 */
export function WordPopover(props: WordPopoverProps) {
 const phone = window.matchMedia("(max-width: 767.98px)").matches;
 return phone ? <WordSheet {...props} /> : <WordAnchored {...props} />;
}

function WordAnchored({
 token,
 entry,
 plain,
 anchorRect,
 onClose,
 onWordStudy,
 script,
}: WordPopoverProps) {
  const { t } = useTranslate();
 const ref = useRef<HTMLDivElement>(null);

 useEffect(() => {
 function onKey(e: KeyboardEvent) {
 if (e.key === "Escape") onClose();
 }
 function onDocClick(e: MouseEvent) {
 if (!ref.current?.contains(e.target as Node)) onClose();
 }
 // Close on scroll, the anchor point would otherwise be wrong.
 function onScroll() {
 onClose();
 }
 document.addEventListener("keydown", onKey);
 // Defer so the click that opened it doesn't immediately close it.
 const t = setTimeout(
 () => document.addEventListener("mousedown", onDocClick),
 50,
 );
 window.addEventListener("scroll", onScroll, { passive: true, capture: true });
 return () => {
 clearTimeout(t);
 document.removeEventListener("keydown", onKey);
 document.removeEventListener("mousedown", onDocClick);
 window.removeEventListener("scroll", onScroll, { capture: true });
 };
 }, [onClose]);

 // position: fixed → viewport-relative coordinates straight from
 // getBoundingClientRect (no scroll offsets needed). This sidesteps the
 // bug where `position: absolute` was being computed against the nearest
 // positioned ancestor (the VerseRow div) instead of the page.
 const PAD = 8;
 // Responsive width: prefer 300px, shrink to fit ultra-narrow viewports.
 const POPOVER_W = Math.min(
 300,
 Math.max(240, window.innerWidth - PAD * 2 - 16),
 );
 let left =
 anchorRect.left + anchorRect.width / 2 - POPOVER_W / 2;
 left = Math.max(PAD, Math.min(left, window.innerWidth - POPOVER_W - PAD));
 const ESTIMATED_H = plain ? 190 : 160;
 const aboveTop = anchorRect.top - ESTIMATED_H - 8;
 const belowTop = anchorRect.bottom + 8;
 const flipAbove =
 anchorRect.bottom + ESTIMATED_H + 16 > window.innerHeight &&
 aboveTop > PAD;
 const top = flipAbove ? aboveTop : belowTop;

 // Drawn over the page, as the phone's sheet is, not inside the verse: in
 // Candlelight a verse away from the reading line steps back to 86% and the
 // candle's veil lies over the page, and the card stepped back under it with
 // its verse (its parse line read 4.09:1, the proof of fail 4, 2026-11-13).
 return createPortal(
 <div
 ref={ref}
 role="dialog"
 aria-label={t("bible.wordDetails", { word: token.w })}
 className="fixed z-50 rounded-lg border border-paper/20 bg-night-soft shadow-pop p-4"
 style={{ width: POPOVER_W, left, top }}
 >
 <button
 type="button"
 onClick={onClose}
 aria-label={t("common.close")}
 className="hit-44 absolute top-2 end-2 h-7 w-7 rounded-full text-paper/60 hover:bg-paper/10 hover:text-paper flex items-center justify-center text-ui"
 >
 <Close size={13} />
 </button>

 {/* The word itself. Its line follows the page, so its room from the Close is
     on the end side in Arabic too; the Greek in it reads left to right.
     Never bold: the face's bold has most capitals and eight small letters, and a word came out in two weights. */}
 <p className="text-title-sm text-paper leading-tight pe-7">
 <span {...scriptOf(script)} style={GREEK}>
 {token.w}
 </span>
 </p>

 <WordDetails token={token} entry={entry} plain={plain} onWordStudy={onWordStudy} script={script} />
 </div>,
 document.body,
 );
}

/** Everything below the word: lemma, plain meaning, Strong's definition, parse, the word study. */
function WordDetails({
 token,
 entry,
 plain,
 onWordStudy,
 script,
}: {
 token: Token;
 entry: StrongsEntry | null;
 plain?: string | null;
 onWordStudy?: () => void;
 script?: WordPopoverProps["script"];
}) {
 const { t } = useTranslate();
 return (
 <>
 {/* Lemma (dictionary form) + transliteration */}
 {entry && (
 <p className="mt-2 font-sans text-ui text-paper/80">
 <span
 {...scriptOf(script)}
 style={{ fontFamily: "var(--font-greek), serif" }}
 className="text-body text-paper"
 >
 {entry.l}
 </span>
 <span className="text-paper/55"> · </span>
 <em className="not-italic text-paper/70">{entry.t}</em>
 </p>
 )}

 {/* The plain meaning first, in the size the page is read in (N60). */}
 {plain ? (
 <p lang="en" dir="ltr" className="mt-3 font-sans text-body text-paper leading-[1.5]">
 {plain}
 </p>
 ) : null}

 {/* Strong's definition, whole: under the plain meaning, or alone where there is none. Once, where the two are the same words. */}
 {entry?.d && !(plain && sayTheSame(plain, entry.d)) ? (
 <p lang="en" dir="ltr" className={cn("font-sans text-ui leading-[1.5]", plain ? "mt-1.5 text-paper/70" : "mt-3 text-paper/85")}>
 <StrongsDefinition text={entry.d} />
 </p>
 ) : null}

 {/* Parse (small, scholar-friendly) + Strong's badge */}
 <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-paper/10">
 <p className="font-sans text-caption text-paper/55 leading-tight">
 {token.p ? friendlyParse(token.p, t) : " "}
 </p>
 {token.s && (
 <span className="shrink-0 font-sans text-caption font-semibold rounded-pill bg-paper/10 text-paper/80 px-2 py-0.5">
 {script === "hebrew" ? t("bible.strongsBadgeHebrew", { n: token.s.replace(/^H/, "") }) : t("bible.strongsBadge", { n: token.s })}
 </span>
 )}
 </div>

 {!entry && (
 <p className="mt-3 font-sans text-detail text-paper/55 italic">
 {t("bible.noLexiconEntry")}
 </p>
 )}

 {onWordStudy ? (
 <button
 type="button"
 onClick={onWordStudy}
 className="mt-3 flex min-h-11 w-full items-center justify-center rounded-pill border border-premium/40 bg-premium/[0.08] px-4 font-sans text-detail font-semibold text-premium-ink transition-colors hover:border-premium/70 hover:text-premium-bright"
 >
 {t("bible.wordStudyOpen")}
 </button>
 ) : null}
 </>
 );
}

/**
 * The word sheet open now. A word tapped while one is up, in this verse or
 * another, takes its place where it stands rather than rising over it: two
 * sheets were never meant to stand at once, and with the chapter free under
 * the card a second word is one tap away.
 */
let openSheet: { handOff: () => void } | null = null;

/** The phone's word card: a bottom sheet. It slides away first and only then
 *  hands the close back to the verse, which unmounts it. */
function WordSheet({ token, entry, plain, onClose, onWordStudy, english, script }: WordPopoverProps) {
  const { t } = useTranslate();
  const reduced = useReducedMotion();
  // Taking another's place: it dissolves in where that one stood, not rising from the foot again.
  const [swapIn] = useState(() => openSheet !== null);
  const [open, setOpen] = useState(true);
  const dismiss = () => setOpen(false);
  // half: 1, because the card ends in its word study button.
  const { mounted, panelRef, bodyRef, grab } = useDraggableSheet({
    open,
    onClose: dismiss,
    reduced: reduced || swapIn,
    half: 1,
  });

  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);
  useEffect(() => {
    const me = { handOff: () => closeRef.current() };
    openSheet?.handOff();
    openSheet = me;
    return () => {
      if (openSheet === me) openSheet = null;
    };
  }, []);

  useEffect(() => {
    if (!open && !mounted) onClose();
  }, [open, mounted, onClose]);

  // What stands at the foot of the screen (the tab bar, the players) steps
  // aside as for any sheet; the page is not held still (lib/ui/overlay.ts).
  useEffect(() => {
    if (!mounted) return;
    setOverlayOpen(true);
    return () => setOverlayOpen(false);
  }, [mounted]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useAndroidBack(mounted, dismiss);

  if (!mounted) return null;

  // No layer over the page: the card alone, so a finger on the chapter moves the chapter.
  return createPortal(
    <div
      ref={panelRef}
      role="dialog"
      aria-label={t("bible.wordDetails", { word: token.w })}
      data-word-sheet=""
      className="fixed inset-x-0 bottom-0 z-[60] flex max-h-[85dvh] flex-col rounded-t-3xl border-t border-paper/15 bg-night-soft shadow-[0_-12px_36px_rgba(0,0,0,0.55)] soft-on-pale will-change-transform"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      {/* The handle and the word are one grab area, the one place a pull closes it. */}
      <div className="cursor-grab touch-none select-none active:cursor-grabbing" data-word-sheet-grab="" {...grab}>
        <div className="flex justify-center pb-1 pt-2.5">
          <span aria-hidden className="block h-1.5 w-11 rounded-full bg-paper/25" />
        </div>
        <div className="flex items-start justify-between gap-3 px-5 pb-1">
          <div className="min-w-0 pt-1">
            {english ? <p className="font-sans text-caption text-paper/55">{english}</p> : null}
            <p {...scriptOf(script)} style={GREEK} className="text-title-sm leading-tight text-paper">
              {token.w}
            </p>
          </div>
          <button
            type="button"
            onClick={dismiss}
            aria-label={t("common.close")}
            className="-me-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-paper/60 hover:bg-paper/10 hover:text-paper"
          >
            <Close size={14} />
          </button>
        </div>
      </div>
      {/* Its words scroll in their own place and never pull the card down (data-sheet-nodrag). */}
      <div ref={bodyRef} data-sheet-nodrag="" className="flex-1 overflow-y-auto overscroll-contain px-5 pb-5">
        <WordDetails token={token} entry={entry} plain={plain} onWordStudy={onWordStudy} script={script} />
      </div>
    </div>,
    document.body,
  );
}
