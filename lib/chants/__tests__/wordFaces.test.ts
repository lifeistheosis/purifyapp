import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The faces of the chants' words, asked for before a chant is opened (Gate 2.1-1, finding 6, still open in Gate
 * 2.1-2): on /chants/, tapping Agni Parthene moved a line of its words, "τε", 31px in one frame as its page came in.
 * Measured on build 113's export: Noto Serif's Greek and polytonic Greek parts were first fetched by the chant's own
 * page, 400 to 700ms after the tap, and the lines were laid out again in the new face, a line's last word going down
 * to the next (lib/chants/wordFaces.ts). Every case here fails on build 113's code.
 */

import {
  CHANT_WORD_CHARS,
  CHANT_WORD_FACES,
  FACES_HOLD_MS,
  __forgetChantWordsWarmed,
  chantFacesHere,
  chantWordParts,
  loadChantFaces,
  warmChantWords,
  wordCharsOf,
} from "@/lib/chants/wordFaces";

const ROOT = process.cwd();
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");

/** Every character past plain ASCII in every chant's words and their sounds, as the data has them. */
function wordChars(): Set<string> {
  const seen = new Set<string>();
  for (const file of readdirSync(join(ROOT, "data/chants")).filter((f) => f.endsWith(".json"))) {
    const chant = JSON.parse(read(`data/chants/${file}`)) as { variants?: { lines?: { text?: string; translit?: string }[] }[] };
    for (const v of chant.variants ?? []) for (const line of v.lines ?? []) for (const s of [line.text, line.translit]) for (const ch of s ?? "") if (ch.codePointAt(0)! > 0x7e) seen.add(ch);
  }
  return seen;
}

describe("the characters asked for are the words' own", () => {
  it("every character of every chant's words is asked for, so a new chant in a new script fails here until it is added", () => {
    const asked = new Set(CHANT_WORD_CHARS);
    const missing = [...wordChars()].filter((ch) => !asked.has(ch));
    expect(missing.map((ch) => `${ch} U+${ch.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}`)).toEqual([]);
  });

  it("among them the Greek of Agni Parthene, its polytonic letters and its Arabic and Cyrillic neighbours", () => {
    for (const ch of ["τ", "ε", "Ἁ", "ὴ", "ῆ", "ا", "ж"]) expect(CHANT_WORD_CHARS).toContain(ch);
  });

  it("in the serif the words are set in: Lora, then Noto Serif and Noto Naskh, as --font-serif lists them", () => {
    expect(CHANT_WORD_FACES).toEqual(["--font-lora", "--font-noto-serif-x", "--font-noto-naskh"]);
    expect(read("app/globals.css")).toMatch(/--font-serif: var\(--font-lora\), var\(--font-noto-serif-x\),\s*var\(--font-noto-naskh\)/);
  });
});

describe("asked for once, after the page has drawn", () => {
  const loads: string[] = [];
  beforeEach(() => {
    __forgetChantWordsWarmed();
    loads.length = 0;
    vi.useFakeTimers();
    vi.stubGlobal("window", { setTimeout, clearTimeout });
    vi.stubGlobal("document", {
      documentElement: {},
      fonts: { load: (font: string, text: string) => (loads.push(`${font}|${text.length}`), Promise.resolve([])) },
    });
    vi.stubGlobal("getComputedStyle", () => ({
      getPropertyValue: (v: string) => ({ "--font-lora": "'Lora', 'Lora Fallback'", "--font-noto-serif-x": "'Noto Serif', 'Noto Serif Fallback'", "--font-noto-naskh": "'Noto Naskh Arabic'" })[v] ?? "",
    }));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    __forgetChantWordsWarmed();
  });

  it("not at once, and then each face of the serif for its own characters, in the upright face the words wear", () => {
    warmChantWords();
    expect(loads).toEqual([]);
    vi.runAllTimers();
    const [lora, greek, arabic] = chantWordParts();
    // Each face itself, not its stand-in: the stand-ins are local() faces a phone may not have, which fail the load.
    expect(loads).toEqual([
      `16px 'Lora'|${[...lora.text].length}`,
      `16px 'Noto Serif'|${[...greek.text].length}`,
      `16px 'Noto Naskh Arabic'|${[...arabic.text].length}`,
    ]);
  });

  it("once a page load, however many doors ask, at once or later", () => {
    warmChantWords();
    warmChantWords();
    vi.runAllTimers();
    warmChantWords();
    vi.runAllTimers();
    expect(loads.length).toBe(3);
  });

  it("the door on Prayers asks only in the apps, whose files are in the bundle", () => {
    warmChantWords({ appsOnly: true });
    vi.runAllTimers();
    expect(loads).toEqual([]);
  });

  it("called off by a page left before it ran, and asked again by the next", () => {
    const stop = warmChantWords();
    stop();
    vi.runAllTimers();
    expect(loads).toEqual([]);
    warmChantWords();
    vi.runAllTimers();
    expect(loads.length).toBe(3);
  });
});

