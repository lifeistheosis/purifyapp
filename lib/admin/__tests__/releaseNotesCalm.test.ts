import fs from "node:fs";
import path from "node:path";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { NoteEditor, NotesRecord, type PatchNotes } from "@/components/admin/releases/notes";
import { displayDateToIso } from "@/lib/whatsNew/dates";
import { ENTRIES } from "@/lib/whatsNew/entries";
import { itemCategory, itemText } from "@/lib/whatsNew/updateHierarchy";
import type { PatchNoteRow } from "@/lib/whatsNew/notes";

/**
 * Admin, Releases, Release notes, made calm (his word, 2026-12-06, with pictures of the table and the
 * editor: "its impractical for a human like me. It feels more like a design for an AI but its too much
 * information for me and the ui ux experience is overstimulating"; his yes to the drawing in
 * docs/plans/v2.0/admin-calm.md, 2026-12-07: "sure build i guess update the admin panel").
 *
 * The list is rows of words that open, with no buttons on a row and the newest eight first; a note opens
 * as readers see it, with no tools on a line until it is tapped, and Save only once something changed.
 * What would go wrong if this broke: the table of 102 rows and three buttons each comes back, or an
 * editor of 244 controls.
 */

const ROOT = path.resolve(__dirname, "..", "..", "..");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");
/** As React writes text into markup. */
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");

const NOTES: PatchNoteRow[] = ENTRIES.slice(0, 12).map((e, i) => ({
  id: `n${i}`,
  version: e.version,
  name: e.version === "2.0" ? "A New Chapter" : "",
  kind: e.kind ?? "",
  date: displayDateToIso(e.date) ?? e.date,
  title: "",
  blurb: e.blurb ?? "",
  items: e.items,
  status: i === 2 ? "draft" : "published",
  published_at: null,
  updated_at: "2026-12-04T12:00:00Z",
  updated_by_email: "owner@example.com",
}));

function notes(rows: PatchNoteRow[] = NOTES): PatchNotes {
  return {
    data: {
      notes: rows,
      revisions: [],
      fromFallback: false,
      tableAbsent: false,
      nameReady: true,
      currentVersion: "2.0",
      branchWords: [],
      board: [],
      boardFromFallback: false,
      boardTableAbsent: false,
    },
    failed: false,
    busy: null,
    error: null,
    post: async () => null,
    reload: async () => {},
  } as unknown as PatchNotes;
}

