// The voice goes quiet over the sleep timer's last seconds (N68).
//
// His note: a better sleep timer. What the reader's own record said of it: "The voice stops dead when the timer ends; only the
// ambience fades." What a reader would notice if this broke: being woken by a voice that stops in the middle of a word, or, far
// worse, a Bible that plays too softly to hear the next morning.
//
// There is no browser here, so the element is stood in (the one of ./audioRecovers.test.ts tries the network; this one's level
// is what is asked about).

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

class FakeAudio {
  static made: FakeAudio[] = [];
  /** An iPhone takes any level a page sets and goes on at 1. */
  static deaf = false;
  src = "";
  error = null;
  paused = true;
  currentTime = 0;
  duration = 600;
  loop = false;
  preload = "";
  playbackRate = 1;
  defaultPlaybackRate = 1;
  private level = 1;
  /** How loud it was at the moment it stopped. */
  stoppedAt: number | null = null;
  constructor() {
    FakeAudio.made.push(this);
  }
  get volume() {
    return this.level;
  }
  set volume(v: number) {
    if (v < 0 || v > 1) throw new RangeError("IndexSizeError");
    if (!FakeAudio.deaf) this.level = v;
  }
  addEventListener() {}
  removeAttribute() {
    this.src = "";
  }
  load() {}
  play() {
    this.paused = false;
    return Promise.resolve();
  }
  pause() {
    if (!this.paused) this.stoppedAt = this.level;
    this.paused = true;
  }
}

type Store = typeof import("@/lib/prayers/persistentAudioStore");
let store: Store;
const el = () => FakeAudio.made[FakeAudio.made.length - 1];

beforeEach(async () => {
  vi.useFakeTimers();
  vi.resetModules();
  FakeAudio.made = [];
  FakeAudio.deaf = false;
  vi.stubGlobal("window", { location: { href: "https://localhost/" }, localStorage: { getItem: () => null, setItem: () => {} } });
  vi.stubGlobal("navigator", {});
  vi.stubGlobal("Audio", FakeAudio);
  store = await import("@/lib/prayers/persistentAudioStore");
  store.setTrack("/audio/read/john/1.mp3");
  store.play();
});

afterEach(() => {
  store.unload();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("the voice on its way to silence", () => {
  it("only ever goes down, is soft well before the end, and has gone when its seconds are over", () => {
    store.fadeOutVoice(8);
    const heard: number[] = [];
    for (let second = 0; second < 8; second += 1) {
      vi.advanceTimersByTime(1000);
      heard.push(el().volume);
    }
    expect(heard).toEqual([...heard].sort((a, b) => b - a));
    expect(heard[3]).toBeCloseTo(0.25, 2);
    expect(heard[7]).toBe(0);
    // It is not paused by this: the timer does that, at its own minute.
    expect(el().paused).toBe(false);
  });

  it("follows the clock where a phone with its screen off runs a page's timers once a second", () => {
    let clock = 0;
    store.fadeOutVoice(8, () => clock);
    clock = 7000;
    vi.advanceTimersByTime(100);
    expect(el().volume).toBeCloseTo(1 / 64, 4);
  });

  it("stops quietly and is as loud as the reader had it for the next Play", () => {
    store.setVolume(0.6);
    store.fadeOutVoice(8);
    vi.advanceTimersByTime(7900);
    store.pause();
    expect(el().stoppedAt).toBeLessThan(0.01);
    expect(el().volume).toBe(0.6);
    store.play();
    vi.advanceTimersByTime(20_000);
    expect(el().volume).toBe(0.6);
    expect(store.getAudioSnapshot().volume).toBe(0.6);
  });

  it("comes back at once when the reader chooses another time, turns the level, stops it or puts it away", () => {
    for (const does of [() => store.keepVoice(), () => store.setVolume(1), () => store.stop(), () => store.unload()]) {
      store.setTrack("/audio/read/john/1.mp3");
      store.play();
      store.fadeOutVoice(8);
      vi.advanceTimersByTime(6000);
      expect(el().volume).toBeLessThan(0.1);
      does();
      expect(el().volume).toBe(1);
      vi.advanceTimersByTime(20_000);
      expect(el().volume).toBe(1);
    }
  });

  it("goes on into the next chapter, when this one runs out in those seconds", () => {
    store.fadeOutVoice(8);
    vi.advanceTimersByTime(6000);
    store.setTrack("/audio/read/john/2.mp3");
    store.play();
    vi.advanceTimersByTime(1000);
    expect(el().volume).toBeLessThan(0.05);
  });

  it("does nothing where nothing plays, and harms nothing on an iPhone, which keeps its own level", () => {
    store.pause();
    store.fadeOutVoice(8);
    vi.advanceTimersByTime(4000);
    expect(el().volume).toBe(1);
    FakeAudio.deaf = true;
    store.play();
    store.fadeOutVoice(8);
    vi.advanceTimersByTime(8000);
    store.pause();
    expect(el().volume).toBe(1);
    expect(el().paused).toBe(true);
  });
});
