// The Herald as a process and not a matter of taste (docs/HERALD.md; his word, 2026-12-25: "ensure the harold system is
// objective and systemized so it's not just random try and figure it out process"). What is new is found by comparing
// the two trees; each thing found is told by a line of the note or left out for one of five reasons; the note has one
// form and one order; and all of it opens on one day, by itself. 2.1 is why: its note was written from memory, left out
// the new bell, and called a redrawn Calendar new.

import fs from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

import checklist from "@/data/changelog/checklists/2.1.json";
import manifest from "@/data/library/new.json";
import { latestPatch } from "@/lib/changelog";
import { playText } from "@/lib/drop/playText";
import { pointsFrom } from "@/lib/drop/compose";
import { PLAY_LANGUAGES, languagesOf } from "@/lib/drop/kit";
import { releaseItems } from "@/lib/notifications/sources";
import { addressOf, family, newPages, newWords } from "@/scripts/lib/herald-found.mjs";

import { bannerOf } from "../banner";
import { displayDateToIso } from "../dates";
import { ENTRIES } from "../entries";
import { NOT_TOLD, accountProblems, libraryProblems, noteProblems, type Accounts } from "../herald";
import { untilItsDay } from "../notes";
import { OPENS_AT, isTold, mayTell, toldVersion } from "../opens";
import { tourNow } from "../tour";
import type { NoteItem } from "../updateHierarchy";
import { CURRENT_VERSION, featureRelease } from "../version";

const SECTIONS = manifest.sections as Record<string, string[]>;
const own = ENTRIES.find((e) => e.version === manifest.release)!;

afterEach(() => vi.useRealTimers());

describe("what is new is found, not remembered", () => {
  it("knows a new part by its words: a family that was not there, or one that grew by three", () => {
    expect([family("prayers.rope.title"), family("settings.church"), family("home")]).toEqual(["prayers.rope", "settings", "home"]);
    const was = { "settings.a": "A", "shop.kind.ring": "Ring" };
    const now = { ...was, "settings.b": "B", "settings.c": "C", "church.none": "None", "church.cyprus": "Cyprus", "church.russia": "Russia", "church.x.y": "Y" };
    // Two more words in Settings is not a thing; two families that were not there are.
    expect(newWords(was, now).map((f) => f.id)).toEqual(["words:church", "words:church.x"]);
    expect(newWords(was, { ...now, "settings.d": "D" }).map((f) => [f.id, f.words.length])).toEqual([["words:church", 3], ["words:church.x", 1], ["words:settings", 3]]);
  });

  it("knows a new page by its address, and never the admin's", () => {
    expect(addressOf("app/(app)/prayers/prayer-rope/page.tsx")).toBe("/prayers/prayer-rope");
    const was = ["app/page.tsx", "app/(app)/prayers/page.tsx"];
    const now = [...was, "app/(app)/prayers/prayer-rope/page.tsx", "app/(app)/prayers/prayer-rope/loading.tsx", "app/admin/stock-preview/page.tsx", "app/(app)/shop/[store]/[piece]/page.tsx"];
    expect(newPages(was, now).map((f) => f.id)).toEqual(["page:/prayers/prayer-rope", "page:/shop/[store]/[piece]"]);
    // Moved between groups is the same address, so it is not new.
    expect(newPages(["app/(app)/calendar/page.tsx"], ["app/(site)/calendar/page.tsx"])).toEqual([]);
  });
});

