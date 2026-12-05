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

  it("holds what 2.0 added: two saints, two works, ten in each of the four studies, one chant", () => {
    expect(manifest.sections.saints).toEqual(["/saints/theodora-the-empress", "/saints/the-twelve-apostles"]);
    expect(manifest.sections.reading).toHaveLength(2);
    const kinds = manifest.sections.theology.map((h) => h.split("/")[1]);
    for (const kind of ["theology", "topics", "heresies", "apologetics"]) expect(kinds.filter((k) => k === kind), kind).toHaveLength(10);
    expect(manifest.sections.chants).toEqual(["/chants/agni-parthene"]);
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
    expect(one).toEqual({ release: "2.0", seen: ["/saints/theodora-the-empress"] });
    // An address that is not new leaves nothing behind.
    marks.markSeen("/saints/john-chrysostom");
    expect(JSON.parse(storage.getItem("purify:libraryNew") ?? "{}").seen).toHaveLength(1);
    marks.markAllSeen("theology");
    const all = JSON.parse(storage.getItem("purify:libraryNew") ?? "{}");
    expect(all.seen).toHaveLength(41);
    expect(all.seen).toEqual(expect.arrayContaining(manifest.sections.theology));
  });
});

describe("where the marks stand", () => {
  it("puts a number on each Discover door with new things", () => {
    const discover = read("components/mobile/DiscoverMobile.tsx");
    for (const section of Object.keys(manifest.sections)) expect(discover, section).toContain(`section: "${section}"`);
    expect(discover).toContain("count={e.section ? <NewCount section={e.section} /> : undefined}");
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
    // Opening a page is what clears it: the root frame marks each page seen as it opens.
    expect(read("components/layout/RootFrame.tsx")).toContain("<NewSeen />");
  });

  it("gives Saints a New filter, and each section its one way to clear it all", () => {
    const saints = read("components/saints/SaintsBrowser.tsx");
    expect(saints).toContain('<FilterPill label={t("library.new")} count={newCount} active={onlyNew}');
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
