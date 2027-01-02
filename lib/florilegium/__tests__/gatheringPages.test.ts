// The Florilegium and the journal's notebooks as one (1.9, build 93 note 19,
// the owner on 2026-11-11: "I want the Florigelium and the notebook system
// like intertwined").
//
// A gathering's page shows the journal's pages written in it and begins one; a
// gathered line begins a page with itself as the card; a page's notebook
// choice offers the gatherings first; and the journal's list knows a
// gathering's notebook and leads to it. The rules are
// lib/journal/gatherings.ts (lib/journal/__tests__/gatherings.test.ts); this
// holds the screens to them.
//
// What a reader would notice if this broke: a gathering with no sign of what
// they wrote about it; a page begun from a line and the line not on it; or a
// gathering renamed and its pages left behind under the old name.

import fs from "node:fs";

import { afterEach, describe, expect, it } from "vitest";

import { JOURNAL_KEY, readRecords, type JournalRecord } from "@/lib/journal/entries";
import { parsePage } from "@/lib/journal/page";

import { listFlorilegia, renameFlorilegium, type Florilegium } from "../florilegium";

const read = (rel: string) => fs.readFileSync(rel, "utf8");
const pages = read("components/florilegium/GatheringPages.tsx");
const detail = read("components/florilegium/FlorilegiumDetail.tsx");
const feed = read("components/journal/JournalFeed.tsx");
const client = read("components/journal/JournalClient.tsx");
const blocks = read("components/journal/PageBlocks.tsx");
const store = read("lib/florilegium/florilegium.ts");

