// The reading place (1.8): what a page takes the reader to stands in the
// middle of what they can see, clear of the bars at the top and the foot.
//
// The owner, on build 81, with a photo of Colossians 4 read aloud whose verse
// 7, the one being read, sat low, just over the chapter pill, the mini player
// and the tab bar: "make it a standard so that it goes to the middle of the
// user's screen rather than popping up too high or too low". The measuring
// and the arithmetic are in ../readingPlace.ts.
//
// The screen these tests stand on is a 412 x 915 phone in the apps with the
// status bar and the home indicator 24px each, read aloud playing in the
// Bible: the round buttons' row under the status bar (24 to 76), and at the
// foot the tab bar (805 to 891), the mini player above it (749 to 805) and
// the chapter pill with its running line above that (681 to 737), as
// app/globals.css stands them.

import fs from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

const motion = vi.hoisted(() => ({ reduce: false }));
vi.mock("../motion", () => ({ prefersReducedMotion: () => motion.reduce }));

import {
  GLIDE_SCREENS,
  HAIR_PX,
  HAND_EVENTS,
  HOLD_MS,
  KEPT_AT,
  LIT_AT,
  MIN_BAND_PX,
  READING_PLACE,
  SCREEN_EDGE_ATTR,
  bandOf,
  beyondGlide,
  blockAt,
  gliding,
  goToReadingPlace,
  heldPlace,
  holdAtReadingPlace,
  inReadingZone,
  placeIn,
  readScreen,
  screenScroll,
  shiftToReadingPlace,
  spanOf,
  visibleBand,
  type Screen,
  type Span,
} from "../readingPlace";

const PHONE = 915;
const INSETS: Span = { top: 24, bottom: 24 };
const PLATES: Span = { top: 24, bottom: 76 };
const TAB_BAR: Span = { top: 805, bottom: 891 };
const MINI_PLAYER: Span = { top: 749, bottom: 805 };
const PILL: Span = { top: 681, bottom: 737 };

const BIBLE: Screen = {
  height: PHONE,
  insets: INSETS,
  edges: { top: [PLATES], bottom: [TAB_BAR, MINI_PLAYER, PILL] },
  cssFoot: 0,
};
/** Between the round buttons and the pill. */
const BAND: Span = { top: 76, bottom: 681 };

/** Where a block stands once the page has moved by `shift`. */
const moved = (block: Span, shift: number): Span => ({ top: block.top - shift, bottom: block.bottom - shift });
const middle = (s: Span) => (s.top + s.bottom) / 2;

