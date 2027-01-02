// The ambience sheet, drawn anew for N36 and N37 (his "anbience design could be revamped" and
// "anbiece animations also are slow and buggy and android"). What was buggy on Android 123: what a
// playing sound added opened above the six tiles, so every tap sent the sheet's top and each tile up
// to 380px in one frame. The rule now: everything the sheet can show is in it from the first, at one
// size, and a tap moves the paintings alone, by a transform.
//
// Read here as a reader gets it, state by state; how it moves is walked in a browser
// (scripts/gate/ambience-sheet.mjs, which measures every part's place after every tap, and
// scripts/ambience-open-walk.mjs, which counts the frames).

import fs from "node:fs";
import path from "node:path";

import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AMBIENCE_TRACKS } from "@/lib/ambience/ambience";
import type { AmbienceSnapshot } from "@/lib/ambience/player";
import { tallestWords } from "@/lib/ambience/stage";

let plus: boolean | null;
let snap: AmbienceSnapshot;

vi.mock("next/navigation", () => ({ usePathname: () => "/bible/john/1" }));
vi.mock("@/components/i18n/MessagesProvider", () => ({ useTranslate: () => ({ t: (k: string) => k, locale: "en" }) }));
vi.mock("@/components/ui/Sheet", () => ({
  Sheet: ({ open, titleExtra, children }: { open: boolean; titleExtra?: ReactNode; children: ReactNode }) =>
    open ? createElement("div", { role: "dialog" }, titleExtra, children) : null,
}));
vi.mock("@/components/billing/UpgradeModal", () => ({
  UpgradeModalProvider: ({ children }: { children: ReactNode }) => children,
  useUpgradeModal: () => ({ open: () => {} }),
}));
vi.mock("@/lib/entitlements/usePlusFeatures", () => ({ usePlusFeatures: () => plus }));
vi.mock("@/lib/ambience/sheet", () => ({ useAmbienceSheet: () => ({ open: true, overPlayer: false }), closeAmbience: () => {} }));
vi.mock("@/lib/ambience/player", () => ({
  DEFAULT_LEVEL: 1,
  useAmbiencePart: (pick: (s: AmbienceSnapshot) => unknown) => pick(snap),
  layerAmbience: async () => {},
  playAmbience: async () => {},
  playTogether: async () => {},
  setAmbienceBalance: () => {},
  setAmbienceLevel: () => {},
  setAmbienceVolume: () => {},
}));
vi.mock("@/lib/player/sleep", () => ({
  isChosen: () => false,
  minutesLeft: () => 0,
  setSleepTimer: () => {},
  useSleepTimer: () => ({ kind: "off" }),
}));
vi.mock("@/lib/prayers/persistentAudioStore", () => ({
  getAudioSnapshot: () => ({ playing: false, src: null }),
  subscribeAudio: () => () => {},
}));

const QUIET: AmbienceSnapshot = { playing: null, loading: null, failed: null, failedFor: null, volume: 0.55, balance: 0.4, last: null, layers: [], levels: {}, chosen: ["rain"], paired: false, coming: null };
const playing = (...layers: AmbienceSnapshot["layers"]): AmbienceSnapshot => ({ ...QUIET, playing: layers[0] ?? null, layers });

beforeEach(() => {
  plus = true;
  snap = { ...QUIET };
});

async function sheet(): Promise<string> {
  const { AmbienceSheet } = await import("@/components/player/AmbienceSheet");
  return renderToStaticMarkup(createElement(AmbienceSheet));
}

/** What a reader sees of it: without the words that only hold the row's height. */
const seen = (html: string) => html.replace(/<div aria-hidden="true" class="[^"]*reserve[^"]*">.*?<\/div>/g, "");

