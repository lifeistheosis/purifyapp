import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { aPost, aReply, attr, en, replies, tags, uuid, words } from "./drawn";
import { community, freshServer, hold, server } from "./screen";
import { closePage, control, settle, shows, tap } from "./standIn";

/**
 * A thread opens near the size of what arrives, and a muted reply's row is a
 * row (1.9, 2026-11-11).
 *
 * Measured on the export, reading the main web, for the gate's tap walk on
 * "N replies": a thread waited for its replies with two grey rows whatever
 * the post's count. So a thread with no replies opened 254px tall and folded
 * back to 67px a moment later, and one with three opened at half its size
 * and went on under the tab bar when they came. It waits with as many rows
 * as the post says it has replies, three at most, and says it is busy. From
 * 2.1 (note 44) it stands on the post's own page.
 *
 * And the row that stands for a reply from someone the reader has muted: it
 * stood 35px tall, made of its padding and one line, with a dashed edge on
 * four sides, which the pre-build gate fails as a placeholder box (build 93
 * note 4) and no walk reaches, since only a reader who has muted someone
 * sees it. It is 44 tall, one of the house's quiet buttons.
 *
 * What would go wrong if this broke: two grey rows that fold away under a
 * thread with nothing in it; a row a thumb misses.
 */

const MUTED = aReply({ author_muted: true, body: "Words of someone muted." });

beforeEach(freshServer);
afterEach(closePage);

describe("a thread in Community", () => {
  it("waits with as many rows as the post has replies, three at most, and says it is busy", () => {
    const rows = (waiting: number) => tags(replies({ state: "waiting" }, { waiting }), 'aria-hidden="true" class="flex items-start').length;
    expect([0, 1, 2, 3, 7].map(rows)).toEqual([0, 1, 2, 3, 3]);
    const [box] = tags(replies({ state: "waiting" }, { waiting: 2 }));
    expect(box).toContain('aria-busy="true"');
    expect(attr(box, "aria-label")).toBe(en["community.loadingReplies"]);
  });

  it("waits so on the post's page, and holds no place for a post nobody has answered", async () => {
    hold("/replies");
    server.posts = [aPost({ reply_count: 2 }), aPost({ id: uuid(2) })];
    const page = await community(`/community/?post=${uuid(1)}`);
    const busy = () => page.querySelectorAll("[data-post-page] [aria-busy]").flatMap((e) => e.children);
    expect(busy()).toHaveLength(2);
    await closePage();
    const other = await community(`/community/?post=${uuid(2)}`);
    expect(other.querySelectorAll("[data-post-page] [aria-busy]")).toEqual([]);
  });

  it("draws a muted reply's row 44 tall, and its words are a tap away", async () => {
    const [row] = tags(replies({ replies: [MUTED] }), "<button");
    expect(words(replies({ replies: [MUTED] }))).toBe(en["community.mutedReply"]);
    expect(attr(row, "class")!.split(" ")).toContain("ui-quiet");
    expect(attr(row, "class")).not.toMatch(/ui-small|border-dashed|border-dotted|text-left\b/);
    expect(fs.readFileSync(path.join(process.cwd(), "app/pieces.css"), "utf8")).toMatch(/\.ui-quiet \{[^}]*min-height: 44px;/);

    server.posts = [aPost({ reply_count: 1 })];
    server.replies = { [uuid(1)]: [MUTED] };
    await community(`/community/?post=${uuid(1)}`);
    expect(shows()).not.toContain(MUTED.body);
    await tap(control(en["community.mutedReply"]));
    await settle();
    expect(shows()).toContain(MUTED.body);
  });
});
