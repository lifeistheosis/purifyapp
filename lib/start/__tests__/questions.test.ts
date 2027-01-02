import fs from "node:fs";
import path from "node:path";

import sharp from "sharp";
import { afterEach, describe, expect, it, vi } from "vitest";

import { getMessages } from "@/lib/i18n";
import { LESSONS } from "@/lib/prayers/learning";
import { parseOpened } from "@/lib/start/opened";
import { QUESTIONS, questionAt } from "@/lib/start/questions";
import { THEOLOGY_SUBJECTS } from "@/lib/theology/subjects";

/**
 * Start here (2.1, N31: "new here start here needs a full revamp"): seven questions, each answered on a page of its own. What a
 * newcomer would notice: a door that opens on nothing, an answer under another subject's icon, or a question with no way on.
 * What his priest would: words in the app other than the ones on his paper, or a page that is open before he has read it.
 */
const read = (p: string) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const en = getMessages("en");

afterEach(() => {
  vi.doUnmock("@/lib/build/testBuild");
  vi.doUnmock("@/lib/platform/buildTarget");
  vi.resetModules();
});

describe("the seven questions", () => {
  it("begin with Christ and end at a church door, each with its words", () => {
    expect(QUESTIONS.map((q) => q.id)).toEqual(["christ", "church", "faith", "icons", "prayer", "sunday", "parish"]);
    expect(new Set(QUESTIONS.map((q) => q.slug)).size).toBe(7);
    for (const q of QUESTIONS) for (const key of [q.title, ...q.answer, q.door.title, q.door.note]) expect(en[key], key).toBeTruthy();
    // Each is asked as a question, in the words of its own address.
    for (const q of QUESTIONS) expect(en[q.title].toLowerCase().replace("?", "").split(" ").join("-"), q.id).toBe(q.slug);
  });

  it("each lead on to a page that is there, and that opens for everyone", () => {
    const made = { "/bible/john/1": "data/bible/john/1.json", "/history/pentecost": "data/history/pentecost.json", "/prayers/creed": "data/prayers/rules/creed.json", "/theology/the-holy-icons": "data/theology/the-holy-icons.json", "/start/first-liturgy": "app/(app)/start/first-liturgy/page.tsx", "/parishes": "app/(app)/parishes/page.tsx" } as Record<string, string>;
    for (const { id, door } of QUESTIONS) {
      if (door.href.startsWith("/prayers/learning/")) expect(LESSONS.map((l) => l.id), id).toContain(door.href.split("/").pop());
      else expect(fs.existsSync(made[door.href]), `${id}: ${door.href}`).toBe(true);
    }
  });

  it("stand under an icon of their own, whole, and only the last under a drawing", async () => {
    expect(new Set(QUESTIONS.map((q) => q.picture.src)).size).toBe(7);
    for (const { id, picture } of QUESTIONS) {
      const { width, height } = await sharp(path.join("public", picture.src)).metadata();
      expect(Math.abs(width! / height! - picture.width / picture.height), id).toBeLessThan(0.01);
      expect(Boolean(picture.drawn), id).toBe(id === "parish");
      if (!picture.drawn) expect(THEOLOGY_SUBJECTS.map((s) => s.picture.src), id).toContain(picture.src);
    }
  });

  it("lead from one to the next, and the seventh to an end", () => {
    QUESTIONS.forEach((q, i) => expect(questionAt(q.slug)).toEqual({ question: q, n: i + 1, next: QUESTIONS[i + 1] ?? null }));
    expect(questionAt("nothing")).toBeNull();
    // Next takes this page's place, so one tap on Back leads to the seven from any of them.
    expect(read("components/start/questions/QuestionPage.tsx")).toContain("<Link href={questionHref(next)} replace ");
  });

  it("keep what was opened on the device, and read anything else as nothing", () => {
    expect(parseOpened(null)).toEqual([]);
    expect(parseOpened("not json")).toEqual([]);
    expect(parseOpened('{"christ":1}')).toEqual([]);
    expect(parseOpened('["christ",7,"church","christ"]')).toEqual(["christ", "church"]);
  });
});

