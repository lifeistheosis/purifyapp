// "Follows you" beside a reader's @handle (build 97 note 6, Updates 71).
//
// What a reader would notice if this broke: on the profile of someone who follows them, the @handle slides in one frame
// about a second after the card opens, as "Follows you" arrives with their standing (44px then, when the two were centred
// as a pair). Since N41 the head is set from the start side: the handle stands there from the first frame, and the mark
// fades in after it, where there is nothing to move.

import { createElement } from "react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ProfileHead } from "@/components/community/profile/ProfileHead";

const PLAIN = { bannerColor: null, bannerUrl: null, themePrimary: null, themeAccent: null, decoration: null, effect: null, nameColor: null, bannerMotion: null };
const MARK = createElement("span", { "data-mark": "" }, "Follows you");

/** The head's row that holds `words`: its class and what it holds. */
function row(handle: string, afterHandle: React.ReactNode, words: string) {
  const html = renderToStaticMarkup(createElement(ProfileHead, { profile: { name: "Herman", handle, avatar: null, status: null, cosmetics: PLAIN }, afterHandle }));
  const m = [...html.matchAll(/<p class="([^"]*)">((?:(?!<\/p>)[\s\S])*)<\/p>/g)].find((x) => x[2].includes(words));
  if (!m) throw new Error(`no row holds ${words}`);
  return { cls: m[1].split(/\s+/), inner: m[2], html };
}

describe("the @handle and Follows you", () => {
  it("the handle begins the line with or without the mark, so it never moves for it", () => {
    const alone = row("herman", null, "@herman");
    const both = row("herman", MARK, "@herman");
    expect(both.cls).toEqual(alone.cls);
    expect(both.inner.startsWith(alone.inner)).toBe(true);
    expect(alone.inner).toMatch(/^<span dir="ltr"[^>]*>@herman<\/span>$/);
    const css = readFileSync(join(process.cwd(), "components/community/profile/profile.css"), "utf8");
    expect(/\n\s*\.pf-words \{([^}]*)\}/.exec(css)?.[1]).toContain("text-align: start");
    expect(/\n\s*\.pf-handle \{([^}]*)\}/.exec(css)?.[1]).not.toMatch(/center|space-between/);
  });

  it("the mark comes after it, whole on its line, and fades in as it comes", () => {
    const { inner } = row("herman", MARK, "@herman");
    expect(inner).toMatch(/<span class="pf-fade whitespace-nowrap"><span aria-hidden="true">· <\/span><span data-mark="">Follows you<\/span><\/span>$/);
    const viewer = readFileSync(join(process.cwd(), "components/community/profile/ProfileViewer.tsx"), "utf8");
    expect(viewer).toContain('afterHandle={relation?.followsYou ? t("profile.followsYou") : null}');
  });

  it("where a name is its own handle the mark's line opens from nothing, and has no dot before it", () => {
    const { inner, html } = row("", MARK, "Follows you");
    expect(inner).not.toContain("·");
    expect(html).toContain("data-opening-row");
  });
});
