import fs from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { getMessages } from "@/lib/i18n";
import { KIND_LIST } from "@/lib/start/firstLiturgy";
import { EMPTY_PLAN, guideHref, parsePlan } from "@/lib/start/liturgyPlan";
import { AT_END, GUIDE, READY, WALK, WALK_SLUGS, walkAt, walkHref } from "@/lib/start/walk";

/**
 * Your first Liturgy (2.1, N27: "your first liturgy system full revamp"). What a visitor would notice: a quotation that its own
 * page does not say, a mark on the plan that stands in a wall, a part that leads nowhere. What his priest would: a line in the
 * app other than the one on his paper, or a page that is open before he has read it.
 */
const read = (p: string) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const en = getMessages("en");

afterEach(() => {
  vi.doUnmock("@/lib/build/testBuild");
  vi.doUnmock("@/lib/platform/buildTarget");
  vi.resetModules();
});

type Line = string | { key: string; text?: string; href?: string };
type Paper = { id: string; title?: Line; lead?: Line; short?: Line; body?: Line; why?: Line; door?: Line; quotes?: { text: string; file: string }[] };
const keyOf = (line?: Line) => (typeof line === "string" ? line : line?.key);

describe("the guide's words", () => {
  const cards = (JSON.parse(read("docs/plans/update-notes/prayers/newcomer-words.json")).pages as { id: string; cards: (Paper & { items: Paper[] })[] }[]).find((p) => p.id === "liturgy")!.cards;

  it("are his paper's, part by part and line by line", () => {
    expect(WALK.map((p) => p.id)).toEqual(["before", "arrive", "notice", "during", "after", "customs"]);
    for (const part of WALK) {
      const card = cards.find((c) => c.id === part.id)!;
      expect([part.title, part.lead], part.id).toEqual([keyOf(card.title), keyOf(card.lead)]);
      if (part.id === "customs") continue;
      // The plan's own name for the altar is drawn, not read as an item.
      const items = card.items.filter((i) => i.id !== "plan");
      expect(part.items.map((i) => i.id)).toEqual(items.map((i) => i.id));
      part.items.forEach((item, i) => {
        const on = items[i];
        expect([item.title, item.short, item.body, item.why?.line, item.door?.label, item.door?.href], `${part.id}/${item.id}`).toEqual([
          keyOf(on.title),
          keyOf(on.short),
          keyOf(on.body),
          keyOf(on.why),
          keyOf(on.door),
          on.door && (on.door as { href?: string }).href ? item.door?.href : undefined,
        ]);
        expect(item.why?.quotes.map((q) => q.text) ?? [], `${part.id}/${item.id}`).toEqual(on.quotes?.map((q) => q.text) ?? []);
      });
    }
    const keys = WALK.flatMap((p) => [p.title, p.lead, ...p.items.flatMap((i) => [i.title, i.short, i.body, i.why?.line, i.door?.label, ...(i.why?.quotes.map((q) => q.of) ?? [])])]);
    for (const key of [...keys, READY.title]) if (key) expect(en[key], key).toBeTruthy();
  });

  it("quote each source as its own page in Purify prints it, and open that page on it", () => {
    const strings = (x: unknown): string[] => (typeof x === "string" ? [x] : x && typeof x === "object" ? Object.values(x).flatMap(strings) : []);
    const quotes = WALK.flatMap((p) => p.items.flatMap((i) => i.why?.quotes ?? []));
    expect(quotes.length).toBe(8);
    for (const q of quotes) {
      const [page, mark] = q.href.split("#");
      const data = JSON.parse(read(`data${page}.json`));
      expect(strings(data).join(" ").replace(/\s+/g, " "), q.at).toContain(q.text);
      if (!page.startsWith("/bible/")) continue;
      // The verse it opens on is the one it begins in.
      const verse = (data.verses as { n: number; text: string }[]).find((v) => `v${v.n}` === mark)!.text;
      expect(verse.includes(q.text.slice(0, 20)) || q.at!.includes("27"), `${q.at}: ${verse}`).toBe(true);
      expect(q.at).toContain(`:${mark.slice(1)}`.replace(":26", ":2"));
    }
  });
});

