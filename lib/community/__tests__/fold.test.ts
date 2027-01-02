// A long message in the Community, folded (1.8, the owner's note 19 of build
// 80): folded, a long message ran its paragraphs and lists together into one
// block, which undid the way the writer laid it out. The fold was a line
// clamp, and to keep its ellipsis off the blank line between two paragraphs
// every line break was turned into a space. The writer's own lines stay. From
// 2.1 (note 44) six whole lines stand in the card, and nothing unfolds there:
// the card opens the post's own page, where the words are whole.
//
// What a reader would notice if this broke: a folded message as one block
// again, an ellipsis back at the fold's foot (alone on a blank line, the old
// reason), a line cut through its middle, or a card that grows under the thumb.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { createElement } from "react";
import { describe, expect, it } from "vitest";

import { PostWords } from "@/components/community/feed/PostWords";

import { aPost, attr, card, drawn, en, tags } from "./drawn";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8").replace(/\r\n/g, "\n");
const sheet = (p: string) => read(p).replace(/\/\*[\s\S]*?\*\//g, "");
const feed = sheet("components/community/feed/feed.css");
const app = sheet("app/globals.css");
/** The body of the first rule whose selector is exactly `selector`, or nothing. */
const rule = (selector: string, css = feed) => new RegExp(`(?:^|[{};])\\s*${selector.replace(/[.[\]()]/g, "\\$&")}\\s*\\{([^}]*)\\}`).exec(css)?.[1] ?? "";

const LIST = "Forty days for the martyrs:\n\n- bread\n- oil\n\nGlory to God.";
const LONG = Array.from({ length: 9 }, (_, i) => `The ${i + 1}. day.`).join("\n\n");
const post = (body: string) => aPost({ body });
const quote = (quote_text: string) => aPost({ kind: "scripture", body: null, quote_text, quote_source: "Psalm 118" });
const QUOTE = `${"Thy word is a lamp to my feet. ".repeat(20)}\nAnd a light to my paths.`;
const page = (of: ReturnType<typeof aPost>) => drawn(createElement(PostWords, { post: of, whole: true }));
const folds = (html: string) => tags(html, "data-fold=");

describe("a long message, folded", () => {
  it("keeps the writer's own lines and paragraphs", () => {
    // Handed over as written, folded or not, and set so its line breaks and blank lines show. A shared line too.
    for (const body of [LIST, LONG]) for (const html of [card(post(body)), page(post(body))]) expect(html).toContain(body);
    for (const html of [card(quote(QUOTE)), page(quote(QUOTE))]) expect(html).toContain(QUOTE);
    expect(rule(".post-words")).toMatch(/white-space: pre-wrap;/);
    for (const html of [card(post(LONG)), card(quote(QUOTE))]) expect(attr(folds(html)[0], "class")).toMatch(/(^| )post-words( |$)/);
  });

  it("folds the body and a long quotation by a number of lines, never by a line clamp", () => {
    for (const of of [post(LIST), quote("Thy word is a lamp to my feet.")]) expect(folds(card(of))).toEqual([]);
    for (const of of [post(LONG), quote(QUOTE)]) expect(folds(card(of))).toHaveLength(1);
    const fold = rule(".post-words[data-fold]");
    expect(fold).toMatch(/overflow: hidden;/);
    expect(fold).toMatch(/max-height: calc\(6em \* var\(--lead\)\);/);
    expect(fold).not.toMatch(/line-clamp|text-overflow|-webkit-box|mask/);
    for (const of of [post(LONG), quote(QUOTE)]) expect(folds(card(of))[0]).not.toContain("line-clamp");
  });

  it("counts its six lines in the leading the words are set in, so the last of them is whole", () => {
    expect(rule(".post-words")).toMatch(/line-height: var\(--lead\);/);
    /** What the fold counts in: said on the element itself, or by one of its classes. */
    const counted = (tag: string) => /--lead:\s*([\d.]+)/.exec(tag)?.[1] ?? attr(tag, "class")!.split(" ").map((c) => /--lead: ([\d.]+);/.exec(rule(`.${c}`))?.[1]).findLast(Boolean);
    for (const of of [post(LONG), quote(QUOTE)]) {
      const [tag] = folds(card(of));
      const set = /leading-\[([\d.]+)\]/.exec(tag)?.[1] ?? counted(tag);
      expect(`six lines of ${counted(tag)}em`, of.kind).toBe(`six lines of ${set}em`);
    }
  });

  it("does not unfold in the feed: Read more is the post's own page, where the words are whole", () => {
    for (const of of [post(LONG), quote(QUOTE)]) {
      // Words and no button: the whole card is the way, and there is nothing in it that could make it grow.
      expect(tags(card(of)).filter((t) => card(of).includes(`${t}${en["community.readMore"]}<`)).map((t) => t.slice(0, 3))).toEqual(["<p "]);
      expect(page(of)).not.toContain(en["community.readMore"]);
      expect(folds(page(of))).toEqual([]);
      for (const html of [card(of), page(of)]) expect(html).not.toContain(en["community.showLess"]);
    }
    expect(card(post(LIST))).not.toContain(en["community.readMore"]);
  });
});

describe("the fold of theology's pages", () => {
  it("ends in a soft fade, only where the words run past it", () => {
    const fold = rule(".post-fold", app);
    expect(fold).toMatch(/overflow: hidden;/);
    expect(fold).toMatch(/max-height: calc\(var\(--fold-lines\) \* var\(--fold-lead\) \* 1em\);/);
    expect(app).toMatch(/@supports \(height: 1lh\) \{\s*\.post-fold \{\s*max-height: calc\(var\(--fold-lines\) \* 1lh\);/);
    // No ellipsis anywhere in it: no clamp, no text-overflow.
    expect(fold).not.toMatch(/line-clamp|text-overflow|-webkit-box/);
    const cut = rule(".post-fold[data-cut]", app);
    expect(cut).toMatch(/-webkit-mask-image: linear-gradient\(to bottom, #000 calc\(100% - var\(--fold-lead\) \* 1\.5em\), transparent\);/);
    expect(cut).toMatch(/(^|\s)mask-image: linear-gradient\(to bottom, #000 calc\(100% - var\(--fold-lead\) \* 1\.5em\), transparent\);/);
    // The cut is measured on the element itself.
    expect(read("components/theology/useFolds.ts")).toMatch(/toggleAttribute\("data-cut", \w+\.scrollHeight > \w+\.clientHeight \+ 1\)/);
  });
});
