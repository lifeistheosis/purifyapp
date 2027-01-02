// Who reads, and where their recordings are (N35). Ven, 2026-12-29: "bible section needs some way to change the voice
// selected".
//
// What a reader would notice if this broke: another voice than the one they chose, English of one Bible read over the page
// of another, Listen on a chapter nobody has read, or a choice of voices that is no choice.

import fs from "node:fs";
import path from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

const lists = vi.hoisted(() => ({
  takes: {} as Record<string, string[]>,
  build: { test: false },
  saved: new Set<string>(),
  native: false,
}));
vi.mock("@/data/readAloud/takes.json", () => ({ default: lists.takes }));
vi.mock("@/lib/build/testBuild", () => ({
  get TEST_BUILD() {
    return lists.build.test;
  },
}));
vi.mock("@/lib/platform/native", () => ({ isNativeClient: () => lists.native }));
vi.mock("@/lib/readAloud/offline", () => ({ savedSrc: (book: string, chapter: number) => (lists.saved.has(`${book}/${chapter}`) ? `file:///audio/read/${book}/${chapter}.mp3` : null) }));

const store = new Map<string, string>();
Object.assign(globalThis, {
  window: { localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) } },
});

const { BOOKS } = await import("@/lib/bible/books");
const { FIRST_TAKE, VOICES, sameTake, takeFolder, takeOfFolder, textShown } = await import("@/lib/voices/voices");

const ROOT = path.resolve(__dirname, "../../..");
const json = (rel: string) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));
const TAKES = VOICES.flatMap((v) => (["kjv", "web"] as const).map((text) => ({ voice: v.id, text })));
/** All the New Testament, as Heart's King James has it. */
const WHOLE = json("data/readAloud/index.json") as string[];

/** The modules as a build with these lists would have them. */
async function withTakes(takes: Record<string, string[]>, o: { test?: boolean; carried?: string } = {}) {
  for (const key of Object.keys(lists.takes)) delete lists.takes[key];
  Object.assign(lists.takes, takes);
  lists.build.test = Boolean(o.test);
  vi.stubEnv("NEXT_PUBLIC_CARRIED_TOO", o.carried ?? "");
  vi.resetModules();
  const [reads, chosen, chapters] = await Promise.all([import("@/lib/voices/reads"), import("@/lib/voices/chosen"), import("@/lib/readAloud/chapters")]);
  return { ...reads, ...chosen, ...chapters };
}

beforeEach(() => {
  store.clear();
  lists.saved.clear();
  lists.native = false;
  vi.unstubAllGlobals();
});

