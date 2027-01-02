// Pages that fetch arrive in their shape (cause 7 of the gate, Updates 18 Open
// 3; the arbiter's call of 22:41 on 2026-11-13: the house's own skeleton is a
// fault fix, not a new look).
//
// A Father's work in the apps reads its text from the bundle as the page opens
// (components/saints/LazyWritingReader.tsx). Until it landed the page drew an
// empty box, so the switch into a work showed the plates over nothing for a
// quarter of a second and more (the gate's reduced walk: 214 to 309ms, "nothing
// drawn where the screen changes"), and then the head and the words at once.
// Now it stands in its own outline: the head where WorkHead stands it, in the
// head's own type, and the first lines in the words' column.
//
// The shop's piece is read on the device by the address's ?slug=, so the page
// in the bundle is its Suspense fallback until then, and that fallback was null.
// Now it is the piece's own outline, the one it shows while it is fetched.
//
// The gate's walk with motion on found two more things, held here too: the
// work's outline came in as a cascade, which waits out the page switch and then
// lets its lines in one by one, so a switch into a long work stood empty for
// most of a second; and the piece took its outline's place in one frame, a cut.
// Both outlines now stand whole as the page arrives and dissolve over what
// replaces them, as a route's outline does (lib/ui/outlineLeave.ts).

import fs from "node:fs";
import path from "node:path";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/saints/writingClient", () => ({ fetchWriting: () => new Promise(() => {}) }));
vi.mock("@/lib/ui/lastInput", () => ({ watchInput: () => {} }));
vi.mock("@/components/saints/WritingReader", () => ({ WritingReader: () => createElement("article", { "data-work-reader": "" }) }));
vi.mock("@/components/i18n/MessagesProvider", () => ({ useTranslate: () => ({ t: (k: string) => k, tn: (k: string) => k, locale: "en" }) }));

const code = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");

/** The class list of the first element in `html` carrying `marker`. */
function classesAt(html: string, marker: string): string[] {
  const at = html.indexOf(marker);
  expect(at, `${marker} is drawn`).toBeGreaterThanOrEqual(0);
  const open = html.lastIndexOf("<", at);
  const tag = html.slice(open, html.indexOf(">", at) + 1);
  return /class="([^"]*)"/.exec(tag)?.[1].split(/\s+/) ?? [];
}

/** What stands over the chapter: the book's own page, as a book opens at its beginning, or its small cover (useOpening). */
const opening = vi.hoisted(() => ({ stands: "place" as "front" | "place" }));
vi.mock("@/components/saints/useWorkPlace", () => ({ useOpening: () => opening.stands }));

async function workBeforeItsText(stands: "front" | "place" = "place"): Promise<string> {
  const { LazyWritingReader } = await import("@/components/saints/LazyWritingReader");
  const saint = { slug: "gregory-the-dialogist", name: "St. Gregory the Great" } as Parameters<typeof LazyWritingReader>[0]["saint"];
  opening.stands = stands;
  return renderToStaticMarkup(createElement(LazyWritingReader, { saint, work: "morals-on-the-book-of-job" }));
}

