import { readFileSync } from "node:fs";
import { join } from "node:path";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { useChurchDayAtOnce } from "@/lib/calendar/useChurchDay";
import { isWriting } from "@/lib/journal/writing";
import { scrollForWritingLine } from "@/lib/journal/writingLine";

/**
 * The journal's faults of build 95 (note 4, the owner on 2026-11-13: "notebook
 * is not really optimized + some visual and ux bugs"), found on a walk as a
 * new reader at 390 with a finger, each measured before it was mended:
 *
 *   the page drops as it      Today's page stood as an empty 200px for a
 *   arrives                   frame and then as itself, 268px: the filters,
 *                             the search and every entry dropped 68px.
 *   the keyboard hides the    On a page with nothing written, the keyboard
 *   kinds                     coming up scrolled the sheet 74px to show the
 *                             foot of an empty field: Reflection, Prayer and
 *                             Question went under the sheet's head.
 *   the wash is not under     On a phone the words were written at 16px and
 *   its words                 their wash laid at 17px, and the wash was
 *                             padded on each line besides: it broke its
 *                             lines in other places (59px of wash under
 *                             30px of words) and fell 1.7px further under
 *                             its words with every line.
 *
 * The walk that sees each on the export is scripts/mock-journal.mjs
 * (WALK=1 FLOWS="build 95").
 */

const read = (rel: string) => readFileSync(join(process.cwd(), rel), "utf8");
const code = (s: string) => s.replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");

describe("the journal's page for the day arrives whole", () => {
  const today = code(read("components/journal/TodayPage.tsx"));

  it("is drawn from the day known in the first frame", () => {
    expect(today).toContain("useChurchDayAtOnce()");
    expect(today).not.toMatch(/useChurchDay\(\)/);
  });

  it("keeps the room of its line before the day is known, and bakes no date of its own in", () => {
    // The line of what is in the journal has its height before it has its words.
    expect(today).toMatch(/data-journal-count="" className="[^"]*min-h-\[21px\]/);
    expect(today).not.toContain("new Date()");
  });

  it("reads the day's highlights with the day, not a frame after it", () => {
    const from = code(read("components/journal/BeginFrom.tsx"));
    for (const src of [today, from]) expect(src).not.toMatch(/useEffect|setHighlights/);
  });

  it("bakes no date into the export: on the server there is no day", () => {
    function Day() {
      const day = useChurchDayAtOnce();
      return createElement("span", null, day ? "a day" : "none");
    }
    expect(renderToStaticMarkup(createElement(Day))).toBe("<span>none</span>");
  });
});

