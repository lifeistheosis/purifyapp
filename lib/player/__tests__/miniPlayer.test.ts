// The mini player steps aside (1.8, the owner's pick B of r3-05, "the small
// pill"; his note 4 on build 80: "make it so that when you scroll or you
// start doing other stuff, it kind of minimizes, but it's still there"), and
// was drawn anew for 2.2 (N49). The picture of what plays stands whole at its
// edge, as tall as the bar, one picture for the card and the pill. The ring
// that is how far it has played stands round Play, in the page's ink while it
// plays and quiet while it waits; on a scroll down the card draws in to a pill
// over the tabs with the picture, the name and Play, and it comes back on a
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
    icon: null as string | null,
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

import { PlayRing, RING_SIZES, ringArc } from "@/components/player/PlayRing";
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

  it("shows its picture whole at its edge, once for the two faces, and no line along its foot", () => {
    const { html, card, pill } = render(false);
    // Until 2.2 it was a disc of 36px in a ring, which of an icon left a cheek.
    expect(html.match(/<img/g)?.length).toBe(1);
    expect(html).toMatch(/<div aria-hidden="true" data-small-picture="" class="mini-player-picture">[^]*?<img/);
    expect(card).not.toContain("<img");
    expect(pill.slice(0, pill.indexOf("data-small-picture"))).not.toContain("<img");
    // A book's saint is a square, a chant's icon four wide by five high.
    expect(html).toMatch(/class="mini-player relative mx-auto" style="--ratio:1"/);
    state.audio.icon = "/covers/chants/david.v1.webp";
    try {
      expect(render(false).html).toMatch(/class="mini-player relative mx-auto" style="--ratio:0\.8"/);
    } finally {
      state.audio.icon = null;
    }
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
  it("holds the picture, the name and Play, and nothing else", () => {
    const { pill } = render(false);
    // The name opens Now Playing, as the card does; Play plays where it is.
    expect(labels(pill)).toEqual(["prayers.nowPlaying: Luke 1", "prayers.play"]);
    expect(pill).toMatch(/data-ring="waiting" viewBox="0 0 32 32"/);
    expect(pill).toContain(">Luke 1</span>");
    expect(pill).not.toContain("St Luke the Evangelist");
    expect(pill).not.toContain("prayers.dismissPlayer");
  });

  it("pauses where it is while it plays, and its ring is lit", () => {
    const { card, pill } = render(true);
    expect(labels(pill)).toEqual(["prayers.nowPlaying: Luke 1", "prayers.pause"]);
    expect(labels(card)).toContain("prayers.pause");
    for (const face of [card, pill]) {
      expect(face).toContain('data-ring="playing"');
      expect(face).toContain("stroke-ink");
    }
  });

  it("works its controls in place: the name opens Now Playing, the button plays or pauses", () => {
    // The track's pill: the second pill={...}, before the shell.
    const faces = bar.slice(0, bar.indexOf("The room the page gives back"));
    const track = faces.slice(faces.lastIndexOf("pill={"));
    expect(track).toMatch(/onClick=\{\(\) => openNowPlaying\(\)\}/);
    expect(track).toMatch(/<PlayRing \{\.\.\.ring\} size="pill" \/>/);
    expect(bar).toMatch(/onToggle: \(\) => \(playing \? pause\(\) : play\(\)\),/);
  });

  it("gives every control on it a 44px touch box", () => {
    const ring = fs.readFileSync(path.join(ROOT, "components/player/PlayRing.tsx"), "utf8");
    expect(ring).toMatch(/className=\{cn\("tap-press hit-44 /);
    for (const m of bar.matchAll(/className="tap-press [^"]*rounded-full[^"]*"/g)) expect(m[0]).toContain("hit-44");
    // What opens the player is as wide as its words and its picture, and in the card as tall as the card.
    expect(bar).toMatch(/const OPENS = "mini-player-opens tap-press hit-44 flex h-full min-w-0 flex-1 /);
    expect(css).toMatch(/\.mini-player-opens \{\s*padding-inline-start: calc\(3\.5rem \* var\(--ratio, 1\) \+ 12px\);/);
  });

  it("says a sound under the track by the sound's own mark, quieter than Pause, and it opens the sound's sheet", () => {
    state.sound = "rain";
    try {
      const { card, pill } = render(true);
      expect(labels(card)).toEqual(["prayers.nowPlaying: Luke 1", "ambience.playingAria", "prayers.pause", "prayers.dismissPlayer"]);
      expect(card).toMatch(/aria-label="ambience\.playingAria" class="[^"]*hit-44[^"]*bg-fill text-ink"/);
      expect(labels(pill)).toEqual(["prayers.nowPlaying: Luke 1", "prayers.pause"]);
    } finally {
      state.sound = null;
    }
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
  const ring = (played: number, playing: boolean, size: "card" | "pill" = "card") =>
    renderToStaticMarkup(createElement(PlayRing, { played, playing, size, label: playing ? "Pause" : "Play", onToggle: () => {} }));

  it("is as long as the circle, and lit as far as it has played", () => {
    const { r, length, lit } = ringArc(RING_SIZES.card.box, 0.25);
    expect(r).toBe(19);
    expect(length).toBeCloseTo(2 * Math.PI * 19, 6);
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
    const html = ring(0, true, "pill");
    expect(html.match(/<circle/g)?.length).toBe(1);
    expect(html).toContain('class="stroke-line"');
  });

  it("is the page's ink while it plays, quiet while it waits, from the top round", () => {
    const half = ringArc(40, 0.5);
    const [lit, waiting] = [ring(0.5, true), ring(0.5, false)];
    for (const html of [lit, waiting]) {
      expect(html).toContain(`stroke-dasharray="${half.lit} ${half.length}"`);
      expect(html).toMatch(/class="absolute inset-0 size-full -rotate-90"/);
      expect(html).toContain('stroke-linecap="round"');
      // The track under it, the same in both, and no colour or share of one written anywhere.
      expect(html).toContain('class="stroke-line"');
      expect(html).not.toMatch(/stroke-opacity|stroke="/);
    }
    expect(lit).toMatch(/stroke-dasharray="[^"]*" class="stroke-ink"/);
    expect(waiting).toMatch(/stroke-dasharray="[^"]*" class="stroke-quiet"/);
  });

  it("is round the one button, which says what a tap does", () => {
    expect(ring(0.5, true)).toMatch(/^<button type="button" aria-label="Pause" class="[^"]*size-10"/);
    expect(ring(0.5, false, "pill")).toMatch(/^<button type="button" aria-label="Play" class="[^"]*size-8"/);
  });
});

describe("drawing in", () => {
  // His word, 2026-11-30, on the ambience card drawing in to its pill on a computer: "the animation
  // from this turning into this is low fps". It narrowed by width, height and corner, laid out and
  // painted again by the page's main thread on every frame, on the very scroll that keeps that thread
  // busiest. Measured the same day with the main thread held busy for 1.2s after the draw-in began:
  // the old surface moved in 0 of 36 frames the screen drew, this one in 28 of 35.
  it("draws the card in to its pill by transform and opacity alone, which the compositor draws on its own", () => {
    const block = css.slice(css.indexOf("/* The card and its pill are one surface to the eye."), css.indexOf("\n.mini-player-seat {"));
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
    // One movement of its own, at one pace both ways (2.1, N22), once the bars are past half way.
    expect(block).toMatch(/\.mini-player-ground \{\s*opacity: 1;\s*transition:\s*transform var\(--reader-turn\) var\(--reader-away-ease\),\s*opacity 120ms var\(--ease-house\);/);
    expect(block).toMatch(/\[data-mini-player\]\[data-drawn\] \.mini-player-ground \{\s*opacity: 0;\s*transition:\s*transform var\(--reader-turn\) var\(--reader-away-ease\),\s*opacity calc\(var\(--reader-turn\) \* 0\.32\) var\(--reader-away-ease\) calc\(var\(--reader-turn\) \* 0\.54\);/);
    // The pill stands on its own ground, the same as the card's: one surface to the eye.
    const ground = 'const MINI_PLAYER_GROUND = "bg-card shadow-float ring-1 ring-inset ring-line";';
    expect(bar).toContain(ground);
    expect(bar.match(/MINI_PLAYER_GROUND\)/g)).toHaveLength(2);
    // The card's ground and face are held to the box's foot at the card's own height: nothing in them moves when the box does.
    expect(bar).toContain('className={cn("mini-player-ground absolute inset-x-0 bottom-0", MINI_PLAYER_GROUND)}');
    expect(bar).toContain('className="mini-player-card absolute inset-x-0 bottom-0 flex h-14 items-center');
    // The picture is one for the two, and goes along on the same curve and time: smaller, from the card's start to the pill's.
    expect(block).toMatch(/\.mini-player-picture \{[^}]*transition: transform var\(--reader-turn\) var\(--reader-away-ease\);/);
    expect(block).toMatch(/\[data-mini-player\]\[data-drawn\] \.mini-player-picture \{\s*transform: translateX\(var\(--mini-player-dx, 0px\)\) scale\(0\.7143\);\s*\}/);
    expect(block).toMatch(/\.mini-player-ground \{\s*height: 3\.5rem;\s*border-radius: 14px;\s*pointer-events: none;\s*\}/);
    // The scale is the pill's own width over the card's, measured as its name and the window set them.
    expect(bar).toMatch(/surface\.style\.setProperty\("--mini-player-sx", /);
    expect(bar).toMatch(/new ResizeObserver\(measure\);\s*observer\.observe\(face\);\s*observer\.observe\(surface\);/);
  });

  it("fades the face not shown out of reach, after it has faded", () => {
    expect(css).toMatch(/\.mini-player-pill,\s*\[data-mini-player\]\[data-drawn\] \.mini-player-card \{\s*opacity: 0;\s*visibility: hidden;\s*pointer-events: none;\s*\}/);
    expect(css).toMatch(/\n\.mini-player-pill \{\s*transition:\s*opacity var\(--duration-fast\) var\(--ease-house\),\s*visibility 0s linear var\(--duration-fast\);\s*\}/);
    expect(css).toMatch(/\.mini-player-card,\s*\[data-mini-player\]\[data-drawn\] \.mini-player-pill \{\s*opacity: 1;\s*[^}]*visibility: inherit;\s*pointer-events: auto;\s*\}/);
    // `visible` would show it through a root that is hidden: beside the full player, and under a page that is the player.
    expect(css.slice(css.indexOf("/* The card and its pill are one surface"), css.indexOf("\n.mini-player-seat {"))).not.toContain("visibility: visible");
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
      ".mini-player-picture,",
    ]) {
      expect(css, selector).toContain(`:where([data-motion="reduce"]) ${selector}`);
    }
  });

  it("goes by the Bible's own rule, on a scroll alone, and not while the keyboard is on it", () => {
    expect(bar).toMatch(/watchScrollAway\(null, \{\s*half: \(past\) => \{\s*if \(!keyboardOn\(shellRef\.current\)\) setDrawn\(past\);\s*\},\s*rest: setRested,\s*\}\)/);
    // A tap on the page does not draw it in (r3-05's open question, as drawn).
    expect(bar).not.toMatch(/addEventListener\("(click|pointerdown|touchstart)"/);
  });
});