describe("a Father's work in the apps, before its text has come", () => {
  it("draws the house's outline, not an empty box", async () => {
    const html = await workBeforeItsText();
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain("data-work-outline");
    // The head's two bars and the lines of the text, the house's own skeleton.
    const bars = html.match(/class="sk sk-(strong|mid|faint)/g) ?? [];
    expect(bars.length).toBeGreaterThanOrEqual(5);
    expect(html).not.toMatch(/<div aria-busy="true" class="min-h-\[70vh\]"><\/div>/);
  });

  it("stands in the reader's column, at the reader's size and font", async () => {
    const html = await workBeforeItsText();
    const reader = code("components/saints/WritingReader.tsx");
    // The article's own padding and type (WritingReader: pb-24 safe-pb-reader, FONT_CLASSES, SIZE_CLASSES).
    expect(reader).toMatch(/className=\{`pb-24 safe-pb-reader \$\{FONT_CLASSES\[font\]\} \$\{SIZE_CLASSES\[size\]\}`\}/);
    const outer = classesAt(html, "data-work-outline");
    for (const c of ["pb-24", "safe-pb-reader", "font-serif", "leading-[1.6]"]) expect(outer, c).toContain(c);
    // The chapter's column (WritingReader's section: mx-auto w-full max-w-[680px]).
    // The column grows with the window on a computer since 2.0 (36em of the reader's size), in both.
    expect(reader).toContain('className={`mx-auto w-full max-w-[680px] xl:max-w-[36em] scroll-mt-24 ${front ? "pt-10" : ""}`}');
    expect(html).toMatch(/class="mx-auto min-h-\[70vh\] w-full max-w-\[680px\] xl:max-w-\[36em\] "/);
    // Under the book's own page the text begins a step lower, in both (N24).
    expect(await workBeforeItsText("front")).toMatch(/class="mx-auto min-h-\[70vh\] w-full max-w-\[680px\] xl:max-w-\[36em\] pt-10"/);
  });

  it("sets the head's lines in WorkHead's own type, so its words come where the bars stood", async () => {
    const html = await workBeforeItsText();
    const head = code("components/saints/WorkHead.tsx");
    // WorkHead: the header's foot, the book's name small, the chapter's name large, the rule (N24).
    for (const line of ['className="mb-6 text-center"', "page-open-sub ui-line hit-44 mx-auto mb-1 block", '"text-title-sm" : "text-title"', "mt-5 block h-px w-7 bg-line"]) expect(head).toContain(line);
    for (const line of ['class="mb-6 text-center"', 'class="ui-line relative mb-1 block"', 'class="relative block font-sans text-title font-semibold"', 'class="mx-auto mt-5 block h-px w-7 bg-line"']) expect(html).toContain(line);
    // Each line holds its own line box (an empty line in that type), with the bar laid in it,
    // centred without a transform (nothing that could read as moving on the still path).
    expect(html).toMatch(/text-title font-semibold"> <div class="sk sk-strong absolute inset-0 m-auto/);
    expect(html).toMatch(/mb-1 block"> <div class="sk sk-mid absolute inset-0 m-auto/);
    // Under the book's own page its name stands there already, and not again.
    expect(await workBeforeItsText("front")).not.toContain('class="ui-line relative mb-1 block"');
  });
});

describe("both outlines, as the page arrives and as they leave", () => {
  it("the work's outline stands whole: its lines are not a cascade, which waits out the switch", async () => {
    const html = await workBeforeItsText();
    const outline = html.slice(html.indexOf("data-work-outline"));
    expect(outline).not.toMatch(/class="cascade/);
    expect((outline.match(/class="sk sk-faint sk-line/g) ?? []).length).toBe(9);
  });

  for (const [rel, name] of [
    ["components/saints/LazyWritingReader.tsx", "WorkOutline"],
    ["components/shop/ShopStates.tsx", "ShopDetailSkeleton"],
  ] as const) {
    it(`${name} dissolves over what replaces it, from its own layout effect's cleanup`, () => {
      const src = code(rel);
      const body = src.slice(src.indexOf(`export function ${name}(`));
      expect(src).toContain('import { outlineLeft } from "@/lib/ui/outlineLeave";');
      expect(body).toMatch(/useIsoLayoutEffect\(\(\) => \{\s*const el = outline\.current;\s*return \(\) => \{\s*if \(el\) outlineLeft\(el\);/);
      expect(body).toMatch(/<div ref=\{outline\}/);
    });
  }
});

describe("the shop's piece, before the device has read its address", () => {
  it("is the piece's own outline, not nothing", async () => {
    const page = code("app/(app)/shop/icons/detail/page.tsx");
    expect(page).not.toMatch(/<Suspense fallback=\{null\}>/);
    // The outline, with the piece's picture when a card opened it (Updates 46, Gate 2's fault 7): plain where no
    // address is known, on the server and a cold start's first draw.
    expect(page).toMatch(/<Suspense fallback=\{<ProductDetailFallback \/>\}>/);
    expect(code("components/shop/ProductDetailFromQuery.tsx")).toMatch(/export function ProductDetailFallback\(\) \{[\s\S]*?return <ShopDetailSkeleton picture=\{slug \? peekPiecePicture\(slug\) : null\} carry=\{slug \? pieceCarry\(slug\) : undefined\} \/>;/);
    // The same outline the piece shows while it is fetched (components/shop/ProductDetailClient.tsx),
    // there with the picture a list already read, which the card's picture is carried into (Updates 38).
    expect(code("components/shop/ProductDetailClient.tsx")).toMatch(/if \(loading\) \{\s*return <ShopDetailSkeleton picture=\{peekPiecePicture\(slug\)\} carry=\{pieceCarry\(slug\)\} \/>;/);
    const { ShopDetailSkeleton } = await import("@/components/shop/ShopStates");
    const html = renderToStaticMarkup(createElement(ShopDetailSkeleton));
    expect((html.match(/class="sk /g) ?? []).length).toBeGreaterThanOrEqual(5);
  });
});
