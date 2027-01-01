// The downloaded Bibles (1.9): a Bible downloaded book by book to the phone,
// checked before it is kept, picked up where a download stopped, taken off
// again, and a book read for a page from the phone in the apps and from the
// website in a browser.

import fs from "node:fs";
import path from "node:path";

import { beforeEach, describe, expect, it } from "vitest";

const store = new Map<string, string>();
Object.assign(globalThis, {
  window: {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    },
    dispatchEvent: () => true,
    addEventListener: () => {},
    removeEventListener: () => {},
  },
});

const { bibleDownload, bookHere, downloadBible, readBibleBook, removeBible, renewBible, savedBibles, resetBibleStoreForTests, bookUrl, FAILED_WORDS, REACH_PATH } = await import("@/lib/bible/downloads/store");
const { readBibleChoice, writeBibleChoice } = await import("@/lib/bible/downloads/choice");
const { SITE_URL } = await import("@/lib/site");

const ROOT = path.resolve(__dirname, "../../../..");
const RU = "ru-synodal" as const;

/** The phone's data folder. */
const files = new Map<string, string>();
const dirs: string[] = [];
/** Folders on the "phone": a save into a missing folder makes it, as the plugin's own code in a browser does, and two at once race. */
const folders = new Set<string>();
const tick = () => new Promise((r) => setTimeout(r, 0));
async function mkdir({ path: p }: { path: string }) {
  await tick();
  if (folders.has(p)) throw new Error("Current directory does already exist.");
  folders.add(p);
}
const plugin = {
  Directory: { Data: "DATA", LibraryNoCloud: "LIBRARY_NO_CLOUD" },
  Encoding: { UTF8: "utf8" },
  Filesystem: {
    mkdir,
    writeFile: async ({ path: p, data, directory, recursive }: { path: string; data: string; directory: string; recursive?: boolean }) => {
      dirs.push(directory);
      const folder = p.slice(0, p.lastIndexOf("/"));
      if (!folders.has(folder)) {
        if (!recursive) throw new Error("Parent directory must exist");
        await mkdir({ path: folder });
      }
      files.set(p, data);
      return { uri: `file:///data/${p}` };
    },
    readFile: async ({ path: p, offset = 0, length }: { path: string; offset?: number; length?: number }) => {
      const data = files.get(p);
      if (data === undefined) throw new Error("File does not exist");
      return { data: length ? Buffer.from(data).subarray(offset, offset + length).toString("utf8") : data };
    },
    deleteFile: async ({ path: p }: { path: string }) => {
      if (!files.delete(p)) throw new Error("File does not exist");
    },
    rmdir: async ({ path: p }: { path: string }) => {
      for (const k of [...files.keys()]) if (k.startsWith(`${p}/`)) files.delete(k);
    },
  },
} as unknown as typeof import("@capacitor/filesystem");

/** The website: public/bibles as it is, asked for by its address. */
const asked: { url: string; cache?: RequestCache }[] = [];
function website(change?: (url: string, body: string) => string | null) {
  return async (url: string, init?: RequestInit) => {
    asked.push({ url, cache: init?.cache });
    if (init?.signal?.aborted) throw new DOMException("aborted", "AbortError");
    const rel = url.replace(SITE_URL, "");
    // The picture the app asks when a file could not be had (REACH_PATH): there
    // while the website is, and gone with the signal, as every address is.
    if (rel === REACH_PATH) {
      if (change?.(url, "") === null) throw new TypeError("Failed to fetch");
      return new Response(null, { status: 200 });
    }
    const file = path.join(ROOT, "public", rel);
    if (!rel.startsWith("/bibles/") || !fs.existsSync(file)) return new Response("not found", { status: 404 });
    const body = fs.readFileSync(file, "utf8");
    const out = change ? change(url, body) : body;
    if (out === null) throw new TypeError("Failed to fetch");
    return new Response(out, { status: 200 });
  };
}

beforeEach(() => {
  store.clear();
  files.clear();
  dirs.length = 0;
  folders.clear();
  asked.length = 0;
  resetBibleStoreForTests();
});

