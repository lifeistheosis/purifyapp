// The reading room and a book's page (1.7), read as source. The owner's note
// 18 of 2026-10-16 ("a Netflix for books") and the patterns he named across
// his notes: the generic AI look (a striped box, a sparkle, an arrow or a
// triangle set as a character, gradient words, capitals by CSS, the retired
// display face), a desktop page shrunk onto a phone, and a list where he
// wants covers.
//
// What a reader would notice if this broke: an arrow character back on a row,
// the room in English in the apps, a filter that opens a box instead of the
// sheet every picker opens, a cover with a wash over its icon, or a book's
// page whose title is not its one heading.
//
// How the built app draws it is section 41 of scripts/export-walk.mjs.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const root = join(__dirname, "..", "..", "..");
const read = (p: string) => readFileSync(join(root, p), "utf8").replace(/\r\n/g, "\n");
/** A file's code without its notes, so a note about the old room is not read as the room. */
const code = (p: string) =>
  read(p)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "");

const ROOM = "app/(app)/reading/page.tsx";
const WORK = "app/(app)/saints/[slug]/[work]/page.tsx";
const FILES = [
  ROOM,
  "components/reading/ReadingRoom.tsx",
  "components/reading/ReadingSearch.tsx",
  "components/reading/FilterSheet.tsx",
  "components/reading/CoverRow.tsx",
  // The Library's front page (N24).
  "components/reading/OpenBook.tsx",
  "components/reading/useDesk.ts",
  "components/reading/TimeShelf.tsx",
  "components/reading/SeasonCard.tsx",
  "components/reading/Feelings.tsx",
  "components/reading/Fathers.tsx",
  "components/reading/Places.tsx",
  "components/reading/ThemesPage.tsx",
  "components/reading/TraditionsPage.tsx",
  "components/covers/BookPicture.tsx",
  // A book's own page, its chapters, its end, and About this book (N24).
  "components/reading/BookFront.tsx",
  "components/reading/ChapterRows.tsx",
  "components/reading/PartEnd.tsx",
  "components/reading/AboutBook.tsx",
  "components/reading/Passage.tsx",
  "components/reading/MoreLikeThis.tsx",
  "components/covers/WorkCover.tsx",
  "components/saints/WritingReader.tsx",
  "components/saints/MobileWorkPill.tsx",
  // 1.8, round 6: the work read as the Bible reads (r3-29 A).
  "components/saints/WorkHead.tsx",
  "components/saints/WorkContents.tsx",
  "components/saints/MobileWorkActions.tsx",
  // 1.8: the row by feeling and the Purify collections.
  "components/reading/CollectionView.tsx",
  "app/(app)/reading/collections/[slug]/page.tsx",
];

