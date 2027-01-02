// The fifty, 33 (his yes of 2026-12-14): the dislike count was hidden already, but a thumbs-down under a
// prayer request or a grief post still read as rejection. No dislike button on a post or a reply; Report
// stays in the ··· menu, and the server still takes a dislike from the 1.9 and 2.0 apps that send one.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { aPost, aReply, card, en, replies, tags } from "./drawn";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("no dislike button in Community", () => {
  it("draws the like alone on a post and a reply", () => {
    for (const html of [card(aPost({ like_count: 3, dislike_count: 2 })), replies({ replies: [aReply({ like_count: 3, dislike_count: 2 })] })]) {
      expect(tags(html, "data-like")).toHaveLength(1);
      expect(html).toContain(`aria-label="${en["community.like"]}"`);
      expect(html).not.toContain(`aria-label="${en["community.dislike"]}"`);
      // Nor is it told how many there were.
      expect(html).not.toContain(">2<");
    }
    expect(read("components/community/ReactionButtons.tsx")).not.toContain("press(-1)");
  });

  it("still takes a dislike on the server, for the store builds in readers' hands", () => {
    const reactions = read("lib/community/reactions.ts");
    expect(reactions).toMatch(/-1/);
  });
});