describe("downloading a Bible", () => {
  it("asks the website for its list and every book, checks each, keeps each on the phone, and lists the Bible", async () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "public/bibles", RU, "index.json"), "utf8"));
    const result = await downloadBible(RU, { fetcher: website(), plugin, native: true });
    expect(result).toBe("saved");
    expect(asked[0].url).toBe(`${SITE_URL}/bibles/${RU}/index.json`);
    expect(asked.filter((a) => a.url.endsWith(".json") && !a.url.endsWith("index.json"))).toHaveLength(78);
    expect(files.size).toBe(78);
    expect(files.get(`bibles/${RU}/john.json`)).toBe(fs.readFileSync(path.join(ROOT, "public/bibles", RU, "john.json"), "utf8"));
    expect(savedBibles()[RU]).toMatchObject({ version: manifest.version, bytes: manifest.bytes });
    expect(savedBibles()[RU].books).toHaveLength(78);
    expect(bibleDownload(RU)).toBeNull();
    // Kept out of an iPhone's iCloud backup, as Apple asks of what can be downloaded again.
    expect(new Set(dirs)).toEqual(new Set(["LIBRARY_NO_CLOUD"]));
  });

  it("keeps nothing it cannot check, and asks the website itself before giving up on a book", async () => {
    // A cache answering with another version's John every time.
    const stale = website((url, body) => (url.endsWith("/john.json") ? body.replace(/"hash":"[0-9a-f]+"/, '"hash":"000000000000"') : body));
    expect(await downloadBible(RU, { fetcher: stale, plugin, native: true })).toBe("failed");
    expect(asked.filter((a) => a.url.endsWith("/john.json")).map((a) => a.cache)).toEqual(["default", "reload"]);
    // The website answered, with a file that is not the one its list names: not a connection to check.
    expect(bibleDownload(RU)).toEqual({ state: "failed", reason: "unavailable" });
    expect(savedBibles()[RU]).toBeUndefined();
    expect(files.has(`bibles/${RU}/john.json`)).toBe(false);
  });

  it("begins again where a download stopped, and does not download a kept book twice", async () => {
    let cut = true;
    // The signal lost as Revelation is asked: lost for every address, the question whether the website answers too.
    const flaky = website((url, body) => (cut && (url.endsWith("/revelation.json") || url.endsWith(REACH_PATH)) ? null : body));
    expect(await downloadBible(RU, { fetcher: flaky, plugin, native: true })).toBe("failed");
    expect(bibleDownload(RU)).toEqual({ state: "failed", reason: "offline" });
    const kept = files.size;
    expect(kept).toBeGreaterThan(0);
    expect(savedBibles()[RU]).toBeUndefined();
    cut = false;
    asked.length = 0;
    expect(await downloadBible(RU, { fetcher: flaky, plugin, native: true })).toBe("saved");
    const books = asked.filter((a) => !a.url.endsWith("index.json"));
    expect(books.length).toBe(78 - kept);
    expect(files.size).toBe(78);
  });

  it("makes the Bible's folder once, so three books saved at a time never race to make it", async () => {
    // Without it the second save into a new folder fails, as the plugin's code in a browser fails.
    expect(await downloadBible(RU, { fetcher: website(), plugin, native: true })).toBe("saved");
    expect(files.size).toBe(78);
  });

  it("tries a failed save once more, and says a save that failed is a save, not a full phone", async () => {
    let failures = 1;
    const once = { ...plugin, Filesystem: { ...plugin.Filesystem, writeFile: async (o: Parameters<typeof plugin.Filesystem.writeFile>[0]) => {
      if (o.path.endsWith("/john.json") && failures-- > 0) throw new Error("I/O error");
      return plugin.Filesystem.writeFile(o);
    } } } as typeof plugin;
    expect(await downloadBible(RU, { fetcher: website(), plugin: once, native: true })).toBe("saved");
    resetBibleStoreForTests();
    store.clear();
    files.clear();
    folders.clear();
    const never = { ...plugin, Filesystem: { ...plugin.Filesystem, writeFile: async (o: Parameters<typeof plugin.Filesystem.writeFile>[0]) => {
      if (o.path.endsWith("/john.json")) throw new Error("I/O error");
      return plugin.Filesystem.writeFile(o);
    } } } as typeof plugin;
    expect(await downloadBible(RU, { fetcher: website(), plugin: never, native: true })).toBe("failed");
    expect(bibleDownload(RU)).toEqual({ state: "failed", reason: "save" });
  });

  it("says a full phone is a full phone", async () => {
    const full = { ...plugin, Filesystem: { ...plugin.Filesystem, writeFile: async () => { throw new Error("No space left on device"); } } } as typeof plugin;
    expect(await downloadBible(RU, { fetcher: website(), plugin: full, native: true })).toBe("failed");
    expect(bibleDownload(RU)).toEqual({ state: "failed", reason: "space" });
  });
});

