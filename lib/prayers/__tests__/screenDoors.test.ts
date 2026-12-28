// The doors to a prayer's own screen from Today and Prayers (2.1, his note 83 of 2026-12-28: "the begin should automatically
// lead you to the dedicated pop up to start the prayer rather then another "begin" screen").
//
// What a reader would notice if this broke: another prayer, or another name, than the one on the page; a second Begin; a
// prayer kept in Saved that opens at the beginning; a first week's day said from Today and not kept.

import fs from "node:fs";

import { createElement as h, isValidElement, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/prayers/today",
  useRouter: () => ({ push() {}, replace() {}, prefetch() {}, back() {} }),
  useSearchParams: () => new URLSearchParams(),
  notFound: () => {
    throw new Error("notFound");
  },
}));
const at = vi.hoisted(() => ({ on: true }));
vi.mock("@/lib/prayers/screen", () => ({
  get PRAYER_SCREEN() {
    return at.on;
  },
}));

import EveningPage from "@/app/(app)/prayers/evening/page";
import HourPage from "@/app/(app)/prayers/hours/[id]/page";
import MorningPage from "@/app/(app)/prayers/morning/page";
import RulePage from "@/app/(app)/prayers/[planId]/page";
import { UpgradeModalProvider } from "@/components/billing/UpgradeModal";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { dayOfPage } from "@/components/onboarding/DayFrame";
import { PrayerRuleReader } from "@/components/prayers/PrayerRuleReader";
import { PrayerDoorLink } from "@/components/prayers/screen/PrayerDoorLink";
import { hasWords } from "@/components/prayers/screen/OverPage";
import { PrayerAsked, PrayerOver } from "@/components/prayers/screen/over";
import remember from "@/data/remember/sets.json";
import { bookmarkHref } from "@/lib/bookmarks";
import { getMessages } from "@/lib/i18n";
import { heldHref, isLibraryPlace } from "@/lib/journal/libraryPlaces";
import { listAkathists } from "@/lib/prayers/akathists";
import { listHours } from "@/lib/prayers/hours";
import { libraryRule } from "@/lib/prayers/library";
import { planIdParams } from "@/lib/prayers/rules";
import { askedBy, beginHref, doorAt, stepAt } from "@/lib/prayers/screenDoors";
import type { Rule } from "@/lib/prayers/types";
import { PAGE_SCROLL } from "@/lib/ui/readingPlace";

const read = (file: string) => fs.readFileSync(file, "utf8");

type Props = Record<string, unknown>;
/** Every element a server page hands over, with what it is given. */
function handed(node: ReactNode): Props[] {
  if (Array.isArray(node)) return node.flatMap(handed);
  if (!isValidElement(node)) return [];
  const props = node.props as Props;
  return [props, ...Object.values(props).flatMap((v) => handed(v as ReactNode))];
}

const PAGES: { href: string; draw: () => Promise<ReactNode> }[] = [
  { href: "/prayers/morning", draw: () => MorningPage() },
  { href: "/prayers/evening", draw: async () => EveningPage() },
  ...planIdParams().map(({ planId }) => ({ href: `/prayers/${planId}`, draw: () => RulePage({ params: Promise.resolve({ planId }) }) })),
  ...listHours().map(({ slug }) => ({ href: `/prayers/hours/${slug}`, draw: () => HourPage({ params: Promise.resolve({ id: slug }) } as never) as Promise<ReactNode> })),
];

const wordsOf = (html: string) => html.slice(html.indexOf(">") + 1).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const inApp = (node: ReactNode) => renderToString(h(MessagesProvider, { locale: "en", messages: getMessages("en") } as never, h(UpgradeModalProvider, null, node) as never));

