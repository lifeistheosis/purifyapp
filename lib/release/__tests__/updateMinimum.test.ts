import { describe, expect, it } from "vitest";

import ahead from "@/data/release/ahead.json";
import baseline from "@/data/release/content-baseline.json";
import live from "@/data/release/live-apps.json";
import { allChants } from "@/lib/chants/registry.server";
import { HISTORY_EVENTS } from "@/lib/history/events";
import { ownIds } from "@/lib/release/ahead.mjs";
import { currentContentIds } from "@/lib/release/contentIds.server";
import { listAkathists } from "@/lib/prayers/akathists";
import { RULE_FILES } from "@/lib/prayers/library";
import { bumpRefusal, minimumProgress, nextVersion, UPDATE_MINIMUM, type ContentIds } from "@/lib/release/updateMinimum";
import { SAINTS } from "@/lib/saints/saints";
import { CURRENT_RELEASE as RELEASE } from "@/lib/appUpdate/release";
import { contentIds, fromTree } from "../../../scripts/lib/content-ids.mjs";

// "A minimum for every update" (CLAUDE.md, his word of 2026-12-09).

const now = contentIds(fromTree()) as ContentIds;
const was = baseline.ids as ContentIds;

describe("the minimum every update keeps", () => {
  it("is his numbers: 10 saints (20 the aim), 2 chants, 2 history stories, 2 prayers", () => {
    expect(UPDATE_MINIMUM).toEqual({
      saints: { min: 10, aim: 20 },
      chants: { min: 2, aim: null },
      history: { min: 2, aim: null },
      prayers: { min: 2, aim: null },
    });
  });

  it("counts against the newest store build, recorded when that build was added", () => {
    const newest = live.builds[live.builds.length - 1];
    // A store build added to live-apps.json without its lists: run node scripts/content-baseline.mjs.
    expect({ version: baseline.version, commit: baseline.commit }).toEqual({ version: newest.version, commit: newest.commit });
  });

  it("reads the tree as the app's own lists have it", () => {
    expect(now.saints).toEqual([...new Set(SAINTS.map((s) => s.slug))].sort());
    expect(now.chants).toEqual(allChants().map((c) => c.slug).sort());
    expect(now.history).toEqual(HISTORY_EVENTS.map((e) => e.slug).sort());
    for (const file of Object.keys(RULE_FILES)) expect(now.prayers).toContain(file.replace(/\.json$/, ""));
    for (const a of listAkathists()) expect(now.prayers).toContain(`akathists/${a.slug}`);
    // The website's counter reads the app's lists, not the files: the same ids.
    expect(currentContentIds()).toEqual(now);
  });

  it("counts by id: one taken out and one put in is one new", () => {
    const base: ContentIds = { saints: ["a", "b"], chants: [], history: [], prayers: [] };
    const cur: ContentIds = { saints: ["a", "c"], chants: [], history: [], prayers: [] };
    expect(minimumProgress(base, cur)[0]).toMatchObject({ kind: "saints", added: 1, min: 10, aim: 20, met: false });
  });

  it("refuses a bump short of it, and lets the update be made until then", () => {
    const short = minimumProgress(was, was);
    expect(bumpRefusal("2.0", "2.0", short)).toBeNull();
    expect(bumpRefusal("2.1", "2.0", short)).toMatch(/saints 0 of 10.*chants 0 of 2.*history 0 of 2.*prayers 0 of 2/);
    const many = (n: number, p: string) => Array.from({ length: n }, (_, i) => `${p}${i}`);
    const enough: ContentIds = {
      saints: [...was.saints, ...many(10, "s")],
      chants: [...was.chants, ...many(2, "c")],
      history: [...was.history, ...many(2, "h")],
      prayers: [...was.prayers, ...many(2, "p")],
    };
    expect(bumpRefusal("2.1", "2.0", minimumProgress(was, enough))).toBeNull();
  });

  // The stores take an update only once it keeps the minimum. The app's own version may carry the next one's name
  // before then, so a test build says what it will be (his word, 2026-12-18: "send me the new v2.1 version", then
  // "Yes, name it 2.1"): the store release is held, here, by the update prompt, which is raised past the last store
  // build only when a store serves the next (lib/appUpdate/release.ts).
  // By what its own build carries: what was put on the website after it (data/release/ahead.json) is not the update's.
  it("holds the store release to it", () => {
    expect(nextVersion("2.0")).toBe("2.1");
    const newest = live.builds[live.builds.length - 1];
    const served = RELEASE.androidVersionCode > newest.android || RELEASE.iosBuildNumber > newest.ios;
    expect(served ? bumpRefusal(RELEASE.versionName, baseline.version, minimumProgress(was, ownIds(now, ahead, RELEASE.versionName))) : null).toBeNull();
  });
});