describe("each thing found is told, or has one of five reasons", () => {
  const items: NoteItem[] = [
    { title: "Prayer rope", text: "A knot for every Jesus Prayer.", href: "/prayers/prayer-rope" },
    { category: "library", text: "The bell is one list by day." },
  ];
  const good: Accounts = { "words:prayers.rope": "Prayer rope", "words:notifications": ["The bell is one list by day.", { not: "few", why: "Pin is a moderator's." }] };
  const ids = Object.keys(good);

  it("passes a note that tells everything", () => expect(accountProblems(ids, good, items)).toEqual([]));

  it.each<[string, readonly string[], Accounts | undefined, NoteItem[], RegExp]>([
    ["a new thing nobody has placed", [...ids, "words:church"], good, items, /words:church is new, and nothing says where/],
    ["a blank left by `find`", ids, { ...good, "words:prayers.rope": "" }, items, /words:prayers\.rope is new, and nothing says where/],
    ["no accounts at all", ids, undefined, items, /words:prayers\.rope is new/],
    ["a line the note does not have", ids, { ...good, "words:notifications": "The bell, revamped." }, items, /the note has no such line/],
    ["a reason of one's own", ids, { ...good, "words:notifications": { not: "small" as never, why: "It is small." } }, items, /"small" is not one of the reasons/],
    ["a reason with no why", ids, { ...good, "words:notifications": { not: "off", why: " " } }, items, /does not say why/],
    ["a thing that is not new any more", ["words:prayers.rope"], good, items, /words:notifications was not found new/],
    ["a redrawn page under New", ids, good, [...items, { title: "Calendar", text: "Quick to move from day to day.", href: "/calendar" }], /"Calendar" stands under New, and nothing new was found behind it/],
  ])("refuses %s", (_name, found, accounts, note, says) => {
    expect(accountProblems(found, accounts, note).join("\n")).toMatch(says);
  });

  it("holds this version's own, as `herald.mjs find` left it", () => {
    expect(Object.keys(checklist.found).length).toBeGreaterThan(0);
    expect(accountProblems(Object.keys(checklist.found), checklist.found as Accounts, own.items)).toEqual([]);
    expect(Object.keys(NOT_TOLD)).toEqual(["few", "days", "off", "part", "site"]);
  });

  // The front page's new title (2.1) is new, and the apps open on Today and never show that page.
  it("lets what only the website has stand untold, with its why", () => {
    const only = (why: string): Accounts => ({ ...good, "words:home.heroH1": { not: "site", why } });
    expect(accountProblems([...ids, "words:home.heroH1"], only("The front page's title."), items)).toEqual([]);
    expect(accountProblems([...ids, "words:home.heroH1"], only(""), items).join()).toMatch(/does not say why/);
  });
});

// 2.1's two prayers came in after its note was written: the note named neither, nothing outlined them, and
// scripts/herald.mjs passed (found by Posts, 2026-12-25).
describe("what joined the library is told, all of it", () => {
  const sections = { saints: ["/saints/a", "/saints/b", "/saints/c", "/saints/d"], chants: [], prayers: ["/prayers/prayer-rope", "/prayers/departed"] };
  const rope: NoteItem = { title: "Prayer rope", text: "A knot for every Jesus Prayer.", href: "/prayers/prayer-rope" };
  const saints = (text: string): NoteItem => ({ category: "saints", title: "Saints", text, href: "/saints" });
  const prayer: NoteItem = { category: "library", title: "Prayers for the departed", text: "The prayer book", href: "/prayers/departed" };

  it("holds this version's own, its two prayers by name", () => {
    expect(libraryProblems(own.items, SECTIONS)).toEqual([]);
    const without = own.items.filter((it) => typeof it === "string" || !["/prayers/thanksgiving", "/prayers/departed"].includes(it.href ?? ""));
    expect(libraryProblems(without, SECTIONS)).toEqual(expect.arrayContaining([expect.stringContaining("/prayers/thanksgiving is new"), expect.stringContaining("/prayers/departed is new")]));
  });

  it("passes many by their number and few by name, a row of New already told", () => expect(libraryProblems([rope, saints("4 new"), prayer], sections)).toEqual([]));

  it.each<[string, NoteItem[], RegExp]>([
    ["a prayer nobody named", [rope, saints("4 new")], /\/prayers\/departed is new, and the note does not name it/],
    ["a section past three with no number", [rope, prayer], /4 are new in saints, and the note does not say so/],
    ["a number that is not true", [rope, saints("3 new"), prayer], /4 are new in saints, and the note says "3 new"/],
    ["a row with nothing new behind it", [rope, saints("4 new"), prayer, { category: "library", title: "Chants", text: "5 new", href: "/chants" }], /"Chants" stands in the library, and nothing new was found behind it/],
  ])("refuses %s", (_name, items, says) => expect(libraryProblems(items, sections).join("\n")).toMatch(says));

  it("is asked by the one command, which says NO", () => {
    const command = fs.readFileSync("scripts/herald.mjs", "utf8");
    expect(command).toContain("const untold = libraryProblems(note.items, manifest.sections);");
    expect(command).toContain("line(!untold.length, ");
  });
});

