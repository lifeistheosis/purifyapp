// Updates 97 (2026-11-15; proved by Updates 95, routed by Arbiter 14): nothing on a page moves after
// it arrives, and a reader with no signal is a real reader (the apps are local-first).
//
// From /history/alaska-mission/, "Matthew 28:19-20" opens /bible/matthew/28/ standing at the chapter's
// end. With no network the chapter's Community feed failed at once, and its failure was drawn as the
// quiet card ("No one has discussed ..."), above the chapter's foot: the page grew 205px and the foot
// (the next chapter, waiting there until 2026-12-27) moved 83 to 91px in one frame, in 4 of 4 walks with motion on, both readers alike.
// Online the answer came after the glide, below the screen, so the walks saw nothing; but it would
// arrive the same way for a reader already standing at a chapter's foot.
//
// The rule kept here: the row's room stands from the first frame, the row is drawn in it only from the feed's own answer,
// and where there is none the room goes only once it is below the screen, so a reader never sees anything move. Until
// 2026-12-27 no room was kept and the row waited to be below the screen: under a short psalm it never came.
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

/** The file's code without its comments, so words in a comment neither pass nor fail these. */
function code(path: string): string {
  return readFileSync(path, "utf8")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|\s)\/\/.*$/gm, "$1");
}

describe("a chapter's Community section moves nothing when it arrives", () => {
  const src = code("components/bible/ChapterDiscussions.tsx");

  it("draws a row only from the feed's own answer: a failed, dark or unreached feed draws none", () => {
    expect(src).toContain('if (alive) setAnswer({ posts: res.state === "ok" ? res.posts : null });');
    expect(src).not.toMatch(/res\.state === "ok" \? res\.posts : \[\]/);
    expect(src.match(/\bsetAnswer\(/g)).toHaveLength(1);
    expect(src).toContain("if (!answer?.posts) {");
  });

  it("keeps the row's room until then, with the row's own margins and two lines", () => {
    expect(src).toContain('<div ref={room} aria-hidden className="mt-10 min-h-11 py-2">');
    expect(src).toContain('<span className="block font-sans text-ui leading-snug">&nbsp;</span>');
    expect(src).toContain('<span className="mt-0.5 block font-sans text-detail leading-snug">&nbsp;</span>');
  });

  it("gives the room up only where the feed gave nothing, and only below the screen", () => {
    expect(src).toContain("const away = useOnceBelow(room, answer !== null && answer.posts === null);");
    expect(src).toContain("if (away) return null;");
    // Read in a frame, at once and after every scroll.
    const below = code("lib/ui/useOnceBelow.ts");
    expect(below).toContain("place.current.getBoundingClientRect().top >= window.innerHeight) setBelow(true);");
    expect(below).toContain('window.addEventListener("scroll", check, { passive: true });');
    expect(below.match(/\bsetBelow\(/g)).toHaveLength(1);
    expect(below).toContain("    check();\n");
  });

  it("keeps the row itself as it is online (preconditions)", () => {
    expect(src).toContain('const row = "tap-press mt-10 flex min-h-11 w-full items-center gap-3 rounded-xl py-2 text-start";');
    expect(src).toContain('t("bible.discussedNone", { chapter: about })');
    // Nothing is asked of the feed while Community is switched off.
    expect(src).toContain("if (!enabled) return;");
  });
});

// 2.1, his yes of 2026-12-14 to the minimalist batch (4): "move 'Discussed in Community' out of
// Scripture, behind a link". The chapter's foot holds one quiet row; the posts stand in a sheet.
describe("a chapter's Community stands behind one row, out of the reading", () => {
  const src = code("components/bible/ChapterDiscussions.tsx");

  it("is one row on the page, never a card of posts", () => {
    expect(src).not.toContain("<section");
    expect(src).not.toContain("rounded-2xl border border-paper/10 bg-paper/[0.03] p-5");
    // Where no one has talked about the chapter, the row is the way to start one.
    expect(src).toMatch(/<Link data-reader-chrome data-chapter-discussed="start" href=\{`\/community\?about=\$\{encodeURIComponent\(ref\)\}#conversations`\} className=\{row\}>/);
    // Otherwise it says how many and opens the sheet.
    expect(src).toMatch(/<button type="button" data-reader-chrome data-chapter-discussed="open" aria-haspopup="dialog" onClick=\{\(\) => setOpen\(true\)\} className=\{row\}>/);
    expect(src).toContain('tn("bible.discussedCount", answer.posts.length, { chapter: about })');
  });

  it("draws the posts only inside the sheet", () => {
    const sheet = src.indexOf('<Sheet open={open} onClose={() => setOpen(false)} title={t("bible.discussedTitle")}>');
    expect(sheet).toBeGreaterThan(0);
    expect(src.indexOf("{posts.map(")).toBeGreaterThan(sheet);
    expect(src.indexOf("</Sheet>")).toBeGreaterThan(src.indexOf("{posts.map("));
    expect(src.match(/\{posts\.map\(/g)).toHaveLength(1);
  });
});
