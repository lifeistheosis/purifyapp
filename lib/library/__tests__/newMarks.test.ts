// The Herald's marks (build 102 note 5, his word of 2026-12-04; his yes to the drawing, 2026-12-05: "yes to all and add
// it in the new build"): a red number on each Discover door with something new behind it, a fine red outline with the
// word New on the thing where it stands, and "New in 2.1" on its own page. Only for a reader who knew Purify before.
// From 2.1 (his word, 2026-12-25: "whenever you view one of the highlighted red new items, it goes away forever ... I
// want it to be one time, one done") a thing is seen when it has stood on the screen, a number when its door has been
// gone through, and both go with the account (./seenSync.test.ts). Until then a list drawn was a list seen, all thirty
// of Saints' for a reader who saw four, and each device started over.

import fs from "node:fs";
import path from "node:path";

import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import ahead from "@/data/release/ahead.json";
import baseline from "@/data/release/content-baseline.json";
import entries from "@/data/changelog/entries.json";
import manifest from "@/data/library/new.json";
import { prayerBook } from "@/lib/prayers/book";
import { hrefOf, isAhead, ownIds } from "@/lib/release/ahead.mjs";
import { SAINTS } from "@/lib/saints/saints";
import { CURRENT_VERSION, compareVersions, featureRelease } from "@/lib/whatsNew/version";
import { contentIds, fromTree } from "@/scripts/lib/content-ids.mjs";

const read = (f: string) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const has = (dir: string, slug: string) => fs.readdirSync(path.join(process.cwd(), dir)).some((f) => f.replace(/\.[^.]+$/, "") === slug);
const sections = manifest.sections as Record<string, string[]>;
/** What the version's own build carries: the tree, less what was put on the website after that build was cut (data/release/ahead.json). */
const own = () => ownIds(contentIds(fromTree(process.cwd())) as Record<string, string[]>, ahead, manifest.release);
/** The stores serve this very version, so the last store build is its own, and its list stands as it was made. */
const served = baseline.version === manifest.release;
const carried = Object.entries(baseline.ids).flatMap(([kind, ids]) => ids.map((id) => hrefOf(kind, id)));
/** What the note tells as New: the app's own new parts. */
const rows = (entries.find((e) => e.version === manifest.release)?.items ?? []).flatMap((it) => (typeof it === "object" && "title" in it && !("category" in it) ? [(it as { href: string }).href] : []));

/** A device's storage, as a phone keeps it. */
const kept = new Map<string, string>();
const storage = {
  getItem: (k: string) => kept.get(k) ?? null,
  setItem: (k: string, v: string) => void kept.set(k, String(v)),
  removeItem: (k: string) => void kept.delete(k),
};

type Marks = typeof import("@/lib/library/newMarks");
let marks: Marks;
/** An hour into the version's day: nothing is marked before it (lib/whatsNew/opens.ts). */
const THE_DAY = Date.parse(manifest.opens) + 3_600_000;

beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"], now: THE_DAY });
  Object.assign(globalThis, { localStorage: storage, window: { localStorage: storage, addEventListener() {}, removeEventListener() {} } });
  marks = await import("@/lib/library/newMarks");
});
beforeEach(() => kept.clear());
afterAll(() => vi.useRealTimers());

const settled = () => new Promise((r) => setTimeout(r, 90));
const updater = () => storage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" }));
const now = () => marks.peekNewMarks();

describe("nothing is marked before the version's day, and everything is on it", () => {
  it("opens by itself, on a device that was here the evening before", () => {
    updater();
    vi.setSystemTime(Date.parse(manifest.opens) - 60_000);
    expect([now().knew, now().on, now().count("saints"), marks.marksLeft()]).toEqual([false, false, 0, false]);
    // What they open that evening uses nothing up: the door, a thing itself, a list, all of it.
    marks.markSeen("/saints");
    marks.markSeen(sections.saints[0]);
    marks.markAllSeen("reading");
    vi.setSystemTime(THE_DAY);
    expect([now().knew, now().on, now().count("saints"), marks.marksLeft()]).toEqual([true, true, sections.saints.length, true]);
    expect([now().door("saints"), now().door("reading")]).toEqual([sections.saints.length, sections.reading.length]);
  });
});