describe("the keyboard comes up and the page stays", () => {
  // The walk's own numbers: a 390 by 844 phone, a keyboard of 320px. The
  // sheet's scrolling part ends at 450; the page's one field begins at 250
  // and was made 253px tall when the sheet opened; nothing is written, so
  // its words are one line.
  const empty = { fieldTop: 250, fieldBottom: 503, wordsHeight: 31, scrollerBottom: 450 };

  it("does not scroll a page with nothing written", () => {
    expect(scrollForWritingLine(empty)).toBe(0);
  });

  it("scrolls by what the last line is under the foot, and the room under it", () => {
    // Ten lines written: the words end at 250 + 280 = 530, the field with them.
    expect(scrollForWritingLine({ fieldTop: 250, fieldBottom: 530, wordsHeight: 280, scrollerBottom: 450 })).toBe(104);
    expect(scrollForWritingLine({ fieldTop: 250, fieldBottom: 530, wordsHeight: 280, scrollerBottom: 450, room: 0 })).toBe(80);
  });

  it("never reads past the field's own foot", () => {
    expect(scrollForWritingLine({ fieldTop: 100, fieldBottom: 144, wordsHeight: 900, scrollerBottom: 450 })).toBe(0);
  });

  // From build 97 note 2 the sheet keeps it for every field in its body (lib/ui/sheetKeyboard.ts).
  it("is what the writing sheet keeps the line in view by", () => {
    const composer = code(read("lib/ui/sheetKeyboard.ts"));
    expect(composer).toContain("scrollForWritingLine(");
    // The field's foot against the sheet's, which is what scrolled an empty page.
    expect(composer).not.toMatch(/el\.getBoundingClientRect\(\)\.bottom - scroller\.getBoundingClientRect\(\)\.bottom/);
  });

  it("looks after the line the cursor is on, wherever in the words it is, and in a line's own field", () => {
    const composer = code(read("lib/ui/sheetKeyboard.ts"));
    // Until build 95 only a cursor at the very end of a field was kept in view.
    expect(composer).not.toMatch(/atEnd/);
    expect(composer).toContain("wordsHeightOf(el, el.selectionEnd)");
    expect(composer).toMatch(/el instanceof HTMLTextAreaElement \|\| el instanceof HTMLInputElement/);
    // A line tapped in the middle of a long page: its words up to the cursor end 420px down the field,
    // the keyboard leaves the sheet's foot at 450, and the field began at 180.
    expect(scrollForWritingLine({ fieldTop: 180, fieldBottom: 980, wordsHeight: 420, scrollerBottom: 450 })).toBe(174);
    // One already in sight is left where it is.
    expect(scrollForWritingLine({ fieldTop: 180, fieldBottom: 980, wordsHeight: 200, scrollerBottom: 450 })).toBe(0);
  });

  it("a finder that shuts gives the cursor back to the words, so the keyboard does not fall", () => {
    const hook = code(read("components/journal/usePage.ts"));
    expect(hook).toMatch(/const shutPanel = \(\) => \{\s*if \(panel === "verse" && cursor && isWriting\(\)\) \{/);
    expect(hook).toMatch(/const after = page\.blocks\.findIndex\(\(b, i\) => i > index && b\.type === "text"\);\s*if \(after >= 0 && isWriting\(\)\) \{/);
    const blocks = code(read("components/journal/PageBlocks.tsx"));
    expect(blocks).toContain('onClick={() => (panel === "verse" ? editor.shutPanel() : setPanel("verse"))}');
  });
});

describe("a highlight's wash lies under its words", () => {
  const blocks = code(read("components/journal/PageBlocks.tsx"));
  const wash = /<span data-page-wash="" className="([^"]+)"/.exec(blocks)?.[1] ?? "";

  it("is found", () => {
    expect(wash).toContain("bg-[var(--hl-verse)]");
  });

  it("takes no room on the line: no padding and no margin at its ends", () => {
    // Anything here breaks the wash's lines sooner than the field's.
    expect(wash.split(/\s+/).filter((c) => /^-?(p[xse]?|m[xse]?|border(-[xse])?)-/.test(c) && !/^py-/.test(c))).toEqual([]);
  });

  it("still reaches past the words at each end, as a shadow", () => {
    expect(wash).toMatch(/shadow-\[3px_0_0_var\(--hl-verse\),-3px_0_0_var\(--hl-verse\)\]/);
    expect(wash).toContain("box-decoration-clone");
  });

  it("is laid at the size the words are written at, on a phone too", () => {
    const css = read("app/globals.css");
    // The phone's pin to 16px, and after it the sheet's own words back at the reading size.
    const pin = css.indexOf("textarea,\n select {\n font-size: 16px;");
    const own = css.indexOf('[data-journal-composer] :is(textarea, input:not([type="checkbox"]):not([type="radio"])).text-body {\n font-size: var(--text-body);');
    expect(pin).toBeGreaterThan(-1);
    expect(own).toBeGreaterThan(pin);
    // Every field the wash can lie behind, and its fellows on the page, ask for that size.
    for (const field of blocks.match(/<(?:textarea|input) dir="auto"[\s\S]*?\/>/g) ?? []) {
      if (/font-serif|words,/.test(field) && !/text-\[\d+px\]/.test(field)) expect(field).toMatch(/text-body|words,/);
    }
    expect(blocks).toMatch(/const words = cn\("[^"]*\btext-body\b/);
  });
});

/**
 * Note 6, the owner's own words for the journal's bugs (2026-11-13): "whenever
 * you click on a different section in the journal UI the typing pad pops up
 * automatically and it's buggy when it pops up". The sections are the sheet's
 * own: Write and an entry opened (the sheet gave the cursor to the words a
 * third of a second on), Verse (its finder took it), Quote and More's blocks
 * (the new card took it). The keyboard comes only from a tap where they write.
 */
describe("the keyboard comes only from the reader's tap where they write", () => {
  const field = (tagName: string, inside: string | null, type?: string) => ({
    activeElement: { tagName, type, closest: (selector: string) => (inside && selector.includes(inside) ? {} : null) },
  });

  it("a reader with no cursor is not writing", () => {
    expect(isWriting({ activeElement: null })).toBe(false);
    // The page itself, as when the sheet has just opened, or a tool tapped with the keyboard down.
    expect(isWriting(field("BODY", null))).toBe(false);
    expect(isWriting(field("BUTTON", "[data-journal-composer]"))).toBe(false);
    // A checklist's box is in the sheet and is no place to write.
    expect(isWriting(field("INPUT", "[data-journal-composer]", "checkbox"))).toBe(false);
    // A field of another part of the app is not the journal's.
    expect(isWriting(field("INPUT", null, "search"))).toBe(false);
  });

  it("a reader with the cursor in the page, or in a tool's own field, is", () => {
    expect(isWriting(field("TEXTAREA", "[data-journal-composer]"))).toBe(true);
    expect(isWriting(field("INPUT", "[data-journal-composer]", "text"))).toBe(true);
    // Verse's finder and the notebook's field stand in the tools at the sheet's foot.
    expect(isWriting(field("INPUT", "[data-page-toolbar]", "search"))).toBe(true);
  });

  it("the sheet gives the cursor to no field as it opens", () => {
    const composer = code(read("components/journal/JournalComposer.tsx"));
    expect(composer).not.toMatch(/\.focus\(/);
    expect(composer).not.toMatch(/window\.setTimeout\(/);
  });

  it("a card laid, a card taken away and a card gone back to move a cursor only for a reader who has one", () => {
    const hook = code(read("components/journal/usePage.ts"));
    // The one place a field is given the cursor, and it asks first.
    expect(hook.match(/\.focus\(/g)).toHaveLength(1);
    expect(hook).toMatch(/if \(ask\.cursor !== false\) \{\s*field\.focus\(\{ preventScroll: true \}\);/);
    expect(hook).toContain("focusAsk.current = { ...focus, cursor: isWriting() };");
    expect(hook).toContain('focusAsk.current = { index, at: "end", field, cursor: isWriting() };');
    // With no cursor given, the new block is still brought into view.
    expect(hook).toMatch(/\}\s*field\.scrollIntoView\(\{ block: "nearest" \}\);/);
    // And a page opens with no cursor left over from the page before it.
    expect(hook).toMatch(/if \(open\) setCursorState\(null\);/);
  });

  it("Verse's finder takes the cursor only from a reader who is writing", () => {
    const blocks = code(read("components/journal/PageBlocks.tsx"));
    const finder = blocks.slice(blocks.indexOf("function VerseFinder"));
    expect(finder).toMatch(/if \(isWriting\(\)\) input\.current\?\.focus\(\{ preventScroll: true \}\);/);
    expect(finder.match(/\.focus\(/g)).toHaveLength(1);
  });
});

/**
 * The journal's page, drawn new (N13 of the update notes: what was written
 * before started too low). It opens on the day and the words already in it,
 * and what there is to write about is where a reader looks for it. Until then
 * it opened as a chapter does (a mark, its name in the middle, a line in
 * italics, a short rule), with the day's readings in a card and Write as a
 * pill over the first entry.
 */
describe("the journal's page", () => {
  const client = code(read("components/journal/JournalClient.tsx"));
  const today = code(read("components/journal/TodayPage.tsx"));
  const begin = code(read("components/journal/BeginFrom.tsx"));
  const write = code(read("components/journal/WriteButton.tsx"));
  const page = code(read("components/journal/JournalWritePage.tsx"));

  it("is headed by its name and the day, with whom the day is of beside them, and no mark, rule or italics", () => {
    expect(today).toMatch(/<h1 id="journal-title" className="text-title /);
    expect(today).toContain("<DayPlate number=");
    expect(client + today).not.toMatch(/PurifyMark|page-open-|italic|ui-card|dark-island/);
  });

  it("puts nothing between Write and what was written but the one row of choices", () => {
    // The plan's question and what was written on this day come after the first leaf.
    expect(client).toMatch(/<JournalFeed[\s\S]*?between=\{between\}/);
    const feed = code(read("components/journal/JournalFeed.tsx"));
    expect(feed.indexOf("<DayLeaf")).toBeLessThan(feed.indexOf('data-journal-between=""'));
    // What there is to write about is not drawn over it: the journal shows it only when nothing is in it.
    expect(client.match(/<BeginFrom/g)).toHaveLength(1);
    expect(client.slice(client.indexOf("items.length === 0 ? ("), client.indexOf("<JournalFeed"))).toContain("<BeginFrom opens onBegin={beginFrom} />");
  });

  it("what there is to write about is a list of rows, each with a face or the pen, on a page with nothing on it", () => {
    expect(begin).toContain('<ul className="ui-group mt-3">');
    expect(begin).toContain('className="ui-row"');
    expect(begin).toContain("<Pen size={20} />");
    expect(begin).toContain("<SourceMark picture={bookPicture(r.book, native)} book />");
    expect(page).toContain("<BeginFrom onBegin={beginFrom} />");
  });

  it("Write stands in the head; a round pen takes its place once the head has gone, and stands down for the keyboard and for Undo", () => {
    expect(write).not.toMatch(/-fade|--pill-lift|gradient/);
    expect(write).toContain("now-playing-lift over-player pointer-events-none fixed inset-x-0 bottom-0 z-[50]");
    expect(write).toContain("const shown = away && !keyboard && !hidden;");
    expect(client).toContain("hidden={!!entry}");
    // Out of sight it takes no finger, no key and no reader's ear.
    expect(write).toContain("aria-hidden={!shown}");
    expect(write).toContain("tabIndex={shown ? undefined : -1}");
    // Still the journal's one way to write, and still not Plus's.
    expect(write.match(/data-journal-write=""/g)).toHaveLength(1);
    expect(write).not.toMatch(/PlusMark/);
  });
});

/**
 * Note 6: "visuals aren't really that good. even the image system". A page's
 * picture is its cover (Plus, from the verified artwork the apps carry). It
 * was chosen at the foot of the notebook's panel, from 60px squares, and shown
 * as a flat strip cut through the middle of the icon; until N13 of the update
 * notes, as a band from edge to edge that cut the face in half.
 */
describe("the page's picture", () => {
  const blocks = code(read("components/journal/PageBlocks.tsx"));
  const feed = code(read("components/journal/JournalFeed.tsx"));
  const leaf = code(read("components/journal/DayLeaf.tsx"));
  const cover = code(read("components/journal/PageCover.tsx"));

  it("has a row of its own in More, with Plus's mark for a reader without Plus, and promises it to no one", () => {
    const more = blocks.slice(blocks.indexOf('data-page-more=""'), blocks.indexOf('role="toolbar"'));
    expect(more).toMatch(/<MoreChoice\s+cover\s+icon=\{<Picture size=\{18\} \/>\}\s+label=\{t\("journal\.page\.cover"\)\}\s+locked=\{locked\}/);
    // Without Plus the row opens the upgrade sheet, and never the pictures.
    expect(more).toMatch(/if \(locked\) \{\s*setPanel\(null\);\s*upgrade\.open\("journal"\);\s*\} else setPanel\("cover"\);/);
  });

  it("is chosen from one row of pictures large enough to tell apart, the chosen one edged", () => {
    const panel = blocks.slice(blocks.indexOf("function CoverPanel("), blocks.indexOf("function StyleRows("));
    expect(panel).toContain('role="radiogroup"');
    expect(panel).toMatch(/className="no-scrollbar -mx-3 mt-1 flex snap-x gap-2 overflow-x-auto/);
    expect(panel).toMatch(/h-\[112px\] w-\[88px\] shrink-0 snap-start/);
    expect(panel).toContain('current === c.id ? "border-ink" : "border-transparent"');
    // Each is named for a screen reader by what it shows, from the rights registry.
    expect(panel).toContain("aria-label={c.alt}");
    // And it is no longer at the foot of the notebook's panel.
    expect(blocks.slice(blocks.indexOf("function PropsPanel("), blocks.indexOf("function CoverPanel("))).not.toMatch(/<CoverPanel|COVERS\.map/);
  });

  it("stands whole beside the title, its cut at the face, and is credited", () => {
    const head = blocks.slice(blocks.indexOf('data-page-head=""'), blocks.indexOf("{page.blocks.map("));
    expect(head.indexOf("<TitleField")).toBeLessThan(head.indexOf("<PageCover"));
    expect(head).toContain("grid-cols-[minmax(0,1fr)_auto]");
    expect(head).toContain("{cover.credit}");
    expect(cover).toContain("alt={cover.alt}");
    // Upright, as an icon is, and no wider than its own pixels carry.
    expect(cover).toMatch(/aspect-\[4\/5\] w-\[120px\]/);
    expect(cover).toContain("iconFace(cover.src)");
  });

  it("is carried from its page's row in the journal to the page, and back", () => {
    expect(leaf).toContain("data-carry={coverCarry(page.cover.id)}");
    expect(cover).toContain("data-carry-into={carried ? coverCarry(cover.id) : undefined}");
    expect(blocks).toContain("<PageCover cover={cover} carried={onPage}");
    // A picture is carried only from inside a link (lib/ui/routeMotion.ts).
    expect(leaf).toMatch(/<Link href=\{href\} onClick=\{onClick\} data-journal-entry=""/);
  });

  it("shows on its page in the journal's list, after the words", () => {
    expect(feed).toContain("const cover = coverById(page.cover);");
    expect(leaf.indexOf("{page.text}")).toBeLessThan(leaf.indexOf('data-journal-entry-cover=""'));
    expect(leaf).toMatch(/h-\[90px\] w-\[72px\] shrink-0 overflow-hidden rounded-\[10px\]/);
  });

  it("the title takes the lines it needs, and is never cut by its field", () => {
    const title = blocks.slice(blocks.indexOf("function TitleField("), blocks.indexOf("function TextBlock("));
    expect(title).toContain("<textarea");
    expect(title).toContain("useWholeField(title)");
    // One line of words all the same: Return goes on to the words, and a pasted line's end is a space.
    expect(title).toContain('if (e.key !== "Enter") return;');
    expect(title).toContain('.replace(/\\s*[\\r\\n]+\\s*/g, " ")');
    // And a field grows again when its own width changes (the phone turned, a cover laid beside it).
    expect(blocks).toContain("if (el.clientWidth === width) return;");
  });
});
