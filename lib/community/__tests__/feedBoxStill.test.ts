// Community offline: the feed's box did not move when the posts could not be
// reached (Updates 88 named it, Updates 91 proved it: a DIV from y 343 to 347,
// a layout shift of 0.0021). The card that took the outline's place had a top
// margin the outline had not, so everything in it moved 4px as it came.
// So a state that takes the outline's place starts where the outline starts,
// with no top margin of its own. In the feed of 2.1 (note 44) each state is a
// row of one grid, 3 steps apart, so nothing empty may stand before it either:
// an empty row is not seen, and the 12px under it are.
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { aPost } from "./drawn";
import { community, freshServer, hold, nothing, server } from "./screen";
import { closePage, hidden, type El } from "./standIn";

beforeEach(freshServer);
afterEach(closePage);

const FEED = "GET /api/community/posts?feasts=both";
/** The first row under the chips, which is where the outline starts. One that is empty is a row all the same, unless its class takes it away. */
const first = (page: El): El => {
  const chips = page.querySelector("[data-sweep]")!.parentElement!;
  const rows = chips.parentElement!.children;
  const gone = (e: El) => hidden(e) || (e.childNodes.length === 0 && (e.getAttribute("class") ?? "").split(" ").includes("empty:hidden"));
  return rows.slice(rows.indexOf(chips) + 1).filter((e) => !gone(e))[0];
};
const margins = (e: El) => (e.getAttribute("class") ?? "").split(/\s+/).filter((c) => /^-?(m|my|mt)-/.test(c));

describe("the feed's states take the outline's place without moving", () => {
  it("the outline comes first, and has no margin", async () => {
    hold(FEED);
    const row = first(await community());
    expect(row.hasAttribute("aria-busy")).toBe(true);
    expect(margins(row)).toEqual([]);
  });

  it("the card when the feed cannot be reached starts there", async () => {
    server.says[FEED] = nothing;
    const row = first(await community());
    expect(row.getAttribute("class")).toMatch(/\bui-card\b/);
    expect(margins(row)).toEqual([]);
  });

  it("so does the card when the community is quiet", async () => {
    const row = first(await community());
    expect(row.childNodes.length, "an empty row stands over the card, and holds it 12px down").toBeGreaterThan(0);
    expect(row.getAttribute("class")).toMatch(/\bui-card\b/);
    expect(margins(row)).toEqual([]);
  });

  it("and so do the posts, on a day Purify has nothing of its own over them", async () => {
    server.posts = [aPost()];
    const row = first(await community());
    expect(row.childNodes.length, "an empty row stands over the posts, and holds them 12px down").toBeGreaterThan(0);
    expect(row.querySelector("[data-post]")).not.toBeNull();
    expect(margins(row)).toEqual([]);
  });
});