describe("the table of doors", () => {
  it("says of every page of prayer what the page says of itself: the words, the name, what is under it, and what Opened lately keeps", async () => {
    expect(PAGES.length).toBeGreaterThan(18);
    for (const { href, draw } of PAGES) {
      const door = doorAt(href);
      if (!door || door.kind === "mine") throw new Error(`no door to ${href}`);
      const all = handed(await draw());
      const reader = all.find((p) => p.rule && p.titleKey)!;
      expect(reader.ruleHref, href).toBe(href);
      expect(reader.titleKey, href).toBe(door.titleKey);
      expect(reader.file, href).toBe(door.file);
      expect(Boolean(reader.afterHead), href).toBe(door.kind === "hour");
      if (door.kind === "hour") expect((reader.afterHead as { props: Props }).props.hour).toBe(door.id);
      const opened = all.find((p) => p.id && p.href && p.titleKey && !p.rule)!;
      expect({ id: opened.id, href: opened.href, titleKey: opened.titleKey }, href).toEqual({ id: door.id, href: door.href, titleKey: door.openedKey });
      // The same words, from the prayer book that is brought in.
      expect(libraryRule(door.id, "en"), href).toEqual(reader.rule);
      expect(hasWords(door), href).toBe(true);
    }
  });

  it("knows an address by its page, whatever stands after it, and the reader's own rule by its part", () => {
    expect(doorAt("/prayers/morning/#begin")?.href).toBe("/prayers/morning");
    expect(doorAt("/prayers/personal/evening#morning--creed")).toEqual({ kind: "mine", href: "/prayers/personal/evening", part: "evening" });
    for (const none of ["/prayers", "/prayers/today", "/prayers/personal", "/prayers/bows", "/prayers/hours", "/prayers/prayer-rope", "/", "/bible/john/1"]) expect(doorAt(none), none).toBeNull();
  });

  it("follows the link where only the page has the words: an akathist opens there, with its screen up", () => {
    for (const { slug } of listAkathists()) {
      expect(doorAt(`/prayers/akathists/${slug}`)).toBeNull();
      expect(beginHref(`/prayers/akathists/${slug}`)).toBe(`/prayers/akathists/${slug}#begin`);
    }
  });
});

describe("the three places that lead to one prayer inside a page", () => {
  /** What the page opened at this address asks its screen for, by the ids its own HTML has. */
  function opensAt(address: string): string | null | undefined {
    const [page, id] = address.split("#");
    const door = doorAt(page)!;
    if (door.kind === "mine") throw new Error("not a page of the book");
    at.on = true;
    const html = inApp(h(PrayerRuleReader, { rule: libraryRule(door.id, "en") as Rule, ruleHref: page, titleKey: door.titleKey } as never));
    // Each prayer begins at its data-step; an id stands in the one that began last before it.
    const stepOf = (wanted: string) => {
      const spot = html.search(new RegExp(` id="${wanted}"`));
      if (spot < 0) return undefined;
      const steps = [...html.matchAll(/<[a-z]+[^>]*\bdata-step\b[^>]*>/g)].filter((m) => m.index <= spot);
      return /\bid="([^"]+)"/.exec(steps.at(-1)?.[0] ?? "")?.[1];
    };
    return askedBy(id === undefined ? "" : `#${id}`, stepOf);
  }

  it("Saved: a prayer kept from any page opens the screen at that prayer", () => {
    for (const { href } of PAGES) {
      const door = doorAt(href)!;
      if (door.kind === "mine") continue;
      const rule = libraryRule(door.id, "en")!;
      const last = rule.prayers.at(-1)!;
      const kept = bookmarkHref({ kind: "prayer", ruleId: rule.id, prayerId: last.id, key: "", savedAt: 0 } as never);
      expect(kept).toBe(`${href}#${last.id}`);
      expect(opensAt(kept), kept).toBe(last.id);
    }
  });

  it("the card on Today that helps one learn by heart: every address it gives", () => {
    const given = new Set(JSON.stringify(remember).match(/"\/prayers\/[^"]*#[^"]*"/g)?.map((x) => JSON.parse(x) as string));
    expect(given.size).toBeGreaterThan(0);
    for (const address of given) expect(opensAt(address), address).toBe(stepAt(address));
  });

  it("the journal: a quote's way back, whether it names the prayer or what stands in it", () => {
    for (const id of ["creed", "creed-title"]) {
      const back = heldHref("/prayers/morning", { closest: (s: string) => (s === "[id]" ? { id } : null) } as never);
      expect(back).toBe(`/prayers/morning#${id}`);
      expect(opensAt(back)).toBe("creed");
    }
  });

  it("opens the page alone for a # the prayer does not know, and at its beginning for #begin", () => {
    expect(opensAt("/prayers/morning")).toBeUndefined();
    expect(opensAt("/prayers/morning#nothing")).toBeUndefined();
    expect(askedBy("#%E0%A4%A", () => "creed")).toBeUndefined();
    expect(opensAt("/prayers/morning#begin")).toBeNull();
    // And the screen asks by this rule.
    expect(read("components/prayers/screen/PrayerScreen.tsx")).toMatch(/askedBy\(window\.location\.hash, \(id\) => article\.current\?\.querySelector\([^\n]+closest\("\[data-step\]"\)\?\.id\)/);
  });

  it("no prayer of ours is called begin, which would be its beginning", () => {
    for (const { href } of PAGES) {
      const door = doorAt(href)!;
      if (door.kind !== "mine") expect(libraryRule(door.id, "en")!.prayers.map((p) => p.id)).not.toContain("begin");
    }
  });
});

