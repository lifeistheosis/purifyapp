// A link to one post opens the feed with that post already above it (2.0,
// SCOPE B5). From John 1's "Discussed in Community" row, a post a month old,
// the feed came first and the post was asked for only then, from the main web,
// and set above the feed: the feed dropped 286px in one frame, 2.1s after the
// tap (the motion walk on the export, 2026-12-03; Updates 98u saw the same link
// go blank for 211ms). A first mend read the address in the first render alone,
// and still let the feed drop 258px: after a tap inside the app the router writes
// the address only as the page is first drawn. Now the address's post is asked
// for as the page opens (read again a tick after the first frame),
// beside the feed, and the feed keeps its skeleton until the post has come, so
// the two arrive in one frame and nothing drawn moves.
//
// What a reader would notice if this broke: the feed opening, then shoved down
// the screen a moment later by the post they had tapped.
//
// This reads the source; vitest runs in node with no DOM (vitest.config.ts).

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const root = join(__dirname, "..", "..", "..");
/** A file's code without its notes, so a note about the old way is not read as the way. */
const code = (p: string) =>
  readFileSync(join(root, p), "utf8")
    .replace(/\r\n/g, "\n")
    .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
const client = code("components/community/CommunityClient.tsx");

describe("a link to one post", () => {
  it("is asked for as the page opens, beside the feed, not after it", () => {
    // Read from the address in the first render, and asked for in the first effect.
    expect(client).toMatch(/useState<string \| null>\(\(\) =>\s*typeof window === "undefined" \? null : postIdOfHash\(window\.location\.hash\),?\s*\)/);
    expect(client).toMatch(/early\.current = \{ id: postId, post: fetchCommunityPost\(postId\) \}/);
    // After a tap inside the app the router writes the address only as the page is first drawn:
    // read again a tick later, and never once the wait has been ended for that post.
    expect(client).toContain("if (settled.current !== postId) setLinkWait((w) => w ?? postId);");
    // focusPost takes that answer for the address's own post rather than asking again.
    expect(client).toContain("const asked = early.current?.id === postId ? early.current.post : fetchCommunityPost(postId);");
  });

  it("holds the feed under its skeleton until the post has come, then sets both in one frame", () => {
    expect(client).toContain('{result === undefined || (linkWait !== null && result.state === "ok") ? (');
    // The skeleton in a box of its own, the post and the feed in a new one: the browser saw the
    // feed's box pushed 258px down by the post set above it, though its skeleton was swapped out.
    expect(client).toContain('<div className="mt-2" key={linkWait !== null ? "wait" : "feed"}>');
    // The house rules under the feed wait with it, so they are not pushed off the screen.
    expect(client).toContain('{result !== undefined && !(linkWait !== null && result.state === "ok") ? (');
    const answer = client.slice(client.indexOf("void asked.then((post) => {"));
    expect(answer.length).toBeGreaterThan(0);
    const body = answer.slice(0, answer.indexOf("});"));
    // The post and the end of the wait in the same answer: React draws them together.
    expect(body).toMatch(/setLinked\(post\);\s*settled\.current = postId;\s*setLinkWait\(null\);/);
    // A post already among the feed's own rows waits for nothing.
    expect(client).toMatch(/if \(feedIdsRef\.current\.has\(postId\)\) \{\s*setLinked\(null\);\s*settled\.current = postId;\s*setLinkWait\(null\);\s*return;/);
  });

  it("opens the post's thread in the house's motion, then brings the card into view", () => {
    // Opened at once a moment after the post came, the thread pushed the feed 28px down in one
    // frame (the motion walk on the export, three runs, 2026-12-03).
    const start = client.indexOf("if (!focusNonce || cardStep.current === focusNonce) return;");
    expect(start).toBeGreaterThan(0);
    const effect = client.slice(start, client.indexOf("}, [focusNonce, repliesLoaded, loadReplies]);", start));
    expect(effect).toMatch(/movePage\(\s*\(\) => \{\s*setOpen\(true\);\s*if \(!repliesLoaded\) setRepliesState\("loading"\);\s*\},\s*\{ grows: \[cardRef\.current\] \},?\s*\);/);
    expect(effect).not.toMatch(/cardStep\.current = focusNonce;\s*setOpen\(true\);/);
    // The scroll waits for the move: under a moving picture it would carry the page from under it.
    expect(effect).toMatch(/afterMoves\(\)\.then\(\(\) => cardRef\.current\?\.scrollIntoView\(/);
  });
});