describe("the band: what the reader can see the page through", () => {
  it("runs from under the bars at the top to over the highest piece at the foot", () => {
    expect(bandOf(BIBLE)).toEqual(BAND);
    // The order the pieces come in says nothing.
    expect(bandOf({ ...BIBLE, edges: { top: [PLATES], bottom: [PILL, TAB_BAR, MINI_PLAYER] } })).toEqual(BAND);
  });

  it("frees the room of the bars that have stepped away", () => {
    // Reading on in the Bible: the round buttons, the pill and the tab bar
    // have gone, and the mini player has come down to the foot. The status
    // bar still counts.
    const away = bandOf({ ...BIBLE, edges: { top: [], bottom: [{ top: 829, bottom: 885 }] } });
    expect(away).toEqual({ top: 24, bottom: 829 });
  });

  it("never runs past the phone's own edges, with nothing over the page", () => {
    expect(bandOf({ ...BIBLE, edges: { top: [], bottom: [] } })).toEqual({ top: 24, bottom: PHONE - 24 });
  });

  it("counts a piece only at its own edge, and only on screen", () => {
    const odd = bandOf({
      ...BIBLE,
      edges: {
        // A bar gone up off the screen, and one marked "top" in the lower half.
        top: [PLATES, { top: -60, bottom: -12 }, { top: 600, bottom: 650 }],
        // One marked "bottom" in the upper half, and one below the screen.
        bottom: [PILL, { top: 10, bottom: 60 }, { top: 930, bottom: 990 }],
      },
    });
    expect(odd).toEqual(BAND);
  });

  it("is read from the CSS variables on a page that marks nothing", () => {
    // The tab bar (86px) and the mini player (56px) by --tab-bar-h and
    // --now-playing-h, over the home indicator; the status bar at the top.
    expect(bandOf({ height: PHONE, insets: INSETS, edges: null, cssFoot: 86 + 56 })).toEqual({ top: 24, bottom: PHONE - 24 - 142 });
    // And no variables at all: the screen between the phone's edges.
    expect(bandOf({ height: PHONE, insets: INSETS, edges: null, cssFoot: 0 })).toEqual({ top: 24, bottom: PHONE - 24 });
  });

  it("is the screen between the phone's edges when the bars leave almost nothing", () => {
    // A phone on its side, 360px tall, with every bar up.
    const side = bandOf({
      height: 360,
      insets: { top: 0, bottom: 0 },
      edges: { top: [{ top: 0, bottom: 120 }], bottom: [{ top: 200, bottom: 360 }] },
      cssFoot: 0,
    });
    expect(200 - 120).toBeLessThan(MIN_BAND_PX);
    expect(side).toEqual({ top: 0, bottom: 360 });
  });

  it("puts the reading place two fifths of the way down it", () => {
    expect(READING_PLACE).toBe(0.4);
    expect(placeIn(BAND)).toBeCloseTo(76 + 0.4 * 605);
    expect(placeIn(BAND, 0.5)).toBeCloseTo(middle(BAND));
  });
});

describe("going to a place", () => {
  it("centres a short block, a verse of a few lines, in the band", () => {
    // A verse just over the pill, as in the owner's photo.
    const verse: Span = { top: 600, bottom: 672 };
    const shift = shiftToReadingPlace(BAND, verse);
    expect(middle(moved(verse, shift))).toBeCloseTo(middle(BAND));
    // Up the page; and a verse under the round buttons comes down.
    expect(shift).toBeGreaterThan(0);
    const high: Span = { top: 40, bottom: 100 };
    expect(middle(moved(high, shiftToReadingPlace(BAND, high)))).toBeCloseTo(middle(BAND));
  });

  it("stands a taller block's top at the reading place, a hair above it", () => {
    // Over a fifth of the band and no more than the room under the place.
    const range: Span = { top: 500, bottom: 760 };
    const at = moved(range, shiftToReadingPlace(BAND, range));
    expect(at.top).toBeCloseTo(placeIn(BAND) - HAIR_PX);
    expect(at.bottom).toBeLessThanOrEqual(BAND.bottom);
  });

  it("starts a block too tall for the room under the reading place a tenth of the way down", () => {
    const long: Span = { top: 300, bottom: 820 };
    const at = moved(long, shiftToReadingPlace(BAND, long));
    expect(at.top).toBeCloseTo(BAND.top + 0.1 * 605);
  });

  it("stands a line's top over the band's middle when asked, short or tall, where the prayer pages light it (build 97 note 1)", () => {
    // A prayer's first line (Begin, Your rule today): where the scroll lights
    // the line, so the line landed on is the one lit. His words: "it should
    // glow the quite in the middle of the users screen". It stood two fifths
    // down until build 97.
    expect(LIT_AT).toBe(KEPT_AT);
    expect(LIT_AT).toBe(0.5);
    for (const line of [
      { top: 700, bottom: 736 },
      { top: 700, bottom: 820 },
      { top: 700, bottom: 1400 },
    ] satisfies Span[]) {
      const at = moved(line, shiftToReadingPlace(BAND, line, "top"));
      expect(at.top).toBeCloseTo(middle(BAND) - HAIR_PX);
      expect(at.top).toBeLessThan(middle(BAND));
      expect(at.top).toBeGreaterThan(placeIn(BAND));
    }
    // The other ways of going somewhere keep the reading place, two fifths down.
    const verse: Span = { top: 700, bottom: 900 };
    expect(moved(verse, shiftToReadingPlace(BAND, verse)).top).toBeCloseTo(placeIn(BAND) - HAIR_PX);
  });
});

