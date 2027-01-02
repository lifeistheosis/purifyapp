// The form every update's note takes from 2.1 (his word, 2026-12-25: "revamp the patch notes ... for every single update
// ... I want it to be more simplified, more clean"; docs/plans/v2.1/herald.md): what is new as rows that open it, what
// joined the library as rows too, then what is better and what is fixed, a short line each. 2.1's note was thirty-five
// sentences under a card that had to be opened, five and a half screens of a phone. These hold the next one to the form.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import manifest from "@/data/library/new.json";
import { HISTORY_EVENTS } from "@/lib/history/events";
import { tileCrop } from "@/lib/prayers/iconCrops";
import { getPrayerIcon } from "@/lib/prayers/icons";
import { RULES } from "@/lib/prayers/rules";
import { ENTRIES } from "@/lib/whatsNew/entries";
import { libraryProblems } from "@/lib/whatsNew/herald";
import { withOwnNote } from "@/lib/whatsNew/notes";
import { NoteItemInput } from "@/lib/whatsNew/patchNoteShape";
import { rowPictures } from "@/lib/whatsNew/rowPictures";
import { NOTE_FORM, boardOf, headOf, itemKey, itemLine, normaliseItems, type NoteLine } from "@/lib/whatsNew/updateHierarchy";
import { CURRENT_VERSION, compareVersions, featureRelease } from "@/lib/whatsNew/version";
import { waitingParts } from "../../../scripts/lib/waiting-words.mjs";

const read = (p: string) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const LANGS = fs.readdirSync(path.join(process.cwd(), "lib/i18n/messages")).filter((f) => f.endsWith(".json"));
const CATALOGS = Object.fromEntries(LANGS.map((f) => [f, JSON.parse(read(`lib/i18n/messages/${f}`)) as Record<string, string>]));
const bound = ENTRIES.filter((e) => /^\d+\.\d+(\.\d+)?$/.test(e.version) && (compareVersions(e.version, "2.1") ?? -1) >= 0);
const sections = manifest.sections as Record<string, string[]>;

/** Whether an address is a page of the app: its own folder, or a slug's under app/(app). */
function isPage(href: string): boolean {
  const parts = href.split("/").filter(Boolean);
  const walk = (dir: string, rest: string[]): boolean => {
    if (!fs.existsSync(dir)) return false;
    const inside = fs.readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory());
    if (rest.length === 0) return fs.existsSync(path.join(dir, "page.tsx")) || inside.some((d) => /^\(.*\)$/.test(d.name) && walk(path.join(dir, d.name), rest));
    return inside.some((d) => (/^\(.*\)$/.test(d.name) ? walk(path.join(dir, d.name), rest) : (d.name === rest[0] || /^\[.*\]$/.test(d.name)) && walk(path.join(dir, d.name), rest.slice(1))));
  };
  return walk(path.join(process.cwd(), "app"), parts);
}

