// A link to one post opens on that post (2.0, SCOPE B5). From John 1's
// "Discussed in Community" row, a post a month old, the feed came first and the
// post was asked for only then, from the main web, and set above the feed: the
// feed dropped 286px in one frame, 2.1s after the tap (the motion walk on the
// export, 2026-12-03; Updates 98u saw the same link go blank for 211ms). Then
// the feed waited under its outline until the post had come. From 2.1 (note 44)
// the post has a page of its own, with the feed under it out of sight, so there
// is nothing for it to push, and it is still asked for as the page opens.
//
// What a reader would notice if this broke: the feed opening, then shoved down
// the screen a moment later by the post they had tapped, or the feed in the
// place of the post they had asked for.

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { aPost, en, uuid } from "./drawn";
import { asked, community, freshServer, hold, nothing, server } from "./screen";
import { closePage, control, here, settle, shows, tap } from "./standIn";

const OLD = uuid(77);
const LINK = `/community/?post=${OLD}`;
const FEED = "GET /api/community/posts?feasts=both";

beforeEach(() => {
  freshServer();
  server.posts = [aPost({ body: "A newer post." })];
  server.older = [aPost({ id: OLD, body: "An older post." })];
});
afterEach(closePage);

describe("a link to one post", () => {
  it.each([
    ["its page", LINK],
    ["the older address, which every push and the apps in the stores know", `/community/#post-${OLD}`],
  ])("is asked for as the page opens, beside the feed and not after it: %s", async (_, address) => {
    hold(FEED);
    await community(address);
    // The feed is still on its way, and the post is there.
    expect([asked(FEED).length, asked(`?post=${OLD}`).length]).toEqual([1, 1]);
    expect(shows()).toContain("An older post.");
    expect(here.win.location.search).toBe(`?post=${OLD}`);
  });

  it("has a page of its own: its place stands until it comes, and the feed is never seen and then pushed", async () => {
    const letGo = hold(`?post=${OLD}`);
    const page = await community(LINK);
    const place = page.querySelector("[data-post-page]")!;
    // The feed has come, and is under the page out of sight.
    expect(page.textContent).toContain("A newer post.");
    expect(shows()).not.toContain("A newer post.");
    expect(place.querySelector("[aria-busy]")).not.toBeNull();
    letGo();
    await settle();
    expect(page.querySelector("[data-post-page]")).toBe(place);
    expect(place.querySelector("[aria-busy]")).toBeNull();
    expect(shows()).toContain("An older post.");
    expect(shows()).not.toContain("A newer post.");
  });

  it("says when the post is gone, with the way to the conversations", async () => {
    server.older = [];
    const page = await community(LINK);
    expect(shows()).toContain(en["community.postGone"]);
    await tap(control(en["community.conversations"]));
    expect(page.querySelector("[data-post-page]")).toBeNull();
    expect(shows()).toContain("A newer post.");
  });

  it("does not call a post gone when it could not be reached, and has it by itself once the connection is back", async () => {
    server.says[`?post=${OLD}`] = nothing;
    await community(LINK);
    expect(shows()).toContain(en["community.loadFailed"]);
    expect(shows()).not.toContain(en["community.postGone"]);
    server.says = {};
    here.win.dispatchEvent(new Event("online"));
    await settle();
    expect(shows()).toContain("An older post.");
  });
});
