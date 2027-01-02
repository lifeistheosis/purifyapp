// The profile's editor is a workbench (N42, his words: "the user cannot compare the two options that are given because they
// have to scroll all the way back up to see the change"). What a reader would notice if this broke: the card leaves the
// screen while they choose, or takes so much of it that the choices are out of sight; a choice taps and nothing on the card
// changes; something they have, or an older app put on, is not among the choices any more.

import { createElement } from "react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LookTiles, TOOLS, type Tool } from "@/components/community/profile/EditorLook";
import { SaveStrip, type StripLine } from "@/components/community/profile/SaveStrip";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import en from "@/lib/i18n/messages/en.json";
import { BADGE_ORDER, STANDING_BADGES } from "@/lib/profile/badges";
import { glideFrom, whereItStands } from "@/lib/profile/cardGlide";
import { BANNER_COLORS, BANNER_MOTIONS, DECORATIONS, EFFECTS, GREYS, NAME_COLORS, SEASONAL_DECORATIONS, SEASONAL_EFFECTS, THEMES, type Cosmetics } from "@/lib/profile/cosmetics";
import type { LookDraft } from "@/lib/profile/leftUnsaved";
import { stageFor } from "@/lib/profile/stage";

const DIR = "components/community/profile";
const read = (rel: string) => readFileSync(join(process.cwd(), rel), "utf8");
const words = en as Record<string, string>;
const css = read(`${DIR}/editor.css`).replace(/\/\*[\s\S]*?\*\//g, "");
const rule = (selector: string) => new RegExp(`(?:^|[\\n}])\\s*${selector.replace(/[.[\]():*+?^$|\\]/g, "\\$&")} \\{([^}]*)\\}`).exec(css)?.[1] ?? "";

/** Phones as they are: width, height, and what each keeps for itself at its top and its foot. */
const PHONES = [
  [320, 568, 20, 0], [360, 640, 24, 0], [360, 640, 24, 48], [375, 667, 20, 0], [412, 732, 24, 48], [360, 740, 24, 24], [360, 740, 24, 48],
  [360, 780, 28, 24], [360, 800, 30, 48], [375, 812, 50, 34], [390, 844, 47, 34], [412, 915, 36, 24], [430, 932, 59, 34], [434, 964, 42, 24],
] as const;

const NOTHING: LookDraft = { bannerColor: null, picture: false, themePrimary: null, themeAccent: null, decoration: null, effect: null, nameColor: null, bannerMotion: null, hiddenBadges: [] };
const PLAIN: Cosmetics = { bannerColor: null, bannerUrl: null, themePrimary: null, themeAccent: null, decoration: null, effect: null, nameColor: null, bannerMotion: null };
const PICTURE = "https://example.com/banner.webp";
/** What a reader may keep off their card: every badge but those that always stand. */
const BADGES = BADGE_ORDER.filter((id) => !STANDING_BADGES.includes(id));

function tiles(tool: Tool, more: Partial<LookDraft> = {}, o: { subscribed?: boolean; url?: string | null } = {}) {
  const { subscribed = true, url = null } = o;
  return renderToStaticMarkup(
    createElement(MessagesProvider, { locale: "en", messages: words } as Parameters<typeof MessagesProvider>[0], createElement(LookTiles, {
      tool,
      draft: { ...NOTHING, ...more },
      set: () => {},
      cosmetics: PLAIN,
      face: { name: "Anna of Kyiv", url: null },
      subscribed,
      badges: BADGES.map((id) => ({ id })),
      picture: { url, busy: false, onChoose: () => {}, onBack: () => {} },
      dayOf: (id: string) => ({ day: `day of ${id}` }),
      onUnlock: () => {},
    })),
  );
}
/** Each choice: its name, and whether it is the one that is on. */
const choices = (html: string) =>
  [...html.matchAll(/<(button|label)[^>]*data-piece=""[^>]*>[\s\S]*?<\/\1>/g)].map((m) => ({
    name: />([^<]+)<\/span>/.exec(m[0].slice(m[0].indexOf("data-piece-name")))?.[1] ?? "",
    on: /aria-checked="true"|aria-pressed="true"/.test(m[0]) || /pe-ring/.test(m[0]),
  }));

describe("the card, while a reader chooses", () => {
  it("stands over the choices on a phone, and beside them where both have room", () => {
    for (const [w, h, top, foot] of PHONES) expect(stageFor(w, h, 1, h - top - foot), `${w}x${h}`).toMatchObject({ way: "stack" });
    for (const [w, h, top, foot] of PHONES.filter((p) => p[1] - p[2] - p[3] > 700)) expect(stageFor(w, h, 1, h - top - foot), `${w}x${h}`).toMatchObject({ low: false, short: false });
    expect(stageFor(844, 390).way).toBe("side");
    for (const [w, h] of [[800, 1180], [1032, 800], [1280, 860]]) expect(stageFor(w, h), `${w}x${h}`).toMatchObject({ way: "wide", low: false });
  });

  // What each piece takes, read off the pages by checks/rows.mjs; a row is a tile of 68 with its name under it.
  it("leaves two rows of choices in sight on every phone, with the Save bar up (N42)", () => {
    for (const letters of [1, 1.15, 1.3, 1.44]) {
      const more = letters - 1;
      for (const [w, h, top, foot] of PHONES) {
        const free = h - top - foot;
        const s = stageFor(w, h, letters, free);
        const card = s.low ? 157 + 60 * more : s.band + s.face / 2 + 122 + 77 * more;
        const room = free - 51 - card - 4 - (s.short ? 0 : 74) - 80 - (s.tight ? 72 : 68 + 90 * more);
        // The lowest phones of all keep a row and a half in large letters: nothing else can leave.
        expect(room, `${w}x${h}, ${free} free, letters ${letters}`).toBeGreaterThan(free < 600 && letters > 1 ? 140 : 168);
      }
    }
  });

  it("leaves the choices the greater half of the screen, whatever the phone", () => {
    for (let h = 480; h <= 960; h += 20) {
      const s = stageFor(390, h);
      // The band, the half of the face that hangs under it, and four lines: the name, the handle, the status and room.
      const tall = s.low ? 46 + 78 : s.band + s.face / 2 + 112;
      expect(tall / h, `${h} tall`).toBeLessThan(0.4);
    }
  });

  it("says itself in few words on a low screen and in the largest letters", () => {
    expect(stageFor(320, 568)).toMatchObject({ low: true, short: true, tight: false });
    // By what is left between the phone's own bars, never by its height alone.
    expect(stageFor(360, 740, 1, 740)).toMatchObject({ low: false });
    expect(stageFor(360, 740, 1, 740 - 24 - 48)).toMatchObject({ low: true, short: false });
    expect(stageFor(412, 915, 1.35, 855)).toMatchObject({ low: false, tight: false, large: false });
    // The same letters on a lower phone leave the choices no room under the whole card: while its look is chosen it says the
    // name alone. What is typed in Words is still on it.
    expect(stageFor(360, 780, 1.35, 728)).toMatchObject({ low: true, tight: true, large: false });
    expect(stageFor(360, 780, 1.1, 728)).toMatchObject({ low: false, tight: false, large: false });
    expect(stageFor(390, 844, 1.6, 763)).toMatchObject({ low: true, large: true });
  });

  it("is held under the bar, which stays, with the tools under it", () => {
    expect(rule(".pe-stage")).toMatch(/position: sticky;\s*top: var\(--pe-top\);/);
    expect(rule(".pe-hold")).toMatch(/position: sticky;\s*top: calc\(var\(--pe-top\) \+ var\(--pe-card\)\);/);
    const editor = read(`${DIR}/ProfileEditor.tsx`);
    // The apps' top bar leaves on a long page, and the card would stand under nothing (lib/ui/scrollAway.ts).
    expect(editor).toContain('<div ref={held} data-under-bar="" className="pe-stage">');
    expect(read("lib/ui/scrollAway.ts")).toContain('UNDER_BAR_ATTR = "data-under-bar"');
    // Beside the choices, both are held: the shorter waits for the longer.
    expect(css).toMatch(/\.pe\[data-way="wide"\] :is\(\.pe-stage, \.pe-work\) \{\s*position: sticky;/);
  });

  it("plays a new choice once, and stands still while it is compared", () => {
    const editor = read(`${DIR}/ProfileEditor.tsx`);
    expect(editor).toMatch(/const set = \(patch: Partial<Draft>\) => \{[^}]*\}\s*: d\)\);\s*setMessage\(null\);\s*setBeside\(null\);/);
    expect(editor).toContain("still={beside !== null}");
    expect(css).not.toMatch(/infinite|filter|blur\(|will-change|radial-gradient|mix-blend/);
    for (const m of css.matchAll(/animation: (?!none)([^;]+);/g)) expect(m[1]).toMatch(/ backwards$/);
  });

  it("stands still with motion off", () => {
    const off = [...css.matchAll(/html\[data-motion="reduce"\] :is\(([^)]*)\) \{\s*(animation|transition): none;/g)];
    const stilled = (what: string) => off.filter((m) => m[2] === what).flatMap((m) => m[1].split(",").map((s) => s.trim()));
    const moved = (what: string) => [...css.matchAll(new RegExp(`(?:^|[\\n}])\\s*(\\.[^{}]+?) \\{[^}]*\\n\\s*${what}: (?!none)`, "g"))].map((m) => m[1].trim());
    expect(moved("animation").length).toBeGreaterThan(1);
    for (const s of moved("animation")) expect(stilled("animation"), s).toContain(s);
    for (const s of moved("transition")) expect(stilled("transition"), s).toContain(s);
  });
});

