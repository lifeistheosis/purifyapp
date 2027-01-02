// 2026 Christmas, the season's look (2.0). His words, 2026-12-06: "I also want you to make a Christmas
// theme and allow everyone (doesn't need plus) to have it on and ensure its turned on automatically ...
// (also allow them to turn it on in settings if they want)"; "Christmas themed is snowy White, Green, Red";
// on the first drawing, "its cropped here. but make it even more christmasy"; and on the second, "call it
// 2026 Christmas and make it saved with every persons account that uses v2.0 Christmas version", with
// "Theirs for good" and "Kept on the phone". Then on build 108 (note 1): "keep the theme the user was already
// using ... And keep the onboard the same default color ... keep the default color when it drops but just
// ensure the users knows the new theme was added". The record: docs/plans/v2.0/christmas-look/README.md.

import fs from "node:fs";
import path from "node:path";

import sharp from "sharp";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CHRISTMAS, KEEPSAKE_KEY, KEEPSAKE_META, christmasSeason, cleanKeepsake, grantKeepsake, joinKeepsake, keepKeepsake, readKeepsake } from "@/lib/reader/christmas";
import { THEME_PREPAINT } from "@/lib/reader/prepaint";
import { FREE_THEMES, READING_THEMES } from "@/lib/reader/readingModes";
import { asWorn } from "@/lib/looks/__tests__/asWorn";
import roles from "@/lib/looks/roles.json";

const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8");
const code = (file: string) => read(file).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const CSS = asWorn();

/** A device's storage, as the window has it. */
function device(start: Record<string, string> = {}, { refuseWrites = false } = {}) {
  const store = new Map<string, string>(Object.entries(start));
  const storage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if (refuseWrites) throw new Error("QuotaExceededError");
      store.set(k, v);
    },
    removeItem: (k: string) => void store.delete(k),
  };
  vi.stubGlobal("window", { localStorage: storage });
  return { store, storage };
}

/** A clock that stands at one moment, as the pre-paint script reads it (new Date() and Date.now()). */
function clockAt(iso: string): DateConstructor {
  const t = new Date(iso).getTime();
  class Fixed extends Date {
    constructor(...args: ConstructorParameters<DateConstructor>) {
      super(...((args.length ? args : [t]) as [number]));
    }
    static now() {
      return t;
    }
  }
  return Fixed as unknown as DateConstructor;
}

/** The pre-paint script on a device at a moment: what it leaves on the page, and in storage. */
function prepaint(stored: Record<string, string>, iso: string, opts: { refuseWrites?: boolean } = {}) {
  const { store, storage } = device(stored, opts);
  const attrs: Record<string, string> = {};
  new Function("localStorage", "document", "Date", THEME_PREPAINT)(
    storage,
    { documentElement: { setAttribute: (k: string, v: string) => void (attrs[k] = v) } },
    clockAt(iso),
  );
  return { attrs, store };
}

afterEach(() => vi.unstubAllGlobals());

describe("the season", () => {
  it("is December 2026 by the phone's own calendar, and no other month or year", () => {
    expect(christmasSeason(new Date(2026, 11, 1, 0, 0))).toBe(true);
    expect(christmasSeason(new Date(2026, 11, 31, 23, 59))).toBe(true);
    expect(christmasSeason(new Date(2026, 10, 30, 23, 59))).toBe(false);
    expect(christmasSeason(new Date(2027, 0, 1, 0, 0))).toBe(false);
    // The look is dated: next December is not its season.
    expect(christmasSeason(new Date(2027, 11, 15))).toBe(false);
  });

  // Build 108 note 1: it was worn by itself for every reader through December, over their own palette.
  it("is never worn by itself: a reader keeps their own palette until they choose it", () => {
    const lib = code("lib/reader/christmas.ts");
    expect(lib).not.toMatch(/export function christmasWorn|export function setChristmas|export const CHRISTMAS_KEY/);
    for (const file of ["components/reader/ReaderPrefs.tsx", "components/catechism/ThemeRow.tsx", "components/theme/AppThemeController.tsx"]) {
      expect(code(file), file).not.toMatch(/christmasWorn|setChristmas/);
    }
    // Its shelf says it is free, never that it comes on by itself.
    const line = JSON.parse(read("lib/i18n/messages/en.json"))["settings.seasonShelfLine"];
    expect(line).toBe("Free for every reader through December, and yours to keep.");
  });

  it("is free to every reader, named 2026 Christmas, and shelved on its own", () => {
    expect(FREE_THEMES).toContain(CHRISTMAS);
    const look = READING_THEMES.find((t) => t.id === CHRISTMAS);
    expect(look?.label).toBe("2026 Christmas");
    expect(look?.season).toBe(true);
    expect(JSON.parse(read("lib/i18n/messages/en.json"))["settings.paletteChristmas"]).toBe("2026 Christmas");
  });
});