describe("a gathering's page shows its journal pages, and begins one (build 93 note 19)", () => {
  it("under its lines, and not in the booklet", () => {
    const at = detail.indexOf("<GatheringPages title={f.title} />");
    expect(at).toBeGreaterThan(detail.indexOf("data-gathering-lines"));
    // After the part the booklet prints has closed.
    expect(at).toBeGreaterThan(detail.indexOf("      </div>\n\n      {cards.length === 0"));
    expect(pages).toContain('data-gathering-pages="" data-print-hide=""');
  });

  it("only when there are some: one page begins at the head, and nothing says it again over an empty list", () => {
    expect(pages).toContain("const pages = useMemo(() => pagesIn(title, records, verseLabel), [title, records, verseLabel]);");
    expect(pages).toContain("if (pages.length === 0) return null;");
    expect(pages).not.toMatch(/writeInGathering|data-gathering-write/);
    expect(detail.match(/data-gathering-write=""/g)).toHaveLength(1);
  });

  it("a row opens that page in the journal, for a reader whose Plus has lapsed too", () => {
    expect(pages).toMatch(/data-gathering-page-row=\{p\.id\}\s*onClick=\{\(\) => \{\s*askJournalPage\(p\.id\);\s*router\.push\("\/journal\/"\);/);
    expect(pages).not.toContain("readOnly");
  });

  it("a page's own title is the reader's words: read their own way, and cut after two lines only by name", () => {
    expect(pages).toMatch(/dir="auto"\s*data-mock-allow="cut"\s*data-mock-why="[^"]+"\s*className="line-clamp-2"/);
  });
});

describe("a gathered line begins a page", () => {
  const sheet = read("components/florilegium/LineSheet.tsx");

  it("from its own sheet: after the note, before sharing, and Remove last, in red", () => {
    const rows = ["data-line-source", "data-line-note", "data-line-write", "data-line-share", "data-line-remove"].map((mark) => sheet.indexOf(`${mark}=""`));
    for (const at of rows) expect(at).toBeGreaterThan(-1);
    expect(rows).toEqual([...rows].sort((a, b) => a - b));
    expect(sheet).toMatch(/className="ui-quiet tap-press mt-3 w-full text-red" data-line-remove=""/);
    // No row where the page cannot do it: the preview on the page of Purify Plus writes, shares and removes nothing.
    for (const row of ["onWrite", "onShare", "onRemove"]) expect(sheet).toContain(`{${row} ? (`);
  });

  it("its note is opened to be added to: the writing mark stands after the last letter", () => {
    expect(sheet).toContain("field?.setSelectionRange(field.value.length, field.value.length)");
    expect(sheet).toMatch(/<textarea\s*ref=\{toItsEnd\}\s*value=\{draft\}/);
  });

  it("the page it begins is in this gathering, with the line as its card, and with none from the head's button", () => {
    expect(detail).toContain('if (writeInGathering(f.title, item ? lineBlock(item) : null)) router.push("/journal/");');
    expect(detail).toMatch(/onClick=\{\(\) => write\(null\)\} data-gathering-write=""/);
    expect(detail).toContain("onWrite={write}");
  });
});

describe("the journal knows a gathering's notebook (build 93 note 19)", () => {
  it("a page's notebook choice offers the reader's gatherings first, each with the flower", () => {
    const panel = blocks.slice(blocks.indexOf("function PropsPanel"), blocks.indexOf("function CoverRow"));
    expect(panel).toContain("const { florilegia } = useFlorilegia();");
    expect(panel).toMatch(/notebookChoices\(\s*florilegia\.map\(\(f\) => f\.title\),\s*notebooks,\s*current,\s*\)/);
    expect(panel).toContain('{n.gathering ? <Flower size={14} className="shrink-0" /> : <ClosedBook size={14} className="shrink-0" />}');
    expect(panel).toContain("onClick={() => editor.setNotebook(n.name)}");
    expect(panel).toMatch(/h-11/);
  });

  it("in the list, its chip wears the flower, and while its pages are shown a line says how many lines it keeps and opens it", () => {
    expect(feed).toContain('{gatheringOf(n, gatherings) ? <Flower size={14} className="shrink-0" /> : <ClosedBook size={14} className="shrink-0" />}');
    expect(feed).toContain('data-journal-notebook={gatheringOf(n, gatherings) ? "gathering" : "notebook"}');
    expect(feed).toContain("const gathering = gatheringOf(notebook, gatherings);");
    const line = feed.slice(feed.indexOf("{gathering && !searching ? ("), feed.indexOf("</Link>"));
    expect(line).toContain("href={gatheringHref(gathering.id)}");
    expect(line).toContain('tn("study.florilegium.lineCount", gathering.lines)');
    expect(line).toContain("ui-card ui-row");
    // A way to a place: it points on, with the icon, on the reading side in every language.
    expect(line).toContain('<ChevronRight size={16} className="rtl:-scale-x-100" />');
    expect(line).not.toMatch(/→|›/);
    // Existing words only: nothing is said here that the app did not already say.
    expect(line.match(/\bt\(|tn\(/g)).toEqual(["tn("]);
  });

  // Found drawing a gathering's chip: with enough chips to scroll, "The Prologue of John" stood on three lines in its pill.
  it("a notebook's chip keeps its name on one line: it is not squeezed when the row scrolls, and a long name is cut by name", () => {
    const chip = feed.slice(feed.indexOf("{notebooks.map((n) => ("), feed.indexOf("</ChipScroller>"));
    expect(chip).toContain('className="inline-flex max-w-[15rem] items-center gap-1.5 whitespace-nowrap"');
    expect(chip).toMatch(/<span dir="auto" data-mock-allow="cut" data-mock-why="[^"]+" className="min-w-0 truncate">\s*\{n\}\s*<\/span>/);
  });

  it("the journal hands it the reader's gatherings, and a computer's side column wears the flower too", () => {
    expect(client).toContain("const gatherings = useMemo(() => florilegia.map((f) => ({ id: f.id, name: f.title, lines: f.items.length })), [florilegia]);");
    expect(client).toContain("gatherings={gatherings}");
    expect(client.slice(client.indexOf("function NotebookRail"))).toContain("{gatheringOf(n, gatherings) ? <Flower size={20} /> : <ClosedBook size={20} />}");
  });
});

// ── On a device ─────────────────────────────────────────────────────────

const AT = "2026-11-01T08:00:00.000Z";
const record = (id: string, body: string): JournalRecord => ({ id, kind: "reflection", body, createdAt: AT, updatedAt: AT });
const gathering = (id: string, title: string): Florilegium => ({ id, title, createdAt: 1, updatedAt: 1, items: [] });

function device(gatherings: Florilegium[], records: JournalRecord[]) {
  const m = new Map<string, string>();
  const storage: Storage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, String(v)), removeItem: (k) => void m.delete(k), clear: () => m.clear(), key: () => null, length: 0 };
  (globalThis as { window?: unknown }).window = { localStorage: storage, sessionStorage: storage, dispatchEvent: () => true, addEventListener: () => {}, removeEventListener: () => {} };
  storage.setItem("purify:florilegia", JSON.stringify(gatherings));
  storage.setItem(JOURNAL_KEY, JSON.stringify(records));
}

describe("a gathering renamed, or taken away", () => {
  afterEach(() => {
    delete (globalThis as { window?: unknown }).window;
  });

  const inIt = record("a", "# One\n\n[[notebook Advent 2026]]\n\nWritten in the gathering.");
  const elsewhere = record("b", "[[notebook Lent 2027]]\n\nWritten elsewhere.");

  it("renamed, it takes its pages with it, and no other page is touched", () => {
    device([gathering("g1", "Advent 2026")], [inIt, elsewhere]);
    renameFlorilegium("g1", "The Nativity Fast");
    expect(listFlorilegia()[0].title).toBe("The Nativity Fast");
    const [a, b] = readRecords();
    expect(parsePage(a.body).notebook).toBe("The Nativity Fast");
    expect(parsePage(a.body).title).toBe("One");
    expect(Date.parse(a.updatedAt)).toBeGreaterThan(Date.parse(AT));
    expect(b).toEqual(elsewhere);
  });

  it("while another gathering still bears the old name, the pages stay: they are that gathering's too", () => {
    device([gathering("g1", "Advent 2026"), gathering("g2", "advent 2026")], [inIt]);
    renameFlorilegium("g1", "The Nativity Fast");
    expect(readRecords()).toEqual([inIt]);
  });

  it("said again with the same name, or with none, nothing of the journal changes", () => {
    device([gathering("g1", "Advent 2026")], [inIt]);
    renameFlorilegium("g1", "Advent 2026", "What I keep for the fast");
    renameFlorilegium("g1", "   ");
    renameFlorilegium("no-such-gathering", "Anything");
    expect(listFlorilegia()[0]).toMatchObject({ title: "Advent 2026" });
    expect(readRecords()).toEqual([inIt]);
  });

  it("the hook's rename is this rule, and taking a gathering away leaves the journal alone: its pages stay, in a notebook of that name", () => {
    expect(store).toContain("const rename = useCallback((id: string, title: string, description?: string) => renameFlorilegium(id, title, description), []);");
    const remove = store.slice(store.indexOf("const remove = useCallback"), store.indexOf("const addItem = useCallback"));
    expect(remove).toContain("writeAll(readAll().filter((f) => f.id !== id));");
    expect(remove).not.toMatch(/Records|journal|renameGatheringPages/i);
  });
});
