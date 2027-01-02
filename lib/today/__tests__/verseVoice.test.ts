// The Verse of the Day read alone, on the app's one player (2.2, N50; lib/today/verseVoice.ts).
//
// What a reader would notice if this broke: a chant they were hearing gone after four seconds of a verse, a player left at
// the foot of the screen for a verse that was over, or a card that says Pause while nothing is heard.
//
// The player is the app's own (persistentAudioStore); only the phone's audio element is stood in, since there is no
// browser here.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const net = { up: true };

class FakeAudio {
  static made: FakeAudio[] = [];
  src = "";
  error: { code: number } | null = null;
  paused = true;
  currentTime = 0;
  duration = NaN;
  loop = false;
  volume = 1;
  preload = "";
  playbackRate = 1;
  defaultPlaybackRate = 1;
  private listeners = new Map<string, Set<() => void>>();
  constructor() {
    FakeAudio.made.push(this);
  }
  addEventListener(type: string, fn: () => void) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type)!.add(fn);
  }
  emit(type: string) {
    for (const fn of [...(this.listeners.get(type) ?? [])]) fn();
  }
  removeAttribute() {
    this.src = "";
  }
  load() {
    this.error = null;
    this.paused = true;
    this.currentTime = 0;
    // One that is only asked for ahead answers by itself; the player's own asks when it is played.
    if (this.preload === "auto") queueMicrotask(() => this.arrive());
  }
  arrive() {
    if (net.up) return this.emit("loadedmetadata");
    this.error = { code: 2 };
    this.emit("error");
  }
  play(): Promise<void> {
    if (this.error) return Promise.reject(new Error("NotSupportedError"));
    this.paused = false;
    this.emit("play");
    return Promise.resolve().then(() => {
      if (net.up) return;
      this.paused = true;
      this.error = { code: 2 };
      this.emit("error");
      throw new Error("NotSupportedError");
    });
  }
  pause() {
    if (this.paused) return;
    this.paused = true;
    this.emit("pause");
  }
  /** The phone plays on to a moment. */
  reach(t: number) {
    this.currentTime = t;
    this.emit("timeupdate");
  }
  /** To its end. */
  end() {
    this.paused = true;
    this.emit("pause");
    this.emit("ended");
  }
}

vi.stubGlobal("window", globalThis);
vi.stubGlobal("Audio", FakeAudio);
vi.mock("@/lib/readAloud/covers", () => ({ readAloudCover: (book: string) => ({ src: `/covers/read/${book}.jpg`, fallback: "/plate.jpg", size: "512x512" }) }));
const listening = { on: false };
vi.mock("@/lib/readings/listen", () => ({ isListening: () => listening.on }));

const store = await import("@/lib/prayers/persistentAudioStore");
const voice = await import("@/lib/today/verseVoice");

const SRC = "https://purifyapp.net/audio/listen/verse/luke-12-34-0b6847a8.mp3";
const AT = {
  book: "luke",
  chapter: 12,
  verse: 34,
  text: "For where your treasure is, there will your heart be also.",
  sound: { s: 4.5, at: [35, 60, 80, 110, 160, 190, 210, 230, 250, 300, 330, 386], wave: "z5crkcdjda700005wniaqwsvrcatmkifipna7mmfa8b1" },
  title: "Luke 12:34",
  artist: "Verse of the Day",
};
const CHANT = "https://audio.purifyapp.net/chants/trisagion.mp3";

/** The app's one element: the first that was made. */
const phone = () => FakeAudio.made.find((a) => a.preload === "metadata")!;
const now = () => {
  const s = store.getAudioSnapshot();
  return { src: s.src, title: s.title, playing: s.playing, at: s.currentTime };
};
const settle = () => vi.advanceTimersByTimeAsync(0);

beforeEach(() => {
  vi.useFakeTimers();
  net.up = true;
  listening.on = false;
});
afterEach(() => {
  voice.resetVerseForTests();
  store.unload();
  store.setLoopMode("off");
  vi.useRealTimers();
});

