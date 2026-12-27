// The two bars at a phone's larger letters (lib/ui/phoneLetters.ts). Android multiplies every size of letters, one a
// script sets too. No browser here: React's hooks are run by hand, and a word is as wide as its size makes it.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

const at = vi.hoisted(() => ({ refs: [] as unknown[] }));

vi.mock("react", async (original) => ({
  ...(await original<typeof import("react")>()),
  useState: (first: unknown) => [typeof first === "function" ? (first as () => unknown)() : first, () => {}],
  useSyncExternalStore: (_: unknown, get: () => unknown) => get(),
  useEffect: () => {},
  useLayoutEffect: (run: () => void) => void run(),
  useRef: (first: unknown) => ({ current: at.refs.length ? at.refs.shift() : first }),
}));
vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.mock("next/link", () => ({ default: () => null }));
vi.mock("@/components/i18n/MessagesProvider", () => ({ useTranslate: () => ({ t: (k: string) => k }) }));
vi.mock("@/components/nav/MobilePremiumButton", () => ({ MobilePremiumButton: () => null }));
vi.mock("@/components/nav/NotificationsButton", () => ({ NotificationsButton: () => null }));
vi.mock("@/components/community/NotificationsInbox", () => ({ NotificationsBadge: () => null }));
vi.mock("@/components/streak/TopBarStreak", () => ({ TopBarStreak: () => null }));
vi.mock("@/components/search/SearchTrigger", () => ({ SearchTrigger: () => null }));
vi.mock("@/components/faq/SectionInfo", () => ({ SectionInfo: () => null }));
vi.mock("@/lib/entitlements/usePremiumTier", () => ({ usePremiumTier: () => null }));
vi.mock("@/lib/bible/lastRead", () => ({ useBibleTabHref: () => "/bible", alreadyAtPlace: () => false }));
vi.mock("@/lib/ui/overlay", () => ({ useOverlayOpen: () => false }));
vi.mock("@/lib/ui/scrollAway", () => ({ useBarsAway: () => false }));

import { MobileHeader } from "@/components/mobile/MobileHeader";
import { MobileTabBar } from "@/components/nav/MobileTabBar";
import { useNameFits } from "@/components/profile/nameFits";
import { sayPhoneLetters } from "../phoneLetters";
import { TAB_LABEL_GAP_PX, TAB_LABEL_MAX_PX, TAB_LABEL_MIN_PX, fitTabRow } from "../tabLabelFit";
import { TITLE_MAX_PX, TITLE_MIN_PX, fitTitle } from "../titleFit";

let phone = 1;
type Drawn = { style: Record<string, string>; own: () => string };
/** A size as the phone draws it. */
const drawn = (e: Drawn) => (parseFloat(e.style.fontSize || e.own()) || 0) * phone;

beforeEach(() => {
  phone = 1;
  at.refs = [];
  vi.stubGlobal("getComputedStyle", (e: Drawn) => ({ fontSize: `${drawn(e)}px` }));
  vi.stubGlobal("window", new EventTarget());
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("document", {
    createRange: () => {
      let of: { width: () => number };
      return { selectNodeContents: (e: { width: () => number }) => void (of = e), getBoundingClientRect: () => ({ width: of.width() }) };
    },
  });
});

/** The bar's title, `wide` px at 19px, in `room` px: the size written on it, and as drawn. Whole pixels are the browser's. */
function title(wide: number, room: number) {
  const h1 = {
    style: { fontSize: "" } as Record<string, string>,
    own: () => `${TITLE_MAX_PX}`,
    clientWidth: Math.round(room),
    width: () => (wide * drawn(h1)) / TITLE_MAX_PX,
    get scrollWidth() { return Math.max(Math.round(room), Math.round(h1.width())); },
    getBoundingClientRect: () => ({ width: room }),
  };
  at.refs = [h1];
  MobileHeader({ title: "A word" });
  const now = () => ({ set: h1.style.fontSize, size: drawn(h1), whole: (wide * drawn(h1)) / TITLE_MAX_PX <= room + 1e-9 });
  return { ...now(), now };
}

