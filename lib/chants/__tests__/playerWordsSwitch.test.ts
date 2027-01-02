// The words switch on the player's Words screen (2026-12-03, the owner, with a screenshot of Agni
// Parthene's Words screen: "allow the user to change the lyric mode on here").
//
// What a reader would notice if this broke: on the player's Words screen there is no way to see a
// chant's words as their sound, or each word over its sound, without leaving it for the chant's own
// page; or the switch is there and choosing changes nothing until the chant is started again; or the
// player and the chant's page show the words two ways at once.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { captionsFor } from "../media";
import type { ChantIndexVariant, ChantLine, ChantTiming } from "../types";

const fetched = vi.hoisted(() => ({
  timing: { v: 1, durationSec: 6, lines: [{ at: 0, end: 3, text: "Ἐξομολογεῖσθε τῷ Κυρίῳ," }, { at: 3, end: 6, text: "ὅτι ἀγαθός." }] },
}));
// The timing file of a version the player steps to, as the network would answer it.
vi.mock("../media", async (importOriginal) => ({ ...(await importOriginal<typeof import("../media")>()), loadTiming: async () => fetched.timing }));

const setTrack = vi.fn();
let current: string | null = null;

vi.mock("@/lib/prayers/persistentAudioStore", () => ({
  setTrack: (src: string, opts: unknown) => {
    current = src;
    setTrack(src, opts);
  },
  currentSrc: () => current,
  play: () => {},
  setLoopMode: () => {},
  usePersistentAudio: () => ({}),
}));
vi.mock("@/lib/player/sheet", () => ({ openNowPlaying: () => {} }));
vi.mock("../clearedClient", () => ({ clearedNow: () => null }));
vi.mock("../offline", () => ({ chantSrc: (slug: string, v: { id: string }) => `/chant-audio/${slug}/${v.id}.mp3` }));

const LINES: ChantLine[] = [
  { text: "Ἁγνὴ Παρθένε Δέσποινα,", translit: "Agni Parthene Despina,", en: "O pure Virgin, Sovereign Lady," },
  { text: "Χαῖρε, νύμφη ἀνύμφευτε.", translit: "Chaire, nymfi anymfefte.", en: "Rejoice, unwedded Bride." },
] as ChantLine[];
const TIMING = { lines: [{ at: 0, end: 4, text: LINES[0].text }, { at: 4, end: 8, text: LINES[1].text }] } as ChantTiming;
const VARIANT = { id: "el", label: "Ελληνικά", language: "el", audio: { src: "x.mp3", durationSec: 8 } } as unknown as ChantIndexVariant;
const SRC = "/chant-audio/agni-parthene/el.mp3";