describe("one list, in one form and one order", () => {
  const row = (title: string, href: string): NoteItem => ({ title, text: "One line.", href });
  const filed = (title: string, href: string): NoteItem => ({ category: "library", ...(row(title, href) as object), text: "4 new" }) as NoteItem;

  it("holds this version's own", () => expect(noteProblems(own.items, SECTIONS)).toEqual([]));

  it.each<[string, NoteItem[], RegExp]>([
    ["a note that names nothing", ["Everything is better."], /names nothing new/],
    ["seven new things", Array.from({ length: 7 }, (_, i) => row(`Thing ${i}`, "/prayers")), /New has 7 lines: 6 at most/],
    ["a long line", [row("Prayer rope", "/prayers"), "x".repeat(61)], /over 60 letters/],
    ["New out of the tabs' order", [row("Your Church", "/settings/calendar"), row("Prayer rope", "/prayers/prayer-rope"), row("Find a parish", "/parishes")], /New is out of order/],
    ["the library out of Discover's order", [row("Prayer rope", "/prayers"), filed("Reading", "/reading"), filed("Saints", "/saints")], /The library is out of order/],
  ])("refuses %s", (_name, items, says) => {
    expect(noteProblems(items, { saints: [], reading: [], history: [] }).join("\n")).toMatch(says);
  });
});

describe("one day, and it opens by itself", () => {
  const before = new Date(OPENS_AT - 60_000);
  const after = new Date(OPENS_AT);

  it("is the note's own day, from the first minute of it in New York", () => {
    expect(displayDateToIso(own.date)).toBe(manifest.day);
    const clock = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", dateStyle: "short", timeStyle: "medium", hourCycle: "h23" });
    expect(clock.format(after)).toMatch(new RegExp(`^${manifest.day}, 00:00:00`));
  });

  it("tells of the version before it until then, in every place at once", () => {
    const was = manifest.since.version;
    vi.useFakeTimers({ now: before });
    expect([isTold(), toldVersion(), mayTell(manifest.release), mayTell(was)]).toEqual([false, was, false, true]);
    expect(untilItsDay(ENTRIES)[0].version, "What's new").toBe(was);
    expect(releaseItems(true).pinned?.detail, "the bell").toBe(was);
    expect(bannerOf()?.version, "its picture").toBe(was);
    expect(featureRelease(latestPatch()!.version), "the front page").toBe(was);
    expect(tourNow(), "no tour at all: an older one would open under this version's name").toBeNull();

    vi.setSystemTime(after);
    expect([isTold(), toldVersion(), mayTell(manifest.release)]).toEqual([true, CURRENT_VERSION, true]);
    expect(untilItsDay(ENTRIES)[0].version).toBe(CURRENT_VERSION);
    expect(releaseItems(true).pinned?.detail).toBe(manifest.release);
    expect(bannerOf()?.version).toBe(manifest.release);
    expect(featureRelease(latestPatch()!.version)).toBe(manifest.release);
    expect(tourNow()?.version ?? manifest.release).toBe(manifest.release);
  });
});

describe("the posts and the stores say what the note says", () => {
  it("drafts a point for each new thing and one for the library, each from the note's own words", () => {
    const { points, also } = pointsFrom(own);
    const fresh = own.items.filter((it) => typeof it !== "string" && it.title && !it.category);
    expect(points.map((p) => p.name)).toEqual([...fresh.map((it) => (it as { title: string }).title), "New in the library"]);
    expect(points.at(-1)?.text).toContain(`${SECTIONS.saints.length} new in Saints`);
    for (const p of points) {
      expect(p.emoji, p.name).toBeTruthy();
      expect(p.text, p.name).toMatch(/\.$/);
    }
    expect(also.length).toBeGreaterThan(0);
    // A note from before the form is written by hand, as it was.
    expect(pointsFrom({ version: "2.0", items: ["A line."] })).toEqual({ points: [], also: [] });
  });

  it("writes Google Play's text in every language, whole, and inside its box", () => {
    const said = languagesOf(playText(own) ?? "") ?? [];
    // One line for each new thing and one for each count of the library: nothing left out, in any language.
    const rows = own.items.filter((it) => typeof it !== "string" && it.title && (!it.category || /^\d+ new$/.test(it.text)));
    expect(rows.length).toBeGreaterThan(3);
    expect(said.map((l) => l.tag).sort()).toEqual(Object.values(PLAY_LANGUAGES).sort());
    for (const { tag, text } of said) {
      expect([...text].length, tag).toBeLessThanOrEqual(500);
      expect(text, tag).not.toMatch(/\{\w+\}|\b[a-z]+\.[a-z]+\.[a-z]+|—/i);
      expect(text.match(/^• /gm), tag).toHaveLength(rows.length);
    }
  });
});
