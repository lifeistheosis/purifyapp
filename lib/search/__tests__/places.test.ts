// Where the one search can be turned: its doors, each door's kinds, the
// names a caller may give, and the one way to open it (lib/search/open.ts).
//
// What a reader would notice if this broke: a window with no picture or a key
// printed for its name; Theology's pill opening on Everything; the
// dictionary's field opening anywhere but its words; a magnifier that opens
// the wrong place for the page it is on; a field at rest that says one thing
// and the search it opens another.

import fs from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { SEARCH_OPEN_EVENT, openSearch, placeOf, wordsOf } from "@/lib/search/open";
import {
  DOORS,
  DOOR_HINT,
  DOOR_KINDS,
  EVERYTHING,
  GROUP_DOOR,
  KIND_LABEL,
  PLACES,
  askOf,
  chipsOf,
  placeForPath,
  turnFor,
} from "@/lib/search/places";
import { GROUP_ORDER } from "@/lib/search/types";
import { THEOLOGY_SECTIONS } from "@/lib/theology/searchKinds";

const ROOT = process.cwd();
const EN = JSON.parse(fs.readFileSync(path.join(ROOT, "lib/i18n/messages/en.json"), "utf8")) as Record<string, string>;

describe("the doors", () => {
  it("are named by lines every catalog has, and wear pictures the apps carry", () => {
    expect(DOORS[0].id).toBe("all");
    expect(DOORS[0].picture).toBeUndefined();
    for (const door of DOORS) {
      expect(EN[door.labelKey], door.id).toBeTruthy();
      if (door.id === "all") continue;
      // A window cut small for it, and the part's own page.
      expect(door.picture, door.id).toMatch(/^\/art\/window\/[a-z]+\.v\d+\.webp$/);
      expect(fs.statSync(path.join(ROOT, "public", door.picture!)).size, door.picture).toBeLessThan(16_000);
      expect(fs.existsSync(path.join(ROOT, "app/(app)", door.page!, "page.tsx")), door.page).toBe(true);
    }
    expect(new Set(DOORS.map((d) => d.id)).size).toBe(DOORS.length);
  });

  it("name their kinds and lines by keys English has", () => {
    for (const key of [...Object.values(KIND_LABEL), ...Object.values(DOOR_HINT)]) expect(EN[key], key).toBeTruthy();
    for (const group of GROUP_ORDER) {
      const door = GROUP_DOOR[group];
      if (door) expect(DOORS.some((d) => d.id === door), group).toBe(true);
    }
  });

  it("give Theology the library's own kinds in its own order, the dictionary after them", () => {
    expect(DOOR_KINDS.theology).toEqual([...THEOLOGY_SECTIONS.map((s) => s.toLowerCase()), "dictionary"]);
    // No chips where a door holds one kind, and never one that says the door's own name again.
    for (const door of ["all", "bible", "history", "shop"] as const) expect(DOOR_KINDS[door]).toBeUndefined();
    expect(chipsOf("saints")).toEqual(["writings"]);
    for (const door of DOORS) for (const kind of chipsOf(door.id)) expect(EN[KIND_LABEL[kind]], kind).not.toBe(EN[door.labelKey]);
  });

  it("say in the field what the field at rest they are opened from says", () => {
    const placed = ["components/bible/BibleSearch.tsx", "components/saints/SaintSearch.tsx", "components/dictionary/Dictionary.tsx", "components/prayers/PrayerSearch.tsx"];
    for (const file of placed) {
      const [, place] = /place="([a-z]+)"/.exec(fs.readFileSync(path.join(ROOT, file), "utf8")) ?? [];
      const [, line] = /placeholderKey="([^"]+)"/.exec(fs.readFileSync(path.join(ROOT, file), "utf8")) ?? [];
      expect(askOf(turnFor(place)), file).toBe(line);
    }
    for (const turn of Object.values(PLACES)) expect(EN[askOf(turn)], askOf(turn)).toBeTruthy();
    expect(askOf(EVERYTHING)).toBe("search.ariaLabel");
  });
});

describe("a place's name", () => {
  it("turns the search to its door, and the dictionary to Theology's Dictionary", () => {
    expect(turnFor("theology")).toEqual({ door: "theology", kind: null });
    expect(turnFor("bible")).toEqual({ door: "bible", kind: null });
    expect(turnFor("dictionary")).toEqual({ door: "theology", kind: "dictionary" });
    expect(turnFor("Theology")).toEqual({ door: "theology", kind: null });
    for (const [name, turn] of Object.entries(PLACES)) {
      expect(DOORS.some((d) => d.id === turn.door), name).toBe(true);
      if (turn.kind) expect(DOOR_KINDS[turn.door], name).toContain(turn.kind);
    }
  });

  it("opens on Everything when it names nothing the search knows", () => {
    expect(turnFor(undefined)).toEqual(EVERYTHING);
    expect(turnFor("")).toEqual(EVERYTHING);
    expect(turnFor("somewhere")).toEqual(EVERYTHING);
  });

  it("is read from the address when an opening names none", () => {
    expect(placeForPath("/theology/filioque")).toBe("theology");
    expect(placeForPath("/heresies/arianism")).toBe("theology");
    expect(placeForPath("/apologetics/sola-scriptura")).toBe("theology");
    expect(placeForPath("/dictionary")).toBe("dictionary");
    expect(placeForPath("/bible/john/3")).toBe("bible");
    expect(placeForPath("/saints/basil-the-great/on-the-holy-spirit")).toBe("saints");
    expect(placeForPath("/chants/prayer-rope-anthem")).toBe("prayers");
    expect(placeForPath("/history?era=early")).toBe("history");
    expect(placeForPath("/")).toBe("all");
    expect(placeForPath("/today")).toBe("all");
    expect(placeForPath(null)).toBe("all");
  });
});

describe("the one way to open it", () => {
  const had = (globalThis as { window?: unknown }).window;
  afterEach(() => {
    if (had === undefined) delete (globalThis as { window?: unknown }).window;
    else (globalThis as { window?: unknown }).window = had;
  });

  it("is one event with the place in it, and nothing at all where there is no window", () => {
    delete (globalThis as { window?: unknown }).window;
    expect(() => openSearch("theology")).not.toThrow();

    const target = new EventTarget();
    (globalThis as { window?: unknown }).window = target;
    const heard: (string | undefined)[] = [];
    target.addEventListener(SEARCH_OPEN_EVENT, (e) => heard.push(placeOf(e)));
    const words: string[] = [];
    target.addEventListener(SEARCH_OPEN_EVENT, (e) => words.push(wordsOf(e)));
    openSearch("theology");
    openSearch();
    // The Bible's picker hands on the words typed there (components/bible/picker/BookPicker.tsx).
    openSearch("bible", " love one another ");
    expect(SEARCH_OPEN_EVENT).toBe("purify:search-open");
    expect(heard).toEqual(["theology", undefined, "bible"]);
    expect(words).toEqual(["", "", "love one another"]);
    // An event from anywhere else under the name reads as naming no place.
    expect(placeOf(new Event(SEARCH_OPEN_EVENT))).toBeUndefined();
    expect(placeOf(new CustomEvent(SEARCH_OPEN_EVENT, { detail: { place: 7 } }))).toBeUndefined();
  });
});