describe("what is new in this version (data/library/new.json, written by scripts/new-in-release.mjs)", () => {
  // 2.1 came to its website push still outlining 2.0's things, and none of its own thirty saints (found 2026-12-25).
  it("is this version's, since the last store build, on the day its note is dated", () => {
    expect(manifest.release, "run node scripts/new-in-release.mjs").toBe(featureRelease(CURRENT_VERSION));
    if (served) expect(compareVersions(manifest.since.version, manifest.release)).toBe(-1);
    else expect(manifest.since).toEqual({ version: baseline.version, commit: baseline.commit });
    const note = entries.find((e) => e.version === manifest.release);
    expect(new Date(`${note?.date} 12:00 UTC`).toISOString().slice(0, 10)).toBe(manifest.day);
  });

  it("holds every saint, chant and story the last store build did not have, and no other", () => {
    const ids = own();
    for (const kind of ["saints", "chants", "history"] as const) {
      if (served) expect(sections[kind].filter((href) => !carried.includes(href)), `${kind}: told of, and not in the build the stores serve`).toEqual([]);
      else
        expect(sections[kind], `${kind}: run node scripts/new-in-release.mjs. What is for the website alone, after the version's build was cut, goes into data/release/ahead.json first`).toEqual(
          ids[kind].filter((id) => !baseline.ids[kind].includes(id)).map((id) => `/${kind}/${id}`),
        );
    }
  });

  // Ten saints reached the website days before 2.1's own day, and after its last build (December 2026).
  it("leaves out what the website has and the version's build has not: no mark, no number, no word of it in the note", () => {
    if (ahead.notIn !== manifest.release) return; // The next version finds it new by itself, and the list is not read.
    const tree = Object.entries(contentIds(fromTree(process.cwd())) as Record<string, string[]>).flatMap(([kind, ids]) => ids.map((id) => hrefOf(kind, id)));
    const note = JSON.stringify(entries.find((e) => e.version === manifest.release));
    expect(new Set(ahead.things).size).toBe(ahead.things.length);
    for (const href of ahead.things) {
      if (/^\/(saints|chants|history|prayers)\/[^/]+$/.test(href)) expect(tree, `${href} is not on the website`).toContain(href);
      expect(carried, `${href} is in the stores already`).not.toContain(href);
      const name = SAINTS.find((s) => `/saints/${s.slug}` === href)?.name;
      expect(note.includes(name ?? href), `the note names ${href}`).toBe(false);
    }
    expect(Object.values(sections).flat().filter((href) => isAhead(ahead, manifest.release, href))).toEqual([]);
  });

  it("counts them for the version after it, with what stands under each", () => {
    const list = { notIn: "2.1", things: ["/saints/olga-of-kiev", "/prayers/thanksgiving"] };
    expect(isAhead(list, "2.1", "/saints/olga-of-kiev")).toBe(true);
    expect(isAhead(list, "2.1", "/saints/olga-of-kiev/life")).toBe(true);
    expect(isAhead(list, "2.1", "/saints/olga-of-kiev-the-other")).toBe(false);
    const ids = { saints: ["olga-of-kiev", "prophet-moses"], prayers: ["rules/thanksgiving", "hours/sixth"] };
    expect(ownIds(ids, list, "2.1")).toEqual({ saints: ["prophet-moses"], prayers: ["hours/sixth"] });
    expect(ownIds(ids, list, "2.2")).toEqual(ids);
  });

  // 2.1's two prayers were counted for his minimum and nowhere else: no outline, no line in the note (Posts, 2026-12-25).
  it("holds every prayer that joined the book, at the address the app opens it by", () => {
    const joined = sections.prayers.filter((href) => !rows.includes(href));
    const ids = own().prayers.filter((id) => (served ? joined.includes(hrefOf("prayers", id)) : !baseline.ids.prayers.includes(id)));
    expect(joined).toHaveLength(ids.length);
    const files = new Map(prayerBook().flatMap((c) => c.lines).flatMap((l) => (l.kind === "prayer" ? [[`${l.rule.file}`, l.rule.href] as const] : [])));
    for (const id of ids.filter((i) => i.startsWith("rules/"))) expect(joined, id).toContain(files.get(`${id}.json`));
    if (manifest.release === "2.1") expect(joined).toEqual(["/prayers/departed", "/prayers/thanksgiving"]);
  });

  it("names only things that are there, each once", () => {
    const all = Object.values(sections).flat();
    expect(new Set(all).size).toBe(all.length);
    for (const href of sections.reading) expect(has(`data/saints/${href.split("/")[2]}`, href.split("/")[3]), href).toBe(true);
    for (const href of sections.theology) expect(has(`data/${href.split("/")[1]}`, href.split("/")[2]), href).toBe(true);
  });

  it("marks the app's own new parts too, from the rows of the note that open them", () => {
    for (const href of rows) expect([...sections.calendar, ...sections.parishes, ...sections.prayers, ...sections.settings], href).toContain(href);
    // And nothing else but the prayers that joined the book.
    expect([...sections.calendar, ...sections.parishes, ...sections.settings].filter((href) => !rows.includes(href))).toEqual([]);
  });
});

