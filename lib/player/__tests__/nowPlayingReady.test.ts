// Now Playing opens smoothly (build 98 note 8, his word of 2026-11-15: "make
// the music player opening more smooth"; Updates 98e).
//
// On build 98 the tap mounted the whole screen and slid it two frames later;
// in the motion walk at a phone's speed (CPU 4x) it appeared about 250ms
// after the tap already up, with no slide at all, and the blurred picture
// behind it moved with it as it went down (15 frames). Now it stands built
// and drawn closed while anything is loaded, so a tap only slides it, on its
// own flat page (2.2); and the small player's picture flies up into its place
// (drawn anew for 2.2, N49: components/player/pictureFlight.ts).
//
// What a reader would notice if this broke: the screen popping up late
// instead of rising, or the picture appearing from nowhere instead of rising
// out of the small player.

import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ open: false }));

vi.mock("@/lib/prayers/persistentAudioStore", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/prayers/persistentAudioStore")>();
  return {
    ...real,
    usePersistentAudio: () => ({
      volume: 1,
      loopMode: "off",
      artFallback: null,
      captions: null,
      rtl: false,
      rate: 1,
      sleep: { kind: "off" },
      failed: false,
      src: "https://audio.purifyapp.net/read/john/10.mp3",
      title: "John 10",
      artist: "St John the Theologian",
      art: "/icons/saints/john.webp",
      playing: true,
      currentTime: 30,
      duration: 120,
    }),
  };
});
// The saved line (Updates 98d's, components/player/SaveOffline.tsx) and the
// Read link need the app's router, which is not what is tested here.
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useRouter: () => ({ push: () => {}, replace: () => {}, back: () => {}, prefetch: () => {}, refresh: () => {}, forward: () => {} }),
  usePathname: () => "/prayers/",
}));
vi.mock("next/link", async () => {
  const { createElement: h } = await import("react");
  return { default: ({ href, children, className }: { href: string; children?: unknown; className?: string }) => h("a", { href, className }, children as never) };
});
vi.mock("@/lib/player/sheet", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/player/sheet")>()),
  useNowPlayingSheet: () => ({ open: state.open, view: "cover" }),
}));

import { NowPlayingSheet } from "@/components/player/NowPlayingSheet";
import { noteCarryFrom, takeCarry } from "@/lib/player/carry";
import { GLIDE_EASE } from "@/lib/ui/glide";

const ROOT = path.resolve(__dirname, "..", "..", "..");
const read = (f: string) => fs.readFileSync(path.join(ROOT, f), "utf8");
const SHEET = read("components/player/NowPlayingSheet.tsx");
const BAR = read("components/prayers/NowPlayingBar.tsx");
const CSS = read("app/globals.css");
const FACE = read("components/player/now-playing.css");
const FLIGHT = read("components/player/pictureFlight.ts");