describe("the plan of the church", () => {
  it("has a place for everything told at a place, and only for that", () => {
    for (const part of WALK) {
      const placed = ["arrive", "notice", "during"].includes(part.id);
      for (const item of part.items) expect(Boolean(item.place), `${part.id}/${item.id}`).toBe(placed);
    }
  });

  it("sets the mark inside the walls, and on no wall", () => {
    for (const { place, id } of WALK.flatMap((p) => p.items)) {
      if (!place) continue;
      const [x, y] = place.at;
      // The entrance, the nave, the altar: each with the mark's own ten steps to spare.
      const rooms = [
        [30, 86, 52, 148],
        [106, 252, 28, 172],
        [272, 330, 52, 148],
      ];
      expect(rooms.some(([l, r, t, b]) => x >= l && x <= r && y >= t && y <= b), `${id} at ${x}, ${y}`).toBe(true);
    }
  });

  it("has the Gospel book and the gifts carried round, and nothing else", () => {
    expect(WALK.flatMap((p) => p.items).filter((i) => i.place?.way).map((i) => i.id)).toEqual(["little", "great"]);
    // The way ends where the mark then stands: before the altar.
    const plan = read("components/start/walk/ChurchPlan.tsx");
    const way = /className="plan-way" d="([^"]+)"/.exec(plan)![1];
    const end = /V88Q108 100 120 100H(\d+)$/.exec(way)!;
    for (const item of WALK[3].items.filter((i) => i.place?.way)) expect(item.place!.at).toEqual([Number(end[1]), 100]);
  });

  it("says nothing aloud, and holds still for a reader who asked for less motion", () => {
    const plan = read("components/start/walk/ChurchPlan.tsx");
    expect(plan).toContain("<div aria-hidden data-church-plan");
    expect(plan).toContain("if (prefersReducedMotion() || typeof el.animate !== \"function\") return;");
  });
});

describe("the way through it", () => {
  it("leads from each part to the next, and from the sixth to the end", () => {
    expect(AT_END).toBe(7);
    WALK_SLUGS.forEach((slug, i) => {
      expect(walkHref(i + 1)).toBe(`${GUIDE}/${slug}`);
      expect(walkAt(slug)).toEqual({ n: i + 1, part: WALK[i] ?? null });
    });
    expect(walkAt("nothing")).toBeNull();
    // A part takes the place of the one before, so one tap on Back leads to the guide's first page from any of them.
    expect(read("components/start/walk/WalkPage.tsx")).toContain("<Link href={walkHref(n + 1)} replace data-walk-next=\"\"");
  });

  it("keeps the kinds of church exactly as they stand, and reads them from one list", () => {
    const kinds = read("components/start/walk/WalkKind.tsx");
    expect(kinds).toContain("KIND_LIST.map((k, i) =>");
    expect(KIND_LIST).toHaveLength(12);
  });

  it("remembers how far the reader came, and reads anything else as the beginning", () => {
    expect(parsePlan(JSON.stringify({ reached: 4 })).reached).toBe(4);
    for (const odd of [-1, 1.5, "4", null]) expect(parsePlan(JSON.stringify({ reached: odd })).reached, String(odd)).toBe(0);
    // A plan kept under the guide of 1.7 loses nothing.
    const old = parsePlan(JSON.stringify({ v: 1, going: true, kind: "greek", date: "2027-01-10", step: "during", furthest: 5, checked: ["time"] }));
    expect([old.kind, old.date, old.checked, old.reached]).toEqual(["greek", "2027-01-10", ["time"], 0]);
  });
});

describe("what waits for his priest", () => {
  /** The page as a build makes it: a test build, an app for a store, or the website. */
  async function built(as: { test: boolean; app: boolean }) {
    vi.resetModules();
    vi.doMock("@/lib/build/testBuild", () => ({ TEST_BUILD: as.test }));
    vi.doMock("@/lib/platform/buildTarget", () => ({ IS_STATIC_EXPORT: as.app }));
    const one = await import("@/app/(app)/start/first-liturgy/[part]/page");
    const plan = await import("@/lib/start/liturgyPlan");
    return {
      slugs: one.generateStaticParams().map((p) => p.part),
      title: async (slug: string) => (await one.generateMetadata({ params: Promise.resolve({ part: slug }) })).title,
      opens: plan.guideHref({ ...plan.EMPTY_PLAN, done: true }),
    };
  }

  it("has its pages in a test build alone", async () => {
    const test = await built({ test: true, app: true });
    expect(test.slugs).toEqual(WALK_SLUGS);
    expect(await test.title("during-the-liturgy")).toBe("During the Liturgy · Your first Liturgy");
    expect(await test.title(READY.slug)).toBe("You are ready · Your first Liturgy");
    // Today leads to the reader's own plan once the guide is read, and that page is the guide's end.
    expect(test.opens).toBe(walkHref(AT_END));

    const site = await built({ test: false, app: false });
    expect(site.slugs).toEqual([]);
    expect(site.opens).toBe(GUIDE);
    expect(read("app/(app)/start/first-liturgy/[part]/page.tsx")).toContain("export const dynamicParams = false;");

    // An export refuses a page with no address, so a store's app has one, and it is the guide as it was.
    const store = await built({ test: false, app: true });
    expect(store.slugs).toHaveLength(1);
    expect(await store.title(store.slugs[0])).toBe("Your first Liturgy");
  });

  it("is said nowhere else before then", () => {
    expect(read("app/(app)/start/first-liturgy/page.tsx")).toContain("{TEST_BUILD ? <WalkOpening /> : <FirstLiturgyGuide />}");
    expect(guideHref({ ...EMPTY_PLAN, done: true })).toBe(GUIDE);
  });
});

describe("how it is drawn", () => {
  it("has no light, no shade and no gradient of its own", () => {
    for (const css of ["components/start/walk/walk.css", "components/plain/plain.css"]) expect(read(css), css).not.toMatch(/shadow|gradient|blur|glow|animation/);
  });
});
