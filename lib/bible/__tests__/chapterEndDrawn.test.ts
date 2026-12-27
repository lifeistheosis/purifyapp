// A chapter's end as it is drawn (docs/plans/chapter-end/): the parts themselves, not their source. What a reader would
// notice if this broke: "Chapter read" over a reading that is part of a chapter, a finish coming in under their eyes as
// they press Done, the next chapter named with another chapter's words, or a finish that never comes.
import { readFileSync } from "node:fs";

import { createElement, isValidElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const now = vi.hoisted(() => ({ walk: [] as unknown[], plan: [] as unknown[], below: false, still: false }));
/** What the page finds each time it is drawn: the list in turn, and its last from then on. */
const next = (list: unknown[]) => (list.length > 1 ? list.shift() : (list[0] ?? null));

vi.mock("next/navigation", async (real) => ({ ...(await real<object>()), useRouter: () => ({ push() {}, prefetch() {} }) }));
vi.mock("@/components/i18n/MessagesProvider", () => ({ useTranslate: () => ({ t: (k: string) => k, tn: (k: string) => k }) }));
vi.mock("@/lib/readings/flow", async (real) => ({ ...(await real<object>()), useReadingsFlow: () => next(now.walk) }));
vi.mock("@/lib/plans/session", async (real) => ({ ...(await real<object>()), usePlanSession: () => next(now.plan) }));
vi.mock("@/lib/ui/useOnceBelow", () => ({ useOnceBelow: (_: unknown, asked: boolean) => asked && now.below }));
vi.mock("@/lib/ui/motion", async (real) => ({ ...(await real<object>()), prefersReducedMotion: () => now.still }));

import BibleChapterPage from "@/app/(app)/bible/[book]/[chapter]/page";
import { ChapterEnd } from "@/components/bible/ChapterEnd";
import { MOMENT_MS, drawnOnArrival } from "@/lib/ui/drawnOnArrival";

const walk = { day: "", at: 0, part: 0, items: [{ label: "", kind: "gospel", places: [{ book: "matthew", chapter: 2 }] }] };
const plan = { at: 0, items: [{ book: "matthew", chapter: 2 }] };

const end = () => {
  const html = renderToStaticMarkup(createElement(ChapterEnd, { slug: "matthew", chapter: 2, nextLine: "In those days" }));
  return { finish: html.includes("data-finish="), way: html.includes('href="/bible/matthew/3"') };
};

beforeEach(() => Object.assign(now, { walk: [], plan: [], below: false, still: false }));

describe("a chapter's end", () => {
  it("is the finish and the way on, for a reader of the chapter", () => {
    expect(end()).toEqual({ finish: true, way: true });
  });

  it("says nothing while the day's readings are under way in it", () => {
    now.walk = [walk];
    expect(end()).toEqual({ finish: false, way: false });
  });

  it("brings nothing in as the readings are done or left, and never says a part of a chapter is the chapter", () => {
    now.walk = [walk, null];
    expect(end()).toEqual({ finish: false, way: false });
    now.walk = [walk, null];
    now.below = true;
    expect(end()).toEqual({ finish: false, way: true });
  });

  it("is the finish alone on a plan's day, and brings no way on in as the day is done or left", () => {
    now.plan = [plan];
    expect(end()).toEqual({ finish: true, way: false });
    now.plan = [plan, null];
    expect(end()).toEqual({ finish: true, way: false });
    now.plan = [plan, null];
    now.below = true;
    expect(end()).toEqual({ finish: true, way: true });
  });
});

describe("the page sends the next chapter's own first words", () => {
  function sent(node: ReactNode): string | null | undefined {
    if (Array.isArray(node)) return node.map(sent).find((x) => x !== undefined);
    if (!isValidElement<{ nextLine?: string | null; children?: ReactNode }>(node)) return undefined;
    return "nextLine" in node.props ? node.props.nextLine : sent(node.props.children);
  }
  const page = async (book: string, chapter: string) =>
    sent(await BibleChapterPage({ params: Promise.resolve({ book, chapter }), searchParams: Promise.resolve({}) } as Parameters<typeof BibleChapterPage>[0]));
  const first = (at: string) => (JSON.parse(readFileSync(`data/bible/${at}.json`, "utf8")) as { verses: { text: string }[] }).verses[0].text;

  it("within a book, over to the next book, and none after the last", async () => {
    for (const [book, chapter, on] of [["john", "1", "john/2"], ["malachi", "4", "isaiah/1"], ["psalms", "116", "psalms/117"]]) {
      const line = await page(book, chapter);
      expect(line, on).toBeTruthy();
      expect(first(on).startsWith(line!.replace(/…$/, "")), `${on}: ${line}`).toBe(true);
    }
    expect(await page("revelation", "22")).toBeNull();
  });
});

describe("the finish", () => {
  const box = (top: number) => {
    const worn = new Set<string>();
    const el = { getBoundingClientRect: () => ({ top }), setAttribute: (n: string) => void worn.add(n), removeAttribute: (n: string) => void worn.delete(n) };
    return { el: el as unknown as HTMLElement, worn };
  };
  let arrive: (is: boolean) => void = () => {};
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("window", { innerHeight: 800 });
    vi.stubGlobal("IntersectionObserver", class {
      constructor(tell: (e: { isIntersecting: boolean }[]) => void) { arrive = (isIntersecting) => tell([{ isIntersecting }]); }
      observe() {}
      disconnect() {}
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("waits below the screen, is drawn once as the reader comes, and is then at rest", () => {
    const { el, worn } = box(900);
    drawnOnArrival(el, el);
    arrive(false);
    expect([...worn]).toEqual(["data-waiting"]);
    arrive(true);
    expect([...worn]).toEqual(["data-moment"]);
    vi.advanceTimersByTime(MOMENT_MS);
    expect([...worn]).toEqual([]);
  });

  it("is simply there where the page opens on it, and with motion off", () => {
    const open = box(500);
    expect(drawnOnArrival(open.el, open.el)).toBeUndefined();
    now.still = true;
    const still = box(900);
    expect(drawnOnArrival(still.el, still.el)).toBeUndefined();
    expect([...open.worn, ...still.worn]).toEqual([]);
  });

  it("is what the finish on the page asks for, before the first paint", () => {
    expect(readFileSync("components/reader/ReadingFinish.tsx", "utf8")).toContain("useLayoutEffect(() => drawnOnArrival(root.current, mark.current), []);");
  });
});