describe("read aloud's middle", () => {
  it("moves the verse being read once it sinks toward the pill, which the window's 72% did not", () => {
    // Just over the pill. The old rule kept a verse between 90px and 72% of
    // the window, and left this one there.
    const verse: Span = { top: 585, bottom: 655 };
    expect(verse.top >= 90 && verse.bottom <= PHONE * 0.72).toBe(true);
    expect(inReadingZone(BAND, verse)).toBe(false);
    // Moved to the reading place, it is in the middle and stays a while.
    expect(inReadingZone(BAND, moved(verse, shiftToReadingPlace(BAND, verse)))).toBe(true);
  });

  it("sets it higher than the window's middle, which the bars at the foot pull down", () => {
    // The old rule centred it in the window, 457.5px down this phone: 79px
    // under the middle of what can be seen.
    expect(PHONE / 2 - middle(BAND)).toBeCloseTo(79);
  });

  it("moves it when it rises under the round buttons, and leaves it alone in the middle", () => {
    expect(inReadingZone(BAND, { top: 110, bottom: 180 })).toBe(false);
    expect(inReadingZone(BAND, { top: 260, bottom: 340 })).toBe(true);
    // Down to seven tenths of the band, and no further.
    expect(inReadingZone(BAND, { top: 400, bottom: 76 + 0.7 * 605 })).toBe(true);
    expect(inReadingZone(BAND, { top: 400, bottom: 76 + 0.7 * 605 + 1 })).toBe(false);
  });
});

describe("reading back where the reader is (note 68)", () => {
  // A chapter's verses down the page: each one's height, with 8px between.
  // Short ones of a line or two, a long one, and a very long one.
  const HEIGHTS = [72, 36, 108, 72, 180, 36, 72, 400, 108, 72, 36, 144, 72, 72, 36, 108, 72, 36, 72, 72];
  const GAP = 8;
  /** The verses' spans with the page at its top, from 900px down. */
  const SPANS: Span[] = [];
  for (let i = 0, y = 900; i < HEIGHTS.length; i++) {
    SPANS.push({ top: y, bottom: y + HEIGHTS[i] });
    y += HEIGHTS[i] + GAP;
  }
  /** Which verse is over the line a place is read at, the page moved by `shift`. */
  const at = (shift: number) => blockAt(SPANS.length, (i) => SPANS[i].top - shift, placeIn(BAND, KEPT_AT));

  it("reads the middle of the band", () => {
    expect(KEPT_AT).toBe(0.5);
  });

  it("takes the last block whose top is at or above the line, and the first above them all", () => {
    const tops = [100, 200, 300, 400];
    const top = (i: number) => tops[i];
    expect(blockAt(4, top, 250)).toBe(1);
    expect(blockAt(4, top, 300)).toBe(2);
    expect(blockAt(4, top, 99)).toBe(0);
    expect(blockAt(4, top, 5000)).toBe(3);
    expect(blockAt(1, top, 0)).toBe(0);
  });

  it("asks for as few tops as a halving search needs", () => {
    const asked: number[] = [];
    const tops = Array.from({ length: 176 }, (_, i) => i * 50);
    blockAt(tops.length, (i) => (asked.push(i), tops[i]), 4321);
    expect(asked.length).toBeLessThanOrEqual(8);
  });

  it("reads every verse a landing sets back as that verse, short, longer or very long: a return never walks", () => {
    for (let v = 0; v < SPANS.length; v++) {
      const shift = shiftToReadingPlace(BAND, SPANS[v]);
      expect(at(shift), `verse ${v + 1} (${HEIGHTS[v]}px)`).toBe(v);
    }
  });

  it("lands on verse 16 and keeps 16, where the topmost verse on the screen said 13", () => {
    const v16 = 15;
    const shift = shiftToReadingPlace(BAND, SPANS[v16]);
    expect(at(shift)).toBe(v16);
    // Build 85's rule: the topmost verse whose top had gone under the bar.
    const topmost = blockAt(SPANS.length, (i) => SPANS[i].top - shift, BAND.top + 4);
    expect(topmost).toBeLessThan(v16);
  });
});