describe("what a stopped download says (build 95 note 21)", () => {
  // His screenshot of 2026-11-13: the Russian Synodal said "Could not download.
  // Check your connection and try again." while the phone was online and the
  // main web, still 1.8, simply had no such Bible. The words say what is true.
  const index = `${SITE_URL}/bibles/${RU}/index.json`;

  it("says a Bible the website does not have is not available right now, not a connection to check", async () => {
    const missing = async (url: string, init?: RequestInit) => {
      asked.push({ url, cache: init?.cache });
      return new Response("<!DOCTYPE html>not found", { status: 404, headers: { "content-type": "text/html" } });
    };
    expect(await downloadBible(RU, { fetcher: missing, plugin, native: true })).toBe("failed");
    expect(bibleDownload(RU)).toEqual({ state: "failed", reason: "unavailable" });
    expect(files.size).toBe(0);
  });

  it("says the same when the app may not read the website's answer (the main web's 404 has no CORS header), since the website answered", async () => {
    // The main web (1.8) as the browser in the app meets it, probed in Chromium
    // from https://localhost on 2026-11-15 (build 98 note 6): every answer but a
    // picture's carries "Cross-Origin-Resource-Policy: same-origin" and no
    // Access-Control-Allow-Origin, so a request with CORS throws on it, and so
    // does one without CORS, refused by that policy, exactly as with no signal.
    // A picture's answer is "cross-origin": asked without CORS, it comes back.
    const modes: (RequestMode | undefined)[] = [];
    const mainWeb = async (url: string, init?: RequestInit) => {
      asked.push({ url, cache: init?.cache });
      modes.push(init?.mode);
      const picture = /\.(?:png|jpg|jpeg|webp|gif|avif|svg|ico)$/.test(new URL(url, SITE_URL).pathname);
      if (init?.mode === "no-cors" && picture) return new Response(null, { status: 200 });
      throw new TypeError("Failed to fetch");
    };
    expect(await downloadBible(RU, { fetcher: mainWeb, plugin, native: true })).toBe("failed");
    expect(bibleDownload(RU)).toEqual({ state: "failed", reason: "unavailable" });
    // The question was asked of the website's icon, without CORS, then the file once more.
    expect(asked.map((a) => a.url)).toEqual([index, `${SITE_URL}${REACH_PATH}`, index]);
    expect(modes).toEqual([undefined, "no-cors", undefined]);
  });

  it("asks whether the website answers of a picture it keeps, whose answer the app may have on every version of the website", () => {
    // A picture file under public/, and one the headers make "cross-origin":
    // the rule for every picture (PICTURE_SOURCES) and its header, as the main web serves them.
    expect(REACH_PATH).toMatch(/^\/[\w-]+\.png$/);
    expect(fs.existsSync(path.join(ROOT, "public", REACH_PATH))).toBe(true);
    const config = fs.readFileSync(path.join(ROOT, "next.config.ts"), "utf8");
    expect(config).toMatch(/const pictureHeaders = \[\s*\{ key: "Cross-Origin-Resource-Policy", value: "cross-origin" \}/);
    const sources = config.slice(config.indexOf("const PICTURE_SOURCES = ["), config.indexOf("];", config.indexOf("const PICTURE_SOURCES = [")));
    expect(sources).toContain("png|");
    expect(config).toContain("...PICTURE_SOURCES.map((source) => ({ source, headers: pictureHeaders }))");
  });

  it("asks once more when the website answers, so a moment's trouble does not stop a download", async () => {
    let dropped = 0;
    const blip = website((url, body) => (url.endsWith("/acts.json") && dropped++ === 0 ? null : body));
    expect(await downloadBible(RU, { fetcher: blip, plugin, native: true })).toBe("saved");
    expect(files.size).toBe(78);
  });

  it("says offline only when the website cannot be reached at all", async () => {
    const noSignal = async (url: string, init?: RequestInit) => {
      asked.push({ url, cache: init?.cache });
      throw new TypeError("Failed to fetch");
    };
    expect(await downloadBible(RU, { fetcher: noSignal, plugin, native: true })).toBe("failed");
    expect(bibleDownload(RU)).toEqual({ state: "failed", reason: "offline" });
  });

  it("says a list that is not this Bible's is not available, not a connection to check", async () => {
    const wrongList = website((url, body) => (url.endsWith("index.json") ? "<!DOCTYPE html><title>Purify</title>" : body));
    expect(await downloadBible(RU, { fetcher: wrongList, plugin, native: true })).toBe("failed");
    expect(bibleDownload(RU)).toEqual({ state: "failed", reason: "unavailable" });
  });

  it("gives every reason its own words, in every language, and the row says them", () => {
    expect(Object.keys(FAILED_WORDS).sort()).toEqual(["offline", "save", "space", "unavailable"]);
    expect(new Set(Object.values(FAILED_WORDS)).size).toBe(4);
    const dir = path.join(ROOT, "lib/i18n/messages");
    const catalogs = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));
    expect(catalogs.length).toBe(21);
    for (const file of catalogs) {
      const words = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")) as Record<string, string>;
      for (const key of Object.values(FAILED_WORDS)) expect(words[key], `${file} ${key}`).toBeTruthy();
      // Not available is not a connection to check, in any language.
      expect(words["bible.downloads.failedUnavailable"], file).not.toBe(words["bible.downloads.failedOffline"]);
    }
    const en = JSON.parse(fs.readFileSync(path.join(dir, "en.json"), "utf8")) as Record<string, string>;
    expect(en["bible.downloads.failedUnavailable"]).not.toMatch(/connection/i);
    const row = fs.readFileSync(path.join(ROOT, "components/bible/BibleRow.tsx"), "utf8");
    expect(row).toContain("t(FAILED_WORDS[progress.reason])");
    expect(row).not.toContain('"bible.downloads.failedOffline"');
  });
});