describe("every note from 2.1 is in the one form", () => {
  it("has something new to open, and is short enough to be read at a glance", () => {
    expect(bound.map((e) => e.version)).toContain("2.1");
    for (const e of bound) {
      const board = boardOf(e.items);
      expect(board, `${e.version}: name its new things (docs/UPDATE-HIERARCHY.md, "The form of a note")`).not.toBeNull();
      if (!board) continue;
      expect(board.fresh.length, `${e.version} new`).toBeGreaterThan(0);
      for (const part of ["fresh", "library", "better", "fixed"] as const) expect(board[part].length, `${e.version} ${part}`).toBeLessThanOrEqual(NOTE_FORM[part]);
      for (const row of [...board.fresh, ...board.library]) {
        expect(row.title?.length, `${e.version}: ${row.title}`).toBeLessThanOrEqual(NOTE_FORM.title);
        expect(row.text.length, `${e.version}: ${row.text}`).toBeLessThanOrEqual(NOTE_FORM.line);
      }
      for (const { text } of [...board.better, ...board.fixed]) expect(text.length, `${e.version}: ${text}`).toBeLessThanOrEqual(NOTE_FORM.plain);
    }
  });

  it("opens the thing itself from every row", () => {
    expect(isPage("/calendar")).toBe(true);
    expect(isPage("/no-such-page")).toBe(false);
    for (const e of bound) {
      for (const row of e.items.filter((it): it is NoteLine => typeof it !== "string" && Boolean(it.title))) {
        expect(row.href, `${e.version}: ${row.title} opens nothing`).toBeTruthy();
        expect(isPage(row.href ?? ""), `${e.version}: ${row.title} opens ${row.href}`).toBe(true);
      }
    }
  });

  it("says each new thing in all 21 languages, in the app's own words where it has them", () => {
    expect(LANGS).toHaveLength(21);
    for (const e of bound) {
      for (const row of boardOf(e.items)?.fresh ?? []) {
        expect(row.say, `${e.version}: ${row.title}`).toHaveLength(2);
        const [title, text] = row.say ?? [];
        // The English of the keys is the note's own, so the note and the page never part.
        expect(CATALOGS["en.json"][title ?? ""], row.title).toBe(row.title);
        expect(CATALOGS["en.json"][text ?? ""], row.title).toBe(row.text);
        for (const lang of LANGS) for (const k of [title, text]) expect(CATALOGS[lang][k ?? ""], `${lang} ${k}`).toBeTruthy();
      }
    }
    for (const lang of LANGS) {
      for (const k of ["whatsnew.library", "whatsnew.better", "whatsnew.fixed", "library.new"]) {
        expect(CATALOGS[lang][k], `${lang} ${k}`).toBeTruthy();
        expect(CATALOGS[lang][k], `${lang} ${k}`).not.toContain("—");
      }
      expect(CATALOGS[lang]["whatsnew.highlights.eyebrow"], lang).toBe(`Purify ${manifest.release}`);
      expect(CATALOGS[lang], `${lang}: the paragraph under the headline is gone`).not.toHaveProperty(["whatsnew.highlights.sub"]);
    }
  });

  it("counts the library truly, many by their number and few by the name each has in the app", () => {
    const items = ENTRIES.find((e) => e.version === manifest.release)?.items ?? [];
    expect(libraryProblems(items, sections)).toEqual([]);
    for (const row of boardOf(items)?.library ?? []) {
      const event = HISTORY_EVENTS.find((e) => `/history/${e.slug}` === row.href);
      if (event) expect(row.title).toBe(event.title);
      const prayer = RULES.find((r) => r.href === row.href);
      if (prayer) expect([row.title, row.say?.[0]]).toEqual([prayer.title, `prayers.rule.${prayer.id}.title`]);
      // Said in the reader's language, in every one: the number is said by library.newCount. A word still on its way
      // into them (lib/i18n/waiting/) is said in English until then, and no store build is made while one is left.
      for (const [i, key] of (row.say ?? []).entries()) {
        if (!/^\d+ new$/.test([row.title, row.text][i] ?? "")) expect(CATALOGS["en.json"][key], `${row.title} ${key}`).toBe([row.title, row.text][i]);
        if (waitingParts().some((part) => key.startsWith(`${part}.`))) continue;
        for (const lang of LANGS) expect(CATALOGS[lang][key], `${lang} ${key}`).toBeTruthy();
      }
    }
  });

  it("has a picture beside every row of the library, a prayer's the icon that stands at its head", () => {
    const entry = ENTRIES.find((e) => e.version === manifest.release);
    const pictures = rowPictures(manifest.release, entry?.items ?? []);
    for (const row of boardOf(entry?.items ?? [])?.library ?? []) expect(pictures[row.href ?? ""], row.title).toBeTruthy();
    for (const [href, icon] of [["/prayers/thanksgiving", "christ-pantocrator"], ["/prayers/departed", "anastasis"]]) {
      expect(pictures[href], href).toEqual({ icon: getPrayerIcon(icon)?.src, crop: tileCrop(icon) });
    }
    expect(read("components/whats-new/ReleaseBoard.tsx")).toContain("style={crop ? cropStyle(crop) : undefined}");
  });

  // Posts, 2026-12-25: "invite.body speaks formally in Spanish and German, where the lines around it are informal."
  it("speaks to a German and a Spanish reader as the rest of the app does, as a friend", () => {
    const formal = { "de.json": /\b(Sie|Ihnen|Ihre?[mnrs]?)\b/, "es.json": /\b(usted(es)?|su Iglesia|env[ií]e|elija|abra|vea|pruebe|lea|rece)\b/i };
    for (const e of bound) {
      for (const row of boardOf(e.items)?.fresh ?? []) for (const k of row.say ?? []) for (const [lang, words] of Object.entries(formal)) expect(CATALOGS[lang][k], `${lang} ${k}`).not.toMatch(words);
    }
  });
});

