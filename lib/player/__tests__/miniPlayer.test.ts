// The mini player steps aside (1.8, the owner's pick B of r3-05, "the small
// pill"; his note 4 on build 80: "make it so that when you scroll or you
// start doing other stuff, it kind of minimizes, but it's still there"). The
// cover is a disc in a ring that is how far it has played, lit white while it
// plays and grey while it waits; on a scroll down the card draws in to a pill
// over the tabs with the disc, the name and Play, and it comes back on a
// scroll up and at the top of every page (lib/ui/__tests__/scrollAway.test.ts
// holds that rule, footRoom.test.ts the room each page keeps for it).
//
// What a reader would notice if this broke: a pill with no way to pause, or
// with one that opens Now Playing instead; the ring lit while paused or grey
// while playing; two players at once, or a hidden one a finger or a key can
// still reach; the drawing in played to a reader who asked for no motion.
//
// The bar is rendered to static markup with the player's stores stood in:
// there is no DOM here, and outside a MessagesProvider every string is its
// own key, which is enough to tell which one is used.

import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  audio: {
    src: "https://purifyapp.net/audio/read/luke-1.mp3" as string | null,
    title: "Luke 1" as string | null,
    artist: "St Luke the Evangelist" as string | null,
    art: "https://purifyapp.net/covers/luke.v1.jpg" as string | null,
    artFallback: null as string | null,
    playing: false,
    currentTime: 30,
    duration: 120,
  },
  sound: null as string | null,
  /** The recordings the page on the screen plays with its own player (lib/player/pagePlayer.ts). */
  own: [] as string[],
}));

vi.mock("@/lib/prayers/persistentAudioStore", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/prayers/persistentAudioStore")>()),
  usePersistentAudio: () => state.audio,
}));
vi.mock("@/lib/player/sheet", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/player/sheet")>()),
  useNowPlayingSheet: () => ({ open: false, view: "cover" }),
}));
vi.mock("@/lib/ambience/player", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/ambience/player")>()),
  useAmbience: () => ({ playing: state.sound, loading: null, failed: null, volume: 0.5, balance: 0.5 }),
}));
vi.mock("@/lib/player/pagePlayer", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/player/pagePlayer")>()),
  usePagePlayer: () => state.own,
}));

import { RING_SIZES, RingCover, ringArc } from "@/components/player/RingCover";
import { NowPlayingBar } from "@/components/prayers/NowPlayingBar";
import { playsOnPage } from "@/lib/player/pagePlayer";

const ROOT = path.resolve(__dirname, "..", "..", "..");
const css = fs.readFileSync(path.join(ROOT, "app/globals.css"), "utf8");
const bar = fs.readFileSync(path.join(ROOT, "components/prayers/NowPlayingBar.tsx"), "utf8");

/** The bar as it first appears, playing or not; and its two faces apart. */
function render(playing: boolean) {
  state.audio.playing = playing;
  const html = renderToStaticMarkup(createElement(NowPlayingBar));
  const card = html.slice(html.indexOf("mini-player-card"), html.indexOf("mini-player-pill"));
  const pill = html.slice(html.indexOf("mini-player-pill"));
  return { html, card, pill };
}

const labels = (html: string) => [...html.matchAll(/<button[^>]*aria-label="([^"]*)"/g)].map((m) => m[1]);