describe("taking a Bible off the phone", () => {
  it("removes its books and its listing, and a reader who read in it goes back to the English", async () => {
    await downloadBible(RU, { fetcher: website(), plugin, native: true });
    writeBibleChoice(RU);
    await removeBible(RU, plugin);
    expect(files.size).toBe(0);
    expect(savedBibles()[RU]).toBeUndefined();
    expect(readBibleChoice()).toBeNull();
  });

  it("tapped while it downloads, stops it and waits for it, so no book is saved after the folder has gone", async () => {
    // A phone that takes a moment to write each book: Remove is tapped while
    // three are being written, and they land after it unless it waits.
    let writing = 0;
    const slowPhone = {
      ...plugin,
      Filesystem: {
        ...plugin.Filesystem,
        writeFile: async (o: Parameters<typeof plugin.Filesystem.writeFile>[0]) => {
          writing += 1;
          await new Promise((r) => setTimeout(r, 20));
          writing -= 1;
          return plugin.Filesystem.writeFile(o);
        },
      },
    } as typeof plugin;
    const going = downloadBible(RU, { fetcher: website(), plugin: slowPhone, native: true });
    // Into the download, with books written and three being written now.
    for (let i = 0; i < 200 && (files.size === 0 || writing === 0); i++) await new Promise((r) => setTimeout(r, 2));
    expect(files.size).toBeGreaterThan(0);
    expect(writing).toBeGreaterThan(0);
    await removeBible(RU, slowPhone);
    expect(await going).toBe("cancelled");
    // Nothing comes after: wait as long as a few more books would take.
    await new Promise((r) => setTimeout(r, 60));
    expect(files.size).toBe(0);
    expect(savedBibles()[RU]).toBeUndefined();
    expect(bibleDownload(RU)).toBeNull();
  });
});

describe("reading a book for a page", () => {
  it("in the apps, from the phone, and only once the Bible is on it", async () => {
    expect(await readBibleBook(RU, "john", { native: true, plugin })).toBeNull();
    await downloadBible(RU, { fetcher: website(), plugin, native: true });
    const john = await readBibleBook(RU, "john", { native: true, plugin });
    expect(john?.chapters[0][0]).toEqual([1, "В начале было Слово, и Слово было у Бога, и Слово было Бог."]);
  });

  it("on the website, from the website's own folder, once while it is read", async () => {
    const fetcher = website();
    const a = await readBibleBook(RU, "psalms", { native: false, fetcher });
    const b = await readBibleBook(RU, "psalms", { native: false, fetcher });
    expect(a).toBe(b);
    expect(asked.map((x) => x.url)).toEqual([`/bibles/${RU}/psalms.json`]);
    expect(bookUrl(RU, "psalms", true)).toBe(`${SITE_URL}/bibles/${RU}/psalms.json`);
  });

  it("asks again for a book it could not have", async () => {
    let offline = true;
    const fetcher = website((_, body) => (offline ? null : body));
    expect(await readBibleBook(RU, "mark", { native: false, fetcher })).toBeNull();
    offline = false;
    expect((await readBibleBook(RU, "mark", { native: false, fetcher }))?.book).toBe("mark");
  });
});

