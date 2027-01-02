// Reading-theme ids are persisted in localStorage and mirrored into a
// data attribute that CSS keys on, so id stability and strict coercion
// are the contract worth pinning.
//
// Since 2026-08-09 this file also holds the promise that light mode is free.
//
// On 2026-07-25 Purify answered a reader publicly: an app-wide light mode was
// going on the roadmap, it would not sit behind a paywall, and "being able to
// read is
// a premium feature". The request came from elderly readers who reported
// dizziness on the dark palette.
//
// The palette itself has worked since AppThemeController landed in the root
// layout. It was called Parchment, filed under premium reading modes, and gated
// with Candlelight and Monastery. Ungating it is a two-line change, and so is
// re-gating it by accident during a refactor of the entitlement layer. So the
// promise is asserted rather than remembered.
//
// Since 2026-10-10 it holds a second one: True black is free. The owner said
// that day that the touches which make Purify feel at home on a phone, true
// black among them, are free to every reader. The free list below grew from
// two to three on purpose, and for that reason only.

import { describe, it, expect } from "vitest";
import {
  COLLECTION_THEME_IDS,
  FREE_THEMES,
  READING_THEMES,
  READING_THEME_KEY,
  THEME_FAMILIES,
  coerceReadingTheme,
  isCollectionTheme,
  isFreeTheme,
  isLook,
  themeAttributes,
  themesOfFamily,
  type ReadingTheme,
} from "@/lib/reader/readingModes";

describe("READING_THEMES", () => {
  it("carries the five shipped modes with stable ids", () => {
    // Order changed on 2026-08-09 so the two free palettes come first: this
    // array is what the settings grid renders, and a reader should meet the
    // palettes they can actually use before the ones they cannot. The IDS are
    // the contract; the order is a deliberate, and therefore pinned, choice.
    //
    // Four became five on 2026-10-10 with True black (1.6). It is free, so
    // it sits with the free palettes, and after Light so that Dark and Light
    // keep the first row of the grid a reader already knows.
    //
    // Collection palettes (v1.4) are filtered out here: they sit after the
    // five and are shown only once their collection is complete, so they do
    // not change what a reader meets first.
    //
    // The looks (1.9) are filtered out too: fourteen Plus themes chosen on a
    // page of their own, held by "the looks" below.
    expect(READING_THEMES.filter((t) => !t.collection && !t.look).map((t) => t.id)).toEqual([
      "default",
      "parchment",
      "black",
      "candlelight",
      "monastery",
    ]);
  });

  it("keeps the collection palettes after the five, flagged and paid", () => {
    const ids = READING_THEMES.map((t) => t.id);
    const firstCollection = ids.findIndex((id) => isCollectionTheme(id));
    expect(firstCollection).toBeGreaterThan(ids.indexOf("monastery"));
    for (const t of READING_THEMES.filter((t) => t.collection)) {
      expect(isCollectionTheme(t.id)).toBe(true);
      expect(isFreeTheme(t.id), `${t.id} is a Plus item`).toBe(false);
    }
    expect([...COLLECTION_THEME_IDS].sort()).toEqual(["cappadocian", "councils"]);
    expect(isCollectionTheme("candlelight")).toBe(false);
  });

  it("every theme has a label and blurb", () => {
    for (const t of READING_THEMES) {
      expect(t.label.length).toBeGreaterThan(0);
      expect(t.blurb.length).toBeGreaterThan(0);
    }
  });

  it("the storage key is namespaced with the reader prefs family", () => {
    expect(READING_THEME_KEY).toBe("purify.reader.theme");
  });

  it("names the light palette something a reader searching for light finds", () => {
    const parchment = READING_THEMES.find((t) => t.id === "parchment");
    expect(parchment, "parchment must stay in the registry").toBeDefined();
    expect(parchment!.label.toLowerCase()).toContain("light");
  });

  it("carries no em dash in a label or blurb", () => {
    for (const t of READING_THEMES) {
      expect(t.label.includes("—"), t.id).toBe(false);
      expect(t.blurb.includes("—"), t.id).toBe(false);
    }
  });
});