describe("what waits for his priest", () => {
  it("is on his paper word for word, and nothing else is in the app", () => {
    const paper = new Map<string, string>();
    (function walk(x: unknown) {
      if (Array.isArray(x)) x.forEach(walk);
      else if (x && typeof x === "object") {
        const { key, text } = x as { key?: unknown; text?: unknown };
        if (typeof key === "string" && typeof text === "string") paper.set(key, text);
        Object.values(x).forEach(walk);
      }
    })(JSON.parse(read("docs/plans/update-notes/prayers/newcomer-words.json")));
    const app = Object.entries(JSON.parse(read("lib/i18n/messages/en.json")) as Record<string, string>).filter(([k]) => k.startsWith("newcomer."));
    expect(app.length).toBeGreaterThan(90);
    for (const [key, text] of app) expect(text, key).toBe(paper.get(key));
  });

  /** The page as a build makes it: a test build, an app for a store, or the website. */
  async function built(as: { test: boolean; app: boolean }) {
    vi.resetModules();
    vi.doMock("@/lib/build/testBuild", () => ({ TEST_BUILD: as.test }));
    vi.doMock("@/lib/platform/buildTarget", () => ({ IS_STATIC_EXPORT: as.app }));
    const one = await import("@/app/(app)/start/[question]/page");
    return { slugs: one.generateStaticParams().map((p) => p.question), title: async (slug: string) => (await one.generateMetadata({ params: Promise.resolve({ question: slug }) })).title };
  }

  it("has its pages in a test build alone", async () => {
    const test = await built({ test: true, app: true });
    expect(test.slugs).toEqual(QUESTIONS.map((q) => q.slug));
    expect(await test.title("who-is-jesus-christ")).toBe("Who is Jesus Christ?");

    // The website makes none of them, so nobody and no search engine meets a page that he has not read.
    expect((await built({ test: false, app: false })).slugs).toEqual([]);
    expect(read("app/(app)/start/[question]/page.tsx")).toContain("export const dynamicParams = false;");

    // An export refuses a page with no address, so a store's app has one, and it is Start here as it was.
    const store = await built({ test: false, app: true });
    expect(store.slugs).toHaveLength(1);
    expect(await store.title(store.slugs[0])).toBe("Start here");
  });

  it("is said nowhere else before then", () => {
    for (const [file, line] of [
      ["app/(app)/start/page.tsx", "{TEST_BUILD ? <StartWall /> : <StartHere />}"],
      ["app/(app)/start/[question]/page.tsx", "{TEST_BUILD ? <QuestionPage slug={at.question.slug} /> : <StartHere />}"],
      ["components/mobile/DiscoverMobile.tsx", 'TEST_BUILD ? "newcomer.discover" : "discover.tile.startBlurb"'],
      ["lib/onboarding/week.ts", 'TEST_BUILD ? { ...dayOne("startHere", "/start"), bodyKey: "newcomer.week" } : dayOne("startHere", "/start")'],
      ["components/today/FirstLiturgyReminder.tsx", 'TEST_BUILD ? "newcomer.liturgy.when.ask" : "start.liturgy.when.title"'],
      ["components/today/FirstLiturgyReminder.tsx", 'TEST_BUILD ? "newcomer.liturgy.after.again.welcome" : "start.liturgy.after.again.body"'],
    ]) expect(read(file), file).toContain(line);
  });
});

describe("how it is drawn", () => {
  const css = read("components/start/questions/start.css");
  it("lays no word on a picture, and puts no box round Christ's", () => {
    const wall = read("components/start/questions/StartWall.tsx");
    expect(wall).toContain('i === 0 ? "start-card start-first tap-press" : "ui-card start-card tap-press"');
    // The picture stands in the card's own flow: nothing in it is placed over anything but the small check, in the corner.
    expect([...css.matchAll(/position: absolute/g)].length).toBe(3); // the check, the drawing on its stage, the drawing in its frame
  });

  it("has no light, no shade and no gradient of its own", () => {
    expect(css).not.toMatch(/shadow|gradient|blur|glow|opacity|animation/);
  });
});