describe("the full player stands built while anything is loaded", () => {
  it("is drawn closed before any tap: unseen, out of reach, and no dialog", () => {
    state.open = false;
    const html = renderToStaticMarkup(createElement(NowPlayingSheet));
    expect(html).toContain("data-now-playing");
    expect(html).toContain("now-playing-closed");
    expect(html).toContain('aria-hidden="true"');
    // Out of reach by the closed class's visibility; inert on its root only while it slides down (Updates 98h).
    expect(CSS).toMatch(/\.now-playing-closed \{\s*visibility: hidden;/);
    expect(html).not.toContain('role="dialog"');
    expect(html).not.toMatch(/data-up|data-settled/);
    // The large picture is in it already, decoding before the tap.
    expect(html).toContain("/icons/saints/john.webp");
    // And no blur stands in it while it is not up and still.
    expect(html).not.toContain("blur(");
  });

  it("is unseen once its slide down has run, seen at once as it opens", () => {
    expect(CSS).toMatch(/\.now-playing-closed \{\s*visibility: hidden;\s*transition: visibility 0s linear 380ms;/);
    expect(CSS).toMatch(/:where\(\[data-motion="reduce"\]\) \.now-playing-closed \{\s*transition: none;/);
  });

  // A part that says `visible` shows through a root that says `hidden`: found on the real app in the first week of 1.7,
  // and again by this drawing's own first try.
  it("has no part that shows through it: nothing in it says visible for itself", () => {
    expect(FACE.replace(/\/\*[\s\S]*?\*\//g, "")).not.toMatch(/visibility:\s*visible/);
    for (const f of ["NowPlayingSheet", "Transport", "PlayerSteps", "SaveOffline", "PlayingPicture", "LiveCaptions", "AmbienceButton"]) {
      const code = read(`components/player/${f}.tsx`).replace(/\/\*[\s\S]*?\*\/|(?<!:)\/\/[^\n]*/g, "");
      // What it asks of an element ("is it visible?", :focus-visible) is not what it says of one.
      expect(code.replace(/visibility === "visible"|focus-visible/g, ""), f).not.toMatch(/\bvisible\b/);
    }
  });

  it("slides on the house curve and the picture's own time, which the flight shares", () => {
    expect(FLIGHT).toContain("export const SLIDE_MS = 380;");
    expect(FACE).toMatch(/\.np-panel \{[^}]*transform: translateY\(100%\);\s*transition: transform 380ms var\(--ease-house\);/);
    expect(CSS).toContain("--ease-house: cubic-bezier(0.22, 1, 0.36, 1);");
    expect(GLIDE_EASE.replace(/\s/g, "")).toBe("cubic-bezier(0.22,1,0.36,1)");
    expect(FLIGHT).toMatch(/ms: SLIDE_MS,/);
  });
});

describe("what stands behind it", () => {
  it("is its own flat page (2.2): no picture, blurred or not, to draw once the slide has ended", () => {
    expect(SHEET).not.toMatch(/now-playing-backdrop|<canvas|blur\(|gradient\(/);
    expect(FACE).not.toMatch(/blur\(|gradient\(|backdrop-filter/);
    expect(CSS).not.toContain("now-playing-backdrop");
    // What comes only once it is up, a long text's words, still waits for the slide to end.
    expect(SHEET).toContain("if (e.target === e.currentTarget && up) setSettled(true);");
  });
});

describe("the small player's picture, carried up into its place and back down", () => {
  afterEach(() => {
    delete (globalThis as { getComputedStyle?: unknown }).getComputedStyle;
    vi.useRealTimers();
  });

  const small = { getBoundingClientRect: () => ({ left: 20, top: 760, width: 36, height: 45 }), offsetWidth: 36 } as unknown as Element;

  it("is found where it stands as the player opens", () => {
    // The small player's is a small picture of what plays, and found where nothing else was noted (lib/player/carry.ts).
    expect(FLIGHT).toContain("const noted = opens ? (takeCarry() ?? carryBack(null)) : null;");
    expect(BAR).toContain("data-small-picture");
    expect(BAR.match(/openNowPlaying\(\)/g)?.length).toBeGreaterThan(0);
    // The Bible's player notes its own.
    expect(read("components/bible/ReaderDock.tsx")).toContain("noteCarryFrom(");
  });

  it("is taken once, with its corners, and only for the opening it was noted for", () => {
    vi.useFakeTimers();
    const corner = "10px";
    (globalThis as { getComputedStyle?: unknown }).getComputedStyle = () => ({ borderTopLeftRadius: corner, borderTopRightRadius: corner, borderBottomRightRadius: corner, borderBottomLeftRadius: corner });
    noteCarryFrom(small);
    expect(takeCarry()).toEqual({ el: small, place: { left: 20, top: 760, width: 36, height: 45, corners: [10, 10, 10, 10] } });
    expect(takeCarry()).toBeNull();
    noteCarryFrom(small);
    vi.advanceTimersByTime(800);
    expect(takeCarry()).toBeNull();
    // What has no size is no picture: the last note goes with it.
    noteCarryFrom(small);
    noteCarryFrom(null);
    expect(takeCarry()).toBeNull();
  });

  it("never flies with motion off, nor between the page and a card beside it, nor where the reader leaves by a link", () => {
    expect(FLIGHT).toContain("if (!slab || !root.current || !canGlide() || leaves || ((opens || closes) && beside)) {");
    expect(FLIGHT).toContain('export const BESIDE = "(min-width: 768px) and (min-height: 561px)";');
    expect(FACE).toContain("@media (min-width: 768px) and (min-height: 561px)");
  });

  it("goes back to the picture it came from, and is in one place at a time", () => {
    expect(FLIGHT).toContain("const back = closes ? carryBack(opener.current) : null;");
    expect(FLIGHT).toContain("hides: [picture.current, small.current, back?.el ?? (noted?.el as HTMLElement | undefined)],");
    // Caught on its way it turns from where it is.
    expect(FLIGHT).toContain("const midway = flight.current?.at() ?? null;");
  });
});