describe("who sees the marks", () => {
  it("a reader whose device had an earlier version, by any trace of it", () => {
    expect(marks.knewTheLibrary(), "nothing on the device").toBe(false);
    for (const [key, value] of [
      ["purify:tour", JSON.stringify({ "2.0": "new" })],
      ["purify:tour", JSON.stringify({ "1.9": "skipped" })],
      ["purify:whatsNewSeen", "2.0"],
      ["purify:onboarded", "4"],
    ]) {
      kept.clear();
      storage.setItem(key, value);
      expect(marks.knewTheLibrary(), `${key} ${value}`).toBe(true);
    }
  });

  it("never a new reader, the next day either: the first open writes down that Purify was not here before", () => {
    marks.openMarks();
    storage.setItem("purify:onboarded", "4");
    storage.setItem("purify:whatsNewSeen", "2.1");
    expect(now().on).toBe(false);
  });

  it("lets go what 2.0 kept on each device alone", () => {
    storage.setItem("purify:libraryNew", JSON.stringify({ release: "2.0", seen: [], noticed: [] }));
    marks.openMarks();
    expect(storage.getItem("purify:libraryNew")).toBeNull();
  });
});

describe("one look and it is done", () => {
  it("an outline stays while the list that shows it is open, and is gone the next time", async () => {
    updater();
    const mark = "/saints/apostle-mark";
    expect(now().isNew(mark)).toBe(true);
    const release = marks.holdNew(`${mark}/`);
    await settled();
    expect(now().isNew(mark), "still marked while it is looked at").toBe(true);
    release();
    expect(now().isNew(mark)).toBe(false);
    expect(now().count("saints"), "only the one looked at").toBe(sections.saints.length - 1);
    release();
    expect(now().count("saints")).toBe(sections.saints.length - 1);
  });

  it("a thing shown twice at once waits for both marks to go", async () => {
    updater();
    const story = "/history/conversion-of-georgia";
    const a = marks.holdNew(story);
    const b = marks.holdNew(story);
    await settled();
    a();
    expect(now().isNew(story)).toBe(true);
    b();
    expect(now().isNew(story)).toBe(false);
  });

  it("a thing opened is seen, whatever the router adds to its address", () => {
    updater();
    expect(marks.plainPath("/saints/prophet-moses/?from=discover#life")).toBe("/saints/prophet-moses");
    marks.markSeen("/saints/prophet-moses/");
    expect(now().isNew("/saints/prophet-moses")).toBe(false);
    // An address that is not new leaves nothing behind.
    const before = storage.getItem("purify:seen");
    marks.markSeen("/saints/john-chrysostom");
    expect(storage.getItem("purify:seen")).toBe(before);
    expect(marks.inRelease("/saints/prophet-moses")).toBe(true);
    expect(marks.inRelease("/saints/john-chrysostom")).toBe(false);
  });

  it("a number goes when its door is gone through, though the things behind it are still outlined", () => {
    updater();
    expect(now().door("saints")).toBe(sections.saints.length);
    marks.markSeen("/saints");
    expect(now().door("saints")).toBe(0);
    expect(now().count("saints")).toBe(sections.saints.length);
    // Theology's number leads on to the way its new thing is on (build 105 note 2), and each goes in its turn.
    marks.markSeen("/theology");
    expect(now().door("theology")).toBe(0);
    expect(now().door("theology", "/theology/")).toBe(1);
    for (const way of ["/topics/", "/heresies/", "/apologetics/"]) expect(now().door("theology", way), way).toBe(0);
    marks.markSeen("/theology/doctrine");
    expect(now().door("theology", "/theology/")).toBe(0);
    // A section with no door of its own (Settings) counts what has not been opened, one page after another.
    expect(now().door("settings")).toBe(sections.settings.length);
    marks.markSeen(sections.settings[0]);
    expect(now().door("settings")).toBe(sections.settings.length - 1);
  });

  it("a shut chapter's number is what inside it has not been looked at, and does not come back when it is shut again", async () => {
    updater();
    const chapter = ["/prayers/repentance", "/prayers/thanksgiving/", "/prayers/departed"];
    expect(now().shut(chapter)).toBe(2);
    // Opened, and one of the two has stood on the screen: outlined still, and no longer counted.
    const release = marks.holdNew("/prayers/thanksgiving");
    await settled();
    expect([now().isNew("/prayers/thanksgiving"), now().shut(chapter)]).toEqual([true, 1]);
    release();
    expect([now().isNew("/prayers/thanksgiving"), now().shut(chapter)]).toEqual([false, 1]);
    marks.markSeen("/prayers/departed");
    expect(now().shut(chapter)).toBe(0);
  });

  it("all of a section, or all of it, at once", () => {
    updater();
    marks.markAllSeen("saints");
    expect(now().count("saints")).toBe(0);
    expect(now().count("reading")).toBe(sections.reading.length);
    marks.markAllSeen();
    expect(JSON.parse(storage.getItem("purify:seen") ?? "{}").seen, "a star, and not forty-nine names").toEqual({ s: { [manifest.release]: "*" } });
  });

  it("counts a thing as seen only when it has stood on the screen, for half a second", () => {
    const src = read("components/library/NewMarks.tsx");
    const look = src.slice(src.indexOf("function useLookedAt("), src.indexOf("export function NewGlow"));
    expect(look).toContain("new IntersectionObserver(");
    expect(look).toMatch(/threshold: 0\.55/);
    expect(src).toContain("const LOOKED_AT_MS = 500;");
    expect(src.slice(src.indexOf("export function NewGlow"))).toContain("useLookedAt(ref, href, live);");
    // Its own page says so in grey, never the red of a notice (his word, 2026-12-18).
    const onPage = src.slice(src.indexOf("export function NewOnPage"), src.indexOf("\n}\n", src.indexOf("export function NewOnPage")));
    expect(onPage).toContain('data-new-opened=""');
    expect(onPage).toContain("bg-paper/45");
    expect(onPage).not.toMatch(/crimson/);
  });
});