describe("the chant's words in the player", () => {
  let store: Map<string, string>;
  beforeEach(() => {
    store = new Map();
    setTrack.mockClear();
    current = null;
    vi.stubGlobal("window", {
      localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) },
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("follow the switch at once, where the recording is, with the chant's own words", async () => {
    const { playChant } = await import("../play");
    const { setWordsPrefs } = await import("../wordsPrefs");
    playChant({ slug: "agni-parthene", title: "Agni Parthene", variant: VARIANT, lines: LINES, timing: TIMING, prefs: { view: "original", en: true } });
    const first = setTrack.mock.calls.at(-1)!;
    expect(first[0]).toBe(SRC);
    expect(first[1].captions).toEqual(captionsFor(LINES, TIMING, { view: "original", en: true }));

    setWordsPrefs({ view: "translit" });
    const after = setTrack.mock.calls.at(-1)!;
    // Only the words are handed over: the same address keeps the playback where it is.
    expect(after).toEqual([SRC, { captions: captionsFor(LINES, TIMING, { view: "translit", en: true }) }]);
    expect(JSON.stringify(after[1].captions)).toContain("Chaire, nymfi anymfefte.");

    setWordsPrefs({ view: "both" });
    expect(setTrack.mock.calls.at(-1)).toEqual([SRC, { captions: captionsFor(LINES, TIMING, { view: "both", en: true }) }]);
  });

  it("are left alone once another recording plays", async () => {
    const { playChant } = await import("../play");
    const { setWordsPrefs } = await import("../wordsPrefs");
    playChant({ slug: "agni-parthene", title: "Agni Parthene", variant: VARIANT, lines: LINES, timing: TIMING, prefs: { view: "original", en: true } });
    current = "/prayer-audio/psalm-50.mp3";
    const calls = setTrack.mock.calls.length;
    setWordsPrefs({ view: "translit" });
    expect(setTrack.mock.calls.length).toBe(calls);
  });
});

describe("the player's own previous and next", () => {
  const STEP_LINES: ChantLine[] = [
    { text: "Ἐξομολογεῖσθε τῷ Κυρίῳ,", translit: "Exomologeisthe to Kyrio,", en: "Give thanks to the Lord," },
    { text: "ὅτι ἀγαθός.", translit: "oti agathos.", en: "for He is good." },
  ] as ChantLine[];
  const STEP_VARIANT = { id: "el", label: "Ελληνικά", language: "el", timing: "/chant-timing/psalm-135/el.json", audio: { src: "y.mp3", durationSec: 6 } } as unknown as ChantIndexVariant;
  const STEP_SRC = "/chant-audio/psalm-135/el.mp3";
  let store: Map<string, string>;
  beforeEach(() => {
    store = new Map();
    setTrack.mockClear();
    current = null;
    vi.stubGlobal("window", {
      localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) },
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("hand over the words the chant's page carries, so the English and the switch stay with the next version", async () => {
    const { playChant, rememberChantWords } = await import("../play");
    const { setWordsPrefs } = await import("../wordsPrefs");
    // The reader opened Psalm 135's page; the player then steps to its Greek, asking as PlayerSteps asks: no words.
    rememberChantWords("psalm-135", [{ id: "en", lines: [{ text: "Give thanks to the Lord," }] as ChantLine[] }, { id: "el", lines: STEP_LINES }]);
    playChant({ slug: "psalm-135", title: "Psalm 135", variant: STEP_VARIANT, prefs: { view: "original", en: true } });
    await vi.waitFor(() => expect(setTrack.mock.calls.at(-1)?.[1]?.captions).toBeDefined());
    expect(setTrack.mock.calls.at(-1)![1].captions).toEqual(captionsFor(STEP_LINES, fetched.timing as ChantTiming, { view: "original", en: true }));

    setWordsPrefs({ view: "both" });
    expect(setTrack.mock.calls.at(-1)).toEqual([STEP_SRC, { captions: captionsFor(STEP_LINES, fetched.timing as ChantTiming, { view: "both", en: true }) }]);
  });

  it("are the timing file's own for a chant whose page was not opened, its sound and its English with them (2.2)", async () => {
    const { playChant, wordsOfTiming } = await import("../play");
    const { setWordsPrefs } = await import("../wordsPrefs");
    const src = "/chant-audio/psalm-117/el.mp3";
    const full = { ...fetched.timing, lines: fetched.timing.lines.map((l, i) => ({ ...l, translit: STEP_LINES[i].translit, en: STEP_LINES[i].en })) } as ChantTiming;
    const alone = fetched.timing;
    fetched.timing = full as typeof fetched.timing;
    try {
      playChant({ slug: "psalm-117", title: "Psalm 117", variant: { ...STEP_VARIANT, timing: "/chant-timing/psalm-117/el.json" } as ChantIndexVariant, prefs: { view: "original", en: true } });
      await vi.waitFor(() => expect(setTrack.mock.calls.at(-1)?.[1]?.captions).toBeDefined());
      expect(wordsOfTiming(full)).toEqual(STEP_LINES);
      expect(setTrack.mock.calls.at(-1)![1].captions).toEqual(captionsFor(STEP_LINES, full, { view: "original", en: true }));
      // And the player's own switch works on them, as it does on a chant opened from its page.
      setWordsPrefs({ view: "both" });
      expect(setTrack.mock.calls.at(-1)).toEqual([src, { captions: captionsFor(STEP_LINES, full, { view: "both", en: true }) }]);
    } finally {
      fetched.timing = alone;
    }
    // A timing file from before (a copy saved on a phone) has the words alone, and they play as they did.
    expect(wordsOfTiming(alone as ChantTiming)).toEqual(alone.lines.map((l) => ({ text: l.text })));
  });
});

describe("the Words screen", () => {
  const sheet = readFileSync(join(process.cwd(), "components/player/NowPlayingSheet.tsx"), "utf8").replace(/\s+/g, " ");
  const play = readFileSync(join(process.cwd(), "lib/chants/play.ts"), "utf8").replace(/\s+/g, " ");

  it("carries the chant page's own switch, under the title, for a chant with its sound written out", () => {
    expect(sheet).toContain("const chantWords = usePlayerWords(audio.src);");
    expect(sheet).toContain('{chantWords ? ( <WordsViewSwitch variant={chantWords} view={wordsView} className="mt-3 shrink-0 self-start -ms-2" /> ) : null}');
    expect(play).toContain("return kept && src && kept.src === src && kept.lines.some((l) => l.translit) ? kept : null;");
  });

  it("keeps the words that came with the recording, or from the chant's page the reader opened, or else the timing file's", () => {
    expect(play).toContain("keepPlayerWords({ src, lines, timing: inHand, label: req.variant.label, language: req.variant.language });");
    expect(play).toContain("const words = lines ?? wordsOfTiming(timing); keepPlayerWords({ src, lines: words, timing, label: req.variant.label, language: req.variant.language });");
    expect(play).toContain("const lines = cleared?.lines ?? req.lines ?? seen?.lines;");
    const page = readFileSync(join(process.cwd(), "components/chants/ChantPage.tsx"), "utf8").replace(/\s+/g, " ");
    expect(page).toContain("useEffect(() => rememberChantWords(chant.slug, variants), [chant.slug, variants]);");
  });
});