describe("a Begin on another page", () => {
  it("is a link to the prayer with its screen up, so a tap before the page has woken meets no second Begin", () => {
    at.on = true;
    expect(beginHref("/prayers/morning")).toBe("/prayers/morning#begin");
    expect(beginHref("/prayers/personal/morning#morning--creed")).toBe("/prayers/personal/morning#morning--creed");
    expect(beginHref("/prayers")).toBe("/prayers");
    expect(renderToString(h(PrayerDoorLink, { href: "/prayers/evening" } as never))).toContain('href="/prayers/evening#begin"');
  });

  it("is, with the switch off, the link of build 121, and nothing is brought in", () => {
    at.on = false;
    expect(beginHref("/prayers/morning")).toBe("/prayers/morning");
    expect(renderToString(h(PrayerDoorLink, { href: "/prayers/evening" } as never))).toContain('href="/prayers/evening"');
    at.on = true;
    const over = read("lib/prayers/screenOver.ts");
    // Every way in asks the switch before anything else.
    for (const fn of ["export function readyPrayer", "export function openPrayer", "export function prayerStillOpen"]) {
      const body = over.slice(over.indexOf(fn));
      expect(body.slice(0, body.indexOf("return")), fn).toContain("PRAYER_SCREEN ?");
    }
    // The words and the screen come in a file of their own, never with every page.
    expect(over.match(/import\("@\/components\/prayers\/screen\/OverPage"\)/g)).toHaveLength(2);
    expect(over.replace(/^import type .*$/gm, "")).not.toMatch(/from "@\/(components|lib\/prayers\/(library|modern|myRule|hours))/);
  });

  it("is each of the doors of the plan, and the other part's row still leads to its page", () => {
    for (const file of ["components/today/FirstScreen.tsx", "components/prayers/TodayHourRule.tsx", "components/prayers/DayTimeline.tsx", "components/prayers/RuleToday.tsx", "components/prayers/mine/RuleHead.tsx"])
      expect(read(file), file).toContain("<PrayerDoorLink");
    expect(read("components/prayers/RuleToday.tsx")).toContain('opens={row.kind !== "part"}');
    expect(read("lib/today/firstPaint.ts").match(/beginHref\(p\.href\)/g)).toHaveLength(2);
  });

  it("leaves a tap that something else has taken, and one that asks for a new window, to the browser", () => {
    expect(read("components/prayers/screen/PrayerDoorLink.tsx")).toContain("if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;");
  });
});

describe("a prayer over Today is that prayer still", () => {
  const drawn = (how: "waits" | "open" | "its page", id = "creed", step?: string) => {
    at.on = true;
    const value = how === "its page" ? null : { href: `/prayers/${id}` };
    const asked = how === "open" ? { at: { step }, still: false, n: 1 } : null;
    return inApp(h(PrayerOver, { value } as never, h(PrayerAsked, { value: asked } as never, h(PrayerRuleReader, { rule: libraryRule(id, "en") as Rule, ruleHref: `/prayers/${id}`, titleKey: `prayers.rule.${id}.title` } as never) as never) as never));
  };

  it("is the screen alone: no head of the page, no Begin, and every word", () => {
    const html = drawn("open");
    expect(html).toContain('data-prayer-screen=""');
    expect(html).not.toContain("data-prayer-still");
    expect(html).not.toMatch(/>Begin</);
    expect(wordsOf(html.split('data-prayer-screen=""')[1])).toBe(wordsOf(drawn("its page").split('data-prayer-screen=""')[1]));
  });

  it("waits with its first prayers alone, so Today carries little of it, and the rest are drawn once it stands", () => {
    const steps = (html: string) => [...html.matchAll(/<section id="([^"]+)" data-step/g)].map((m) => m[1]);
    const whole = steps(drawn("its page", "morning"));
    const waits = drawn("waits", "morning");
    expect(steps(waits)).toEqual(whole.slice(0, 2));
    expect(waits).not.toContain("data-screen-end");
    // Opened at a prayer further down (Saved, a quote kept), every word above it is there at once.
    const named = drawn("open", "morning", whole[9]);
    expect(steps(named)).toEqual(whole);
    expect(named).toContain("data-screen-end");
    const screen = read("components/prayers/screen/PrayerScreen.tsx");
    expect(screen).toMatch(/onUp: \(\) => \{\s+setSettled\(true\);\s+startTransition\(\(\) => setSome\(null\)\);/);
    // Drawn asleep, and woken when the device has a moment, or by the tap itself.
    expect(waits).toContain('data-asleep=""');
    expect(drawn("its page", "morning")).not.toContain("data-asleep");
    expect(read("app/globals.css")).toMatch(/\.prayer-screen\[data-asleep\] \{\s+content-visibility: hidden;/);
    expect(screen).toMatch(/requestIdleCallback\(wake/);
    expect(screen).toMatch(/removeAttribute\("data-asleep"\);\s+setAwake\(true\);\s+if \(step \|\| !lead\.current\?\.style\.height\) toStart\(\);/);
    // The list is the reader's own, so drawing the screen anew draws no prayer again.
    expect(screen).toContain("prayers: ReactNode[];");
  });

  it("is laid out before the tap, closed, and nothing is said of it until it is asked for", () => {
    expect(wordsOf(drawn("waits"))).toBe(wordsOf(drawn("open")));
    expect(drawn("waits")).not.toMatch(/data-open|data-cite/);
    // Not in Opened lately, not the week's day, not counted: those go by the prayer that is open.
    expect(read("components/prayers/screen/OverPage.tsx")).toMatch(/<WhileOpen>\s+<RecordPrayerOpened/);
    expect(read("components/prayers/mine/MyRuleReader.tsx")).toMatch(/<WhileOpen>\s+<RecordPrayerOpened/);
    expect(read("components/prayers/PrayerRuleReader.tsx")).toMatch(/<WhileOpen>\s+<DayKeptBy/);
    // It is drawn when the device has a moment, never in the way of the reader's hand.
    expect(read("lib/prayers/screenOver.ts")).toContain("useDeferredValue(now)");
  });

  it("keeps the first week's day by the prayer's address, not by the page under it", () => {
    const reader = read("components/prayers/PrayerRuleReader.tsx");
    expect(reader).toContain("<DayKeptBy done={kept} step={dayStep} href={over?.href} />");
    expect(read("components/onboarding/DayFrame.tsx")).toContain("dayOfPage(day, href ?? pathname, ownEnd)");
    const creed = { steps: [{ key: "creed", href: "/prayers/creed" }], waiting: 0, kept: null } as never;
    expect(dayOfPage(creed, "/prayers/creed", () => true)).not.toBeNull();
    expect(dayOfPage(creed, "/prayers/today", () => true)).toBeNull();
  });

  it("is quoted in the journal, and counted, as itself", () => {
    // The front page, where Today also stands, is no page of the library; the prayer over it is. And its way back is to the prayer.
    expect(isLibraryPlace("/")).toBe(false);
    for (const { href } of PAGES) expect(isLibraryPlace(href), href).toBe(true);
    for (const file of ["components/native/PressToCopy.tsx", "components/analytics/AnalyticsTracker.tsx"]) {
      expect(read(file), file).toContain("const over = usePrayerOver()?.door.href;");
      expect(read(file), file).toContain("const pathname = over ?? page;");
    }
    expect(read("components/native/PressToCopy.tsx")).toContain("heldHref(pathname");
    // And cited by its name: the page's own heading is Today's.
    expect(drawn("its page")).toMatch(/data-prayer-screen="" data-cite="[^"]+"/);
    expect(read("components/prayers/screen/PrayerScreen.tsx")).toContain("data-cite={!over || drawn ? title : undefined}");
  });
});

describe("a line held in the prayer (the checker's find 18, December 28, 2026)", () => {
  const pill = read("components/native/PressToCopy.tsx");

  it("one press closes one thing: the pill, and only then the prayer", () => {
    // Both by the lists where the last thing opened takes the press, as the prayer's own screen does.
    expect(pill).toContain("useAndroidBack(open && PRAYER_SCREEN, close);");
    expect(pill).toContain("useEscape(open && PRAYER_SCREEN, close);");
  });

  it("the finger that goes on has the prayer, and the pill goes; a tap beside it does nothing else", () => {
    expect(pill).toContain('setInPrayer(block.closest("[data-prayer-screen]") !== null);');
    expect(pill.match(/\(inPrayer \? " pointer-events-none" : ""\)/g)).toHaveLength(2);
    expect(pill).toContain("hasDrifted(from, { x: e.touches[0].clientX, y: e.touches[0].clientY })) close();");
    expect(pill).toMatch(/if \(pill\.current\?\.contains\(e\.target as Node\)\) return;\s+e\.preventDefault\(\);\s+e\.stopPropagation\(\);/);
  });

  it("leaves the way back from the journal to the prayer itself, which knows the line (screenHistory.ts)", () => {
    expect(pill).not.toContain("screenHistory");
  });
});

describe("the page's own scroll, which every other reader still uses", () => {
  it("hears the window, and stops", () => {
    const heard: [string, unknown, unknown][] = [];
    const gone: [string, unknown][] = [];
    vi.stubGlobal("window", {
      addEventListener: (type: string, fn: unknown, how: unknown) => void heard.push([type, fn, how]),
      removeEventListener: (type: string, fn: unknown) => void gone.push([type, fn]),
    });
    const hear = () => {};
    const quiet = PAGE_SCROLL.onScroll(hear);
    expect(heard).toEqual([["scroll", hear, { passive: true }]]);
    quiet();
    expect(gone).toEqual([["scroll", hear]]);
    vi.unstubAllGlobals();
  });
});

describe("the finger", () => {
  it("is timed by when it moved, never by when the app heard it", () => {
    const move = read("components/prayers/screen/useScreenMove.ts");
    expect(move).not.toContain("performance.now()");
    expect(move.match(/e\.timeStamp/g)?.length).toBeGreaterThanOrEqual(3);
  });
});
