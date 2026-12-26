// The faces a chant's words are set in, asked for before its page opens (Gate 2.1-1, finding 6, still open in Gate
// 2.1-2: on /chants/, tapping Agni Parthene moved a line of its words, "τε", 31px in one frame as the page came in).
//
// A chant's words are set in the app's serif (--font-serif: Lora, then Noto Serif for the Greek and the Cyrillic, Noto
// Naskh for the Arabic), whose parts come by script and are fetched only when a page first draws a character in their
// range (lib/ui/warmFaces.ts). The library draws no Greek in the serif, so the first Greek chant opened from it fetched
// Noto Serif's Greek and polytonic Greek parts as its page came in, and every line was laid out again in the new
// face: measured on the export, the parts came 400 to 700ms after the tap and a word at a line's end went down to
// the next. So the parts the chants' words need are asked for where a reader is about to open one (the chants'
// door on Prayers in the apps, the library, a chant's page for the chants beside it), once the page has drawn, each
// face for its own characters: in the apps the files are in the bundle, so nothing goes over the network.

import { isNativeClient } from "@/lib/platform/native";
import { familyOf, warmFaces, whenSettled } from "@/lib/ui/warmFaces";

/**
 * Every character past plain ASCII in the chants' words and their sounds in Latin letters (data/chants/*.json, each
 * version's lines, text and translit), once each. A part is fetched for its range, so these fetch exactly the parts
 * the words are drawn in. Held to the data by lib/chants/__tests__/wordFaces.test.ts, which names any character a
 * new chant brings that is not here. Words cleared by their holder come at run time (lib/chants/cleared.ts) and are
 * English, in parts every page already has.
 */
export const CHANT_WORD_CHARS =
  "·ÀàâèéćčđšžΑΒΔΘΚΛΜΠΣΤΦΧάέήίαβγδεζηθικλμνξοπρςστυφχψωϊόύώАБВГЕЗПСТХабвгдежзиклмнопрстуфхцчшђјљњћ\u060cءآأؤإئابةتثجحخدذرزسشصضطظعغفقكلمنهوىي\u064b\u064c\u064e\u064f\u0650\u0651\u0652ٱἀἁἄἈἉἌἐἔἘἡἥἰἱἴἸὁὅὉὍὐὑὕὙὪὰὲὴὶὸὺὼᾆᾠᾶᾷῃῆῇῖῤῥῦῳῶῷ";

/** The serif the words are set in, as the faces name it on :root (app/globals.css, --font-serif). */
export const CHANT_WORD_FACES = ["--font-lora", "--font-noto-serif-x", "--font-noto-naskh"] as const;

const isArabic = (c: number) =>
  (c >= 0x600 && c <= 0x6ff) || (c >= 0x750 && c <= 0x77f) || (c >= 0x8a0 && c <= 0x8ff) || (c >= 0xfb50 && c <= 0xfdff) || (c >= 0xfe70 && c <= 0xfeff);
const isGreek = (c: number) => (c >= 0x370 && c <= 0x3ff) || (c >= 0x1f00 && c <= 0x1fff);

/**
 * Each face of the serif with the characters it draws, so each is asked only for its own parts: asked with the whole
 * list, a browser fetches every family's parts for every character, Noto Serif's Latin and Cyrillic and Noto Naskh's
 * Latin among them, which the words never draw (16 parts against 9, measured on the export). Lora draws the Latin, the
 * Cyrillic and, from its mathematical part, the plain Greek letters; Noto Serif the Greek with its accents and
 * breathings; Noto Naskh the Arabic.
 */
export function chantWordParts(chars: string = CHANT_WORD_CHARS): { face: (typeof CHANT_WORD_FACES)[number]; text: string }[] {
  const lora: string[] = [];
  const greek: string[] = [];
  const arabic: string[] = [];
  for (const ch of chars) {
    const c = ch.codePointAt(0)!;
    if (isArabic(c)) arabic.push(ch);
    else {
      lora.push(ch);
      if (isGreek(c)) greek.push(ch);
    }
  }
  return [
    { face: "--font-lora" as const, text: lora.join("") },
    { face: "--font-noto-serif-x" as const, text: greek.join("") },
    { face: "--font-noto-naskh" as const, text: arabic.join("") },
  ].filter((p) => p.text);
}

/** The face itself, the first of its list ("'Lora'" of "'Lora', 'Lora Fallback'"), not the stand-in drawn while it comes. */
function faceOf(variable: string): string | null {
  const list = familyOf(variable);
  return list ? list.split(",")[0]!.trim() || null : null;
}

/** The characters past plain ASCII in some lines' words and their sounds, once each: what decides their faces' parts. */
export function wordCharsOf(lines: readonly { text?: string; translit?: string }[]): string {
  const seen = new Set<string>();
  for (const line of lines) for (const s of [line.text, line.translit]) for (const ch of s ?? "") if (ch.codePointAt(0)! > 0x7e) seen.add(ch);
  return [...seen].join("");
}

/** Whether every part these characters are drawn in is here; true when the browser cannot say, so nothing waits on it. */
export function chantFacesHere(chars: string): boolean {
  if (!chars || typeof document === "undefined" || !document.fonts?.check) return true;
  try {
    return chantWordParts(chars).every((part) => {
      const face = faceOf(part.face);
      return !face || document.fonts.check(`16px ${face}`, part.text);
    });
  } catch {
    return true;
  }
}

/** Ask for the parts these characters are drawn in; settles when they are here, or could not be had. Never rejects. */
export function loadChantFaces(chars: string): Promise<void> {
  if (!chars || typeof document === "undefined" || !document.fonts?.load) return Promise.resolve();
  return Promise.all(
    chantWordParts(chars).map((part) => {
      const face = faceOf(part.face);
      return face ? document.fonts.load(`16px ${face}`, part.text).catch(() => []) : [];
    }),
  ).then(() => undefined, () => undefined);
}

/**
 * The longest a chant's words wait, unseen, for their parts when a page switch brings them in before the parts are
 * here (components/chants/ChantWords.tsx): in the apps the parts are in the bundle and come in tens of milliseconds;
 * past this the words are drawn as they are, as before.
 */
export const FACES_HOLD_MS = 450;

/** Asked for in this page load: the parts are there, or on their way. */
let asked = false;
/** Asked for and not yet run: the way to call it off. */
let waiting: (() => void) | null = null;

/**
 * Ask for the parts once the page has drawn, once a page load: a call before then, or after, does nothing more.
 * Returns the way to call it off, for a page left before it ran (then a later page asks again). With `appsOnly`
 * (the chants' door on Prayers) it asks only in the apps, whose files are in the bundle: on the website the door
 * would fetch them for every reader of Prayers, most of whom open no chant.
 */
export function warmChantWords({ appsOnly = false }: { appsOnly?: boolean } = {}): () => void {
  if (asked || waiting || typeof window === "undefined" || (appsOnly && !isNativeClient())) return () => {};
  const stop = whenSettled(() => {
    waiting = null;
    asked = true;
    for (const part of chantWordParts()) warmFaces(faceOf(part.face), part.text, ["normal"]);
  }, 0);
  waiting = stop;
  return () => {
    if (waiting !== stop) return;
    stop();
    waiting = null;
  };
}

/** For the test that holds the once. */
export function __forgetChantWordsWarmed(): void {
  asked = false;
  waiting = null;
}
