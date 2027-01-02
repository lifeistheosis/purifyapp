// A chapter goes on in another voice from the verse it was at (N35), and a voice is chosen by its sound.
//
// What a reader would notice if this broke: the chapter begun again at its first verse, silence after the sheet is closed,
// two voices speaking together, or a chapter that was at rest suddenly playing.

import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ReadAloudManifest } from "@/lib/readAloud/chapters";

type Snap = { src: string | null; playing: boolean; title: string | null; artist: string | null; art: string | null; icon: string | null; artFallback: string | null; rate: number };
const REST: Snap = { src: null, playing: false, title: null, artist: null, art: null, icon: null, artFallback: null, rate: 1 };
const calls: string[] = [];
let audio: Snap = REST;
let now = 0;

vi.mock("@/lib/prayers/persistentAudioStore", () => ({
  getAudioSnapshot: () => audio,
  currentTimeNow: () => now,
  subscribeAudio: () => () => {},
  setTrack: (src: string, o: Record<string, unknown>) => {
    calls.push(`track ${src}`);
    audio = { ...audio, src, title: (o.title as string) ?? null, artist: (o.artist as string) ?? null, rate: (o.rate as number) ?? 1 };
    now = 0;
  },
  setLoopMode: (mode: string) => calls.push(`loop ${mode}`),
  seek: (t: number) => calls.push(`seek ${t}`),
  play: () => {
    calls.push("play");
    audio = { ...audio, playing: true };
  },
  pause: () => {
    calls.push("pause");
    audio = { ...audio, playing: false };
  },
}));

/** George says each verse at a time of his own. */
const verses = (...at: number[]): ReadAloudManifest => ({ voice: "x", seconds: 200, verses: at.map((t, i) => ({ n: i + 1, at: t, end: t + 8 })) });
const TIMES: Record<string, ReadAloudManifest> = { "": verses(0.5, 10, 20, 30), george: verses(0.4, 12, 25, 41) };

vi.mock("@/data/readAloud/takes.json", () => ({ default: { george: ["romans/2"] } }));
vi.mock("@/lib/build/testBuild", () => ({ TEST_BUILD: true }));
vi.mock("@/lib/readAloud/chapters", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/readAloud/chapters")>();
  return { ...real, readAloudManifest: async (_book: string, _chapter: number, take: { voice: string }) => TIMES[take.voice === "heart" ? "" : take.voice] ?? null };
});
vi.mock("@/lib/readAloud/covers", () => ({ readAloudCover: () => ({ src: "/covers/read/x.jpg", fallback: "/x.jpg", size: null }), coverName: () => null }));

class Sound {
  static all: Sound[] = [];
  static refuses = false;
  src = "";
  preload = "";
  error = null;
  currentTime = 0;
  playing = false;
  ended: (() => void)[] = [];
  constructor() {
    Sound.all.push(this);
  }
  addEventListener(_: string, told: () => void) {
    this.ended.push(told);
  }
  play() {
    if (Sound.refuses) return Promise.reject(new Error("no connection"));
    this.playing = true;
    return Promise.resolve();
  }
  pause() {
    this.playing = false;
  }
  end() {
    this.playing = false;
    for (const told of this.ended) told();
  }
}

const store = new Map<string, string>();
Object.assign(globalThis, {
  window: { localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) } },
  Audio: Sound,
  requestAnimationFrame: () => 0,
  cancelAnimationFrame: () => {},
});
vi.mock("@/lib/voices/samples", () => ({ sampleSrc: (id: string) => `/audio/listen/voices/${id}-0.mp3` }));

const { readOnInChosenVoice } = await import("@/lib/readAloud/play");
const { isListening, listenParts, startListening, stopListening } = await import("@/lib/readings/listen");
const { chooseVoice, forgetVoiceForTests } = await import("@/lib/voices/chosen");
const { leaveVoices, readyVoices, tapVoice } = await import("@/lib/voices/sayIt");

const HEART = "https://audio.purifyapp.net/read/romans/2.mp3";
const GEORGE = "https://audio.purifyapp.net/read/george/romans/2.mp3";
const flush = () => new Promise((r) => setTimeout(r, 0));
const speaking = () => Sound.all.filter((s) => s.playing).map((s) => s.src);

beforeEach(() => {
  stopListening();
  store.clear();
  forgetVoiceForTests();
  calls.length = 0;
  Sound.refuses = false;
  for (const s of Sound.all) s.playing = false;
  audio = { ...REST, src: HEART, playing: true, title: "Romans 2", artist: "St. Paul the Apostle", rate: 1.25 };
  now = 24;
});