describe("the verse, read from its first word to its last", () => {
  it("is put on the app's one player as itself: its own recording, its words, its own pace", async () => {
    store.setTrack(CHANT, { title: "Trisagion", rate: 1.5 });
    void voice.toggleVerse(SRC, AT);
    const s = store.getAudioSnapshot();
    expect(s).toMatchObject({ src: SRC, title: "Luke 12:34", artist: "Verse of the Day", art: "/covers/read/luke.jpg", seconds: 4.5, rate: 1, loopMode: "off", playing: true });
    expect(s.captions).toHaveLength(1);
    expect(s.captions![0].wordTimes).toHaveLength(11);
    expect(voice.versePhase(SRC)).toBe("reading");
  });

  it("is paused and gone on with by the same button, and never starts over in between", async () => {
    const heard = voice.toggleVerse(SRC, AT);
    phone().reach(1.2);
    expect(await heard).toBe(true);
    await voice.toggleVerse(SRC, AT);
    expect(voice.versePhase(SRC)).toBe("paused");
    expect(now()).toMatchObject({ src: SRC, playing: false, at: 1.2 });
    await voice.toggleVerse(SRC, AT);
    expect(voice.versePhase(SRC)).toBe("reading");
    expect(phone().currentTime).toBe(1.2);
  });

  it("has an end of its own, and then nothing stays behind: no bar for a verse that is over", async () => {
    void voice.toggleVerse(SRC, AT);
    phone().reach(4.4);
    phone().end();
    expect(voice.versePhase(SRC)).toBe("done");
    expect(now().src).toBe(SRC);
    await vi.advanceTimersByTimeAsync(voice.VERSE_DONE_MS);
    expect(voice.versePhase(SRC)).toBe("rest");
    expect(now().src).toBeNull();
  });

  it("asked for again in its last moment, it is read once more, whole", async () => {
    void voice.toggleVerse(SRC, AT);
    phone().reach(4.4);
    phone().end();
    await vi.advanceTimersByTimeAsync(200);
    await voice.toggleVerse(SRC, AT);
    await vi.advanceTimersByTimeAsync(voice.VERSE_DONE_MS * 2);
    expect(voice.versePhase(SRC)).toBe("reading");
    expect(now()).toMatchObject({ src: SRC, playing: true });
  });
});

describe("what the player held before it is there again after it", () => {
  const chant = (at: number, playing: boolean) => {
    store.setTrack(CHANT, { title: "Trisagion", artist: "Sung by the sisters", art: "/a.jpg", icon: "/whole.jpg", seconds: 200, rate: 1 });
    store.setLoopMode("inf");
    if (playing) store.play();
    phone().reach(at);
  };
  const readOut = async () => {
    void voice.toggleVerse(SRC, AT);
    phone().reach(4.4);
    phone().end();
    await vi.advanceTimersByTimeAsync(voice.VERSE_DONE_MS);
  };

  it("a chant that was playing goes on where it was, with its name, its picture and its repeat", async () => {
    chant(63, true);
    await readOut();
    expect(now()).toEqual({ src: CHANT, title: "Trisagion", playing: true, at: 63 });
    expect(store.getAudioSnapshot()).toMatchObject({ artist: "Sung by the sisters", art: "/a.jpg", icon: "/whole.jpg", seconds: 200, loopMode: "inf" });
    expect(phone().currentTime).toBe(63);
  });

  it("one that waited waits, where it was", async () => {
    chant(63, false);
    await readOut();
    expect(now()).toEqual({ src: CHANT, title: "Trisagion", playing: false, at: 63 });
  });

  it("one that was to stop at its end has stopped: it waits", async () => {
    chant(63, true);
    store.setSleep({ kind: "end" });
    await readOut();
    expect(now()).toEqual({ src: CHANT, title: "Trisagion", playing: false, at: 63 });
  });

  it("is given back when the reader stops the verse before its first sound", async () => {
    chant(63, true);
    void voice.toggleVerse(SRC, AT);
    await voice.toggleVerse(SRC, AT);
    expect(voice.versePhase(SRC)).toBe("rest");
    expect(now()).toMatchObject({ src: CHANT, playing: true, at: 63 });
  });

  it("is let go when something else is put on meanwhile: that stays, and nothing breaks in on it", async () => {
    chant(63, true);
    const heard = voice.toggleVerse(SRC, AT);
    store.setTrack("/audio/read/john/1.mp3", { title: "John 1" });
    store.play();
    expect(await heard).toBe(true);
    expect(voice.versePhase(SRC)).toBe("rest");
    await vi.advanceTimersByTimeAsync(5_000);
    expect(now()).toMatchObject({ title: "John 1", playing: true });
  });

  it("today's readings are a walk of their own, which any other Listen ends: they are not put back in the middle", async () => {
    chant(63, true);
    listening.on = true;
    await readOut();
    expect(now().src).toBeNull();
  });
});

describe("with no connection", () => {
  it("the tap is told so, and what was held is given back", async () => {
    store.setTrack(CHANT, { title: "Trisagion" });
    phone().reach(63);
    net.up = false;
    const heard = voice.toggleVerse(SRC, AT);
    await settle();
    // It stands waiting, and never as read to its end: no sound of it has come.
    expect(voice.versePhase(SRC)).toBe("reading");
    // The player's own two tries (persistentAudioStore, RETRY_AFTER_MS).
    await vi.advanceTimersByTimeAsync(5_100);
    expect(await heard).toBe(false);
    expect(voice.versePhase(SRC)).toBe("rest");
    expect(now()).toMatchObject({ src: CHANT, at: 63 });
  });
});