describe("a take: one voice reading one Bible's words", () => {
  it("has a folder of its own, and Heart's King James the recordings' first addresses", () => {
    expect(takeFolder(FIRST_TAKE)).toBe("");
    expect(takeFolder({ voice: "heart", text: "web" })).toBe("web");
    expect(takeFolder({ voice: "george", text: "kjv" })).toBe("george");
    expect(takeFolder({ voice: "george", text: "web" })).toBe("george/web");
    expect(new Set(TAKES.map(takeFolder)).size).toBe(TAKES.length);
    for (const take of TAKES) expect(takeOfFolder(takeFolder(take)), takeFolder(take)).toEqual(take);
    // Nothing that is not a take's folder is taken for one: one take has one address.
    for (const not of ["heart", "heart/web", "web/george", "george/web/more", "kjv", "romans"]) expect(takeOfFolder(not), not).toBeNull();
  });

  it("never shares its name with a book of the Bible, which stands beside it", () => {
    const names = [...VOICES.map((v) => v.id as string), "web"];
    expect(BOOKS.map((b) => b.slug).filter((slug) => names.includes(slug))).toEqual([]);
  });

  it("is known by its recording's address, streamed or saved, and nothing else is taken for one", async () => {
    const { readAloudSrc, readingOfSrc, takeOfSrc } = await withTakes({});
    expect(readAloudSrc("romans", 2, false)).toBe("https://audio.purifyapp.net/read/romans/2.mp3");
    for (const take of TAKES) {
      const src = readAloudSrc("1-corinthians", 13, false, take);
      for (const at of [src, `https://purifyapp.net${new URL(src, "https://purifyapp.net").pathname}`, `https://localhost${new URL(src, "https://x").pathname}?v=2`]) {
        expect(readingOfSrc(at), at).toEqual({ book: "1-corinthians", chapter: 13 });
        expect(takeOfSrc(at), at).toEqual(take);
      }
    }
    for (const src of ["/audio/listen/verse/romans-2-4-1234abcd.mp3", "/audio/listen/voices/george-1234abcd.mp3", "/audio/chants/x/en.mp3", null]) {
      expect(takeOfSrc(src), String(src)).toBeNull();
      expect(readingOfSrc(src), String(src)).toBeNull();
    }
  });

  it("is heard from the bucket, and from the app itself in the build that carries it for Ven's own phone", async () => {
    const george = { voice: "george", text: "kjv" } as const;
    expect((await withTakes({})).readAloudSrc("romans", 2, false, george)).toBe("https://audio.purifyapp.net/read/george/romans/2.mp3");
    const his = await withTakes({}, { test: true, carried: "/audio/read/george/romans/2.mp3 /audio/read/george/romans/2.json" });
    expect(his.readAloudSrc("romans", 2, false, george)).toBe("/audio/read/george/romans/2.mp3");
    expect(his.readAloudSrc("romans", 3, false, george)).toBe("https://audio.purifyapp.net/read/george/romans/3.mp3");
  });

  it("is read over the page that shows its words, and over no other Bible's", () => {
    expect(textShown(null)).toBe("kjv");
    expect(textShown({ id: "en-web" })).toBe("web");
    for (const id of ["ru-synodal", "pt-almeida", "de-luther-1912"]) expect(textShown({ id }), id).toBeNull();
  });
});

describe("who reads a chapter", () => {
  it("is Heart, with nothing to choose, while no other voice has read: the app as it was", async () => {
    const { takeFor, voicesOffered } = await withTakes({}, { test: true });
    expect(voicesOffered().map((v) => v.id)).toEqual(["heart"]);
    expect(takeFor("romans", 2, "kjv")).toEqual(FIRST_TAKE);
    expect(takeFor("psalms", 50, "kjv")).toBeNull();
    expect(takeFor("romans", 2, "web")).toBeNull();
    expect(takeFor("romans", 2, null)).toBeNull();
  });

  it("is the voice the reader chose where it has read the chapter, else Heart, else whoever has", async () => {
    const { takeFor, chooseVoice } = await withTakes({ george: ["romans/2"], ryan: ["romans/2", "john/1"], "george/web": ["romans/2"] }, { test: true });
    expect(takeFor("romans", 2, "kjv")).toEqual(FIRST_TAKE);
    chooseVoice("george");
    expect(takeFor("romans", 2, "kjv")).toEqual({ voice: "george", text: "kjv" });
    expect(takeFor("romans", 2, "web")).toEqual({ voice: "george", text: "web" });
    // George has not read John 1.
    expect(takeFor("john", 1, "kjv")).toEqual(FIRST_TAKE);
    // Ryan has not read the World English Bible, and neither has Heart: whoever has.
    chooseVoice("ryan");
    expect(takeFor("romans", 2, "web")).toEqual({ voice: "george", text: "web" });
    // Never the King James over the World English Bible's page.
    expect(takeFor("john", 1, "web")).toBeNull();
  });

  it("offers a voice to every reader only once its New Testament is whole, and to Ven's own build from its first chapter", async () => {
    const few = { george: WHOLE.slice(0, 259) };
    const almost = await withTakes(few);
    expect(almost.voicesOffered().map((v) => v.id)).toEqual(["heart"]);
    almost.chooseVoice("george");
    expect(almost.takeFor("matthew", 1, "kjv")).toEqual(FIRST_TAKE);
    expect((await withTakes(few, { test: true })).voicesOffered().map((v) => v.id)).toEqual(["heart", "george"]);
    const whole = await withTakes({ george: WHOLE });
    expect(whole.voicesOffered().map((v) => v.id)).toEqual(["heart", "george"]);
    expect(whole.takeFor("matthew", 1, "kjv")).toEqual({ voice: "george", text: "kjv" });
  });

  it("is the voice a chapter was saved in when there is no connection", async () => {
    const { takeFor, chooseVoice } = await withTakes({ george: ["romans/2", "john/1"] }, { test: true });
    chooseVoice("george");
    lists.native = true;
    lists.saved.add("romans/2");
    vi.stubGlobal("navigator", { onLine: false });
    expect(takeFor("romans", 2, "kjv")).toEqual(FIRST_TAKE);
    expect(takeFor("john", 1, "kjv")).toEqual({ voice: "george", text: "kjv" });
    vi.stubGlobal("navigator", { onLine: true });
    expect(takeFor("romans", 2, "kjv")).toEqual({ voice: "george", text: "kjv" });
  });
});