describe("the mini player as it first appears", () => {
  it("is the card, with the pill drawn but out of reach", () => {
    const { html } = render(false);
    expect(html).toContain('data-mini-player=""');
    expect(html).toContain('data-screen-edge="bottom"');
    expect(html).not.toContain("data-drawn");
    // The card's face is live; the pill's is there to draw in to, and no
    // finger, key or screen reader reaches it until it has.
    expect(html).toMatch(/<div class="mini-player-card /);
    expect(html).toMatch(/<div inert="" aria-hidden="true" class="mini-player-pill /);
    expect(html.match(/inert=""/g)?.length).toBe(1);
  });

  it("shows the cover as a disc in its ring, and no line along its foot", () => {
    const { card } = render(false);
    expect(card).toMatch(/data-ring="waiting" class="relative grid shrink-0 place-items-center text-paper size-11"/);
    expect(card).toMatch(/<img[^>]*class="img-arrive object-cover relative rounded-full size-9 object-\[50%_18%\]"/);
    // 1.7's thin line for how far it had played: the ring says it now.
    expect(bar).not.toMatch(/h-\[2px\]/);
  });

  it("keeps the card's own controls: open, play, and the cross", () => {
    const { card } = render(false);
    expect(labels(card)).toEqual(["prayers.nowPlaying: Luke 1", "prayers.play", "prayers.dismissPlayer"]);
    expect(card).toContain("St Luke the Evangelist");
  });
});

describe("the pill it draws in to", () => {
  it("holds the disc, the name and Play, and nothing else", () => {
    const { pill } = render(false);
    // The name opens Now Playing, as the card does; Play plays where it is.
    expect(labels(pill)).toEqual(["prayers.nowPlaying: Luke 1", "prayers.play"]);
    expect(pill).toMatch(/data-ring="waiting" class="relative grid shrink-0 place-items-center text-paper size-8"/);
    expect(pill).toMatch(/<img[^>]*class="img-arrive object-cover relative rounded-full size-6 object-\[50%_18%\]"/);
    expect(pill).toContain(">Luke 1</span>");
    expect(pill).not.toContain("St Luke the Evangelist");
    expect(pill).not.toContain("prayers.dismissPlayer");
  });

  it("pauses where it is while it plays, and its ring is lit", () => {
    const { card, pill } = render(true);
    expect(labels(pill)).toEqual(["prayers.nowPlaying: Luke 1", "prayers.pause"]);
    expect(labels(card)).toContain("prayers.pause");
    for (const face of [card, pill]) {
      expect(face).toContain('data-ring="lit"');
      expect(face).toContain("mini-player-ring-lit");
    }
  });

  it("works its controls in place: the name opens Now Playing, the button plays or pauses", () => {
    // The track's pill: the second pill={...}, before the shell.
    const faces = bar.slice(0, bar.indexOf("The room the page gives back"));
    const track = faces.slice(faces.lastIndexOf("pill={"));
    expect(track).toMatch(/onClick=\{\(\) => openNowPlaying\(\)\}/);
    expect(track).toMatch(/<PillButton onClick=\{toggle\} label=\{toggleLabel\}>/);
    expect(bar).toMatch(/const toggle = \(\) => \(playing \? pause\(\) : play\(\)\);/);
  });

  it("gives every control on it a 44px touch box", () => {
    expect(bar).toMatch(/function PillButton[\s\S]*?className="tap-press hit-44 /);
    for (const m of bar.matchAll(/className="tap-press [^"]*flex h-full[^"]*"/g)) expect(m[0]).toContain("hit-44");
  });

  it("is the sound's own while a sound plays alone: its mark, its name and Stop", () => {
    const track = state.audio.src;
    state.audio.src = null;
    state.sound = "rain";
    try {
      const { card, pill } = render(false);
      expect(labels(card)).toEqual(["ambience.playingAria", "ambience.stop"]);
      expect(labels(pill)).toEqual(["ambience.playingAria", "ambience.stop"]);
      expect(pill).toContain(">ambience.rain</span>");
      // No ring: a sound has no length to show.
      expect(pill).not.toContain("data-ring");
    } finally {
      state.audio.src = track;
      state.sound = null;
    }
  });
});

describe("a page with its own player (r3-18)", () => {
  // A chant's page docks its player over the tab bar (the owner's pick of
  // 2026-10-31, "the player at the bottom, like how A has it"), so while
  // what this bar would show is one of that chant's recordings the bar steps
  // aside: one player for one singing. Anything else playing keeps it.
  const chant = "https://audio.purifyapp.net/chants/psalm-135/en.mp3";
  const anthem = "/audio/chants/prayer-rope-anthem/en.mp3";

  it("steps aside for the page's own recording, and only for it", () => {
    const track = state.audio.src;
    try {
      state.own = [chant, anthem];
      state.audio.src = chant;
      expect(render(true).html).toBe("");
      // In the apps a website recording is asked for at the website's own address.
      state.audio.src = `https://purifyapp.net${anthem}`;
      expect(render(false).html).toBe("");
      // Something else playing keeps the bar, and the page's dock stands above it.
      state.audio.src = track;
      expect(render(false).html).toContain('data-mini-player=""');
      // Leaving the page gives the bar back at once.
      state.own = [];
      state.audio.src = chant;
      expect(render(false).html).toContain('data-mini-player=""');
    } finally {
      state.audio.src = track;
      state.own = [];
    }
  });

  it("knows the page's recordings by their path, whole", () => {
    expect(playsOnPage(chant, [chant])).toBe(true);
    expect(playsOnPage(`https://purifyapp.net${anthem}`, [anthem])).toBe(true);
    expect(playsOnPage("https://audio.purifyapp.net/chants/psalm-135/el.mp3", [chant])).toBe(false);
    expect(playsOnPage(null, [chant])).toBe(false);
    expect(playsOnPage(chant, [""])).toBe(false);
  });
});

describe("the ring", () => {
  it("is as long as the circle, and lit as far as it has played", () => {
    const { r, length, lit } = ringArc(RING_SIZES.card.box, 0.25);
    expect(r).toBe(20.5);
    expect(length).toBeCloseTo(2 * Math.PI * 20.5, 6);
    expect(lit).toBeCloseTo(length / 4, 6);
    expect(ringArc(RING_SIZES.pill.box, 1).lit).toBeCloseTo(ringArc(RING_SIZES.pill.box, 1).length, 6);
  });

  it("lights none of it before the start or for a stream with no length, and no more than all of it", () => {
    expect(ringArc(32, 0).lit).toBe(0);
    expect(ringArc(32, -1).lit).toBe(0);
    expect(ringArc(32, Number.NaN).lit).toBe(0);
    expect(ringArc(32, Number.POSITIVE_INFINITY).lit).toBe(0);
    expect(ringArc(32, 3).lit).toBe(ringArc(32, 3).length);
  });

  it("draws no arc at the start, where a round cap would leave a dot", () => {
    const html = renderToStaticMarkup(createElement(RingCover, { art: null, played: 0, lit: true, size: "pill" }));
    expect(html.match(/<circle/g)?.length).toBe(1);
    expect(html).not.toContain("mini-player-ring-lit");
    // No picture (a chant with no cover): the plate's cross in the disc, never
    // a broken image or an empty disc (1.8, the coordinator's walk of 2026-10-30).
    expect(html).not.toContain("<img");
    expect(html).not.toContain("bg-paper/10");
    expect(html).toContain('data-cover="plate"');
    expect(html).toMatch(/class="[^"]*rounded-full size-6[^"]*"/);
    expect(html).toContain("cross-plate-mark");
  });

  it("is white and glowing while it plays, grey while it waits, from the top round", () => {
    const lit = renderToStaticMarkup(createElement(RingCover, { art: null, played: 0.5, lit: true, size: "card" }));
    const waiting = renderToStaticMarkup(createElement(RingCover, { art: null, played: 0.5, lit: false, size: "card" }));
    const half = ringArc(44, 0.5);
    for (const html of [lit, waiting]) {
      expect(html).toContain(`stroke-dasharray="${half.lit} ${half.length}"`);
      expect(html).toMatch(/class="absolute inset-0 size-full -rotate-90/);
      expect(html).toContain('stroke-linecap="round"');
    }
    expect(lit).toMatch(/-rotate-90 mini-player-ring-lit"/);
    expect(lit).toMatch(/stroke-opacity="1" stroke-width="2" stroke-linecap="round"/);
    expect(waiting).not.toContain("mini-player-ring-lit");
    expect(waiting).toMatch(/stroke-opacity="0.62" stroke-width="2" stroke-linecap="round"/);
    // The faint track under it, the same in both.
    expect(lit).toContain('stroke-opacity="0.16"');
  });

  it("glows white on the dark palettes and is the plain ink on Parchment", () => {
    expect(css).toMatch(/\.mini-player-ring-lit \{\s*filter: drop-shadow\(0 0 3px rgb\(255 255 255 \/ 0\.95\)\) drop-shadow\(0 0 7px rgb\(255 255 255 \/ 0\.45\)\);\s*\}/);
    expect(css).toMatch(/html\[data-reading-mode="parchment"\] \.mini-player-ring-lit \{\s*filter: none;\s*\}/);
  });
});

describe("drawing in", () => {
  // His word, 2026-11-30, on the ambience card drawing in to its pill on a computer: "the animation
  // from this turning into this is low fps". It narrowed by width, height and corner, laid out and
  // painted again by the page's main thread on every frame, on the very scroll that keeps that thread
  // busiest. Measured the same day with the main thread held busy for 1.2s after the draw-in began:
  // the old surface moved in 0 of 36 frames the screen drew, this one in 28 of 35.
  it("draws the card in to its pill by transform and opacity alone, which the compositor draws on its own", () => {
    const block = css.slice(css.indexOf("/* The card and its pill are one surface to the eye."), css.indexOf("/* The cover's ring, lit while it plays"));
    expect(block.length).toBeGreaterThan(500);
    // Nothing the main thread lays out or paints is moved: no width, height or corner in any transition.
    for (const t of block.match(/transition:[^;]*;/g) ?? []) expect(t).not.toMatch(/\b(width|height|border-radius|box-shadow|background)\b/);
    // The box has no ground and takes the pill's height at once, so the foot's room is right from the first frame.
    expect(block).toMatch(/\n\.mini-player \{\s*width: 100%;\s*height: 3\.5rem;\s*\}/);
    expect(block).toMatch(/\[data-mini-player\]\[data-drawn\] \.mini-player \{\s*height: 2\.5rem;\s*\}/);
    // The card's ground and face shrink onto the pill: its width over the card's, 2.5rem over 3.5rem tall.
    expect((2.5 / 3.5).toFixed(4)).toBe("0.7143");
    expect(block).toMatch(/\[data-mini-player\]\[data-drawn\] \.mini-player-ground,\s*\[data-mini-player\]\[data-drawn\] \.mini-player-card \{\s*transform: scale\(var\(--mini-player-sx, 0\.32\), 0\.7143\);\s*\}/);
    expect(block).toMatch(/\.mini-player-ground,\s*\.mini-player-card \{\s*transform-origin: 50% 100%;\s*will-change: transform, opacity;\s*\}/);
    // Back at the reader's bars' return pace; drawn in at their leaving pace
    // (his word, 2026-11-09: one pace for all that moves on that scroll).
    expect(block).toMatch(/\.mini-player-ground \{\s*opacity: 1;\s*transition:\s*transform var\(--reader-back-duration\) var\(--ease-house\),\s*opacity 120ms var\(--ease-house\);/);
    expect(block).toMatch(/\[data-mini-player\]\[data-drawn\] \.mini-player-ground \{\s*opacity: 0;\s*transition:\s*transform var\(--reader-away-duration\) var\(--reader-away-ease\),\s*opacity 180ms var\(--reader-away-ease\) calc\(var\(--reader-away-duration\) - 260ms\);/);
    // The pill stands on its own ground, the same as the card's: one surface to the eye.
    const ground = 'const MINI_PLAYER_GROUND = "bg-night-soft shadow-[0_10px_28px_rgba(0,0,0,0.55)] ring-1 ring-inset ring-paper/[0.06]";';
    expect(bar).toContain(ground);
    expect(bar.match(/MINI_PLAYER_GROUND\)/g)).toHaveLength(2);
    // The card's ground and face are held to the box's foot at the card's own height: nothing in them moves when the box does.
    expect(bar).toContain('className={cn("mini-player-ground absolute inset-x-0 bottom-0", MINI_PLAYER_GROUND)}');
    expect(bar).toContain('className="mini-player-card absolute inset-x-0 bottom-0 flex h-14 items-center');
    expect(block).toMatch(/\.mini-player-ground \{\s*height: 3\.5rem;\s*border-radius: 14px;\s*pointer-events: none;\s*\}/);
    // The scale is the pill's own width over the card's, measured as its name and the window set them.
    expect(bar).toMatch(/surface\.style\.setProperty\("--mini-player-sx", /);
    expect(bar).toMatch(/new ResizeObserver\(measure\);\s*observer\.observe\(face\);\s*observer\.observe\(surface\);/);
  });

  it("fades the face not shown out of reach, after it has faded", () => {
    expect(css).toMatch(/\.mini-player-pill,\s*\[data-mini-player\]\[data-drawn\] \.mini-player-card \{\s*opacity: 0;\s*visibility: hidden;\s*pointer-events: none;\s*\}/);
    expect(css).toMatch(/\n\.mini-player-pill \{\s*transition:\s*opacity var\(--duration-fast\) var\(--ease-house\),\s*visibility 0s linear var\(--duration-fast\);\s*\}/);
    expect(css).toMatch(/\.mini-player-card,\s*\[data-mini-player\]\[data-drawn\] \.mini-player-pill \{\s*opacity: 1;\s*visibility: visible;\s*pointer-events: auto;\s*\}/);
    // And in the markup, both ways round: the hidden face is inert.
    expect(bar).toMatch(/inert=\{drawn\}\s*aria-hidden=\{drawn \|\| undefined\}\s*className="mini-player-card /);
  });
  it("is simply there or not for a reader who asked for no motion, at the weight of each rule", () => {
    for (const selector of [
      ".mini-player-ground,",
      "[data-mini-player][data-drawn] .mini-player-ground,",
      ".mini-player-card,",
      ".mini-player-pill,",
      "[data-mini-player][data-drawn] .mini-player-card,",
      "[data-mini-player][data-drawn] .mini-player-pill {",
    ]) {
      expect(css, selector).toContain(`:where([data-motion="reduce"]) ${selector}`);
    }
  });

  it("goes by the Bible's own rule, on a scroll alone, and not while the keyboard is on it", () => {
    expect(bar).toMatch(/watchScrollAway\(\(away\) => \{\s*if \(!keyboardOn\(shellRef\.current\)\) setDrawn\(away\);\s*\}\)/);
    // A tap on the page does not draw it in (r3-05's open question, as drawn).
    expect(bar).not.toMatch(/addEventListener\("(click|pointerdown|touchstart)"/);
  });
});