describe("the choices", () => {
  const named = (key: string) => {
    expect(words[key], key).toBeTruthy();
    return words[key];
  };
  // Older apps read the same ids and draw them their own way (the brief of N41: nobody loses anything).
  it("hold every piece there has ever been, under the name it has always had", () => {
    const want: Record<Exclude<Tool, "badges">, string[]> = {
      banner: [...GREYS, ...BANNER_COLORS].map((c) => named(`profile.color.${c.id}`)),
      theme: [...GREYS.map((g) => named(`profile.color.${g.id}`)), ...THEMES.map((x) => named(`profile.theme.${x.id}`))],
      frame: [...DECORATIONS, ...SEASONAL_DECORATIONS].map((d) => named(`profile.frameName.${d}`)),
      effect: [...EFFECTS, ...SEASONAL_EFFECTS].map((e) => named(`profile.effectName.${e}`)),
      motion: BANNER_MOTIONS.map((m) => named(`profile.bannerMotionName.${m}`)),
      name: NAME_COLORS.map((c) => named(`profile.nameColorName.${c}`)),
    };
    for (const [tool, names] of Object.entries(want)) {
      const shown = choices(tiles(tool as Tool)).map((c) => c.name);
      for (const n of names) expect(shown, `${tool}: ${n}`).toContain(n);
      // And none, which is free of everything.
      expect(shown[0], tool).toBe(named("profile.none"));
    }
    expect(choices(tiles("badges"))).toHaveLength(BADGES.length);
    expect(BADGES.length).toBeGreaterThan(5);
  });

  it("have one that is on, in every set", () => {
    for (const tool of TOOLS.filter((x) => x !== "badges")) expect(choices(tiles(tool)).filter((c) => c.on).map((c) => c.name), tool).toEqual([named("profile.none")]);
    expect(choices(tiles("frame", { decoration: "laurel" })).filter((c) => c.on).map((c) => c.name)).toEqual([named("profile.frameName.laurel")]);
    const gold = BANNER_COLORS.find((c) => c.id === "gold")!.hex;
    expect(choices(tiles("banner", { bannerColor: gold })).filter((c) => c.on).map((c) => c.name)).toEqual([named("profile.color.gold")]);
  });

  // A picture of their own lies over the cloth, and a cloth tapped under it changed nothing a reader could see.
  it("show a cloth in the place of the reader's own picture, and let the picture come back until it is saved", () => {
    const on = (more: Partial<LookDraft>) => choices(tiles("banner", more, { url: PICTURE })).filter((c) => c.on).map((c) => c.name);
    expect(on({ picture: true })).toEqual([named("profile.bannerPicture")]);
    expect(on({ picture: false })).toEqual([named("profile.none")]);
    // It waits on its own tile.
    expect(tiles("banner", {}, { url: PICTURE })).toContain(PICTURE);
    const src = read(`${DIR}/EditorLook.tsx`);
    expect(src.match(/set\(\{ bannerColor: [^}]*picture: false \}\)/g)).toHaveLength(2);
    expect(src).toContain("onClick={picture.url && !draft.picture ? picture.onBack : picture.onChoose}");
    const editor = read(`${DIR}/ProfileEditor.tsx`);
    expect(editor).toContain("bannerUrl: draft.picture ? profile.saved.bannerUrl : null,");
    expect(editor).toContain("onBack: () => set({ picture: true, bannerColor: saved.bannerColor }),");
    // It is let go at Save, and at nothing before it.
    expect(editor.match(/await removeBanner\(\)/g)).toHaveLength(1);
    expect(editor.indexOf("await removeBanner()")).toBeGreaterThan(editor.indexOf("async function save()"));
    expect(editor.indexOf("await removeBanner()")).toBeLessThan(editor.indexOf("async function changePhoto("));
  });

  it("put what is free first, then one line, then what comes with Plus", () => {
    const html = tiles("banner", {}, { subscribed: false });
    const at = (s: string) => html.indexOf(`>${s}<`);
    const free = GREYS.map((g) => at(named(`profile.color.${g.id}`)));
    const plus = BANNER_COLORS.map((c) => at(named(`profile.color.${c.id}`)));
    const line = at(named("profile.plusBody"));
    expect(Math.min(...free, ...plus, line)).toBeGreaterThan(0);
    expect(Math.max(...free)).toBeLessThan(line);
    expect(line).toBeLessThan(Math.min(...plus));
    // A member has one set and no line.
    expect(tiles("banner")).not.toContain(named("profile.plusBody"));
  });

  it("are drawn at rest, whatever is chosen", () => {
    for (const tool of TOOLS) {
      const html = tiles(tool, { effect: "incense", bannerMotion: "aurora", decoration: "candle" });
      for (const m of html.matchAll(/<[^>]*class="[^"]*\bpf-band\b[^"]*"[^>]*>/g)) expect(m[0], tool).toContain("data-still");
    }
  });
});