describe("a title that even its smallest leaves cut", () => {
  /** A title `wide` px at 19px, in `room` px beside the flame, which takes 60. */
  const bar = (wide: number, room: number, info?: "prayers") => {
    const on = new Set<string>();
    const row = { setAttribute: (n: string) => void on.add(n), removeAttribute: (n: string) => void on.delete(n) };
    const left = () => room + (on.has("data-streak-aside") ? 60 : 0);
    const h1 = {
      style: { fontSize: "" } as Record<string, string>,
      own: () => `${TITLE_MAX_PX}`,
      get clientWidth() { return Math.round(left()); },
      width: () => (wide * drawn(h1)) / TITLE_MAX_PX,
      get scrollWidth() { return Math.max(Math.round(left()), Math.round(h1.width())); },
      getBoundingClientRect: () => ({ width: left() }),
    };
    at.refs = [h1, row];
    MobileHeader({ title: "A word", info });
    return () => ({ aside: on.has("data-streak-aside"), whole: h1.width() <= left() + 1e-9, size: drawn(h1) });
  };

  it("has the flame step aside, on a tab with the round i, and is whole", () => {
    expect(bar(67.4, 44.81, "prayers")()).toEqual({ aside: true, whole: true, size: TITLE_MAX_PX });
    expect(bar(98.3, 44.81, "prayers")()).toEqual({ aside: true, whole: true, size: TITLE_MAX_PX });
  });

  it("leaves the flame where the title fits, smaller or not, and on the tabs without the i", () => {
    expect(bar(67.4, 70, "prayers")()).toEqual({ aside: false, whole: true, size: TITLE_MAX_PX });
    expect(bar(67.4, 50, "prayers")().aside).toBe(false);
    expect(bar(67.4, 44.81)().aside).toBe(false);
  });

  it("follows a phone's letters there and back", () => {
    const now = bar(67.4, 50, "prayers");
    phone = 1.5;
    sayPhoneLetters();
    expect(now().whole).toBe(true);
    phone = 1;
    sayPhoneLetters();
    expect(now().aside).toBe(false);
  });
});

/** The five tabs' words, each as wide as given at 12px, on a phone `width` wide. */
function tabs(widths: number[], width: number) {
  const cell = (width - 24 - 18 - 16) / 5;
  const row = { cell, pitch: cell + 4, edge: 8 };
  const props: Record<string, string> = {};
  const list = {
    style: { fontSize: "", setProperty: (k: string, v: string) => void (props[k] = v) } as unknown as Record<string, string>,
    own: () => "17",
    parentElement: { getBoundingClientRect: () => ({ left: 12, right: width - 12 }) },
    querySelectorAll: () => labels,
  };
  const labels = widths.map((w, i) => {
    const left = 21 + i * row.pitch;
    const label = { style: {} as Record<string, string>, own: () => props["--tab-label-size"] ?? `${TAB_LABEL_MAX_PX}`, width: () => (w * drawn(label)) / TAB_LABEL_MAX_PX, scrollWidth: 0, parentElement: { getBoundingClientRect: () => ({ left, right: left + cell, width: cell }) } };
    return label;
  });
  at.refs = [list];
  MobileTabBar();
  const now = () => ({ row, set: props["--tab-label-size"], caps: labels.map((l) => l.style.maxWidth), size: drawn(labels[0]), widths: labels.map((l) => l.width()), left: list.style.fontSize });
  return { ...now(), now };
}

const ROWS = [[35, 28, 50, 43, 21], [42.8, 38.6, 68.9, 62.6, 31.3], [35.7, 31.7, 67.4, 56.2, 23.5], [66.4, 28.6, 56.2, 39.8, 28.6]];

describe("the top bar's title", () => {
  it("is set at normal letters as it always was, to the last digit, wherever it was whole", () => {
    let healed = 0;
    for (let wide = 30; wide < 160; wide += 0.3) for (const room of [44.81, 68.58, 90.58, 102.19, 125.4]) {
      const was = fitTitle(Math.max(Math.round(room), Math.round(wide)), Math.round(room));
      const cut = (wide * was) / TITLE_MAX_PX > room;
      const got = title(wide, room);
      if (!cut || was === TITLE_MIN_PX) expect(got.set).toBe(was < TITLE_MAX_PX ? `${was}px` : "");
      else if (got.size > TITLE_MIN_PX) expect([got.whole, ++healed > 0]).toEqual([true, true]);
    }
    expect(healed).toBeGreaterThan(0);
  });

  it("is whole where a fraction of a pixel cut it: Prayers in Arabic at 390 and in Filipino at 412", () => {
    for (const [wide, room] of [[68.95, 68.58], [97.12, 90.58]]) expect(title(wide, room).whole).toBe(true);
  });

  it.each([1.15, 1.3])("at letters times %s is whole wherever the smallest size lets it be", (times) => {
    phone = times;
    for (let wide = 30; wide < 160; wide += 0.7) for (const room of [37.09, 60.27, 82.52, 94.47, 121.8]) {
      const { size, whole } = title(wide, room);
      expect(size).toBeLessThanOrEqual(TITLE_MAX_PX * times + 1e-9);
      expect(size).toBeGreaterThanOrEqual(TITLE_MIN_PX - 1e-9);
      if ((wide * TITLE_MIN_PX) / TITLE_MAX_PX < room - 0.5) expect(whole, `${wide} in ${room}: ${size}`).toBe(true);
    }
  });
});