describe("where the marks stand", () => {
  it("puts a number on each Discover door with new things", () => {
    const discover = read("components/mobile/DiscoverMobile.tsx");
    // Every section Discover has a door to; Prayers and Settings outline their own rows.
    for (const section of Object.keys(sections).filter((s) => s !== "prayers" && s !== "settings")) expect(discover, section).toContain(`section: "${section}"`);
    expect(discover).toContain("count={e.section ? <NewCount section={e.section} /> : undefined}");
  });

  it("puts a number on each of Theology's ways in, the one way each new study is reached (build 105 note 2)", () => {
    const ways = read("components/theology/TheologyLibrary.tsx");
    // Each way names the part of the library it leads to; its number counts only that part.
    expect(ways).toMatch(/WAY_NEW[^=]*= \{ doctrine: "\/theology\/", topics: "\/topics\/", heresies: "\/heresies\/", apologetics: "\/apologetics\/" \}/);
    // Both forms of the ways (the phone's rows and the computer's tiles) carry it.
    expect(ways.match(/<NewCount section="theology" under=\{WAY_NEW\[w\.key\]\} \/>/g)).toHaveLength(2);
  });

  it("opens the reading room on what is new, so its door's number leads somewhere (build 105 note 2)", () => {
    const room = read("components/reading/ReadingRoom.tsx");
    expect(room).toMatch(/const fresh = useMemo\(\(\) => \(marks\.on \? \[\.\.\.cards\.values\(\)\]\.filter\(\(c\) => marks\.isNew\(cardHref\(c\)\)\)/);
    // First in the rows, before the reader's own and the room's others, and gone once all are opened.
    const row = room.indexOf('<CoverRow id="new" title={t("library.newIn", { version: NEW_RELEASE })} eager>');
    expect(row).toBeGreaterThan(0);
    expect(room.lastIndexOf("{fresh.length ? (", row)).toBeGreaterThan(room.indexOf("<FeaturedWork"));
    expect(room.indexOf("<CoverRow", room.indexOf("<FeaturedWork"))).toBe(row);
  });

  it("outlines each new thing in its list until it is opened, and says New among its small facts", () => {
    for (const f of [
      "components/saints/SaintRow.tsx",
      "components/theology/StudyShelves.tsx",
      "app/(app)/heresies/page.tsx",
      "app/(app)/topics/page.tsx",
      "app/(app)/apologetics/page.tsx",
      "components/chants/ChantRow.tsx",
      "components/reading/CoverRow.tsx",
      "components/history/EventRow.tsx",
      "components/mobile/SoftTiles.tsx",
      "components/settings/SettingsClient.tsx",
      "components/prayers/PrayerBookContents.tsx",
    ]) {
      const src = read(f);
      expect(src, f).toMatch(/<NewGlow href=/);
      // His word, 2026-12-26: "i like the new i just dont like how its placed and looks" (a red pill over the name).
      // Where it stands and how it looks: wordNew.test.ts.
      expect(src, f).toMatch(/<(?:NewFirst|NewUntilOpened)\s+href=/);
      expect(src, f).not.toMatch(/NewPill|NewSaid/);
    }
    // The row headed "New in 2.1" has said the word for all of its covers.
    expect(read("components/reading/ReadingRoom.tsx")).toMatch(/<CoverRow id="new"[\s\S]{0,260}underNew/);
  });

  it("numbers a shut chapter of the prayer book, and outlines its new prayers without two edges touching", () => {
    const book = read("components/prayers/PrayerBookContents.tsx");
    expect(book).toContain("fresh={marks.shut(chapter.lines.map((line) => (line.kind === \"prayer\" ? line.rule.href : line.href)))}");
    // Only while it is shut: open, its new prayers are outlined, and a thing is said once.
    expect(book).toContain('{isOpen ? null : <NewNumber section="prayers" n={fresh} />}');
    expect(book).toContain('<NewGlow href={href} className="inset-[2px] rounded-[10px]" />');
  });

  it("says so on each new thing's own page", () => {
    for (const f of ["components/saints/SaintHero.tsx", "components/saints/WorkHead.tsx", "components/theology/LeafPage.tsx", "components/theology/TopicReader.tsx", "components/chants/ChantPage.tsx"]) {
      expect(read(f), f).toContain("<NewOnPage");
    }
    // On its own line above the title, never inline beside the link before it (build 105 note 3: "the
    // notice isn't optimized here", where it sat beside the study's step link on Baptism and Chrismation).
    const pieces = read("components/library/NewMarks.tsx");
    const onPage = pieces.slice(pieces.indexOf("export function NewOnPage"));
    expect(onPage).toMatch(/"flex w-fit items-center gap-2 /);
    expect(onPage.slice(0, onPage.indexOf("\n}\n"))).not.toMatch(/inline-flex/);
    // Opening a page is what clears it: the root frame marks each page seen as it opens.
    expect(read("components/layout/RootFrame.tsx")).toContain("<NewSeen />");
  });

  it("gives Saints, the one long list, a New filter and a way to clear it all; no section says its count twice", () => {
    const saints = read("components/saints/SaintsBrowser.tsx");
    // A card of its own on the kinds' shelf since Suggestions round 2, 2A (his yes, 2026-12-18).
    expect(saints).toContain('<KindCard label={t("library.new")} count={newCount} picture={faces.get("new") ?? null} active={onlyNew}');
    expect(saints).toContain('<MarkAllSeen section="saints" />');
    for (const f of ["components/reading/ReadingRoom.tsx", "components/theology/TheologyHub.tsx", "components/chants/ChantsHome.tsx"]) expect(read(f), f).not.toMatch(/NewSectionLine|MarkAllSeen/);
  });

  it("is the Church's red, still: no pulse, no glow that moves", () => {
    const css = read("app/globals.css");
    // One line and nothing else, inside its own box: a windowed row would cut a line drawn past it.
    const at = css.indexOf("\n.lib-new-edge {");
    expect(at).toBeGreaterThan(0);
    expect(css.slice(at, css.indexOf("}", at)).replace(/\s+/g, " ").trim()).toBe(".lib-new-edge { box-shadow: inset 0 0 0 1.5px var(--color-crimson);");
    expect(css).not.toContain(".lib-new-dot");
    expect(read("components/library/NewMarks.tsx")).toContain('"lib-new-edge pointer-events-none absolute inset-0 rounded-[inherit]"');
    // In code, not in its comments (which say "never a pulse").
    expect(read("components/library/NewMarks.tsx").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "")).not.toMatch(/animate-|pulse/);
  });

  // Build 106 note 2, his word of 2026-12-05 on Doctrine: "also noticed the u optimization on the borders
  // (they touch) and ones bigger". The edge stood a pixel outside each row, so two new rows side by side
  // drew two boxes touching, of two heights.
  it("draws a run of new rows in a study tray as one box inside the rows, never boxes that touch", () => {
    const css = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");
    const rule = (sel: string) => {
      const at = css.indexOf(sel + " {");
      expect(at, sel).toBeGreaterThan(0);
      return css.slice(at, css.indexOf("}", at));
    };
    expect(rule(".theology-rule .lib-new-edge")).toMatch(/inset: 2px;[\s\S]*border-radius: 12px;/);
    // Where two new rows meet, the line between them is cut away and the corners there are square.
    const joinsAbove = rule(".theology-rule:has(.lib-new-edge) + .theology-rule:has(.lib-new-edge) .lib-new-edge");
    expect(joinsAbove).toMatch(/top: -2px;[\s\S]*border-start-start-radius: 0;[\s\S]*clip-path: inset\(2px 0 0 0\);/);
    const joinsBelow = rule(".theology-rule:has(.lib-new-edge):has(+ .theology-rule .lib-new-edge) .lib-new-edge");
    expect(joinsBelow).toMatch(/bottom: -2px;[\s\S]*border-end-start-radius: 0;[\s\S]*clip-path: inset\(0 0 2px 0\);/);
    expect(rule(".theology-rule:has(.lib-new-edge) + .theology-rule:has(.lib-new-edge):has(+ .theology-rule .lib-new-edge) .lib-new-edge")).toContain("clip-path: inset(2px 0 2px 0);");
    // Still the Church's red, still: nothing here moves.
    expect(rule(".theology-rule .lib-new-edge")).not.toMatch(/animation|transition/);
  });

  it("speaks every language the app does", () => {
    for (const f of fs.readdirSync(path.join(process.cwd(), "lib/i18n/messages"))) {
      const words = JSON.parse(read(`lib/i18n/messages/${f}`)) as Record<string, string>;
      expect(words["library.new"], f).toBeTruthy();
      expect(words["library.newIn"], f).toContain("{version}");
      expect(words["library.newCount.other"], f).toContain("{count}");
      expect(words["library.markAllSeen"], f).toBeTruthy();
    }
  });
});