describe("a block made of several", () => {
  it("is the span around them all, and nothing when nothing is drawn", () => {
    expect(spanOf([{ top: 500, bottom: 540 }, { top: 520, bottom: 610 }, { top: 480, bottom: 500 }])).toEqual({ top: 480, bottom: 610 });
    expect(spanOf([{ top: 500, bottom: 540 }, { top: 0, bottom: 0 }])).toEqual({ top: 500, bottom: 540 });
    expect(spanOf([])).toBeNull();
    expect(spanOf([{ top: 0, bottom: 0 }])).toBeNull();
  });
});

// The measuring, on a stubbed window and document: what is on screen of the
// marked pieces, and the scroll that follows.

type Piece = { edge: "top" | "bottom"; rect: Span; visibility?: string; opacity?: string };

function stubScreen({
  width = 412,
  marked = [] as Piece[],
  vars = {} as Record<string, string>,
  scrollY = 2000,
  scrollHeight = 8000,
} = {}) {
  const scrolls: ScrollToOptions[] = [];
  const probe = { style: { cssText: "" }, setAttribute: () => {}, remove: () => {} };
  const root = { scrollHeight };
  const els = marked.map((m) => ({
    getAttribute: (name: string) => (name === SCREEN_EDGE_ATTR ? m.edge : null),
    getBoundingClientRect: () => ({ top: m.rect.top, bottom: m.rect.bottom, width: 412, height: m.rect.bottom - m.rect.top }),
    style: { visibility: m.visibility ?? "visible", opacity: m.opacity ?? "1" },
  }));
  vi.stubGlobal("window", {
    innerHeight: PHONE,
    innerWidth: width,
    scrollY,
    getComputedStyle: (el: unknown) => {
      if (el === probe) return { paddingTop: `${INSETS.top}px`, paddingBottom: `${INSETS.bottom}px` };
      if (el === root) return { getPropertyValue: (name: string) => vars[name] ?? "" };
      return (el as (typeof els)[number]).style;
    },
    scrollTo: (to: ScrollToOptions) => {
      scrolls.push(to);
    },
  });
  vi.stubGlobal("document", {
    querySelectorAll: (selector: string) => (selector === `[${SCREEN_EDGE_ATTR}]` ? els : []),
    createElement: () => probe,
    body: { appendChild: () => {} },
    documentElement: root,
  });
  return { scrolls };
}

/** An element of the page whose box stands at `rect`. */
const block = (rect: Span) => ({ getBoundingClientRect: () => ({ ...rect, width: 380, height: rect.bottom - rect.top }) }) as unknown as Element;

afterEach(() => {
  vi.unstubAllGlobals();
  motion.reduce = false;
});

const bible: Piece[] = [
  { edge: "top", rect: PLATES },
  { edge: "bottom", rect: TAB_BAR },
  { edge: "bottom", rect: MINI_PLAYER },
  { edge: "bottom", rect: PILL },
];