describe("coerceReadingTheme", () => {
  it("passes every valid id through", () => {
    for (const t of READING_THEMES) {
      expect(coerceReadingTheme(t.id)).toBe<ReadingTheme>(t.id);
    }
  });

  it("keeps the parchment id, so a stored preference survives the rename", () => {
    // The label became "Light" but the id did not move. A reader who chose the
    // palette before the rename must not be silently reset to dark.
    expect(coerceReadingTheme("parchment")).toBe("parchment");
  });

  it("falls back to default for junk, null, undefined, and empty", () => {
    expect(coerceReadingTheme("sepia")).toBe("default");
    expect(coerceReadingTheme("CANDLELIGHT")).toBe("default");
    expect(coerceReadingTheme("")).toBe("default");
    expect(coerceReadingTheme(null)).toBe("default");
    expect(coerceReadingTheme(undefined)).toBe("default");
    // "light" is what a reader sees, not what is stored. It must not resolve.
    expect(coerceReadingTheme("light")).toBe("default");
  });
});

describe("the free palettes", () => {
  it("keeps light mode out of the paid layer", () => {
    expect(
      isFreeTheme("parchment"),
      "light mode must never be sold",
    ).toBe(true);
  });

  it("keeps the dark default free, which it must be as the fallback", () => {
    expect(isFreeTheme("default")).toBe(true);
  });

  it("keeps Candlelight and Monastery in the paid layer", () => {
    // Not a promise to anyone, just the current split. If these move, it is a
    // pricing decision and belongs in a commit message, not a refactor. The
    // tier they sit on moved from Pro to Plus on 2026-08-12; which tier is
    // asserted in lib/premium/__tests__/plans.test.ts, not here, because this
    // file only knows free from paid.
    expect(isFreeTheme("candlelight")).toBe(false);
    expect(isFreeTheme("monastery")).toBe(false);
  });

  it("keeps true black out of the paid layer", () => {
    // The owner's word of 2026-10-10: the phone-native touches are free.
    // True black is the Dark palette on a ground an OLED screen switches
    // off, not a new look, so there is nothing in it to sell.
    expect(isFreeTheme("black"), "true black is free to every reader").toBe(true);
    expect(isCollectionTheme("black")).toBe(false);
  });

  it("lists exactly the free palettes: the three, and the two looks that are given", () => {
    // Two until 2026-10-10. The third is True black, added on purpose (see
    // the test above). A fourth is a pricing decision and wants the same:
    // the season's look is the fourth, by his word of 2026-12-06 ("allow
    // everyone (doesn't need plus) to have it on"; lib/reader/christmas.ts).
    // The look of 2026 is the fifth, by his word of 2027-01-02 ("a unique
    // theme to unlock", "no free premium"; lib/reader/marble.ts).
    expect([...FREE_THEMES].sort()).toEqual(["black", "christmas2026", "default", "marble2026", "parchment"]);
  });

  it("gives every reader somewhere to cycle to", () => {
    // The toolbar pill cycles within what a reader is allowed. One option
    // would make it a button that does nothing.
    expect(FREE_THEMES.length).toBeGreaterThan(1);
  });

  it("offers the free palettes before the paid ones", () => {
    const ids = READING_THEMES.map((t) => t.id);
    const lastFree = Math.max(...FREE_THEMES.map((f) => ids.indexOf(f)));
    const firstPro = Math.min(
      ...ids.filter((id) => !isFreeTheme(id)).map((id) => ids.indexOf(id)),
    );
    expect(lastFree).toBeLessThan(firstPro);
  });
});

// The looks (1.9): the owner's words of 2026-11-10, "make a lot more designs"
// and "I want clean and unique". Fifteen Plus themes in four families, each
// worn over Dark or over Light as a second attribute, so the rules written
// for those two palettes answer every one of them
// (docs/1.9-build/notes/themes-fable.md, "The third set"). Eighteen were
// made: Fire came out the same day, by his word ("remove fire"), and Galilee
// and Patmos, the two of the sea, on 2026-11-13 ("remove the sea theme from
// the app", "Both"); retiredThemes.test.ts beside this one holds what became
// of each.
// The season's look (2.0; his word, 2026-12-06, "call it 2026 Christmas"): one
// look, free, over Light, in no family, shelved on its own (lib/reader/christmas.ts).
// Beside it since January 2, 2027 the look of 2026, given for a Purify 2026 Wrapped saved or shared (lib/reader/marble.ts).
describe("the looks that are given", () => {
  it("are 2026 Christmas and 2026 Marble: free, worn over Light, in no family", () => {
    const given = READING_THEMES.filter((t) => t.season);
    expect(given.map((t) => [t.id, t.label, t.look, t.family ?? null])).toEqual([
      ["christmas2026", "2026 Christmas", "light", null],
      ["marble2026", "2026 Marble", "light", null],
    ]);
    for (const { id } of given) {
      expect(isFreeTheme(id)).toBe(true);
      expect(isCollectionTheme(id)).toBe(false);
      expect(themeAttributes(id)).toEqual({ mode: "parchment", look: id });
    }
  });
});