describe("words mended on the website since (2.1)", () => {
  const MENDED = ["mark", "john"];
  const FIRST = "В начале было Слово, и Слово было у Бога, и Слово было Бог.";
  const at = (book: string, hash = "") => `bibles/${RU}/${book}${hash && `.${hash}`}.json`;
  const hashOf = (book: string) => `mended-${book}`;
  /** The website once two books were mended: their words, their hashes, and the list's version. */
  const mended = (change?: (url: string, body: string) => string | null) =>
    website((url, body) => {
      const book = /\/([a-z0-9-]+)\.json$/.exec(url)?.[1] ?? "";
      let out = body;
      if (book === "index") {
        const list = JSON.parse(body) as { version: string; books: { book: string; hash: string }[] };
        list.version = "mended";
        for (const b of list.books) if (MENDED.includes(b.book)) b.hash = hashOf(b.book);
        out = JSON.stringify(list);
      } else if (MENDED.includes(book)) out = body.replace(/"hash":"[0-9a-f]+"/, `"hash":"${hashOf(book)}"`).replace(FIRST, "MENDED");
      return change ? change(url, out) : out;
    });
  const verse = async () => (await readBibleBook(RU, "john", { native: true, plugin }))?.chapters[0][0][1];
  const books = () => asked.map((a) => a.url.split("/").pop()).filter((f) => f !== "index.json");

  beforeEach(async () => {
    await downloadBible(RU, { fetcher: website(), plugin, native: true });
    asked.length = 0;
  });

  it("come to the phone when the Bible is opened: the changed books alone, with nothing shown", async () => {
    expect(await verse()).toBe(FIRST);
    const shown: unknown[] = [];
    const watching = mended((_, body) => (shown.push(bibleDownload(RU)), body));
    expect(await renewBible(RU, { fetcher: watching, plugin, native: true })).toBe("renewed");
    expect(asked[0]).toEqual({ url: `${SITE_URL}/bibles/${RU}/index.json`, cache: "no-cache" });
    expect(books()).toEqual(["mark.json", "john.json"]);
    // Never a download to the reader: no bar, no notice, no failure.
    expect(new Set(shown)).toEqual(new Set([null]));
    expect(savedBibles()[RU]).toMatchObject({ version: "mended", renewed: { mark: "mended-mark", john: "mended-john" } });
    expect(savedBibles()[RU].books).toHaveLength(78);
    // The old file is gone, and every other book is as it was.
    expect(files.size).toBe(78);
    expect(files.has(at("john"))).toBe(false);
    expect(files.get(at("luke"))).toBe(fs.readFileSync(path.join(ROOT, "public/bibles", RU, "luke.json"), "utf8"));
    // The next page is drawn with the new words at once, and read from the phone after the app is opened again.
    expect(bookHere(RU, "john")?.chapters[0][0][1]).toBe("MENDED");
    resetBibleStoreForTests();
    expect(await verse()).toBe("MENDED");
  });

  it("keep the old until the new are whole, and go on where they stopped", async () => {
    const before = { ...savedBibles()[RU] };
    let lost = true;
    const flaky = mended((url, body) => (lost && url.endsWith("/john.json") ? null : body));
    expect(await renewBible(RU, { fetcher: flaky, plugin, native: true })).toBe("stopped");
    expect(await verse()).toBe(FIRST);
    expect(savedBibles()[RU]).toEqual({ ...before, renewed: { mark: "mended-mark" } });
    lost = false;
    asked.length = 0;
    expect(await renewBible(RU, { fetcher: flaky, plugin, native: true })).toBe("renewed");
    expect(books()).toEqual(["john.json"]);
    expect(await verse()).toBe("MENDED");
  });

  it("are never kept unchecked, half written, or unlisted: the old stay", async () => {
    const wrong = mended((url, body) => (url.endsWith("/mark.json") ? body.replace("mended-mark", "another") : body));
    expect(await renewBible(RU, { fetcher: wrong, plugin, native: true })).toBe("stopped");
    expect(asked.filter((a) => a.url.endsWith("/mark.json")).map((a) => a.cache)).toEqual(["default", "reload"]);

    const full = { ...plugin, Filesystem: { ...plugin.Filesystem, writeFile: async () => Promise.reject(new Error("ENOSPC")) } } as typeof plugin;
    expect(await renewBible(RU, { fetcher: mended(), plugin: full, native: true })).toBe("stopped");

    // A phone that keeps the file and will not keep the list: the list names the old one, so the old one stays.
    const set = window.localStorage.setItem;
    window.localStorage.setItem = () => {
      throw new Error("QuotaExceededError");
    };
    expect(await renewBible(RU, { fetcher: mended(), plugin, native: true })).toBe("stopped");
    window.localStorage.setItem = set;

    for (const book of ["mark", "john"]) expect(files.get(at(book))).toBe(fs.readFileSync(path.join(ROOT, "public/bibles", RU, `${book}.json`), "utf8"));
    expect(savedBibles()[RU].renewed).toBeUndefined();
  });

  it("are asked for once while the app is open, and where nothing changed only the list is asked", async () => {
    expect(await renewBible(RU, { fetcher: website(), plugin, native: true })).toBe("same");
    expect(asked).toHaveLength(1);
    expect(await renewBible(RU, { fetcher: mended(), plugin, native: true })).toBeNull();
    expect(asked).toHaveLength(1);
  });

  it("are not asked for on the website, for a Bible that is not on the phone, or where the phone saves data", async () => {
    expect(await renewBible(RU, { fetcher: mended(), plugin, native: false })).toBeNull();
    expect(await renewBible("es-reina-valera-1909", { fetcher: mended(), plugin, native: true })).toBeNull();
    Object.defineProperty(navigator, "connection", { value: { saveData: true }, configurable: true });
    expect(await renewBible(RU, { fetcher: mended(), plugin, native: true })).toBeNull();
    Reflect.deleteProperty(navigator, "connection");
    expect(asked).toHaveLength(0);
  });

  it("stop for a Bible taken off the phone, and leave nothing behind", async () => {
    let writing = false;
    const slow = {
      ...plugin,
      Filesystem: {
        ...plugin.Filesystem,
        writeFile: async (o: Parameters<typeof plugin.Filesystem.writeFile>[0]) => {
          writing = true;
          await new Promise((r) => setTimeout(r, 20));
          return plugin.Filesystem.writeFile(o);
        },
      },
    } as typeof plugin;
    const going = renewBible(RU, { fetcher: mended(), plugin: slow, native: true });
    for (let i = 0; i < 200 && !writing; i++) await new Promise((r) => setTimeout(r, 2));
    expect(writing).toBe(true);
    await removeBible(RU, slow);
    expect(await going).toBe("stopped");
    await new Promise((r) => setTimeout(r, 60));
    expect(files.size).toBe(0);
    expect(savedBibles()[RU]).toBeUndefined();
  });

  it("let a page that is reading the old file have it whole", async () => {
    let open = () => {};
    const gate = new Promise<void>((r) => (open = r));
    const slow = {
      ...plugin,
      Filesystem: {
        ...plugin.Filesystem,
        readFile: async (o: Parameters<typeof plugin.Filesystem.readFile>[0]) => {
          if (!o.length) await gate;
          return plugin.Filesystem.readFile(o);
        },
      },
    } as typeof plugin;
    const page = readBibleBook(RU, "john", { native: true, plugin: slow });
    const going = renewBible(RU, { fetcher: mended(), plugin: slow, native: true });
    await new Promise((r) => setTimeout(r, 40));
    expect(savedBibles()[RU].renewed).toHaveProperty("john");
    open();
    expect((await page)?.chapters[0][0][1]).toBe(FIRST);
    expect(await going).toBe("renewed");
    expect(files.has(at("john"))).toBe(false);
  });

  it("are told by the first words of a book's file: what it is, and the hash its list names", () => {
    const shelf = path.join(ROOT, "public/bibles");
    for (const id of fs.readdirSync(shelf)) {
      const list = JSON.parse(fs.readFileSync(path.join(shelf, id, "index.json"), "utf8")) as { books: { book: string; hash: string }[] };
      for (const { book, hash } of list.books) {
        const start = JSON.stringify({ bible: id, book, hash }).slice(0, -1);
        expect(fs.readFileSync(path.join(shelf, id, `${book}.json`), "utf8").startsWith(start), `${id}/${book}`).toBe(true);
      }
    }
  });

  it("are asked for once a chapter in that Bible has stood a moment", () => {
    const page = fs.readFileSync(path.join(ROOT, "lib/bible/downloads/useShownBible.ts"), "utf8");
    expect(page).toMatch(/setTimeout\(\(\) => void renewBible\(id\), SETTLED_MS\)/);
    expect(page).toMatch(/clearTimeout\(settled\);\s*\}, \[id, book, chapter\]\)/);
  });
});