describe("measuring the screen", () => {
  it("measures the marked pieces on screen, with the phone's edges", () => {
    stubScreen({ width: 401, marked: bible });
    expect(readScreen()).toEqual(BIBLE);
    expect(visibleBand()).toEqual(BAND);
  });

  it("leaves out a piece faded or stepped away, and one not drawn", () => {
    stubScreen({
      width: 402,
      marked: [
        { edge: "top", rect: PLATES, visibility: "hidden" },
        { edge: "bottom", rect: TAB_BAR, opacity: "0" },
        { edge: "bottom", rect: { top: 0, bottom: 0 } },
        { edge: "bottom", rect: MINI_PLAYER },
      ],
    });
    expect(visibleBand()).toEqual({ top: 24, bottom: MINI_PLAYER.top });
  });

  it("reads the CSS variables when the page marks nothing", () => {
    stubScreen({ width: 403, vars: { "--tab-bar-h": "86px", "--now-playing-h": "56px", "--readings-flow-h": "" } });
    expect(readScreen().edges).toBeNull();
    expect(visibleBand()).toEqual({ top: 24, bottom: PHONE - 24 - 86 - 56 });
  });

  it("scrolls a short verse to the band's middle, smoothly with motion on", () => {
    const { scrolls } = stubScreen({ width: 404, marked: bible });
    const verse: Span = { top: 600, bottom: 672 };
    const to = goToReadingPlace(block(verse));
    expect(scrolls).toHaveLength(1);
    expect(scrolls[0].behavior).toBe("smooth");
    expect(to).toBeCloseTo(2000 + middle(verse) - middle(BAND));
  });

  it("goes at once with Purify's motion setting off, or when asked to", () => {
    motion.reduce = true;
    const { scrolls } = stubScreen({ width: 405, marked: bible });
    goToReadingPlace(block({ top: 600, bottom: 672 }));
    motion.reduce = false;
    goToReadingPlace(block({ top: 600, bottom: 672 }), { smooth: false });
    expect(scrolls.map((s) => s.behavior)).toEqual(["auto", "auto"]);
  });

  it("sets several together, and stops at the page's ends", () => {
    const { scrolls } = stubScreen({ width: 406, marked: bible, scrollY: 100, scrollHeight: 1200 });
    // A range of verses running down past the foot: its top at the reading
    // place, which the page's end does not let it reach.
    goToReadingPlace([block({ top: 700, bottom: 760 }), block({ top: 760, bottom: 900 })]);
    expect(scrolls[0].top).toBe(1200 - PHONE);
    // One under the round buttons at the top of the page: the page's top.
    goToReadingPlace(block({ top: 30, bottom: 60 }));
    expect(scrolls[1].top).toBe(0);
    expect(goToReadingPlace([])).toBeNull();
  });
});

// A screen that stands over the page and scrolls inside itself (2.1, his note 83: the prayer in a screen of its own).
describe("a screen over the page", () => {
  const HEIGHT = 900;
  const own = (height: number): Span => ({ top: height * 0.22, bottom: height * 0.77 });

  /** A screen drawn `down` px from its place (it is moving), scrolled to `y`, holding `tall` px of words. */
  function screen({ y = 0, down = 0, tall = 5000 } = {}) {
    const asked: ScrollToOptions[] = [];
    const heard: string[] = [];
    const el = {
      scrollTop: y,
      clientHeight: HEIGHT,
      scrollHeight: tall,
      getBoundingClientRect: () => ({ top: down, bottom: down + HEIGHT, width: 434, height: HEIGHT }),
      scrollTo: (to: ScrollToOptions) => asked.push(to),
      addEventListener: (type: string) => heard.push(`+${type}`),
      removeEventListener: (type: string) => heard.push(`-${type}`),
    };
    return { asked, heard, scroll: screenScroll(el as unknown as HTMLElement, own) };
  }

  it("sets a line over its own band's middle, and never moves the page under it", () => {
    const { scrolls } = stubScreen({ width: 407, marked: bible });
    const { asked, scroll } = screen({ y: 300 });
    const to = goToReadingPlace(block({ top: 800, bottom: 830 }), { align: "top", scroll });
    expect(to).toBeCloseTo(300 + 800 - (HEIGHT * (0.22 + 0.55 * LIT_AT) - HAIR_PX));
    expect(asked).toEqual([{ top: to, behavior: "smooth" }]);
    expect(scrolls).toEqual([]);
  });

  it("reads the same while it is still rising, since it is measured from its own top", () => {
    stubScreen({ width: 408, marked: bible });
    const still = screen({ y: 300 });
    const rising = screen({ y: 300, down: 240 });
    expect(rising.scroll.spanOf(block({ top: 1040, bottom: 1070 }))).toEqual(still.scroll.spanOf(block({ top: 800, bottom: 830 })));
    expect(rising.scroll.band()).toEqual(own(HEIGHT));
  });

  it("stops at its own ends, and is still gliding until its own scroll has come there", () => {
    stubScreen({ width: 409, marked: bible });
    const { asked, scroll } = screen({ y: 4000, tall: 5000 });
    expect(scroll.foot()).toBe(4100);
    expect(goToReadingPlace(block({ top: 890, bottom: 895 }), { align: "top", scroll })).toBe(4100);
    expect(asked[0].top).toBe(4100);
    expect(gliding()).toBe(true);
    goToReadingPlace(block({ top: 890, bottom: 895 }), { align: "top", scroll, smooth: false });
    expect(gliding()).toBe(false);
  });

  it("hears its own scroll and lets it go", () => {
    const { heard, scroll } = screen();
    scroll.onScroll(() => {})();
    expect(heard).toEqual(["+scroll", "-scroll"]);
  });
});