describe("the looks", () => {
  // The fourteen of the families; the season's look stands on its own (below).
  const looks = READING_THEMES.filter((t) => t.look && !t.season);

  it("are the fourteen, in the order the picker shelves them, with ids that must not move", () => {
    expect(looks.map((t) => t.id)).toEqual([
      "nightsky",
      "dawn",
      "incense",
      "athos",
      "forest",
      "jordan",
      "blush",
      "rose",
      "lavender",
      "olive",
      "mosaic",
      "stone",
      "damask",
      "linen",
    ]);
  });

  it("are Purify Plus, every one: what Plus includes is the owner's to change, not a refactor's", () => {
    for (const t of looks) {
      expect(isFreeTheme(t.id), `${t.id} is a Plus theme`).toBe(false);
      expect(isCollectionTheme(t.id), t.id).toBe(false);
      expect(isLook(t.id), t.id).toBe(true);
    }
    for (const id of ["default", "parchment", "black", "candlelight", "monastery", "councils", "cappadocian", "sepia"]) expect(isLook(id), id).toBe(false);
  });

  it("are seven over Dark and seven over Light", () => {
    expect(looks.filter((t) => t.look === "dark").map((t) => t.id)).toEqual(["nightsky", "dawn", "incense", "athos", "forest", "mosaic", "damask"]);
    expect(looks.filter((t) => t.look === "light").map((t) => t.id)).toEqual(["jordan", "blush", "rose", "lavender", "olive", "stone", "linen"]);
  });

  it("put a look on the page as data-look, over Dark or over Light's own mode, and leave the old palettes as they were", () => {
    expect(themeAttributes("default")).toEqual({ mode: null, look: null });
    expect(themeAttributes("parchment")).toEqual({ mode: "parchment", look: null });
    expect(themeAttributes("black")).toEqual({ mode: "black", look: null });
    expect(themeAttributes("candlelight")).toEqual({ mode: "candlelight", look: null });
    expect(themeAttributes("councils")).toEqual({ mode: "councils", look: null });
    expect(themeAttributes("athos")).toEqual({ mode: null, look: "athos" });
    expect(themeAttributes("nightsky")).toEqual({ mode: null, look: "nightsky" });
    // A light look keeps Light's mode beside it, so Light's two hundred rules answer it.
    expect(themeAttributes("rose")).toEqual({ mode: "parchment", look: "rose" });
    expect(themeAttributes("linen")).toEqual({ mode: "parchment", look: "linen" });
  });

  it("stand in four families, each look in one, with Candlelight and Monastery shelved after the looks", () => {
    expect(THEME_FAMILIES.map((f) => f.id)).toEqual(["night", "land", "garden", "sanctuary"]);
    for (const t of looks) expect(THEME_FAMILIES.some((f) => f.id === t.family), `${t.id} has a family`).toBe(true);
    expect(themesOfFamily("night").map((t) => t.id)).toEqual(["nightsky", "dawn", "incense", "candlelight"]);
    expect(themesOfFamily("land").map((t) => t.id)).toEqual(["athos", "forest", "jordan"]);
    expect(themesOfFamily("garden").map((t) => t.id)).toEqual(["blush", "rose", "lavender", "olive"]);
    expect(themesOfFamily("sanctuary").map((t) => t.id)).toEqual(["mosaic", "stone", "damask", "linen", "monastery"]);
    // Every palette is on a shelf of the picker but the free three and the two earned.
    for (const t of READING_THEMES) expect(Boolean(t.family), t.id).toBe(!isFreeTheme(t.id) && !t.collection);
  });

  it("name five of them as the quote pictures name the looks they are painted from", () => {
    const named = Object.fromEntries(looks.filter((t) => t.labelKey?.startsWith("picture.look.")).map((t) => [t.id, t.labelKey]));
    expect(named).toEqual({
      dawn: "picture.look.dawn",
      blush: "picture.look.blush",
      rose: "picture.look.rose",
      lavender: "picture.look.lavender",
      olive: "picture.look.olive",
    });
  });

  it("have a family name and a line with keys of their own, and no em dash", () => {
    for (const f of THEME_FAMILIES) {
      expect(f.label.length && f.line.length, f.id).toBeGreaterThan(0);
      expect(f.labelKey).toMatch(/^settings\.family[A-Z]/);
      expect(f.lineKey).toBe(`${f.labelKey}Line`);
      expect(`${f.label}${f.line}`.includes("\u2014"), f.id).toBe(false);
    }
  });
});