describe("the strip at the foot, over the choices", () => {
  const strip = (line: StripLine) =>
    renderToStaticMarkup(
      createElement(MessagesProvider, { locale: "en", messages: words } as Parameters<typeof MessagesProvider>[0], createElement(SaveStrip, { line }, createElement("button", { type: "button" }, "Unlock"))),
    );
  const said = (html: string) => /<p role="status" class="([^"]*)">([^<]*)</.exec(html)!;

  it("takes one row while Plus pieces alone are on, and still says it to a screen reader", () => {
    const html = strip({ text: words["profile.tryingNote"], tone: "unsaved", brief: true });
    expect(said(html)[1]).toBe("sr-only");
    expect(said(html)[2]).toBe(words["profile.tryingNote"]);
    expect(html).toContain("Unlock");
  });

  it("says what is unsaved, or what went wrong, in words", () => {
    expect(said(strip({ text: words["profile.unsaved"], tone: "unsaved" }))[1]).not.toContain("sr-only");
    expect(said(strip({ text: "No", tone: "error" }))[1]).not.toContain("sr-only");
  });

  it("is never wider than itself: at the largest letters its buttons stand one over the other", () => {
    expect(strip({ text: "x", tone: "unsaved", brief: true })).toMatch(/<div class="[^"]*\bmin-w-0 max-w-full flex-wrap\b[^"]*"><button/);
  });
});

