// New in the library, shown where it is (build 102 note 5, his word of 2026-12-04; his yes to
// the drawing, 2026-12-05 about 18:10 UTC: "yes to all and add it in the new build"). The
// design: a red number on each Discover door with new things since 1.9, a fine red edge and
// a red "New" on each new thing where it stands until it is opened, "New in 2.0" on its own
// page, a New filter on Saints, and "Mark all as seen" for a section. Only for a reader who
// knew the library before. Every test here fails on build 103's code, which had none of it.

import fs from "node:fs";
import path from "node:path";

import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import manifest from "@/data/library/new.json";

const read = (f: string) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const has = (dir: string, slug: string) => fs.readdirSync(path.join(process.cwd(), dir)).some((f) => f.replace(/\.[^.]+$/, "") === slug);

/** A device's storage, as a phone keeps it. */
const kept = new Map<string, string>();
const storage = {
  getItem: (k: string) => kept.get(k) ?? null,
  setItem: (k: string, v: string) => void kept.set(k, String(v)),
  removeItem: (k: string) => void kept.delete(k),
};

type Marks = typeof import("@/lib/library/newMarks");
let marks: Marks;

beforeAll(async () => {
  Object.assign(globalThis, { localStorage: storage, window: { localStorage: storage, addEventListener() {}, removeEventListener() {} } });
  marks = await import("@/lib/library/newMarks");
});
beforeEach(() => kept.clear());

describe("what is new since 1.9 (data/library/new.json)", () => {
  it("is counted from 1.9 for 2.0, in every Discover section", () => {
    expect(manifest.release).toBe("2.0");
    expect(manifest.since.version).toBe("1.9");
    expect(Object.keys(manifest.sections).sort()).toEqual(["chants", "councils", "history", "reading", "saints", "theology"]);
  });

  it("names only things that are there, each once", () => {
    const all = Object.values(manifest.sections).flat();
    expect(new Set(all).size).toBe(all.length);
    const profiled = read("data/calendar/profiled-saints.json");
    for (const href of manifest.sections.saints) expect(profiled, href).toContain(`"${href.split("/")[2]}"`);
    for (const href of manifest.sections.reading) {
      const [, , saint, work] = href.split("/");
      expect(has(`data/saints/${saint}`, work), href).toBe(true);
    }
    for (const href of manifest.sections.theology) {
      const [, kind, slug] = href.split("/");
      expect(["theology", "topics", "heresies", "apologetics"], href).toContain(kind);
      expect(has(`data/${kind}`, slug), href).toBe(true);
    }
    for (const href of manifest.sections.chants) expect(has("data/chants", href.split("/")[2]), href).toBe(true);
  });

  it("holds what 2.0 added: two saints, two works, ten in each of the four studies, two chants", () => {
    expect(manifest.sections.saints).toEqual(["/saints/theodora-the-empress", "/saints/the-twelve-apostles"]);
    expect(manifest.sections.reading).toHaveLength(2);
    const kinds = manifest.sections.theology.map((h) => h.split("/")[1]);
    // Apologetics' answer on the canon became the full study in Doctrine in 2.1 (round 3), so 2.0's list keeps nine there.
    for (const kind of ["theology", "topics", "heresies"]) expect(kinds.filter((k) => k === kind), kind).toHaveLength(10);
    expect(kinds.filter((k) => k === "apologetics")).toHaveLength(9);
    expect(manifest.sections.chants).toEqual(["/chants/agni-parthene", "/chants/terrifying-judgement"]);
  });
});