describe("the reading room", () => {
  it("is one screen at every width, built from the room's cards, with no word looked up on the server", () => {
    const page = code(ROOM);
    expect(page).toContain("const room = buildRoom(IS_STATIC_EXPORT);");
    expect(page).toContain("<ReadingRoom room={room} front={libraryFront(IS_STATIC_EXPORT)} places={places} />");
    expect(page).not.toMatch(/\bgetMessages\b|\bt\(\s*m\s*,|native-md-hidden/);
    for (const gone of ["components/mobile/ReadingMobile.tsx", "components/reading/ContinueReading.tsx", "components/reading/NextRead.tsx"]) {
      expect(existsSync(join(root, gone)), gone).toBe(false);
    }
    // One bar, the page's own, Back to Discover (fresh eyes M3: a tab's bar
    // stood under the apps' back bar, two bars).
    expect(code("components/reading/ReadingRoom.tsx")).not.toContain("MobileHeader");
    // The room's own field is its search, so the bar draws no magnifier (the fifty, 10).
    expect(page).toContain('<MobileTopBar titleKey="nav.reading" back backFallback="/discover" ownSearch />');
  });

  it("names one book by its own title and its writer in the list of places, never as a room of books (January 2027)", () => {
    // "Thematic collections: Florilegia, the witnesses of the Fathers" opened a single work.
    const page = code(ROOM);
    expect(page).toContain("title: gathered.title, author: gathered.author, cover: gathered.cover");
    expect(page).not.toMatch(/labelKey: "[^"]*", lineKeys: \[[^\]]*\][^}]*href: "\/saints\/|href: "\/saints\//);
    expect(code("components/reading/Places.tsx")).toMatch(/"title" in l \? \(\s*<span lang="en" dir="ltr"[^>]*>\s*\{l\.title\}\s*<small>\{l\.author\}<\/small>/);
  });

  it("keeps its search in the address without asking the server for the page again", () => {
    const room = code("components/reading/ReadingRoom.tsx");
    expect(room).toContain("useSearchParams()");
    expect(room).toMatch(/<Suspense fallback=\{null\}>\s*<AddressSync/);
    expect(room).toMatch(/import \{[^}]*\brewrite\b[^}]*\bstepInto\b[^}]*\} from "@\/lib\/reading\/roomAddress"/);
    expect(room).not.toMatch(/router\.(push|replace)\(/);
  });

  it("puts Short reads first, and New to Orthodoxy above it for a reader who said they are new (1.8)", () => {
    // The owner, 2026-10-17: "I want short reads at the top. If they're new
    // to Orthodoxy, you put new to Orthodoxy at the top also."
    const room = code("components/reading/ReadingRoom.tsx");
    expect(room).toContain("useSpace()");
    expect(room).toContain('level === "inquirer" || level === "learning"');
    const home = room.slice(room.indexOf("<OpenBook"));
    const order = ["<OpenBook", 'id="new"', "{beginner ? firstReads : null}", "<TimeShelf", "<SeasonCard", "<Feelings", "<Fathers", "{beginner ? null : firstReads}", "<Places"];
    const at = order.map((s) => home.indexOf(s));
    for (const [i, s] of order.entries()) expect(at[i], s).toBeGreaterThan(-1);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    // A feeling is answered in the room by one passage, written into the page by the server; the rest wait on its own page.
    expect(code("components/reading/Feelings.tsx")).toContain("collectionHref(v.slug)");
    expect(room).not.toMatch(/from "@\/lib\/reading\/collections"/);
  });

  // The arbiter's word of 2026-11-11: the search printed "0 works" over its
  // "nothing matches" line. The count stands only when there is a work to count.
  it("counts its works only when there are some, and says nothing matches otherwise, in one live line", () => {
    const search = code("components/reading/ReadingSearch.tsx");
    expect(search).toMatch(/<div aria-live="polite">\s*\{results\.length > 0 \? \(\s*<p[^>]*>\{tn\("saints\.workCount", results\.length\)\}<\/p>\s*\) : \(\s*<p[^>]*>\{t\("reading\.empty\.search"\)\}<\/p>/);
    expect(search.match(/tn\("saints\.workCount"/g)?.length).toBe(1);
  });

  it("opens every filter in the shared movable sheet", () => {
    expect(code("components/reading/FilterSheet.tsx")).toMatch(/<Sheet\b[^>]*\bdesktop\b/);
    expect(code("components/reading/ReadingSearch.tsx")).toContain("<FilterSheet");
  });

  it("draws covers as posters: the picture full bleed with no card around it, the words on it over a fade, dark on every palette, the words on the link", () => {
    const cover = code("components/covers/WorkCover.tsx");
    expect(cover).toContain("dark-island");
    // No card (the owner's note of 2026-10-17): no frame, no ring, no border,
    // no inset window; the picture fills the poster.
    expect(cover).not.toMatch(/\bring-|\bborder\b|\bborder-|mix-blend|bg-clip-text/);
    expect(cover).toMatch(/"absolute inset-0 h-full w-full object-cover/);
    // The words sit on a fade at the foot, and the picture arrives by fading in.
    expect(cover).toMatch(/data-cover-words=""[^>]*absolute inset-x-0 bottom-0/);
    expect(cover).toContain("motion-safe:transition-opacity");
    expect(cover).toMatch(/<div\s+aria-hidden\s+data-cover=""\s+className=\{/);
  });

  // N24: "Ven showed a thin line across the cover where its shading starts", and his word of 2026-10-17: "there's no actual
  // card around the image ... it's simply the image". The Library's covers carry no words, so they need no shading.
  it("draws the Library's covers as the picture alone, and every title beside one, whole", () => {
    const picture = code("components/covers/BookPicture.tsx");
    expect(picture).toContain('"relative block aspect-[4/5] shrink-0 overflow-hidden bg-fill"');
    expect(picture).not.toMatch(/\bring-|\bborder\b|\bborder-|shadow|gradient|data-cover-words/);
    for (const file of ["CoverRow", "ReadingSearch", "OpenBook", "SeasonCard", "Feelings", "Fathers", "Places", "ThemesPage"]) {
      // Nothing is cut off with dots: no line is clamped and none is truncated.
      expect(code(`components/reading/${file}.tsx`), file).not.toMatch(/\btruncate\b|line-clamp/);
    }
    for (const file of ["CoverRow", "ReadingSearch", "OpenBook", "SeasonCard"]) {
      expect(code(`components/reading/${file}.tsx`), file).toContain("<BookPicture");
      expect(code(`components/reading/${file}.tsx`), file).not.toContain("<WorkCover");
    }
  });
});

describe("the room's pictures (1.8, the owner's note 13 of build 80)", () => {
  // "Opening the reading room while its pictures load breaks the immersion":
  // grey boxes stood where the covers would be and the pictures landed on
  // them one by one, and the day's book appeared at once with its backdrop
  // popping in behind it. Each now waits in the page's own colour and arrives
  // whole, on the app's motion switch, and the first are asked for early.
  const cover = code("components/covers/WorkCover.tsx");

  it("hold a cover's place in the page's colour and fade the whole poster in once its picture is in", () => {
    expect(cover).toContain('hold?: "self" | "parent"');
    expect(cover).toMatch(/const arrived = src === null \|\| shown \|\| bare === src \|\| gone === src;/);
    expect(cover).toMatch(/const held = hold === "self" && !arrived;/);
    // The whole poster, shadow and words with it, is see-through while held,
    // and its fade answers to the motion switch, on the house's curve.
    expect(cover).toMatch(/hold === "self" && "motion-safe:transition-opacity motion-safe:duration-500 motion-safe:ease-\[var\(--ease-house\)\]"/);
    expect(cover).toMatch(/held && "opacity-0"/);
    expect(cover).toContain('data-cover-held={held ? "" : undefined}');
    // The picture fades on its own only over a plate that came first, so the
    // poster and its picture never fade at once.
    expect(cover).toMatch(/const fades = !hold \|\| bare === src;/);
    expect(cover).toMatch(/fades && "motion-safe:transition-opacity/);
    // A picture that fails ends the wait at once; a slow one after HOLD_MS.
    expect(cover).toMatch(/const fail = \(failed: string\) => \{\s*setBare\(failed\);/);
    expect(cover).toMatch(/setTimeout\(\(\) => setBare\(src\), HOLD_MS\)/);
  });

  it("hold every cover a shelf draws, and ask at once for those the search opens on", () => {
    expect(code("components/reading/CoverRow.tsx")).toMatch(/<BookPicture\b[^>]*\beager=\{near\} hold\b/);
    expect(code("components/covers/BookPicture.tsx")).toContain('data-cover-held={hold && !arrived ? "" : undefined}');
    // The search's rows stand on plates, so a row is there before its picture.
    expect(code("components/reading/ReadingSearch.tsx")).toMatch(/<BookPicture\b[^>]*eager=\{i < FIRST_SCREEN\}/);
  });

  // React holds a page switch for an image with no onLoad prop (Gate 6c): the open book's first picture is that one.
  it("wait for the open book's picture before the room is shown", () => {
    const rules = code("components/covers/useCoverPicture.ts");
    expect(rules).toMatch(/\.addEventListener\("load"/);
    expect(code("components/reading/OpenBook.tsx")).toContain("priority={i === first}");
  });

  it("ask for the open book's picture as the room is drawn", () => {
    const room = code("components/reading/ReadingRoom.tsx");
    expect(room).toContain('import { flushSync, preload } from "react-dom";');
    expect(room).toMatch(/preload\(avif \?\? cover\.src, \{ as: "image"/);
    expect(room).toContain("if (!open) warm(leaves[first]?.card.cover);");
  });
});

describe("a book's page", () => {
  // N24: it opens at a page of its own, and every chapter is the Bible's page under a head that says its own name.
  it("opens with the book's own page, and About this book is the one sheet every door of it opens", () => {
    const page = code(WORK);
    expect(page).toContain("bookPage(found.saint, found.work.slug, IS_STATIC_EXPORT)");
    expect(page).toContain("<BookFront owner={found.saint.slug}");
    // No bar: the way back and ••• on round plates over the page.
    expect(page).toMatch(/<MobileTopBar plates back backFallback=\{`\/saints\/\$\{found\.saint\.slug\}#writings`\} trailing=\{<MobileWorkActions \/>\} \/>/);
    expect(page).toContain("under-plates");
    const reader = code("components/saints/WritingReader.tsx");
    expect(reader).toContain("<AboutBook");
    expect(reader).toContain("useScrollAway();");
    expect(code("components/councils/CouncilReader.tsx")).toContain("<AboutBook");
  });

  it("has the chapter's own name as its one heading, the book's small over it, and the next chapter under the last line", () => {
    const head = code("components/saints/WorkHead.tsx");
    // Under the book's own page, whose title is the page's heading, a chapter's name is the second.
    expect(head).toContain('const Heading = under ? "h2" : "h1";');
    expect(head).toContain("onClick={openWorkContents}");
    expect(code("components/reading/BookFront.tsx").match(/<h1\b/g)).toHaveLength(1);
    const reader = code("components/saints/WritingReader.tsx");
    expect(reader).not.toMatch(/<h1\b/);
    expect(reader).toContain("<WorkHead head={head} title={content.title} under={front} />");
    expect(reader).toContain("<PartEnd head={head} title={content.title} next={next} words={following} onGo={go}>");
    expect(reader).not.toContain("<details");
    // One chapter drawn at a time: no accordion, no box with a border round each.
    expect(reader).not.toMatch(/rounded-md border border-line bg-ink\/\[0\.02\]/);
  });

  // His word: "The chapter numbers have no heading or names."
  it("lists every chapter by its name, on its own page and in its contents, in the same rows", () => {
    for (const list of ["components/reading/BookFront.tsx", "components/saints/WorkContents.tsx"]) expect(code(list), list).toContain("<ChapterRow");
    expect(code("components/saints/WorkContents.tsx")).not.toMatch(/\bgrid-cols/);
  });

  it("records how far the reader is, beside the place it keeps", () => {
    const keeper = code("components/saints/useWorkPlace.ts");
    expect(keeper).toContain("recordProgress(progressKey, { n: p.sectionN, i, of, pill: pillOf?.(p.sectionN), f: within === null ? undefined : (i + within) / of })");
    expect(keeper).toContain("savePosition(owner, slug, p.sectionN, p.paragraph)");
  });
});

describe("the room and the book's page", () => {
  it("draw their marks and never set a character in their place", () => {
    // → ← › ‹ ✓ † △ ▲ ★ ✦ and the decorative curly quote, written as their codes so this file holds none of them.
    const glyphs = [0x2192, 0x2190, 0x203a, 0x2039, 0x2713, 0x2020, 0x25b3, 0x25b2, 0x2605, 0x2726, 0x201c].map((c) => String.fromCharCode(c));
    for (const file of FILES) {
      const source = code(file);
      for (const g of glyphs) expect(source.includes(g), `${file} draws ${g}`).toBe(false);
    }
  });

  it("carry none of the generic look the owner named", () => {
    for (const file of FILES) {
      const source = code(file);
      expect(source, `${file}: the retired display face`).not.toMatch(/font-display-serif/);
      expect(source, `${file}: a side stripe`).not.toMatch(/\bborder-[lrse]-(?:2|4)\b/);
      expect(source, `${file}: gradient words`).not.toMatch(/bg-clip-text/);
      expect(source, `${file}: capitals by CSS`).not.toMatch(/\buppercase\b/);
      expect(source, `${file}: letter-spaced labels`).not.toMatch(/tracking-(?:wide|wider|widest)\b/);
      expect(source, `${file}: yellow`).not.toMatch(/\b(?:text|bg|border)-(?:gold|yellow|amber|premium)\b/);
      expect(source, `${file}: a sparkle`).not.toMatch(/\bSparkle\b/);
    }
  });

  it("move only behind the app's motion switch", () => {
    for (const file of FILES) {
      const source = code(file);
      // A transition that is not a press utility answers to motion-safe:.
      for (const m of source.matchAll(/(?<![\w:-])(transition(?:-[a-z]+)?|animate-[a-z-]+|duration-\d+)(?![\w-])/g)) {
        expect(m[1], `${file}: ${m[1]} outside motion-safe:`).toBe("");
      }
    }
  });
});