const read = (f: string) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const SHEET = read("components/player/AmbienceSheet.tsx");
const CSS = read("components/player/ambience.module.css").replace(/\/\*[\s\S]*?\*\//g, "");

/** The tags alone, in their order: what is drawn, whatever it says and however it stands. */
const bones = (html: string) => [...html.matchAll(/<(\/?[a-z]+)/g)].map((m) => m[1]).join(" ");
/** From the sounds on: the small paintings and every dial under them. */
const below = (html: string) => html.slice(html.indexOf('role="group" aria-label="ambience.title"'));

describe("a tap moves nothing but the paintings (N37)", () => {
  it("has the sounds, the volume and the timer from the first, and the same ones whatever plays", async () => {
    const rest = bones(below(await sheet()));
    expect(rest.length).toBeGreaterThan(200);
    const states: AmbienceSnapshot[] = [
      playing("rain"),
      playing("rain", "sea"),
      { ...QUIET, loading: "rain" },
      { ...playing("sea"), loading: "wind" },
      { ...QUIET, loading: "rain", coming: "sea" },
      { ...QUIET, failed: "wind", failedFor: "error" },
      { ...playing("rain"), failed: "wind", failedFor: "connection" },
    ];
    for (const s of states) {
      snap = s;
      expect(bones(below(await sheet())), JSON.stringify(s)).toBe(rest);
    }
  });

  it("keeps the row that says what plays as tall as its longest words, which lie in it unseen", async () => {
    const said = (html: string) => html.slice(html.indexOf("data-ambience-said"), html.indexOf("data-ambience-play"));
    for (const s of [QUIET, playing("rain"), playing("rain", "sea")]) {
      snap = s;
      const row = said(await sheet());
      // Unseen, no screen reader is told of them, and three at most: all a sheet holds is measured as it begins to rise.
      const copies = [...row.matchAll(/aria-hidden="true" class="[^"]*reserve[^"]*"><p[^>]*>([^<]*)<\/p><p[^>]*>([^<]*)<\/p>/g)].map((m) => [m[1], m[2]]);
      expect(copies).toEqual(tallestWords(AMBIENCE_TRACKS.map((t) => [t.labelKey, t.lineKey] as const), "ambienceNew.another"));
      expect(copies.length).toBeLessThanOrEqual(3);
    }
    expect(CSS).toMatch(/\.reserve \{[^}]*visibility: hidden;/);
    expect(CSS).toMatch(/\.said > \* \{[^}]*grid-area: 1 \/ 1;/);
  });

  it("keeps the timer's line in its place while the timer is off", () => {
    expect(CSS).toMatch(/\.left \{[^}]*min-height: 18px;/);
    expect(SHEET).toMatch(/<p role="status" className=\{cn\("ui-caption", css\.left\)\}>/);
  });

  it("opens nothing by its height: no glide, no row of a grid that grows", () => {
    expect(SHEET).not.toMatch(/Glide|grid-rows-\[|animate-pulse/);
    expect(CSS).not.toMatch(/grid-template-rows/);
  });
});

describe("what moves is a transform or an opacity, which a phone moves by itself (N37)", () => {
  it("in the stylesheet: every transition and every step of an animation", () => {
    const moved = new Set<string>();
    for (const m of CSS.matchAll(/transition:([^;]+);/g)) for (const one of m[1].split(",")) if (/\d/.test(one)) moved.add(one.trim().split(/\s+/)[0]);
    for (const m of CSS.matchAll(/@keyframes [\w-]+ \{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)) for (const d of m[1].matchAll(/([a-z-]+):/g)) moved.add(d[1]);
    expect([...moved].filter((p) => p !== "opacity" && p !== "transform" && !/^\d/.test(p))).toEqual([]);
    expect(moved.size).toBe(2);
  });

  it("with no mask, filter, shadow or wash on a picture, each of which a phone draws again for every frame", () => {
    for (const f of ["components/player/ambience.module.css", "components/player/AmbienceStage.tsx", "components/player/AmbienceSheet.tsx", "components/player/AmbiencePhoto.tsx"]) {
      const code = read(f).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
      expect(code, f).not.toMatch(/mask-image|filter:|blur\(|box-shadow|gradient\(|words-halo/);
    }
  });

  it("and only where the reader's motion is on", () => {
    for (const m of CSS.matchAll(/([^{}]+)\{[^{}]*\b(?:transition|animation):/g)) expect(m[1].trim()).toMatch(/:where\(\[data-motion="full"\]\)$|^:where\(\[data-motion="full"\]\) /);
    expect(read("components/player/AmbienceStage.tsx")).toMatch(/const still = useReducedMotion\(\);[\s\S]*nextScene\(scene, shown, still\)/);
  });
});

describe("what it says", () => {
  it("plays what stands on the stage, and stops it, with one button", async () => {
    expect(await sheet()).toMatch(/aria-label="prayers\.play" data-ambience-play="off"/);
    snap = playing("rain");
    expect(await sheet()).toMatch(/aria-label="ambience\.stop" data-ambience-play="on"/);
  });

  it("gives each of two its own volume, by its name, and one alone none", async () => {
    snap = playing("rain", "sea");
    const two = await sheet();
    const row = two.slice(0, two.indexOf("data-ambience-play"));
    expect(row).toMatch(/role="slider"[^>]*aria-label="ambience\.rain"|aria-label="ambience\.rain"[^>]*role="slider"/);
    expect(row).toMatch(/role="slider"[^>]*aria-label="ambience\.sea"|aria-label="ambience\.sea"[^>]*role="slider"/);
    snap = playing("rain");
    const one = await sheet();
    expect(one.slice(0, one.indexOf("data-ambience-play"))).not.toContain('role="slider"');
  });

  it("says once that two can play, and never again to a reader who has had two", async () => {
    snap = playing("rain");
    expect(seen(await sheet())).toContain(">ambienceNew.another<");
    snap = { ...playing("rain"), paired: true };
    expect(seen(await sheet())).not.toContain(">ambienceNew.another<");
    snap = { ...QUIET };
    expect(seen(await sheet())).not.toContain(">ambienceNew.another<");
  });

  it("marks each sound that plays, and rings the one that stands on the stage at rest", async () => {
    const tile = (html: string, id: string) => new RegExp(`<button[^>]*data-ambience-tile="${id}"[^>]*>`).exec(html)?.[0] ?? "";
    const rest = await sheet();
    expect(tile(rest, "rain")).toContain('aria-pressed="false"');
    expect(tile(rest, "rain")).toContain("data-stands");
    expect(tile(rest, "sea")).not.toContain("data-stands");
    snap = playing("rain", "sea");
    const two = await sheet();
    for (const id of ["rain", "sea"]) expect(tile(two, id), id).toContain('aria-pressed="true"');
    expect(tile(two, "wind")).toContain('aria-pressed="false"');
  });

  it("draws every sound small, its name said by the button and one word under it", async () => {
    const html = await sheet();
    for (const t of AMBIENCE_TRACKS) {
      expect(html, t.id).toContain(`src="${t.picture.small}"`);
      expect(html, t.id).toMatch(new RegExp(`<button[^>]*aria-label="${t.labelKey.replace(".", "\\.")}"[^>]*data-ambience-tile="${t.id}"`));
      expect(html, t.id).toContain(`>${t.shortKey}</span></button>`);
    }
    // Decorative, every one of them: the words beside it say what it is.
    expect(html.match(/<img /g)?.length).toBe(html.match(/<img [^>]*alt=""/g)?.length);
  });

  it("has the balance against the reading voice while the app's player holds one, and not before", async () => {
    expect(await sheet()).not.toContain('aria-label="ambience.balance"');
    expect(SHEET).toContain("{hasTrack ? <BalanceDial /> : null}");
    // And the stage gives it its room, so the sheet still stands on the screen whole.
    expect(SHEET).toContain('data-voice={hasTrack && !locked ? "" : undefined}');
    expect(CSS).toMatch(/\.room\[data-voice\] \{\s*--more: 49px;/);
  });

  it("gives the stage the height that is left: the small pictures' own, one row or two, and the phone's foot", () => {
    expect(SHEET).toContain("data-rows={AMBIENCE_TRACKS.length > 6 ? 2 : 1}");
    expect(SHEET).toContain('"--across": AMBIENCE_TRACKS.length > 6 ? 5 : 6');
    expect(CSS).toMatch(/--small: calc\(329px \+ var\(--wide\) \* 0\.125\);/);
    expect(CSS).toMatch(/\.room\[data-rows="2"\] \{\s*--small: calc\(350px \+ var\(--wide\) \* 0\.3\);/);
    expect(CSS).toMatch(/--rest: calc\(var\(--small\) \+ var\(--more\)[^;]*env\(safe-area-inset-bottom, 0px\)\);/);
  });
});

describe("on a computer and on a phone on its side", () => {
  // His word, 2026-11-30: "make the music player have its own unique design on website pc ... its too
  // veritical and less horizontal".
  it("is a wide deck, the stage beside the sounds and the dials", () => {
    const wide = CSS.slice(CSS.indexOf("@media (min-width: 1024px), (orientation: landscape)"));
    expect(wide).toMatch(/\.panel \{\s*max-width: 880px;/);
    expect(wide.slice(10)).toMatch(/@media \(min-width: 1024px\), \(orientation: landscape\)[\s\S]*?\.room \{[^}]*grid-template-columns: minmax\(0, 1\.08fr\) minmax\(0, 1fr\);/);
    expect(SHEET).toContain("panelClassName={css.panel}");
  });
});