describe("who sees the marks, and what clears them", () => {
  it("shows them only to a reader who knew the library before: never to a new reader", () => {
    expect(marks.knewTheLibrary()).toBe(false);
    storage.setItem("purify:tour", JSON.stringify({ "2.0": "new" }));
    expect(marks.knewTheLibrary()).toBe(false);
    for (const mark of ["seen", "skipped", "finished"]) {
      storage.setItem("purify:tour", JSON.stringify({ "2.0": mark }));
      expect(marks.knewTheLibrary(), mark).toBe(true);
    }
  });

  it("knows a new thing by its address, whatever the router adds to it", () => {
    expect(marks.plainPath("/chants/agni-parthene/?from=discover#words")).toBe("/chants/agni-parthene");
    expect(marks.inRelease("/saints/the-twelve-apostles/the-didache#s3")).toBe(true);
    expect(marks.inRelease("/saints/john-chrysostom")).toBe(false);
  });

  it("clears a thing once it is opened, and a whole section at once, on this device alone", () => {
    marks.markSeen("/saints/theodora-the-empress/");
    const one = JSON.parse(storage.getItem("purify:libraryNew") ?? "{}");
    expect(one).toEqual({ release: "2.0", seen: ["/saints/theodora-the-empress"], noticed: [] });
    // An address that is not new leaves nothing behind.
    marks.markSeen("/saints/john-chrysostom");
    expect(JSON.parse(storage.getItem("purify:libraryNew") ?? "{}").seen).toHaveLength(1);
    marks.markAllSeen("theology");
    const all = JSON.parse(storage.getItem("purify:libraryNew") ?? "{}");
    expect(all.seen).toHaveLength(40);
    expect(all.seen).toEqual(expect.arrayContaining(manifest.sections.theology));
  });

  // Build 105 note 2, his word of 2026-12-05: "the red new item notifications stops guiding the user it
  // should lead them all the way to the item. ie in the photo doctrine, foundations, heresies, and
  // apologetics doesn't have a rew new item notification # tag". A section's count can be cut to one
  // way into it, so each step on the way carries its own number. Build 105's count took no way.
  it("counts what is new along one way into a section, so each step on the way has its own number", () => {
    expect(marks.countUnseen("theology", [])).toBe(39);
    for (const way of ["/theology/", "/topics/", "/heresies/"]) expect(marks.countUnseen("theology", [], way), way).toBe(10);
    expect(marks.countUnseen("theology", [], "/apologetics/")).toBe(9);
    const opened = [manifest.sections.theology.find((h) => h.startsWith("/heresies/")) ?? ""];
    expect(marks.countUnseen("theology", opened, "/heresies/")).toBe(9);
    expect(marks.countUnseen("theology", opened, "/topics/")).toBe(10);
    expect(marks.countUnseen("theology", opened)).toBe(38);
  });
});