describe("the keepsake: theirs for good", () => {
  it("is kept on the device the day the app opens in the season, and never moved after", () => {
    const { store } = device();
    grantKeepsake(new Date(2026, 11, 6, 9, 0));
    expect(store.get(KEEPSAKE_KEY)).toBe("2026-12-06");
    grantKeepsake(new Date(2026, 11, 20));
    expect(readKeepsake()).toBe("2026-12-06");
  });

  it("is not given outside the season", () => {
    const { store } = device();
    grantKeepsake(new Date(2027, 0, 1, 0, 1));
    grantKeepsake(new Date(2026, 10, 30, 23, 59));
    expect(store.has(KEEPSAKE_KEY)).toBe(false);
  });

  it("is only ever a day of December 2026", () => {
    expect(cleanKeepsake("2026-12-25")).toBe("2026-12-25");
    for (const bad of ["2027-12-25", "2026-11-30", "2026-12-32", "yes", 1, null, undefined, {}]) expect(cleanKeepsake(bad), String(bad)).toBeNull();
    device();
    keepKeepsake("2027-01-01");
    expect(readKeepsake()).toBeNull();
  });

  it("joins the device and the account, each giving what it holds and neither taking it away", () => {
    expect(joinKeepsake("2026-12-06", undefined)).toEqual({ toDevice: null, toAccount: "2026-12-06" });
    expect(joinKeepsake(null, "2026-12-09")).toEqual({ toDevice: "2026-12-09", toAccount: null });
    expect(joinKeepsake("2026-12-06", "2026-12-09")).toEqual({ toDevice: null, toAccount: null });
    expect(joinKeepsake(null, null)).toEqual({ toDevice: null, toAccount: null });
    // Anything not a keepsake's day is nothing, on either side.
    expect(joinKeepsake("forged", "2026-12-01")).toEqual({ toDevice: "2026-12-01", toAccount: null });
  });

  it("goes into the account under its own name, written after the session event and never inside it", () => {
    const sync = code("components/theme/KeepsakeSync.tsx");
    expect(KEEPSAKE_META).toBe("purify_keepsake_christmas2026");
    expect(sync).toContain("supabase.auth.onAuthStateChange((_event, session) => {");
    expect(sync).toContain("if (session?.user) join(session.user.user_metadata);");
    expect(sync).toContain("const toAccount = joinKept(meta);");
    expect(sync).toMatch(/window\.setTimeout\(\(\) => \{[\s\S]*?\.updateUser\(\{ data: toAccount \}\)/);
    // Mounted once, for the whole app, on the website and in the apps.
    expect(code("components/layout/RootFrame.tsx")).toContain("<KeepsakeSync />");
  });
});

describe("the pre-paint script", () => {
  it("in the season paints a reader's own palette, keeps the keepsake, and marks the root", () => {
    const { attrs, store } = prepaint({ "purify.reader.theme": "black" }, "2026-12-12T15:00:00");
    expect(attrs).toEqual({ "data-season": "christmas", "data-keepsakes": CHRISTMAS, "data-reading-mode": "black" });
    expect(store.get(KEEPSAKE_KEY)).toBe("2026-12-12");
  });

  it("gives a new reader the default colours in the season, onboarding and all", () => {
    const { attrs } = prepaint({}, "2026-12-12T15:00:00");
    expect(attrs["data-look"]).toBeUndefined();
    expect(attrs["data-season"]).toBe("christmas");
  });

  it("paints the look for a reader who chose it", () => {
    const { attrs } = prepaint({ "purify.reader.theme": CHRISTMAS }, "2026-12-12T15:00:00");
    expect(attrs).toEqual({ "data-season": "christmas", "data-keepsakes": CHRISTMAS, "data-reading-mode": "parchment", "data-look": CHRISTMAS });
  });

  it("keeps a night's Candlelight for a reader who keeps Vespers", () => {
    const night = { "purify.reader.vespers": "1", "purify.reader.vespers.window": `${Date.UTC(2026, 11, 12, 14)},${Date.UTC(2026, 11, 13, 6)}` };
    const { attrs } = prepaint(night, "2026-12-12T15:00:00Z");
    expect(attrs["data-reading-mode"]).toBe("candlelight");
    expect(attrs["data-look"]).toBeUndefined();
  });

  it("still paints when the phone's storage refuses the keepsake's write", () => {
    const { attrs } = prepaint({ "purify.reader.theme": CHRISTMAS }, "2026-12-12T15:00:00", { refuseWrites: true });
    expect(attrs["data-look"]).toBe(CHRISTMAS);
  });

  it("after the season paints the reader's own palette, and keeps the look's page for a reader who keeps it", () => {
    expect(prepaint({ "purify.reader.theme": "black", [KEEPSAKE_KEY]: "2026-12-12" }, "2027-01-01T08:00:00").attrs).toEqual({ "data-keepsakes": CHRISTMAS, "data-reading-mode": "black" });
    expect(prepaint({ "purify.reader.theme": "black" }, "2027-01-01T08:00:00").attrs).toEqual({ "data-reading-mode": "black" });
    // Chosen by a tap, the look is stored like any palette, and worn after December.
    expect(prepaint({ "purify.reader.theme": CHRISTMAS, [KEEPSAKE_KEY]: "2026-12-12" }, "2027-03-01T08:00:00").attrs).toEqual({ "data-keepsakes": CHRISTMAS, "data-reading-mode": "parchment", "data-look": CHRISTMAS });
  });
});

describe("how the app is wired to it", () => {
  it("dresses the reader's own palette in the season, and gives the keepsake while it lasts", () => {
    const dresser = code("components/theme/AppThemeController.tsx");
    expect(dresser).toContain("const theme = allows(wanted) ? wanted : themeWorn(stored, allows);");
    // The reader's own, everywhere but the website's front page, which wears its own default (lib/reader/frontPage.ts).
    expect(dresser).toContain("const { mode, look } = wearsDefaultPalette(window.location) ? { mode: null, look: null } : themeAttributes(theme);");
    expect(dresser).not.toContain("? CHRISTMAS : theme");
    // The record of what was last put on the page stays the ref it was.
    expect(dresser).toContain("worn.current = { mode, look };");
    expect(dresser).toContain("grantKeepsake(at);");
  });

  it("stores the look when its page is tapped, as any palette, so it stays the reader's after December", () => {
    const prefs = code("components/reader/ReaderPrefs.tsx");
    expect(prefs).toContain("write(READING_THEME_KEY, t);");
    expect(prefs).not.toMatch(/if \(t === CHRISTMAS\) \{[\s\S]{0,200}return;/);
  });

  it("shelves it in Settings with the season's words in December and the keepsake's after, only for a reader who has it", () => {
    const gallery = code("components/settings/ReadingModeGallery.tsx");
    expect(gallery).toContain('data-season-shelf=""');
    expect(gallery).toContain('t("settings.seasonShelf")');
    expect(gallery).toContain('t("settings.keptShelf")');
    // The shelf for who keeps a look, and on it each look for who keeps that one (2026 Marble stands there too, N85).
    expect(CSS).toMatch(/html:not\(\[data-season="christmas"\]\):not\(\[data-keepsakes\]\) \[data-season-shelf\],\nhtml:not\(\[data-season="christmas"\]\):not\(\[data-keepsakes~="christmas2026"\]\) \[data-season-shelf\] \[data-kept="christmas2026"\],[^{]*\{\n display: none;/);
  });
});

describe("the look", () => {
  it("is snow white, evergreen and red: the page, the ink, and the house's red", () => {
    const { page, card, ink, accent, red } = roles.christmas2026;
    expect({ page, card, ink }).toEqual({ page: "#f1f4f6", card: "#ffffff", ink: "#143a26" });
    for (const c of [accent, red]) expect(c, "a red").toMatch(/^#(?:a|b)[0-9a-f](?:1|2)[0-9a-f]2[0-9a-f]$/);
  });

  it("makes the tab bar's lit tab red, in this look alone", () => {
    expect(CSS).toContain('[data-tab-link="lit"] {\n color: var(--tab);');
    const tabs = [...fs.readFileSync(path.join(process.cwd(), "app/looks.css"), "utf8").matchAll(/\/\* (.+?) \*\/\n[^{]+\{[^}]*--tab: var\(--(\w+)\);/g)].map((m) => [m[1], m[2]]);
    expect(tabs.length).toBeGreaterThan(20);
    expect(tabs.filter(([, color]) => color !== "ink")).toEqual([["2026 Christmas", "accent"]]);
    expect(code("components/nav/MobileTabBar.tsx")).toContain('data-tab-link={active ? "lit" : ""}');
  });

  // Build 108 note 2 (his word of 2026-12-06: "the fade on the bottom of the theme is a little too high"), and on
  // January 1, 2027 the fade went from every look: the garland lies at the end of a page, whole, over nothing.
  it("hangs its garland at the end of a page, as wide as a phone and as tall as the garland is there", async () => {
    const { width, height } = await sharp(path.join(process.cwd(), "public/themes/christmas-2026.webp")).metadata();
    const looks = fs.readFileSync(path.join(process.cwd(), "app/looks.css"), "utf8");
    const block = /html\[data-look="christmas2026"\][^{]*\{([^}]*)\}/.exec(looks)![1];
    expect(block).toContain('--end: url("/themes/christmas-2026.webp") center bottom / min(100%, 480px) auto repeat-x;');
    const [, tall, most] = /--end-h: min\((\d+)vw, (\d+)px\);/.exec(block)!.map(Number);
    // Half the page's width: what the garland is for its width (448 to 900), at any phone's. Past 480 it runs on at the height it has there.
    expect(tall / 100).toBeGreaterThanOrEqual(height! / width!);
    expect(tall / 100).toBeLessThan(height! / width! + 0.01);
    expect(most).toBe((480 * tall) / 100);
    expect(CSS).not.toMatch(/body::after/);
  });

  it("lays its garland whole: nothing of a leaf reaches the picture's top edge, where it would be cut straight across", async () => {
    // His note on the first drawing, "its cropped here": the holly was cut in two and laid over the top edge.
    const { data, info } = await sharp(path.join(process.cwd(), "public/themes/christmas-2026.webp")).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    let top = 0;
    for (let y = 0; y < 4; y++) for (let x = 0; x < info.width; x++) top = Math.max(top, data[(y * info.width + x) * 4 + 3]);
    expect(top).toBe(0);
  });
});