describe("the release notes list", () => {
  const html = renderToStaticMarkup(createElement(NotesRecord, { notes: notes() }));

  it("is rows of words, newest first, the newest eight shown and the rest a tap away", () => {
    for (const n of NOTES.slice(0, 8)) expect(html, n.version).toContain(esc(n.kind));
    for (const n of NOTES.slice(8)) expect(html, n.version).not.toContain(esc(n.kind));
    expect(html).toContain("Show 4 older notes");
    expect(html.indexOf(esc(NOTES[0].kind))).toBeLessThan(html.indexOf(esc(NOTES[1].kind)));
    expect(html).toContain("A New Chapter");
  });

  it("opens a note from its whole row, and puts no button on a row", () => {
    // The headline sits inside the row's one button.
    expect(html).toMatch(new RegExp(`<button[^>]*>(?:(?!</button>).)*${esc(NOTES[0].kind).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "s"));
    for (const word of [">Edit<", "Unpublish", ">Delete<", ">Publish<"]) expect(html, word).not.toContain(word);
  });

  it("says a draft is one, and nothing of who saved it or of tables", () => {
    expect(html.match(/>Draft</g) ?? []).toHaveLength(1);
    expect(html).not.toContain("Published");
    for (const word of ["owner@example.com", " rows", "propagate", "redeploy"]) expect(html, word).not.toContain(word);
  });
});

describe("a note open to write in", () => {
  const two = ENTRIES.find((e) => e.version === "2.0")!;
  const draft = {
    id: "n0",
    version: "2.0",
    name: "A New Chapter",
    kind: two.kind ?? "",
    date: "2026-12-04",
    title: "Big 2",
    blurb: two.blurb ?? "",
    items: two.items.map((it) => ({ text: itemText(it), category: itemCategory(it) ?? "" })),
  } as Parameters<typeof NoteEditor>[0]["initial"];
  const editor = (mode: "edit" | "new") =>
    renderToStaticMarkup(
      createElement(NoteEditor, {
        initial: mode === "edit" ? draft : { ...draft, id: undefined, version: "", name: "", kind: "", blurb: "", items: [{ text: "", category: "" }] },
        mode,
        currentVersion: "2.0",
        knownVersions: new Set(["2.0"]),
        notes: NOTES,
        nameReady: true,
        busy: false,
        onSave: () => true,
        onCancel: () => {},
      }),
    );
  const html = editor("edit");
  const lines = (category: string) => two.items.filter((it) => (itemCategory(it) ?? "") === category).map(itemText);

  it("shows no line's tools until a line is tapped, and no Save until something changed", () => {
    for (const word of ["Move up", "Move down", ">Remove<", "Discard", "Changes not saved yet", ">Save<"]) expect(html, word).not.toContain(word);
  });

  it("says its version, name and day once: their fields wait behind one link", () => {
    expect(html).toContain("Change the version, name or date");
    expect(html).not.toContain('value="A New Chapter"');
    // The short title for a chip no reader is shown is kept, and no longer asked for.
    expect(html).not.toContain("hero chip");
    expect(html).not.toContain("Big 2");
  });

  it("sets out the lines as What's new does: the unfiled first, then each category in its order, five each", () => {
    const first = html.indexOf(esc(lines("")[0]));
    const heads = ["Bugs and Maintenance", "New Saint Additions", "Library Experience"].map((h) => html.indexOf(`${h}<`));
    expect(first).toBeGreaterThan(-1);
    expect(first).toBeLessThan(heads[0]);
    expect(heads[0]).toBeLessThan(heads[1]);
    expect(heads[1]).toBeLessThan(heads[2]);
    const library = lines("library");
    for (const line of library.slice(0, 5)) expect(html).toContain(esc(line));
    expect(html).not.toContain(esc(library[5]));
    expect(html).toContain(`All ${library.length}`);
    for (const line of lines("saints")) expect(html).toContain(esc(line));
    expect(html).toContain("Not in this note: Stats Updates.");
  });

  it("opens a new note with its fields out and its Save up", () => {
    const fresh = editor("new");
    expect(fresh).not.toContain("Change the version, name or date");
    expect(fresh).toContain("A new note, saved as a draft");
    expect(fresh).toContain(">Save<");
  });
});

describe("its quiet fields and its head", () => {
  it("lets a field a finger or a mouse reached keep its own quiet focus, and a keyboard its ring", () => {
    const css = read("app/admin/admin-theme.css");
    const ring = css.indexOf(".adm textarea:focus-visible {");
    const quiet = css.indexOf('html[data-input="pointer"] .adm :is(input, select, textarea):is([class*="focus:bg-"], [class*="focus:border-"]):focus-visible {');
    expect(ring).toBeGreaterThan(-1);
    expect(quiet).toBeGreaterThan(ring);
    const tsx = read("components/admin/releases/notes.tsx");
    expect(tsx).toMatch(/const UNDER =\s*"[^"]*focus:border-/);
    expect(tsx).toMatch(/resize-none rounded-\[var\(--adm-radius-sm\)\] bg-transparent[^"]*focus:bg-/);
  });

  it("lets an open note head the Releases page itself, with its way back", () => {
    const tab = read("components/admin/tabs/DropTab.tsx");
    expect(tab).toMatch(/record === "notes" && noteOpen \? null/);
    expect(tab).toContain("<NotesRecord notes={notes} onOpenChange={onNoteOpen} />");
  });
});