// His word, 2026-12-18: "the new in 2.0 and like notifications just aren't going away after I already viewed
// it ... those are actual like notifiers on the topics. Make sure those go away. And for the third photo, where
// like baptism, chrismation, etc., that can disappear also. But when you go into it, just make sure the new in 2.0
// is gray". Until then a thing stayed new, and its door kept counting it, until the thing itself was opened.
describe("seen once is enough", () => {
  const updater = () => storage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" }));
  // The store as a component reads it: the snapshot of the moment.
  const now = () => marks.peekNewMarks();

  it("keeps a new thing marked while its list shows it, and not after", () => {
    updater();
    const baptism = "/theology/baptism-and-chrismation";
    expect(now().isNew(baptism)).toBe(true);
    expect(now().count("theology", "/theology/")).toBe(10);
    const release = marks.holdNew(`${baptism}/`);
    // On screen: still marked, so the reader sees what came; the door's number still counts it.
    expect(now().isNew(baptism)).toBe(true);
    expect(now().count("theology", "/theology/")).toBe(10);
    expect(JSON.parse(storage.getItem("purify:libraryNew") ?? "{}").noticed).toEqual([baptism]);
    release();
    // Off screen: no longer new, the door's number is down, and it stays so on this device.
    expect(now().isNew(baptism)).toBe(false);
    expect(now().count("theology", "/theology/")).toBe(9);
    expect(now().count("theology")).toBe(manifest.sections.theology.length - 1);
    // A release twice, or a second mark of the same thing leaving, changes nothing more.
    release();
    expect(now().count("theology", "/theology/")).toBe(9);
  });

  it("clears a door's number once its list has been shown, every thing in it", () => {
    updater();
    const doctrine = manifest.sections.theology.filter((h) => h.startsWith("/theology/"));
    const releases = doctrine.map((h) => marks.holdNew(h));
    expect(now().count("theology", "/theology/")).toBe(10);
    for (const r of releases) r();
    expect(now().count("theology", "/theology/")).toBe(0);
    // The other ways keep their numbers until their own lists are shown.
    for (const way of ["/topics/", "/heresies/", "/apologetics/"]) {
      expect(now().count("theology", way), way).toBe(manifest.sections.theology.filter((h) => h.startsWith(way)).length);
    }
  });

  it("holds a thing shown twice at once until both marks have gone", () => {
    updater();
    const chant = "/chants/agni-parthene";
    const a = marks.holdNew(chant);
    const b = marks.holdNew(chant);
    a();
    expect(now().isNew(chant)).toBe(true);
    b();
    expect(now().isNew(chant)).toBe(false);
  });

  it("still clears at once when opened, and a new reader still sees no marks", () => {
    updater();
    marks.markSeen("/chants/terrifying-judgement");
    expect(now().isNew("/chants/terrifying-judgement")).toBe(false);
    kept.clear();
    expect(now().on).toBe(false);
  });

  it("holds each mark in a list while it shows, and says New in 2.0 in grey on the thing's own page", () => {
    const src = read("components/library/NewMarks.tsx");
    for (const name of ["NewGlow", "NewPill"]) {
      const body = src.slice(src.indexOf(`export function ${name}`), src.indexOf("\n}\n", src.indexOf(`export function ${name}`)));
      expect(body, name).toContain("useShownNew(href, live);");
    }
    expect(src).toMatch(/useEffect\(\(\) => \(live \? holdNew\(href\) : undefined\), \[href, live\]\)/);
    const onPage = src.slice(src.indexOf("export function NewOnPage"), src.indexOf("\n}\n", src.indexOf("export function NewOnPage")));
    expect(onPage).toContain('data-new-opened=""');
    expect(onPage).not.toMatch(/crimson|lib-new-dot/);
    expect(onPage).toContain("bg-paper/45");
  });
});

describe("where the marks stand", () => {
  it("puts a number on each Discover door with new things", () => {
    const discover = read("components/mobile/DiscoverMobile.tsx");
    for (const section of Object.keys(manifest.sections)) expect(discover, section).toContain(`section: "${section}"`);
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

  it("edges and names each new thing in its list, until it is opened", () => {
    for (const f of [
      "components/saints/SaintCard.tsx",
      "components/theology/StudyShelves.tsx",
      "app/(app)/heresies/page.tsx",
      "app/(app)/topics/page.tsx",
      "app/(app)/apologetics/page.tsx",
      "components/chants/ChantRow.tsx",
      "components/reading/CoverRow.tsx",
    ]) {
      const src = read(f);
      expect(src, f).toMatch(/<NewGlow href=/);
      expect(src, f).toMatch(/<NewPill href=/);
    }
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

  it("gives Saints a New filter, and each section its one way to clear it all", () => {
    const saints = read("components/saints/SaintsBrowser.tsx");
    // A card of its own on the kinds' shelf since Suggestions round 2, 2A (his yes, 2026-12-18).
    expect(saints).toContain('<KindCard label={t("library.new")} count={newCount} picture={faces.get("new") ?? null} active={onlyNew}');
    expect(saints).toContain('<MarkAllSeen section="saints" />');
    expect(read("components/reading/ReadingRoom.tsx")).toContain('<NewSectionLine section="reading"');
    expect(read("components/theology/TheologyHub.tsx")).toContain('<NewSectionLine section="theology"');
    expect(read("components/chants/ChantsHome.tsx")).toContain('<NewSectionLine section="chants"');
  });

  it("is the Church's red, still: no pulse, no glow that moves", () => {
    const css = read("app/globals.css");
    for (const rule of [".lib-new-edge {", ".lib-new-dot {"]) {
      const at = css.indexOf(rule);
      expect(at, rule).toBeGreaterThan(0);
      const body = css.slice(at, css.indexOf("}", at));
      expect(body, rule).toContain("var(--color-crimson)");
      expect(body, rule).not.toMatch(/animation|transition/);
    }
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
    expect(rule(".theology-rule .lib-new-edge")).toContain("var(--color-crimson)");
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
