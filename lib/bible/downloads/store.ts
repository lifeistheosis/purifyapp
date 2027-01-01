"use client";

// The downloaded Bibles on a phone, and a book of one read for a page (1.9;
// ./catalog.ts says what they are and why none is carried in the apps).
//
// In the apps a Bible is downloaded when the reader asks for it: its list
// (public/bibles/<bible>/index.json), then each book's file, written to the
// app's own folder (bibles/<bible>/<book>.json) with the Filesystem plugin.
// The folder is the plugin's LibraryNoCloud: on an iPhone the Library kept
// out of iCloud backups, as Apple's storage rules ask of what can be
// downloaded again (the plugin's Data is Documents there, which is backed
// up); on Android the app's own files, as Data is.
// Each book is checked against the list (its hash) before it is kept. A
// download that stops (no signal, the app closed) keeps the books it has, and
// the next one begins where it stopped. The Bible counts as on the phone once
// every book is there; what is on the phone is listed on the device
// (purify:bibles.saved), so a chapter knows at once.
//
// On the website nothing is downloaded: a book is fetched from the website's
// own folder when a chapter of it is opened, and the browser keeps it.
//
// A book is read once and kept while it is read (the last few books), so
// turning a chapter does not read the phone again.
//
// Words mended on the website after a Bible was downloaded come to the phone
// quietly, when the reader opens it (2.1; renewBible, under Renewing).

import { countBibleDownloaded } from "@/lib/analytics/featureCount";
import { useSyncExternalStore } from "react";

import { streamedUrl } from "@/lib/media/streamed";
import { isNativeClient } from "@/lib/platform/native";
import { SITE_URL } from "@/lib/site";

import { downloadableBible, type BibleId } from "./catalog";
import { readBibleChoice, writeBibleChoice } from "./choice";

/** A verse: its label as its edition prints it (12, "2a", or "" for words before the first verse), and its words. */
export type BibleVerse = [label: number | string, text: string];

/** One book of a Bible, as scripts/bibles/build.mjs writes it. */
export type BibleBookFile = {
  bible: BibleId;
  book: string;
  hash: string;
  /** The app's chapters the edition has no verses for, and its chapter where they stand. */
  elsewhere?: Record<string, number>;
  /** The edition's chapters, its chapter 1 first. */
  chapters: BibleVerse[][];
};

/** A Bible's list of books on the website. */
export type BibleManifest = {
  bible: BibleId;
  version: string;
  bytes: number;
  books: { book: string; chapters: number; bytes: number; hash: string }[];
};

/** A Bible on the phone; `renewed` holds the books whose words came again since (renewBible), each with their hash. */
export type SavedBible = { version: string; bytes: number; books: string[]; at: string; renewed?: Record<string, string> };

/**
 * Why a download stopped, each said as it is (build 95 note 21: the sheet told
 * a reader to check their connection when the website simply had no such
 * Bible): no way to the website at all ("offline"); the website reached, but
 * without the file, or with one that does not check ("unavailable"); a full
 * phone; or a save that failed.
 */
export type BibleDownloadFailure = "offline" | "unavailable" | "space" | "save";

/** A download under way, or one that stopped, and why. */
export type BibleDownload =
  | { state: "downloading"; done: number; total: number }
  | { state: "failed"; reason: BibleDownloadFailure };

/** The words a stopped download says, by why it stopped: every reason has its own. */
export const FAILED_WORDS: Record<BibleDownloadFailure, string> = {
  offline: "bible.downloads.failedOffline",
  unavailable: "bible.downloads.failedUnavailable",
  space: "bible.downloads.failedSpace",
  save: "bible.downloads.failedSave",
};

type Plugin = typeof import("@capacitor/filesystem");
type Fetch = (input: string, init?: RequestInit) => Promise<Response>;

const SAVED_KEY = "purify:bibles.saved";
const PARTIAL_KEY = "purify:bibles.partial";
const EVENT = "purify:bibles";

/** The folder in the app's own files where a Bible's books are kept. */
export function bibleFolder(id: BibleId): string {
  return `bibles/${id}`;
}

/** A book's file on the phone: under its own name, or with the hash of its words where they came again (renewBible). */
function fileOnPhone(id: BibleId, book: string, renewed: string | undefined): string {
  return `${bibleFolder(id)}/${book}${renewed ? `.${renewed}` : ""}.json`;
}