// The places that take the reader somewhere go to the reading place, and the
// bars they keep clear of are marked.

const ROOT = process.cwd();
const code = (rel: string) =>
  fs
    .readFileSync(path.join(ROOT, rel), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:])\/\/.*$/gm, "$1")
    .replace(/\{\s*\}/g, "");

describe("the places that go somewhere", () => {
  const SITES = {
    "components/bible/ReadAloud.tsx": /goToReadingPlace\(el, \{ band \}\)/,
    "components/bible/VerseFocusFlash.tsx": /goToReadingPlace\(flashed\)/,
    "components/prayers/PrayerRuleReader.tsx": /goToPrayer\(first\.id\)/,
    "components/prayers/mine/MyRuleReader.tsx": /goToPrayer\(id, \{ smooth: false \}\)/,
    "components/prayers/service/useLitLine.ts": /goToReadingPlace\(step\.querySelector\("\[data-line\]"\) \?\? title \?\? step, \{ smooth, align: "top", scroll \}\)/,
  };

  it("use the shared reading place", () => {
    for (const [file, call] of Object.entries(SITES)) {
      const src = code(file);
      expect(src, file).toMatch(call);
      expect(src, file).toMatch(/from "@\/(lib\/ui\/readingPlace|components\/prayers\/service\/useLitLine)"/);
    }
  });

  it("no longer centre in the window or stand a thing at its top", () => {
    for (const file of Object.keys(SITES)) {
      const src = code(file);
      expect(src, file).not.toMatch(/scrollIntoView\([^)]*block:\s*"(center|start)"/);
      expect(src, file).not.toMatch(/innerHeight \* 0\.72/);
    }
  });

  it("light the line being prayed where Begin stands it, over the band's middle (build 97 note 1)", () => {
    const lit = code("components/prayers/service/useLitLine.ts");
    expect(lit).toContain("const band = scroll.band();");
    expect(lit).toContain("const place = y + placeIn(band, litShare(band.bottom - band.top, left)) + ON_PLACE_PX;");
    expect(lit).not.toMatch(/READING_PLACE|\bconst PLACE\b|view \* \(PLACE/);
  });

  it("follow read aloud within the band's middle, after the reader's hands-off time", () => {
    const follow = code("components/bible/ReadAloud.tsx");
    expect(follow).toMatch(/performance\.now\(\) - lastHand\.current > HANDS_OFF_MS\) \{\s*const band = visibleBand\(\);\s*if \(!inReadingZone\(band, el\.getBoundingClientRect\(\)\)\)/);
  });
});

describe("the bars a place keeps clear of", () => {
  const MARKED: [string, "top" | "bottom", number][] = [
    ["components/mobile/MobileHeader.tsx", "top", 1],
    // The page's bar, and the Bible's row of round buttons.
    ["components/nav/MobileTopBar.tsx", "top", 2],
    ["components/nav/NativeBackBar.tsx", "top", 1],
    ["components/nav/AppNav.tsx", "top", 1],
    ["components/nav/MobileTabBar.tsx", "bottom", 1],
    // The track's bar and the sound's own, one shell since the card draws
    // in to its pill (1.8, r3-05 B): the card, or the pill, is what covers.
    ["components/prayers/NowPlayingBar.tsx", "bottom", 1],
    ["components/bible/MobileChapterPill.tsx", "bottom", 1],
    ["components/flow/FlowBarShell.tsx", "bottom", 1],
    ["components/bible/MobileVerseToolbar.tsx", "bottom", 1],
  ];

  it("are marked at their edge", () => {
    for (const [file, edge, count] of MARKED) {
      const marks = code(file).match(/data-screen-edge="(top|bottom)"/g) ?? [];
      expect(marks, file).toEqual(Array(count).fill(`data-screen-edge="${edge}"`));
    }
  });

  it("are marked on what covers the page, not on a layer around it", () => {
    // The plates' row steps away while the reader reads on; the bar around
    // it keeps the strip over the status bar. The verse's tools stand in a
    // layer over the whole screen; the card is what covers the foot.
    expect(code("components/nav/MobileTopBar.tsx")).toMatch(/<div data-plates-row data-screen-edge="top"/);
    expect(code("components/bible/MobileVerseToolbar.tsx")).toMatch(/data-verse-tools=""\s+data-screen-edge="bottom"/);
  });
});

// Build 90 note 9, the owner on build 90: a saved verse of Matthew 1 opened at
// verse 9 of 25 with his Greek on. The chapter is drawn in English first and
// its Greek is read a moment later and set beside every verse, which about
// doubles the height above the verse landed on: on the export Matthew 5:44
// stood at 5:22, John 3:16 at 3:8. The place gone to is now held while the
// page settles, until the reader's hand moves it.
describe("holding a place while the page settles (build 90 note 9)", () => {
  it("lets go on the reader's hand or when its time is up, keeps still to a hair, and otherwise moves by the rest", () => {
    expect(heldPlace({ elapsedMs: 100, readerMoved: true, shift: 900 })).toBe("let go");
    expect(heldPlace({ elapsedMs: HOLD_MS + 1, readerMoved: false, shift: 900 })).toBe("let go");
    expect(heldPlace({ elapsedMs: 100, readerMoved: false, shift: HAIR_PX })).toBe("still");
    expect(heldPlace({ elapsedMs: 100, readerMoved: false, shift: -HAIR_PX })).toBe("still");
    expect(heldPlace({ elapsedMs: 100, readerMoved: false, shift: 1800 })).toBe(1800);
    expect(heldPlace({ elapsedMs: 100, readerMoved: false, shift: -40 })).toBe(-40);
  });

  /** A stubbed phone with the hold's own needs: the hand's events, a ResizeObserver to report through, frames at once. */
  function stubHold() {
    const { scrolls } = stubScreen({
      width: 407,
      marked: [
        { edge: "top", rect: PLATES },
        { edge: "bottom", rect: TAB_BAR },
        { edge: "bottom", rect: MINI_PLAYER },
        { edge: "bottom", rect: PILL },
      ],
    });
    const hands = new Map<string, () => void>();
    const win = (globalThis as unknown as { window: Record<string, unknown> }).window;
    win.addEventListener = (type: string, fn: () => void) => hands.set(type, fn);
    win.removeEventListener = (type: string) => hands.delete(type);
    const observed: unknown[] = [];
    let report: ((entries: { target: unknown; contentRect: { height: number } }[]) => void) | null = null;
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(cb: typeof report) {
          report = cb;
        }
        observe(el: unknown) {
          observed.push(el);
        }
        disconnect() {
          report = null;
        }
      },
    );
    vi.stubGlobal("requestAnimationFrame", (fn: FrameRequestCallback) => {
      fn(0);
      return 1;
    });
    vi.stubGlobal("cancelAnimationFrame", () => {});
    const body = (globalThis as unknown as { document: { body: unknown } }).document.body;
    const article = { tag: "article" };
    let rect: Span = { top: 330, bottom: 420 };
    const verse = {
      getBoundingClientRect: () => ({ ...rect, width: 380, height: rect.bottom - rect.top }),
      closest: (sel: string) => (sel === "article" ? article : null),
    } as unknown as Element;
    const grow = (height: number) => report?.([{ target: body, contentRect: { height } }, { target: article, contentRect: { height: height - 400 } }]);
    return { scrolls, hands, observed, body, article, verse, grow, sink: (to: Span) => (rect = to) };
  }

  it("watches the page and the chapter that holds the verse, and the reader's hand", () => {
    const { observed, hands, body, article, verse } = stubHold();
    const letGo = holdAtReadingPlace([verse]);
    expect(observed).toEqual([body, article]);
    expect([...hands.keys()].sort()).toEqual([...HAND_EVENTS].sort());
    letGo();
    expect(hands.size).toBe(0);
  });

  it("sets the verse back at the reading place, at once, when the Greek arrives above it", () => {
    const { scrolls, verse, grow, sink } = stubHold();
    const letGo = holdAtReadingPlace([verse]);
    // The first report is the page as it stands: nothing moves.
    grow(8000);
    expect(scrolls).toEqual([]);
    // The Greek: every verse about twice as tall, this one sunk far below.
    sink({ top: 2130, bottom: 2310 });
    grow(15000);
    const shift = shiftToReadingPlace(BAND, { top: 2130, bottom: 2310 });
    expect(scrolls).toEqual([{ top: 2000 + shift, behavior: "auto" }]);
    letGo();
  });

  it("keeps still when the page changes and the verse has not moved", () => {
    const { scrolls, verse, grow, sink } = stubHold();
    // A short verse centred in the band, as a link sets it: nothing to put right.
    const half = 45;
    const centre = placeIn(BAND, 0.5);
    sink({ top: centre - half, bottom: centre + half });
    expect(Math.abs(shiftToReadingPlace(BAND, { top: centre - half, bottom: centre + half }))).toBeLessThanOrEqual(HAIR_PX);
    const letGo = holdAtReadingPlace([verse]);
    grow(8000);
    // A change below the verse leaves it where it stands.
    grow(9000);
    expect(scrolls).toEqual([]);
    letGo();
  });

  it("never moves the page after the reader's first touch", () => {
    const { scrolls, hands, verse, grow, sink } = stubHold();
    holdAtReadingPlace([verse]);
    grow(8000);
    hands.get("touchstart")?.();
    expect(hands.size).toBe(0);
    sink({ top: 2130, bottom: 2310 });
    grow(15000);
    expect(scrolls).toEqual([]);
  });

  it("is what a link to a verse does once it has landed, and is let go when the page goes", () => {
    const flash = code("components/bible/VerseFocusFlash.tsx");
    expect(flash).toMatch(/goToReadingPlace\(flashed\);\s*letGo\?\.\(\);\s*letGo = holdAtReadingPlace\(flashed\);/);
    expect(flash).toMatch(/return \(\) => \{[\s\S]*letGo\?\.\(\);[\s\S]*\};/);
  });
});

describe("a place too far to glide to (Updates 38)", () => {
  // Morals on Job, opened at Book 5's paragraph 131, glided through some two
  // hours of text in about a second, and the screen stood empty for 265 to
  // 415ms of it: no raster keeps up. Past two screens a place is reached as a
  // pager's Next is (components/saints/useWorkPlace.ts, useLanding).
  it("is more than two screens from the screen, above it or below it", () => {
    vi.stubGlobal("window", { innerHeight: PHONE });
    expect(GLIDE_SCREENS).toBe(2);
    expect(beyondGlide(block({ top: 2 * PHONE + 1, bottom: 2 * PHONE + 200 }))).toBe(true);
    expect(beyondGlide(block({ top: -2 * PHONE - 1, bottom: -2 * PHONE + 200 }))).toBe(true);
    expect(beyondGlide(block({ top: 2 * PHONE, bottom: 2 * PHONE + 200 }))).toBe(false);
    expect(beyondGlide(block({ top: 400, bottom: 600 }))).toBe(false);
  });
});
