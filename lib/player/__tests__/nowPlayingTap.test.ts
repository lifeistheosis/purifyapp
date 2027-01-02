// Now Playing's tap and its close, without a long frame (build 98 note 8, his
// word of 2026-11-15: "make the music player opening more smooth"; Updates 98h).
//
// After Updates 98e the sheet slid at a frame's pace, but two frames were long
// at a phone's speed (the motion walk at CPU 4x, read in a Chrome trace with
// scripts/gate/trace-frames.mjs): the tap's, 117 to 167ms, most of it a
// restyle of the whole page, and the blurred picture's first draw after the
// slide, a 49ms decode and 70ms of raster. The restyle came from the mini
// player leaving as the sheet opened: its class on <html>, whose room at the
// foot every element inherits, went with it, 27 to 52ms each way, and came
// back on the close. Now the bar stays under the sheet, out of reach, and since
// 2.2 nothing blurred stands behind the sheet.
//
// What a reader would notice if this broke: a hitch as the sheet starts to
// rise or as it goes down.

import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  open: false,
  audio: {
    src: "https://audio.purifyapp.net/read/john/10.mp3",
    title: "John 10",
    artist: "St John the Theologian",
    art: "/icons/saints/john.webp",
    artFallback: null,
    playing: true,
    currentTime: 10,
    duration: 126,
  },
}));

vi.mock("@/lib/prayers/persistentAudioStore", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/prayers/persistentAudioStore")>()),
  usePersistentAudio: () => state.audio,
}));
vi.mock("@/lib/player/sheet", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/player/sheet")>()),
  useNowPlayingSheet: () => ({ open: state.open, view: "cover" }),
}));
vi.mock("@/lib/ambience/player", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/ambience/player")>()),
  useAmbience: () => ({ playing: null, loading: null, failed: null, volume: 0.5, balance: 0.5 }),
}));
vi.mock("@/lib/player/pagePlayer", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/player/pagePlayer")>()),
  usePagePlayer: () => [],
}));

import { NowPlayingBar } from "@/components/prayers/NowPlayingBar";

const ROOT = path.resolve(__dirname, "..", "..", "..");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");
const sheet = read("components/player/NowPlayingSheet.tsx");
const css = read("app/globals.css");

function bar(open: boolean): string {
  state.open = open;
  return renderToStaticMarkup(createElement(NowPlayingBar));
}
/** The bar's own outer tag, the one that carries data-mini-player. */
function shellOf(html: string): string {
  const at = html.indexOf("data-mini-player");
  return html.slice(html.lastIndexOf("<", at), html.indexOf(">", at) + 1);
}

describe("the mini player under Now Playing", () => {
  it("stays where it is when Now Playing opens, so the page keeps its room and is not restyled", () => {
    expect(bar(false)).toContain("data-mini-player");
    const open = bar(true);
    expect(open).toContain("data-mini-player");
    // The room at the foot is set on <html> while the bar is mounted; it stays mounted.
    expect(read("components/prayers/NowPlayingBar.tsx")).toMatch(/const visible = \(Boolean\(src\) && !playsOnPage\(src, ownOnly\)\) \|\| soundOnly;/);
  });

  it("is out of hearing under the sheet, and back when it closes, with nothing that restyles the bar", () => {
    const shell = shellOf(bar(true));
    expect(shell).toContain("data-under-sheet");
    expect(shell).toContain('aria-hidden="true"');
    // inert set on the bar restyled all of it in the tap's frame (39 elements, 6ms at CPU 4x).
    expect(shell).not.toContain("inert");
    const shut = shellOf(bar(false));
    expect(shut).not.toContain("data-under-sheet");
    expect(shut).not.toContain("aria-hidden");
  });

  it("is unseen beside the wide screen's panel, by a rule on itself and never on <html>", () => {
    expect(css).toMatch(/@media \(min-width: 768px\) \{\s*\[data-mini-player\]\[data-under-sheet\] \{\s*visibility: hidden;/);
    expect(css).not.toMatch(/html[^{]*\.now-playing-open/);
  });
});

describe("the sheet's own root at the tap", () => {
  it("changes nothing that restyles every element in it: no inert, no pointer-events, only visibility", () => {
    const root = sheet.slice(sheet.indexOf("<div\n      ref={rootRef}"), sheet.indexOf(">", sheet.indexOf("<div\n      ref={rootRef}")) + 1);
    expect(root).toContain('!up && "now-playing-closed"');
    expect(root).not.toContain("inert");
    expect(root).not.toContain("pointer-events-none");
    // And its own stylesheet hangs on the tap nothing that a part inherits: the scrim's and the panel's own light and place.
    const face = read("components/player/now-playing.css").replace(/\/\*[\s\S]*?\*\//g, "");
    for (const [, on, says] of face.matchAll(/([^{}]*\[data-up\][^{}]*)\{([^{}]*)\}/g)) {
      expect(on.trim(), says).toMatch(/> \.np-(scrim|panel)$/);
      expect(says.trim(), on).toMatch(/^(opacity: 1|transform: none);$/);
    }
    // Out of reach only while it slides down, set on the element itself (no second render).
    expect(sheet).toMatch(/root\.inert = true;\s*const id = window\.setTimeout\(\(\) => \(root\.inert = false\), SLIDE_MS \+ 60\);/);
    // The saved line shows itself only inside a player that is up (1.9's own fault: it said `visible`, and stood on the page).
    expect(read("components/player/SaveOffline.tsx")).toContain("[visibility:inherit]");
    expect(sheet).not.toContain("inert={");
  });
});

describe("what comes once the sheet is up", () => {
  it("waits two frames after the tap's where the reader asked for no motion, and is not in it", () => {
    expect(sheet).toMatch(/if \(still\(\)\) \{[\s\S]{0,500}second = requestAnimationFrame\(\(\) => setSettled\(true\)\);/);
  });
});