/** Where on the phone: kept, never backed up, never cleared for space (see above). */
function home(fs: Plugin) {
  return fs.Directory.LibraryNoCloud;
}

/** Where a book of a Bible is on the website: the page's own in a browser, the website's in the apps. */
export function bookUrl(id: BibleId, book: string, native: boolean = isNativeClient()): string {
  return streamedUrl(`/bibles/${id}/${book}.json`, native);
}

function manifestUrl(id: BibleId, native: boolean): string {
  return streamedUrl(`/bibles/${id}/index.json`, native);
}

// ---- What is on the phone -------------------------------------------------

function readJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* a full or private store: the Bible stays on the phone, unlisted until the next download */
  }
}

function saved(): Record<string, SavedBible> {
  const all = readJson<Record<string, SavedBible>>(SAVED_KEY) ?? {};
  for (const id of Object.keys(all)) if (!downloadableBible(id)) delete all[id];
  return all;
}

/** The Bibles on the phone, by id. Empty on the website. */
export function savedBibles(): Record<string, SavedBible> {
  return typeof window === "undefined" ? {} : saved();
}

/** Whether a Bible's every book is on the phone. */
export function isSaved(id: BibleId): boolean {
  return Boolean(savedBibles()[id]);
}

// ---- Downloads under way ----------------------------------------------------

const downloads = new Map<BibleId, { progress: BibleDownload; controller: AbortController | null }>();
/** Each download's run, until it has settled: a removal waits for it (removeBible). */
const runs = new Map<BibleId, Promise<unknown>>();
const listeners = new Set<() => void>();

function changed(): void {
  snapshot = null;
  for (const l of listeners) l();
  if (typeof window !== "undefined") window.dispatchEvent(new Event(EVENT));
}

function setProgress(id: BibleId, progress: BibleDownload | null, controller: AbortController | null = null): void {
  if (progress) downloads.set(id, { progress, controller });
  else downloads.delete(id);
  changed();
}

export type BiblesState = { saved: Record<string, SavedBible>; downloads: Partial<Record<BibleId, BibleDownload>> };
const EMPTY: BiblesState = { saved: {}, downloads: {} };
let snapshot: BiblesState | null = null;
let savedRaw: string | null = null;

function read(): BiblesState {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(SAVED_KEY);
  } catch {
    raw = null;
  }
  if (!snapshot || raw !== savedRaw) {
    savedRaw = raw;
    const live: Partial<Record<BibleId, BibleDownload>> = {};
    for (const [id, d] of downloads) live[id] = d.progress;
    snapshot = { saved: saved(), downloads: live };
  }
  return snapshot;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === SAVED_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** The Bibles on the phone and the downloads under way, kept in step. */
