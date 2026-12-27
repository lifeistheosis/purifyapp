// The coming week's readings kept on the phone by themselves (1.9, s3-01 of
// docs/1.9-build/ideas.json): which chapters, when, and when they go again.
//
// The calendar is the real one (lib/calendar/orthodox.ts); the files, the
// connection, Plus and the platform are stand-ins.

import fs from "node:fs";
import path from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { startOfDayLocal } from "@/lib/calendar/orthodox";

const store = new Map<string, string>();
vi.stubGlobal("window", {
  localStorage: {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  },
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => true,
});

const saved: Record<string, { mp3: string; json: string; bytes: number }> = {};
const fetched: string[] = [];
const removed: string[] = [];
let plus: boolean | null = true;
let ios = false;
let wifi: { connected: boolean; type: "wifi" | "cellular" | "none" | "unknown" } = { connected: true, type: "wifi" };
let userJob: { book: string; waiting: null | "wifi" } | null = null;
/** Called as a chapter is fetched, before it is on the phone: what a reader does meanwhile. */
let meanwhile: ((key: string) => void) | null = null;

vi.mock("@/lib/entitlements/usePlusFeatures", () => ({ plusFeaturesHeard: async () => plus === true }));
vi.mock("@/lib/platform/native", () => ({ isNativeClient: () => true, isIOSClient: () => ios }));
vi.mock("@/lib/media/streamed", () => ({ streamedUrl: (p: string) => `https://purifyapp.net${p}` }));
vi.mock("../saving", () => ({
  connection: () => ({ status: async () => wifi, watch: () => () => {} }),
  getSaving: () => ({ job: userJob, failed: null }),
}));
vi.mock("../offline", () => ({
  savedChapters: () => ({ ...saved }),
  onSavedChange: () => () => {},
  saveChapters: async (book: string, chapters: readonly number[]) => {
    for (const c of chapters) {
      fetched.push(`${book}/${c}`);
      meanwhile?.(`${book}/${c}`);
      saved[`${book}/${c}`] = { mp3: "m", json: "j", bytes: 3_000_000 };
    }
    return { saved: chapters.length, failed: 0, stopped: false };
  },
  removeChapter: async (book: string, chapter: number) => {
    removed.push(`${book}/${chapter}`);
    delete saved[`${book}/${chapter}`];
  },
}));

const W = await import("../week");
const K = await import("../weekKept");

/** A local day, as the calendar takes it. */
const day = (iso: string) => startOfDayLocal(new Date(`${iso}T09:00:00`));

beforeEach(() => {
  store.clear();
  for (const k of Object.keys(saved)) delete saved[k];
  fetched.length = 0;
  removed.length = 0;
  plus = true;
  ios = false;
  wifi = { connected: true, type: "wifi" };
  userJob = null;
  meanwhile = null;
  W.resetWeekForTests();
});

describe("the week's chapters", () => {
  it("are the chapters the Church reads in the next seven days, each once, with the last day it is read", () => {
    const week = W.weekChapters(day("2026-11-07"), "new", () => true);
    const keys = week.map((c) => `${c.book}/${c.chapter}`);
    expect(new Set(keys).size).toBe(keys.length);
    expect(week.length).toBeGreaterThan(8);
    // Today's Gospel is in it, and nothing past the seventh day.
    expect(week.every((c) => c.lastDay >= "2026-11-07" && c.lastDay <= "2026-11-13")).toBe(true);
    // The same seven days by hand, from the calendar's own lists.
    const twice = W.weekChapters(day("2026-11-07"), "new", () => true, 1);
    for (const c of twice) expect(keys).toContain(`${c.book}/${c.chapter}`);
  });

  it("are both chapters of a reading that runs on into the next", () => {
    // 27 December 2026 reads Acts 6 and 7, 29 December Hebrews 12 and 13. Only the first of each was kept, so with no
    // signal Listen on Today left the rest of the Epistle out.
    const keys = W.weekChapters(day("2026-12-27"), "new", () => true).map((c) => `${c.book}/${c.chapter}`);
    for (const chapter of ["acts/6", "acts/7", "hebrews/12", "hebrews/13"]) expect(keys).toContain(chapter);
  });

  it("keep only what has a recording", () => {
    const week = W.weekChapters(day("2026-11-07"), "new", (book) => book === "luke");
    expect(week.length).toBeGreaterThan(0);
    expect(week.every((c) => c.book === "luke")).toBe(true);
  });

  it("let go of a chapter once the last day it is read has passed", () => {
    expect(W.pastChapters({ "luke/8": "2026-11-06", "luke/9": "2026-11-07", "john/10": "2026-11-12" }, "2026-11-07")).toEqual(["luke/8"]);
  });
});