describe("the card's two forms", () => {
  afterEach(() => vi.unstubAllGlobals());

  /** A page of made-up boxes: no DOM here, so each answers for its own place. */
  function page(at: Record<string, { left: number; top: number; width: number; font?: number }>, motion = "full") {
    const played: Record<string, { from: string; ms: number }> = {};
    const box = (name: string) => {
      const b = at[name];
      return b
        ? {
            name,
            style: { removeProperty: () => {}, overflow: "" },
            getBoundingClientRect: () => ({ left: b.left, right: b.left + b.width, top: b.top, bottom: b.top + 40, width: b.width }),
            animate: (frames: { transform: string }[], o: { duration: number }) => {
              played[name] = { from: frames[0].transform, ms: o.duration };
              return { finished: Promise.resolve() };
            },
          }
        : null;
    };
    const root = { ...box(".root"), querySelector: box, animate: () => {}, getBoundingClientRect: () => ({}) } as unknown as HTMLElement;
    vi.stubGlobal("getComputedStyle", (el: { name?: string }) => ({ direction: "ltr", fontSize: `${at[el.name ?? ""]?.font ?? 15}px` }));
    vi.stubGlobal("document", { documentElement: { dataset: { motion }, getAttribute: () => motion } });
    vi.stubGlobal("window", { matchMedia: () => ({ matches: motion === "reduce" }), location: { pathname: "/account/profile/edit" }, localStorage: { getItem: () => motion } });
    return { root, played };
  }
  const WHOLE = { ".pf-disc": { left: 16, top: 180, width: 98 }, ".pf-name": { left: 16, top: 303, width: 300, font: 28 }, ".pe-work": { left: 16, top: 416, width: 358 }, ".pe-card": { left: 0, top: 111, width: 390 } };
  const LOW = { ".pf-disc": { left: 16, top: 150, width: 68 }, ".pf-name": { left: 96, top: 165, width: 260, font: 22 }, ".pe-work": { left: 16, top: 236, width: 358 }, ".pe-card": { left: 0, top: 111, width: 390 } };

  it("go into one another in one movement, each piece from where it stood", () => {
    const stood = whereItStands(page(WHOLE).root);
    const { root, played } = page(LOW);
    glideFrom(root, stood);
    expect(played[".pf-disc"].from).toBe(`translate3d(0px, 30px, 0) scale(${98 / 68})`);
    expect(played[".pf-name"].from).toBe(`translate3d(-80px, 138px, 0) scale(${28 / 22})`);
    expect(played[".pe-work"].from).toBe("translate3d(0px, 180px, 0) scale(1)");
    expect(new Set(Object.values(played).map((p) => p.ms)).size).toBe(1);
  });

  it("and with motion off are simply there", () => {
    const stood = whereItStands(page(WHOLE, "reduce").root);
    const { root, played } = page(LOW, "reduce");
    glideFrom(root, stood);
    expect(played).toEqual({});
  });
});