describe("each face is asked only for what it draws", () => {
  it("Lora the Latin, the Cyrillic and the plain Greek letters; Noto Serif the Greek; Noto Naskh the Arabic", () => {
    const [lora, greek, arabic] = chantWordParts();
    expect(lora.face).toBe("--font-lora");
    expect(greek.face).toBe("--font-noto-serif-x");
    expect(arabic.face).toBe("--font-noto-naskh");
    for (const ch of ["ž", "ж", "ђ", "τ"]) expect(lora.text).toContain(ch);
    for (const ch of ["τ", "ὴ", "Ἁ"]) expect(greek.text).toContain(ch);
    for (const ch of ["ж", "ž", "ا"]) expect(greek.text).not.toContain(ch);
    expect(arabic.text).toContain("ا");
    expect(lora.text).not.toContain("ا");
    // Every character is asked of a face.
    expect(new Set([...lora.text, ...arabic.text])).toEqual(new Set(CHANT_WORD_CHARS));
  });
});

describe("where a reader is about to open a chant", () => {
  it("the chants' door on Prayers, the library and each chant's page ask", () => {
    expect(read("components/chants/ChantsDoor.tsx")).toContain("<WarmChantWords />");
    expect(read("components/chants/WarmChantWords.tsx")).toContain("useEffect(() => warmChantWords({ appsOnly: true }), []);");
    expect(read("components/chants/ChantsHome.tsx")).toContain("useEffect(() => warmChantWords(), []);");
    expect(read("components/chants/ChantPage.tsx")).toContain("useEffect(() => warmChantWords(), []);");
  });
});

describe("a chant's words wait for their faces, after a page switch", () => {
  const here = new Set<string>();
  const asked: string[] = [];
  beforeEach(() => {
    here.clear();
    asked.length = 0;
    vi.stubGlobal("document", {
      documentElement: {},
      fonts: {
        check: (font: string) => here.has(font.replace(/^16px /, "")),
        load: (font: string) => {
          asked.push(font);
          here.add(font.replace(/^16px /, ""));
          return Promise.resolve([]);
        },
      },
    });
    vi.stubGlobal("getComputedStyle", () => ({
      getPropertyValue: (v: string) => ({ "--font-lora": "'Lora', 'Lora Fallback'", "--font-noto-serif-x": "'Noto Serif', 'Noto Serif Fallback'", "--font-noto-naskh": "'Noto Naskh Arabic'" })[v] ?? "",
    }));
  });
  afterEach(() => vi.unstubAllGlobals());

  it("the characters of a version's own lines decide which faces it needs", () => {
    const chars = wordCharsOf([{ text: "Ἁγνὴ Παρθένε", translit: "Agni Parthene" }]);
    expect(chars).not.toMatch(/[A-Za-z ]/);
    expect(chantWordParts(chars).map((p) => p.face)).toEqual(["--font-lora", "--font-noto-serif-x"]);
  });

  it("not here until each face its characters need is here, and here once they are asked for", async () => {
    const chars = wordCharsOf([{ text: "Ἁγνὴ Παρθένε" }, { text: "يا رب" }]);
    expect(chantFacesHere(chars)).toBe(false);
    await loadChantFaces(chars);
    expect(asked).toEqual(["16px 'Lora'", "16px 'Noto Serif'", "16px 'Noto Naskh Arabic'"]);
    expect(chantFacesHere(chars)).toBe(true);
  });

  it("English needs nothing: plain ASCII is in every page's faces already", () => {
    expect(wordCharsOf([{ text: "O pure Virgin", translit: "" }])).toBe("");
    expect(chantFacesHere("")).toBe(true);
  });

  it("the words' box is unseen while it waits, only after a page switch, and for FACES_HOLD_MS at the most", () => {
    const src = read("components/chants/ChantWords.tsx");
    expect(src).toContain("const [held, setHeld] = useState(() => bySwitch && !chantFacesHere(chars));");
    expect(src).toContain("const bound = window.setTimeout(show, FACES_HOLD_MS);");
    expect(src).toContain("void loadChantFaces(chars).then(show);");
    expect(src).toContain('style={held ? { visibility: "hidden" } : undefined}');
    // Woken from the page's HTML, it never waits: its first render matches the HTML.
    expect(src).toMatch(/const mounted = useSyncExternalStore\(noSubscribe, onTheDevice, inThePageHtml\);\s*const \[bySwitch\] = useState\(mounted\);/);
    expect(FACES_HOLD_MS).toBeLessThanOrEqual(500);
  });
});