describe("the tab bar's words", () => {
  it("are set at normal letters as they always were, to the last digit, with room for the lit word", () => {
    for (const widths of ROWS) for (const width of [360, 390, 412]) {
      const got = tabs(widths, width);
      const was = fitTabRow({ naturals: widths.map((w) => (w * TAB_LABEL_MAX_PX) / TAB_LABEL_MAX_PX + 0.5), ...got.row });
      expect(got.set).toBe(`${was.size}px`);
      expect(got.caps).toEqual(was.maxWidths.map((w) => `${w + TAB_LABEL_GAP_PX / 2}px`));
      expect(got.left).toBe("");
    }
  });

  it.each([1.15, 1.3])("at letters times %s stand whole and apart", (times) => {
    phone = times;
    for (const widths of ROWS) for (const width of [360, 390, 412]) {
      const { row, size, widths: w, caps } = tabs(widths, width);
      expect(size).toBeLessThanOrEqual(TAB_LABEL_MAX_PX * times + 1e-9);
      expect(size).toBeGreaterThanOrEqual(TAB_LABEL_MIN_PX - 1e-9);
      if (size < TAB_LABEL_MIN_PX + 0.01) continue; // As small as it goes: the caps hold it, as before.
      // Lit, a word is up to 2 px wider than it was measured.
      w.forEach((x, i) => expect(x + 2, `${widths[i]} at ${width}`).toBeLessThanOrEqual(parseFloat(caps[i])));
      for (let i = 1; i < w.length; i++) expect(row.pitch - w[i] / 2 - w[i - 1] / 2).toBeGreaterThanOrEqual(TAB_LABEL_GAP_PX - 1e-9);
    }
  });
});

describe("a size changed in an iPhone's Settings while the app waits", () => {
  const change = (times: number) => {
    phone = times;
    sayPhoneLetters();
  };

  it("reaches the title, and the tab bar, there and back", () => {
    const top = title(78, 102.19);
    const bar = tabs(ROWS[1], 390);
    const before = [top.now().set, bar.now().set];
    change(1.5);
    expect(top.now().whole).toBe(true);
    const { widths, caps } = bar.now();
    widths.forEach((w, i) => expect(w + 2).toBeLessThanOrEqual(parseFloat(caps[i])));
    change(1);
    expect([top.now().set, bar.now().set]).toEqual(before);
  });

  it("reaches the long name on Profile, there and back", () => {
    const box = (width: number) => ({ clientWidth: Math.round(width), getBoundingClientRect: () => ({ width }), dataset: {} });
    const word = { style: { fontSize: "", width: "" } as Record<string, string>, own: () => "30", get offsetWidth() { return Math.round((140 * drawn(word)) / 30); } };
    at.refs = [box(326.55), box(145.55), word];
    useNameFits("Catherine", false, true);
    expect(word.style.fontSize).toBe("");
    change(1.5);
    expect(word.offsetWidth).toBeLessThanOrEqual(145);
    change(1);
    expect(word.style.fontSize).toBe("");
  });

  it("reaches the kept shelf by itself, which has no number of its own beside the page's", () => {
    const shelf = readFileSync(join(process.cwd(), "components/you/KeptShelf.tsx"), "utf8");
    expect(shelf).toContain("h-[calc(130px*var(--letters,1))]");
    // Only the website's shelf reads one for itself: the page there has none.
    expect(shelf).toContain("ref={IS_STATIC_EXPORT ? undefined : readLetters}");
  });
});