describe("a row through the table, the admin and back", () => {
  const row = { title: "Prayer rope", text: "A knot for every Jesus Prayer.", href: "/prayers/prayer-rope", say: ["prayers.rope.title", "whatsnew.v21.rope"] };
  const filed = { category: "saints", title: "Saints", text: "30 new", href: "/saints", say: ["discover.tile.saints"] };

  it("keeps its name, its page and its keys, and takes nothing that is not of their shape", () => {
    expect(normaliseItems([row, filed])).toEqual([row, filed]);
    expect(normaliseItems([{ ...row, href: "https://elsewhere.example" }, { ...row, href: "//elsewhere" }, { ...row, say: "x" }])).toEqual([
      { title: row.title, text: row.text, say: row.say },
      { title: row.title, text: row.text, say: row.say },
      { title: row.title, text: row.text, href: row.href },
    ]);
    // No name and no category is a plain line, as it always was.
    expect(normaliseItems([{ title: " ", text: "x" }, { text: "y" }])).toEqual(["x", "y"]);
    expect(headOf({ title: "" })).toBeNull();
    for (const it of [row, filed]) expect(NoteItemInput.safeParse(it).success, JSON.stringify(it)).toBe(true);
    for (const it of [{ text: "x" }, { ...row, href: "javascript:x" }]) expect(NoteItemInput.safeParse(it).success, JSON.stringify(it)).toBe(false);
  });

  it("is one sentence where there is no row to draw, and a change of its page is a change", () => {
    expect(itemLine(row as NoteLine)).toBe("Prayer rope: A knot for every Jesus Prayer.");
    expect(itemLine("Plain.")).toBe("Plain.");
    expect(itemKey(row as NoteLine)).not.toBe(itemKey({ ...row, href: "/prayers" } as NoteLine));
  });

  it("survives his two editors and the script that reads the table", () => {
    const edit = read("components/whats-new/OwnerEdit.tsx");
    expect(edit).toContain("{ ...headOf(it), text: it.text,");
    expect(edit).toContain("out.push(head ? { ...head, text } : text);");
    const tab = read("components/admin/releases/notes.tsx");
    expect(tab).toContain("...headOf(it),");
    expect(tab).toContain("const head = headOf(it);");
    expect(read("scripts/patch-notes.mjs")).toMatch(/typeof it\.title === "string" && it\.title\.trim\(\) \? \{ title: it\.title/);
  });
});

describe("a version is never here without its own note", () => {
  // Found 2026-12-25: the table has a note only once he accepts it in the admin, and until then the page said
  // "Purify 2.1 is here." over 2.0's.
  it("shows the file's while the table has no row for it, and the table's word once it has, a draft's too", () => {
    const own = ENTRIES[0];
    expect(own.version).toBe(CURRENT_VERSION);
    const table = [{ ...ENTRIES[1] }];
    expect(withOwnNote(table, table).map((e) => e.version)).toEqual([own.version, ENTRIES[1].version]);
    const his = { ...own, kind: "His words" };
    expect(withOwnNote([his, ...table], [his, ...table])).toEqual([his, ...table]);
    expect(withOwnNote(table, [{ version: own.version }, ...table]), "kept as a draft").toEqual(table);
  });
});

describe("What's new draws it whole", () => {
  const page = read("app/(app)/whats-new/page.tsx");
  const board = read("components/whats-new/ReleaseBoard.tsx");

  it("in the open: nothing to unfold, no paragraph over it saying the same", () => {
    expect(page).toContain("<ReleaseBoard board={board} pictures={rowPictures(newest.version, newest.items)} tour={<TakeTheTour />} />");
    expect(page).not.toMatch(/highlights\.sub|newest\.blurb|<details/);
    expect(board).not.toMatch(/<details|<summary/);
    const order = ['<Part id="fresh"', '<Part id="library"', '<Part id="better"', '<Part id="fixed"'].map((s) => board.indexOf(s));
    expect(order.every((i) => i > 0)).toBe(true);
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it("and in Earlier updates and his preview by the same component, a note from before 2.1 as it was", () => {
    const details = read("components/whats-new/ReleaseDetails.tsx");
    expect(details).toContain("{board ? <ReleaseBoard board={board} inCard /> : null}");
    expect(boardOf(ENTRIES.find((e) => e.version === "2.0")?.items ?? [])).toBeNull();
    expect(featureRelease("2.1.3")).toBe("2.1");
  });
});
