// Community's replies land in their place, and nothing the reader is reading
// moves for them (1.9, Gate 2's fifth fault, 2026-11-14; on the post's own
// page since 2.1, note 44).
//
// "5 replies" on /community/, a new reader: the thread opened inside its card
// on grey rows and the page followed it; the replies came from the website,
// landed in a move of their own, and for a third of a second what opened
// ended at 1328px, under the bar at 761px, with the page still. Mended then
// by moving the page with them.
//
// Since note 44 there is nothing to follow: the thread stands under its post
// on a page of its own, the replies take the place of the rows that waited,
// under everything else, and what comes later comes at the end. The one thing
// that brings the page along is the reader's own reply, which is shown over
// the field it was written in.
//
// What a reader would notice if this broke: the words under their eyes moving
// as an answer comes in; a reply of their own sent and nowhere to be seen.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { partsBefore } from "@/lib/ui/inPageMove";

import { aPost, aReply, replies, tags, uuid } from "./drawn";
import { community, freshServer, hold, server } from "./screen";
import { closePage, here, settle, shows, tap, write } from "./standIn";

describe("the replies land in their place", () => {
  beforeEach(freshServer);
  afterEach(closePage);

  const THREAD = `/community/?post=${uuid(1)}`;
  const rows = () => here.page.querySelectorAll("[data-reply]");
  const ids = () => rows().map((r) => r.id.slice(-3));
  const pending = () => here.page.querySelector("[data-pending]");

  it("where the rows that waited stood, with the post over them as it was and the page where it was", async () => {
    const come = hold("/replies");
    server.posts = [aPost({ reply_count: 2 })];
    server.replies = { [uuid(1)]: [aReply(), aReply({ id: uuid(102) })] };
    const page = await community(THREAD);
    const waited = page.querySelector("[data-post-page] [aria-busy]")!;
    const [thread, article] = [waited.parentNode!, page.querySelector("article[tabindex]")!];
    const [over, words] = [thread.children.indexOf(waited), shows(article)];
    here.win.scrollY = 120;
    come();
    await settle();
    expect(thread.children[over].querySelectorAll("[data-reply]")).toEqual(rows());
    expect(ids()).toEqual(["101", "102"]);
    expect(page.querySelector("article[tabindex]")).toBe(article);
    expect(shows(article)).toBe(words);
    expect(here.win.scrollY).toBe(120);
  });

  it("and what comes while the thread is read comes at its end, a priest's answer too", async () => {
    server.posts = [aPost({ category: "question", reply_count: 2 })];
    const first = [aReply(), aReply({ id: uuid(102), author_clergy: "priest" })];
    server.replies = { [uuid(1)]: first };
    await community(THREAD);
    // Opened, a question has what its clergy said first.
    expect(ids()).toEqual(["102", "101"]);
    const was = rows();
    here.win.scrollY = 120;
    server.replies[uuid(1)] = [...first, aReply({ id: uuid(103), author_clergy: "priest" })];
    await settle(20_000);
    expect(ids()).toEqual(["102", "101", "103"]);
    expect(rows().slice(0, 2)).toEqual(was);
    expect(here.win.scrollY).toBe(120);
  });

  it("the reader's own stands at the end as it is sent, over the field, and the page is no longer once it is there", async () => {
    server.posts = [aPost({ reply_count: 1 })];
    server.replies = { [uuid(1)]: [aReply()] };
    await community(THREAD);
    const sent = hold("POST /api/community/posts/");
    await write(here.page.querySelector(".reply-field"), "Lord, have mercy.");
    await tap(here.page.querySelector(".reply-send"));
    const row = pending()!;
    expect(row.parentNode!.children.at(-1)).toBe(row);
    expect(shows(row)).toContain("Lord, have mercy.");
    // It stands under the field: the page goes as far as it takes, with its first line in sight.
    here.page.querySelector("[data-foot-bar]")!.box = { top: 700, left: 0, width: 390, height: 60 };
    row.box = { top: 720, left: 0, width: 390, height: 100 };
    await settle(20);
    expect(here.win.scrollY).toBeGreaterThan(120);
    expect(here.win.scrollY).toBeLessThan(200);
    const [there, all] = [here.win.scrollY, row.parentNode!];
    sent();
    await settle();
    expect(pending()).toBeNull();
    expect(all.children.at(-1)).toBe(rows().at(-1));
    expect(shows(rows().at(-1))).toContain("Lord, have mercy.");
    expect(here.win.scrollY).toBe(there);
  });

  it("its row is as tall on its way, or refused, as the reply that takes its place", () => {
    const last = (status: "sending" | "failed") => tags(replies({ pending: [{ tempId: 1, body: "Amen.", status }] }), "min-h-[44px]").length;
    expect([last("sending"), last("failed")]).toEqual([1, 1]);
    const css = readFileSync(join(process.cwd(), "components", "community", "feed", "feed.css"), "utf8");
    expect(css).toMatch(/\.post-act \{[^}]*(?:min-)?height: 44px;/);
  });
});

describe("what stands on the screen over a part that moves with the page", () => {
  type El = {
    tagName: string;
    top: number;
    height: number;
    position?: string;
    display?: string;
    name?: string;
    parentElement: El | null;
    previousElementSibling: El | null;
    getBoundingClientRect: () => { top: number; bottom: number; width: number; height: number };
  };
  const body = { tagName: "BODY" } as El;
  function el(top: number, height: number, parent: El, prev: El | null, more: Partial<El> = {}): El {
    const made: El = {
      tagName: "DIV",
      top,
      height,
      parentElement: parent,
      previousElementSibling: prev,
      getBoundingClientRect: () => ({ top: made.top, bottom: made.top + made.height, width: 360, height: made.height }),
      ...more,
    };
    return made;
  }

  afterEach(() => vi.unstubAllGlobals());

  it("each part over it on the screen, up to the page; never what is off the screen, fixed or stuck, an ancestor, or already named", () => {
    vi.stubGlobal("window", { innerHeight: 844 });
    vi.stubGlobal("document", { body });
    vi.stubGlobal("getComputedStyle", (e: El) => ({ display: e.display ?? "block", position: e.position ?? "static", viewTransitionName: e.name ?? "none" }));
    const main = el(0, 4000, body, null, { tagName: "MAIN" });
    const head = el(-300, 200, main, null); // the page's head, above the screen
    const feed = el(-100, 3000, main, head);
    const gone = el(-100, 80, feed, null); // a post above the screen
    const over = el(-20, 300, feed, gone); // a post half on the screen
    const bar = el(0, 56, feed, over, { position: "sticky" });
    const named = el(300, 40, feed, bar, { name: "in-page-glides-1" });
    const card = el(340, 500, feed, named);
    expect(partsBefore(card as unknown as Element)).toEqual([over]);
  });
});