describe("the voice a reader chose", () => {
  it("is kept on the device, and told to whoever shows it, once", async () => {
    const { chosenVoice, chooseVoice, onVoiceChosen, VOICE_KEY } = await withTakes({});
    const told = vi.fn();
    onVoiceChosen(told);
    expect(chosenVoice()).toBe("heart");
    chooseVoice("charlotte");
    chooseVoice("charlotte");
    expect(told).toHaveBeenCalledTimes(1);
    expect(store.get(VOICE_KEY)).toBe("charlotte");
    expect((await withTakes({})).chosenVoice()).toBe("charlotte");
  });

  it("is Heart where the device holds a voice there is not", async () => {
    store.set("purify:player.voice", "aurora");
    expect((await withTakes({})).chosenVoice()).toBe("heart");
  });
});

describe("the lists of who has read what", () => {
  const takes = json("data/readAloud/takes.json") as Record<string, string[]>;

  it("are the same in the build and on the website, and name only takes", () => {
    expect(json("public/audio/read/takes.json")).toEqual(takes);
    for (const folder of Object.keys(takes)) expect(sameTake(takeOfFolder(folder), FIRST_TAKE) || takeOfFolder(folder) === null, folder).toBe(false);
  });

  it("are written by a script that knows every voice beside Heart", () => {
    const script = fs.readFileSync(path.join(ROOT, "scripts/read-aloud-index.mjs"), "utf8");
    const named = /const VOICES = (\[[^\]]*\]);/.exec(script)?.[1] ?? "[]";
    expect(JSON.parse(named)).toEqual(VOICES.map((v) => v.id).filter((id) => id !== "heart").sort());
  });

  it("name a chapter whose timings are there, every verse in its order and after the one before", () => {
    for (const [folder, chapters] of Object.entries(takes)) {
      for (const key of chapters) {
        const { seconds, verses } = json(`public/audio/read/${folder}/${key}.json`) as { seconds: number; verses: { n: number; at: number; end: number; text?: string }[] };
        verses.forEach((v, i) => {
          expect(v.end, `${folder} ${key}:${v.n}`).toBeGreaterThan(v.at);
          if (i) expect(v.n, `${folder} ${key}:${v.n}`).toBeGreaterThan(verses[i - 1].n);
          if (i) expect(v.at, `${folder} ${key}:${v.n}`).toBeGreaterThanOrEqual(verses[i - 1].end);
          expect(v.text, `${folder} ${key}:${v.n}`).toBeTruthy();
        });
        expect(verses.at(-1)!.end).toBeLessThanOrEqual(seconds);
      }
    }
  });
});
