// The community feed stands still as it opens (1.9, Updates 77; the pre-build
// gate's rule 1, nothing jumps). Every post was content-visibility: auto with
// a 320px placeholder, and a post that may wait is laid out first at the
// placeholder and only after at its own height: on the Chat door's open the
// second post stood 81px low and then rose (Gate 3b, 2026-11-15, 3 of 3). And
// the skeleton of the tabs was 44px where the tabs are 45px, so the sign-in
// under them stepped down a pixel as the posts arrived. From 2.1 (note 44) the
// choices are there from the first frame, and hold no one's place.
//
// What a reader would notice if this broke: the posts rising into place a
// moment after the feed opens, or what is under the choices moving as they come.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FIRST_SCREEN_POSTS } from "@/components/community/feed/PostList";
import { askAhead } from "@/lib/nav/askAhead";

import { aPost, en, talk, uuid } from "./drawn";
import { community, freshServer, hold, server } from "./screen";
import { closePage, El, settle, shows } from "./standIn";

const FEED = "components/community/feed";
const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const bare = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");

beforeEach(freshServer);
afterEach(closePage);

describe("the community feed, as it opens", () => {
  it("draws the posts of the first screen whole, and lets the rest wait", async () => {
    // Eight at the least: a phone's first screen holds two or three posts,
    // and a tall window with short posts more. Not the whole feed of fifty,
    // or nothing is saved.
    expect(FIRST_SCREEN_POSTS).toBeGreaterThanOrEqual(8);
    expect(FIRST_SCREEN_POSTS).toBeLessThanOrEqual(12);
    server.posts = Array.from({ length: 50 }, (_, i) => aPost({ id: uuid(i + 1) }));
    const cards = (await community()).querySelectorAll("article[data-post]");
    expect(cards).toHaveLength(50);
    expect(cards.map((c) => c.hasAttribute("data-wait"))).toEqual(server.posts.map((_, i) => i >= FIRST_SCREEN_POSTS));
  });

  it("draws whole the post a notification takes the reader to, wherever it stands: it has a page of its own", async () => {
    server.posts = Array.from({ length: 50 }, (_, i) => aPost({ id: uuid(i + 1), body: `Words of ${i + 1}.` }));
    const post = (await community(`/community/?post=${uuid(31)}`)).querySelector("[data-post-page] article")!;
    expect(post.textContent).toContain("Words of 31.");
    expect(post.hasAttribute("data-wait")).toBe(false);
  });

  it("gives content-visibility only to a post that may wait", () => {
    // One rule in the feed's own sheet, with the room it holds, and nowhere else in the feed.
    const css = bare(read(`${FEED}/feed.css`));
    expect(css).toMatch(/@supports \(overflow-anchor: auto\) \{\s*\.post-card\[data-wait\] \{\s*contain-intrinsic-size: auto 280px;\s*content-visibility: auto;\s*\}\s*\}/);
    expect(css.match(/content-visibility|contain-intrinsic-size/g)).toHaveLength(2);
    for (const file of readdirSync(join(process.cwd(), FEED)).filter((f) => f.endsWith(".tsx"))) expect(read(`${FEED}/${file}`), file).not.toMatch(/\[content-visibility|\[contain-intrinsic-size|contentVisibility/);
  });

  it("has its choices from the first frame, and they are the very same when the posts come", async () => {
    const letGo = hold("GET /api/community/posts?");
    const page = await community();
    const choices = page.querySelector("[data-sweep]")!;
    const words = () => page.querySelector("[data-sweep]")!.children.map((c) => c.textContent);
    const first = words();
    expect(first.slice(0, 2)).toEqual([en["community.filterAll"], en["community.filterQuestions"]]);
    server.posts = [aPost()];
    letGo();
    await settle();
    expect(page.querySelector("article[data-post]")).not.toBeNull();
    expect(page.querySelector("[data-sweep]")).toBe(choices);
    expect(words()).toEqual(first);
  });

  it("begins with its posts where its tap has been answered by then, and no waiting card comes first", async () => {
    const waited = vi.spyOn(El.prototype, "setAttribute");
    server.posts = [aPost()];
    const page = await community("/community/", async () => {
      askAhead({ pathname: "/community/", search: "" });
      await settle();
    });
    expect(page.querySelector("article[data-post]")).not.toBeNull();
    expect(waited.mock.calls.filter(([name]) => name === "aria-busy")).toEqual([]);
    expect(server.asked.filter((a) => a.includes("/api/community/posts"))).toHaveLength(1);
    waited.mockRestore();
  });

  it("and comes in on Ask a Priest, when that is what its link opens, with All's posts never shown", async () => {
    server.posts = [aPost({ body: "A newer post." })];
    server.questions = [aPost({ id: uuid(2), category: "question", body: "A question." })];
    const shown: string[] = [];
    const page = await community("/community/#ask-a-priest", async () => {
      askAhead({ pathname: "/community/", search: "" });
      await settle();
      const put = El.prototype.insertBefore;
      vi.spyOn(El.prototype, "insertBefore").mockImplementation(function (this: El, ...given) {
        const done = put.apply(this, given);
        if (this.isConnected) shown.push(shows());
        return done;
      });
    });
    vi.restoreAllMocks();
    expect(page.textContent).toContain("A question.");
    expect(shown.filter((s) => s.includes("A newer post."))).toEqual([]);
  });

  it("holds the place of the field over them at the field's own height, until it is known who is reading", () => {
    const heights = [talk({ known: false }), talk(), talk({}, { signedIn: false })].map((html) => /min-h-\[\d+px\]/.exec(html)?.[0]);
    expect(heights).toEqual(Array(3).fill("min-h-[52px]"));
  });
});