export function useBibles(): BiblesState {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

// ---- Downloading ------------------------------------------------------------

class Stopped extends Error {
  constructor(readonly reason: BibleDownloadFailure | "cancelled") {
    super(reason);
  }
}

/** A failed save, by what the phone said: a full phone says so in words like these. */
function whySaveFailed(e: unknown): "space" | "save" {
  return /space|quota|ENOSPC|full/i.test(String((e as Error)?.message ?? e)) ? "space" : "save";
}

/** A book's file read and checked: it is the book the list names, at the list's hash. */
function checkBook(text: string, id: BibleId, entry: BibleManifest["books"][number]): BibleBookFile | null {
  try {
    const file = JSON.parse(text) as BibleBookFile;
    const ok = file.bible === id && file.book === entry.book && file.hash === entry.hash && Array.isArray(file.chapters);
    return ok ? file : null;
  } catch {
    return null;
  }
}

/** A Bible's list as the website gave it; one that is not this Bible's list is a file the website does not have right. */
function readManifest(text: string, id: BibleId): BibleManifest {
  let manifest: BibleManifest;
  try {
    manifest = JSON.parse(text) as BibleManifest;
  } catch {
    throw new Stopped("unavailable");
  }
  if (manifest?.bible !== id || !Array.isArray(manifest.books)) throw new Stopped("unavailable");
  return manifest;
}

/** How long the question "can the website be reached?" waits for an answer. */
const REACH_WAIT_MS = 8000;

/**
 * The address the question "can the website be reached?" is asked of: the
 * website's own icon, a picture, whose answer every version of the website
 * gives "Cross-Origin-Resource-Policy: cross-origin" (next.config.ts,
 * PICTURE_SOURCES; probed on the main web 2026-11-15).
 *
 * Not the file's own address (build 98 note 6). Every other answer of the main
 * web says "same-origin", and the browser in the app refuses such an answer to
 * a request from https://localhost even without CORS, throwing exactly as it
 * throws with no signal: so the question asked of a Bible's own address came
 * back "no answer" on a phone that was online, and the sheet said "Check your
 * connection" where it should have said the Bible is not available.
 */
export const REACH_PATH = "/icon-192.png";

/** Where the question is asked: the website's in the apps, the page's own on the web. */
function reachUrl(native: boolean): string {
  return native ? `${SITE_URL}${REACH_PATH}` : REACH_PATH;
}

/**
 * Whether the website answers at all, asked when a file could not be had. The
 * question is asked without CORS ("no-cors"), so any answer counts, even one
 * the app may not read: in the apps a missing file comes back from the main
 * web with no Access-Control-Allow-Origin, and the browser in the app throws
 * on it exactly as it throws with no signal (probed 2026-11-13: the six
 * Bibles answer 404 that way until the merge). An answer means the website
 * was reached and the file was not there for the app; no answer in time, or
 * none at all, means there is no way to the website. It is asked of
 * REACH_PATH, whose answer the app may have, never of the file's address.
 */
async function websiteAnswers(url: string, fetcher: Fetch): Promise<boolean> {
  const wait = new AbortController();
  const timer = setTimeout(() => wait.abort(), REACH_WAIT_MS);
  try {
    await fetcher(url, { method: "HEAD", mode: "no-cors", cache: "no-store", signal: wait.signal });
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchText(url: string, fetcher: Fetch, signal: AbortSignal, cache: RequestCache, reach: string): Promise<string> {
  let res: Response;
  try {
    res = await fetcher(url, { signal, cache });
  } catch {
    if (signal.aborted) throw new Stopped("cancelled");
    if (!(await websiteAnswers(reach, fetcher))) throw new Stopped("offline");
    // The website answers: asked once more, since a moment's trouble passes (a
    // change of network, the app waking). Refused again while the website
    // answers, the file is not there for the app.
    try {
      res = await fetcher(url, { signal, cache });
    } catch {
      throw new Stopped(signal.aborted ? "cancelled" : "unavailable");
    }
  }
  // The website answered, and not with the file: it does not have it now.
  if (!res.ok) throw new Stopped("unavailable");
  return res.text();
}

/**
 * Download a Bible to the phone, telling `progress` the bytes done of the
 * whole as each book is kept. Books kept by an earlier download of the same
 * version are not downloaded again. Resolves once every book is on the phone
 * and the Bible is listed; a download already under way is not started twice.
 */
export async function downloadBible(
  id: BibleId,
  options: { fetcher?: Fetch; plugin?: Plugin; native?: boolean } = {},
): Promise<"saved" | "failed" | "cancelled" | "running"> {
  if (downloads.get(id)?.progress.state === "downloading") return "running";
  const run = download(id, options);
  runs.set(id, run);
  try {
    return await run;
  } finally {
    if (runs.get(id) === run) runs.delete(id);
  }
}

async function download(
  id: BibleId,
  { fetcher = (u, i) => fetch(u, i), plugin, native = isNativeClient() }: { fetcher?: Fetch; plugin?: Plugin; native?: boolean },
): Promise<"saved" | "failed" | "cancelled"> {
  const controller = new AbortController();
  const signal = controller.signal;
  setProgress(id, { state: "downloading", done: 0, total: downloadableBible(id)?.bytes ?? 0 }, controller);
  try {
    const fs = plugin ?? (await import("@capacitor/filesystem"));
    const reach = reachUrl(native);
    const manifest = readManifest(await fetchText(manifestUrl(id, native), fetcher, signal, "no-cache", reach), id);

    // Books kept by an earlier download of this version.
    const partial = readJson<Record<string, { version: string; done: string[] }>>(PARTIAL_KEY) ?? {};
    const mine = partial[id]?.version === manifest.version ? partial[id] : { version: manifest.version, done: [] };
    partial[id] = mine;
    writeJson(PARTIAL_KEY, partial);
    const done = new Set(mine.done);
    let bytes = manifest.books.filter((b) => done.has(b.book)).reduce((n, b) => n + b.bytes, 0);
    setProgress(id, { state: "downloading", done: bytes, total: manifest.bytes }, controller);

    // The Bible's folder, made once before three books are saved at a time:
    // made by each save, two saves can race to make it, and the second fails
    // (the plugin's own code in a browser does exactly that).
    try {
      await fs.Filesystem.mkdir({ path: bibleFolder(id), directory: home(fs), recursive: true });
    } catch {
      /* already there */
    }
    const save = (book: string, text: string) =>
      fs.Filesystem.writeFile({
        path: `${bibleFolder(id)}/${book}.json`,
        data: text,
        directory: home(fs),
        encoding: fs.Encoding.UTF8,
        recursive: true,
      });

    const queue = manifest.books.filter((b) => !done.has(b.book));
    const worker = async () => {
      for (let entry = queue.shift(); entry; entry = queue.shift()) {
        const url = bookUrl(id, entry.book, native);
        let text = await fetchText(url, fetcher, signal, "default", reach);
        // A copy kept from an earlier version of the Bible: ask the website itself.
        if (!checkBook(text, id, entry)) text = await fetchText(url, fetcher, signal, "reload", reach);
        if (!checkBook(text, id, entry)) throw new Stopped("unavailable");
        try {
          await save(entry.book, text);
        } catch {
          // Once more, in case it was a moment's trouble; then say what the phone said.
          try {
            await save(entry.book, text);
          } catch (e) {
            throw new Stopped(whySaveFailed(e));
          }
        }
        // Written whole and checked: it is on the phone, and kept for the next
        // download, even if this one was stopped while it was being written.
        mine.done.push(entry.book);
        writeJson(PARTIAL_KEY, { ...(readJson<Record<string, unknown>>(PARTIAL_KEY) ?? {}), [id]: mine });
        bytes += entry.bytes;
        if (signal.aborted) throw new Stopped("cancelled");
        setProgress(id, { state: "downloading", done: bytes, total: manifest.bytes }, controller);
      }
    };
    // Three books at a time: quick on a good signal, gentle on a poor one.
    // The first to stop stops the others, and the download is over only once
    // all three have: a book still being written when it was stopped lands
    // after, and a removal waiting on the download (removeBible) must come
    // after it, or the book is left on the phone where no list names it.
    let first: unknown = null;
    const settled = (w: Promise<void>) =>
      w.catch((e: unknown) => {
        first ??= e;
        controller.abort();
      });
    await Promise.all([worker(), worker(), worker()].map(settled));
    if (first) throw first;

    const all = saved();
    all[id] = { version: manifest.version, bytes: manifest.bytes, books: manifest.books.map((b) => b.book), at: new Date().toISOString() };
    writeJson(SAVED_KEY, all);
    const left = readJson<Record<string, unknown>>(PARTIAL_KEY) ?? {};
    delete left[id];
    writeJson(PARTIAL_KEY, left);
    setProgress(id, null);
    // The 1.9 counts (admin A5): which Bibles are downloaded, no reader named.
    countBibleDownloaded(id);
    return "saved";
  } catch (e) {
    controller.abort();
    const reason = e instanceof Stopped ? e.reason : "offline";
    if (reason === "cancelled") {
      setProgress(id, null);
      return "cancelled";
    }
    setProgress(id, { state: "failed", reason });
    return "failed";
  }
}

/** A download under way, or the one that stopped, for a Bible; null when there is none. */
export function bibleDownload(id: BibleId): BibleDownload | null {
  return downloads.get(id)?.progress ?? null;
}

/** Stop a download under way; the books it kept stay for the next. */
export function cancelBibleDownload(id: BibleId): void {
  downloads.get(id)?.controller?.abort();
}

/** Forget a stopped download's message (the row goes back to Download). */
export function dismissBibleDownload(id: BibleId): void {
  if (downloads.get(id)?.progress.state === "failed") setProgress(id, null);
}

/**
 * Take a Bible off the phone. The reader who reads in it goes back to the
 * English. A download under way is stopped first and waited for: a book it
 * was saving as Remove was tapped would otherwise be written after the folder
 * had gone, making it again, a book on the phone that no list names.
 */
export async function removeBible(id: BibleId, plugin?: Plugin): Promise<void> {
  cancelBibleDownload(id);
  renewals.get(id)?.stop.abort();
  await Promise.all([runs.get(id)?.catch(() => {}), renewals.get(id)?.run]);
  const fs = plugin ?? (await import("@capacitor/filesystem"));
  try {
    await fs.Filesystem.rmdir({ path: bibleFolder(id), directory: home(fs), recursive: true });
  } catch {
    /* already gone */
  }
  const all = saved();
  delete all[id];
  writeJson(SAVED_KEY, all);
  const partial = readJson<Record<string, unknown>>(PARTIAL_KEY) ?? {};
  delete partial[id];
  writeJson(PARTIAL_KEY, partial);
  for (const key of [...books.keys()]) if (key.startsWith(`${id}/`)) books.delete(key);
  if (readBibleChoice() === id) writeBibleChoice(null);
  setProgress(id, null);
}

// ---- Renewing -----------------------------------------------------------------
//
// A Bible on the phone keeps the words it was downloaded with. Once a word is mended on the website, its list
// there has another version, and a reader who opens the Bible with a signal gets the books whose words
// changed, those alone, one after another while the page stands. Nothing shows it: no bar, no notice, no line.
//
// The old words stay until the new are whole: a book is checked against the list, written beside the old one,
// and only then named in the list on the phone. Stopped anywhere, by a lost signal or a closed app, every book
// is there in the old words or the new, and the next opening goes on with the rest.

/** The Bibles whose list was asked for since the app was opened: once is enough. */
const askedAfter = new Set<BibleId>();
const renewals = new Map<BibleId, { stop: AbortController; run: Promise<unknown> }>();

/** Whether the phone is set to save data: then nothing is fetched that was not asked for. */
function savesData(): boolean {
  return (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
}

/**
 * Bring a Bible on the phone to the website's words, where they were mended since. Null where there is nothing
 * to ask: on the website, for a Bible that is not on the phone or is downloading, once it has been asked.
 */
export async function renewBible(
  id: BibleId,
  { fetcher = (u, i) => fetch(u, i), plugin, native = isNativeClient() }: { fetcher?: Fetch; plugin?: Plugin; native?: boolean } = {},
): Promise<"same" | "renewed" | "stopped" | null> {
  if (!native || !isSaved(id) || askedAfter.has(id) || runs.has(id) || savesData()) return null;
  askedAfter.add(id);
  const stop = new AbortController();
  const run = renew(id, stop.signal, fetcher, plugin).catch(() => "stopped" as const);
  renewals.set(id, { stop, run });
  const end = await run;
  renewals.delete(id);
  // Not reached, or not to its end: asked again when the next chapter is opened.
  if (end === "stopped") askedAfter.delete(id);
  return end;
}

async function renew(id: BibleId, signal: AbortSignal, fetcher: Fetch, plugin?: Plugin): Promise<"same" | "renewed"> {
  const get = async (url: string, cache: RequestCache) => {
    const res = await fetcher(url, { signal, cache });
    if (!res.ok) throw new Stopped("unavailable");
    return res.text();
  };
  /** The Bible's listing with a change, kept: a phone that will not keep it goes on with the listing it has. */
  const list = (change: Partial<SavedBible>) => {
    const all = saved();
    if (signal.aborted || !all[id]) throw new Stopped("cancelled");
    all[id] = { ...all[id], ...change };
    writeJson(SAVED_KEY, all);
    if (JSON.stringify(saved()[id]) !== JSON.stringify(all[id])) throw new Stopped("space");
  };

  const manifest = readManifest(await get(manifestUrl(id, true), "no-cache"), id);
  if (manifest.version === saved()[id]?.version) return "same";
  const fs = plugin ?? (await import("@capacitor/filesystem"));
  for (const entry of manifest.books) {
    const renewed = saved()[id]?.renewed ?? {};
    const old = fileOnPhone(id, entry.book, renewed[entry.book]);
    if (renewed[entry.book] ? renewed[entry.book] === entry.hash : await holds(fs, old, id, entry)) continue;

    const url = bookUrl(id, entry.book, true);
    let text = await get(url, "default");
    if (!checkBook(text, id, entry)) text = await get(url, "reload");
    const file = checkBook(text, id, entry);
    if (!file) throw new Stopped("unavailable");
    await fs.Filesystem.writeFile({
      path: fileOnPhone(id, entry.book, entry.hash),
      data: text,
      directory: home(fs),
      encoding: fs.Encoding.UTF8,
      recursive: true,
    });
    list({ renewed: { ...renewed, [entry.book]: entry.hash } });

    // The page being read keeps its words, and the next one opened is drawn with the new, already here.
    const key = `${id}/${entry.book}`;
    const reading = books.get(key);
    if (reading) {
      const now = Promise.resolve(file);
      brought.set(now, file);
      books.set(key, now);
      // A page that is reading the old file has it whole before it goes.
      await reading;
    }
    await fs.Filesystem.deleteFile({ path: old, directory: home(fs) }).catch(() => {});
  }
  list({ version: manifest.version, bytes: manifest.bytes, books: manifest.books.map((b) => b.book) });
  changed();
  return "renewed";
}

/** Whether a book's file on the phone has the list's words. It says so as it begins (scripts/bibles/build.mjs), and no more of it is read. */
async function holds(fs: Plugin, path: string, id: BibleId, entry: BibleManifest["books"][number]): Promise<boolean> {
  const start = JSON.stringify({ bible: id, book: entry.book, hash: entry.hash }).slice(0, -1);
  try {
    const got = await fs.Filesystem.readFile({ path, directory: home(fs), encoding: fs.Encoding.UTF8, offset: 0, length: start.length });
    return (typeof got.data === "string" ? got.data : await got.data.text()).startsWith(start);
  } catch {
    return false;
  }
}

// ---- Reading ------------------------------------------------------------------

/** The last books read, by "bible/book". */
const books = new Map<string, Promise<BibleBookFile | null>>();
const KEEP = 4;
/** What each of those readings brought, once it has. */
const brought = new WeakMap<Promise<BibleBookFile | null>, BibleBookFile>();

/** A book that has been read already, for a page that is drawn now and cannot wait; undefined while it has not. */
export function bookHere(id: BibleId, book: string): BibleBookFile | undefined {
  const kept = books.get(`${id}/${book}`);
  return kept && brought.get(kept);
}

/**
 * A book of a Bible, for a page: from the phone in the apps (null when the
 * Bible is not on it), from the website in a browser (null when it cannot be
 * had). Kept while it is read, so the next chapter is at once.
 */
export function readBibleBook(
  id: BibleId,
  book: string,
  { native = isNativeClient(), plugin, fetcher = (u, i) => fetch(u, i) }: { native?: boolean; plugin?: Plugin; fetcher?: Fetch } = {},
): Promise<BibleBookFile | null> {
  const key = `${id}/${book}`;
  const kept = books.get(key);
  if (kept) {
    books.delete(key);
    books.set(key, kept);
    return kept;
  }
  const reading = (async (): Promise<BibleBookFile | null> => {
    try {
      let text: string;
      if (native) {
        if (!savedBibles()[id]?.books.includes(book)) return null;
        const fs = plugin ?? (await import("@capacitor/filesystem"));
        const path = fileOnPhone(id, book, savedBibles()[id]?.renewed?.[book]);
        const got = await fs.Filesystem.readFile({ path, directory: home(fs), encoding: fs.Encoding.UTF8 });
        text = typeof got.data === "string" ? got.data : await got.data.text();
      } else {
        const res = await fetcher(bookUrl(id, book, false));
        if (!res.ok) return null;
        text = await res.text();
      }
      const file = JSON.parse(text) as BibleBookFile;
      return file.bible === id && file.book === book && Array.isArray(file.chapters) ? file : null;
    } catch {
      return null;
    }
  })();
  books.set(key, reading);
  while (books.size > KEEP) books.delete(books.keys().next().value!);
  // A book that could not be read is asked for again next time.
  void reading.then((file) => {
    if (file) brought.set(reading, file);
    else if (books.get(key) === reading) books.delete(key);
  });
  return reading;
}

/** For tests: forget the books kept and the downloads under way. */
export function resetBibleStoreForTests(): void {
  books.clear();
  downloads.clear();
  runs.clear();
  renewals.clear();
  askedAfter.clear();
  snapshot = null;
  savedRaw = null;
}