describe("keeping the week", () => {
  it("saves on Wi-Fi, for Plus, the week's chapters not on the phone, and notes them as the week's", async () => {
    saved["luke/9"] = { mp3: "m", json: "j", bytes: 1 }; // the reader's own
    await W.keepWeek(new Date("2026-11-07T09:00:00"));
    const week = W.weekChapters(day("2026-11-07"), "new").map((c) => `${c.book}/${c.chapter}`);
    expect(fetched.sort()).toEqual(week.filter((k) => k !== "luke/9").sort());
    const kept = K.weekKept();
    expect(Object.keys(kept).sort()).toEqual(fetched.slice().sort());
    // The reader's own chapter is not the week's to take away.
    expect(kept["luke/9"]).toBeUndefined();
  });

  it("fetches nothing on mobile data, with no signal, or on a connection it cannot name", async () => {
    for (const net of [
      { connected: true, type: "cellular" as const },
      { connected: false, type: "none" as const },
      { connected: true, type: "unknown" as const },
    ]) {
      wifi = net;
      await W.keepWeek(new Date("2026-11-07T09:00:00"));
    }
    expect(fetched).toEqual([]);
  });

  it("fetches nothing without a sure yes to Plus, when turned off, or while the reader's own saving runs", async () => {
    plus = null;
    await W.keepWeek(new Date("2026-11-07T09:00:00"));
    plus = false;
    await W.keepWeek(new Date("2026-11-07T09:00:00"));
    plus = true;
    userJob = { book: "mark", waiting: null };
    await W.keepWeek(new Date("2026-11-07T09:00:00"));
    userJob = null;
    store.set("purify:readAloud.week", "0");
    await W.keepWeek(new Date("2026-11-07T09:00:00"));
    expect(fetched).toEqual([]);
  });

  it("keeps the week on iPhone as on Android (1.9: the recordings live in the Library kept out of iCloud backups)", async () => {
    ios = true;
    await W.keepWeek(new Date("2026-11-07T09:00:00"));
    ios = false;
    expect(fetched.length).toBeGreaterThan(0);
    expect(Object.keys(K.weekKept()).length).toBe(fetched.length);
    // Nothing in the week's own files asks which phone it is on.
    const src = fs.readFileSync(path.join(process.cwd(), "lib/readAloud/week.ts"), "utf8");
    expect(src).not.toMatch(/isIOSClient/);
    expect(fs.readFileSync(path.join(process.cwd(), "components/settings/StorageSection.tsx"), "utf8")).not.toMatch(/isIOSClient/);
  });

  it("takes away what the week kept once its day has passed, and only that", async () => {
    await W.keepWeek(new Date("2026-11-07T09:00:00"));
    const before = K.weekKept();
    const gone = Object.entries(before).filter(([, last]) => last < "2026-11-10").map(([k]) => k);
    expect(gone.length).toBeGreaterThan(0);
    saved["acts/1"] = { mp3: "m", json: "j", bytes: 1 }; // the reader's own, never the week's
    wifi = { connected: false, type: "none" }; // taking away needs no signal
    await W.keepWeek(new Date("2026-11-10T09:00:00"));
    expect(removed.sort()).toEqual(gone.sort());
    expect(saved["acts/1"]).toBeDefined();
    for (const k of gone) expect(K.weekKept()[k]).toBeUndefined();
  });

  it("leaves a chapter the reader saved with its book: it is theirs now", async () => {
    await W.keepWeek(new Date("2026-11-07T09:00:00"));
    const book = Object.keys(K.weekKept())[0].split("/")[0];
    K.releaseWeekBook(book);
    await W.keepWeek(new Date("2026-11-20T09:00:00"));
    expect(removed.some((k) => k.startsWith(`${book}/`))).toBe(false);
  });

  it("never marks as its own a chapter of a book the reader began saving while the week fetched it", async () => {
    // The reader taps Save on the book of the chapter being fetched (startSaving releases it).
    let claimed = "";
    meanwhile = (key) => {
      if (claimed) return;
      claimed = key;
      K.releaseWeekBook(key.split("/")[0]);
    };
    await W.keepWeek(new Date("2026-11-07T09:00:00"));
    expect(claimed).not.toBe("");
    const book = claimed.split("/")[0];
    expect(Object.keys(K.weekKept()).some((k) => k.startsWith(`${book}/`))).toBe(false);
    expect(K.readerBooks().has(book)).toBe(true);
    // Weeks later, its chapters are still on the phone.
    meanwhile = null;
    await W.keepWeek(new Date("2026-11-20T09:00:00"));
    expect(removed.some((k) => k.startsWith(`${book}/`))).toBe(false);
    expect(saved[claimed]).toBeDefined();
  });

  it("keeps a chapter for the week again once the reader has taken their book off the phone", () => {
    K.releaseWeekBook("luke");
    K.keepForWeek("luke/6", "2026-11-09");
    expect(K.weekKept()["luke/6"]).toBeUndefined();
    K.forgetReaderBook("luke");
    expect(K.readerBooks().has("luke")).toBe(false);
    K.keepForWeek("luke/6", "2026-11-09");
    expect(K.weekKept()["luke/6"]).toBe("2026-11-09");
  });

  it("turned off, takes away everything it kept, and says what it keeps while on", async () => {
    await W.keepWeek(new Date("2026-11-07T09:00:00"));
    const n = Object.keys(K.weekKept()).length;
    expect(W.weekState()).toEqual({ on: true, chapters: n, bytes: n * 3_000_000 });
    await W.setWeekReadings(false);
    expect(removed.length).toBe(n);
    expect(K.weekKept()).toEqual({});
    expect(W.weekState()).toEqual({ on: false, chapters: 0, bytes: 0 });
  });
});