describe("the player, when the voice is changed", () => {
  it("goes on from the first word of the verse it was at, with its title and speed as they were", async () => {
    chooseVoice("george");
    await readOnInChosenVoice(true);
    // Verse 3, which Heart was in the middle of, begins at 25 in George's.
    expect(calls).toEqual([`track ${GEORGE}`, "seek 25", "play"]);
    expect(audio).toMatchObject({ title: "Romans 2", artist: "St. Paul the Apostle", rate: 1.25 });
  });

  it("stays at rest where it was at rest, at the same verse", async () => {
    audio = { ...audio, playing: false };
    chooseVoice("george");
    await readOnInChosenVoice(false);
    expect(calls).toEqual([`track ${GEORGE}`, "seek 25"]);
  });

  it("just goes on where the voice has not changed, and where no chapter of the Bible is playing", async () => {
    await readOnInChosenVoice(true);
    expect(calls).toEqual(["play"]);
    calls.length = 0;
    audio = { ...audio, src: "/audio/chants/x/en.mp3" };
    chooseVoice("george");
    await readOnInChosenVoice(true);
    await readOnInChosenVoice(false);
    expect(calls).toEqual(["play"]);
  });

  it("goes on in the voice that has read the chapter: a chapter George has not read stays Heart's", async () => {
    audio = { ...audio, src: "https://audio.purifyapp.net/read/romans/3.mp3" };
    chooseVoice("george");
    await readOnInChosenVoice(true);
    expect(calls).toEqual(["play"]);
  });
});

describe("the day's readings, when the voice is changed", () => {
  it("stay the day's readings, and go on in it from the verse they were at", async () => {
    audio = REST;
    const parts = listenParts([{ places: [{ book: "romans", chapter: 2, ranges: [[2, 4]] }], label: "Romans 2:2-4", kind: "epistle" }], (i) => ({ title: i.label, artist: i.kind }));
    void startListening(parts);
    await flush();
    expect(calls.filter((c) => c.startsWith("track"))).toEqual([`track ${HEART}`]);
    calls.length = 0;
    now = 24;
    chooseVoice("george");
    await readOnInChosenVoice(true);
    expect(calls.filter((c) => c.startsWith("track"))).toEqual([`track ${GEORGE}`]);
    expect(calls).toContain("play");
    expect(isListening()).toBe(true);
  });
});

describe("a voice chosen by its sound", () => {
  it("is heard at a tap, alone: what was playing waits for it, and goes on in it when the sheet closes", async () => {
    readyVoices(["heart", "george"]);
    tapVoice("george");
    expect(speaking()).toEqual(["/audio/listen/voices/george-0.mp3"]);
    expect(calls).toEqual(["pause"]);
    expect(store.get("purify:player.voice")).toBe("george");
    // Another voice: never two together.
    tapVoice("heart");
    expect(speaking()).toEqual(["/audio/listen/voices/heart-0.mp3"]);
    tapVoice("george");
    leaveVoices();
    await flush();
    expect(speaking()).toEqual([]);
    expect(calls).toEqual(["pause", `track ${GEORGE}`, "seek 25", "play"]);
  });

  it("is stopped by a second tap while it speaks, and stays chosen", async () => {
    readyVoices(["heart", "george"]);
    tapVoice("george");
    tapVoice("george");
    expect(speaking()).toEqual([]);
    // What was playing still waits for the sheet to close.
    expect(calls).toEqual(["pause"]);
    leaveVoices();
    await flush();
    expect(calls.at(-1)).toBe("play");
    expect(store.get("purify:player.voice")).toBe("george");
  });

  it("starts nothing when the sheet closes over a player that was at rest", async () => {
    audio = { ...audio, playing: false };
    readyVoices(["heart", "george"]);
    tapVoice("george");
    leaveVoices();
    await flush();
    expect(calls).not.toContain("play");
    expect(calls).toContain(`track ${GEORGE}`);
  });

  it("leaves the player alone when the sheet is opened and closed again", async () => {
    readyVoices(["heart", "george"]);
    leaveVoices();
    await flush();
    expect(calls).toEqual([]);
  });

  it("is chosen all the same where it cannot be heard, with no connection", async () => {
    Sound.refuses = true;
    readyVoices(["heart", "george"]);
    tapVoice("george");
    await flush();
    expect(speaking()).toEqual([]);
    expect(store.get("purify:player.voice")).toBe("george");
  });
});
