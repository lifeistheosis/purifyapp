// A post of Community is a page of its own, named in the address's query (../postAddress.ts). What a reader would notice
// if this broke: a notice, a shared link or an old app's push that opens the feed and not the post it speaks of.

import { describe, expect, it } from "vitest";

import { NOTIFICATION_COPY } from "@/lib/push/copy";

import { asPostPage, postHref, postIdOfHash, postOf, postOnPath } from "../postAddress";
import { uuid } from "./drawn";

const POST = uuid(1);
const REPLY = uuid(101);
/** What an address asks the page for. */
const asks = (address: string) => postOf(new URL(address, "https://purifyapp.net").searchParams);

describe("a post's address", () => {
  it("gives back the post, and the reply a notice is about", () => {
    expect(asks(postHref(POST))).toEqual({ postId: POST, replyId: null });
    expect(asks(postHref(POST, REPLY))).toEqual({ postId: POST, replyId: REPLY });
  });

  it("asks for nothing that is no post: the feed is opened then, and a reply that is none is left out", () => {
    for (const query of ["", "?post=", "?post=12", `?post=${POST}0`, `?post=${POST.slice(1)}!`, `?reply=${REPLY}`]) expect(asks(`/community${query}`), query).toBeNull();
    expect(asks(`/community?post=${POST}&reply=../admin`)).toEqual({ postId: POST, replyId: null });
  });

  it("stands on the path the window is on, which ends in a slash in the apps, and keeps a group's thread to go back to", () => {
    expect(postOnPath("/community/", POST, null)).toBe(`/community/?post=${POST}`);
    expect(postOnPath("/community", POST, REPLY)).toBe(`/community?post=${POST}&reply=${REPLY}`);
    expect(postOnPath("/community/", POST, null, `#group-${uuid(7)}`)).toBe(`/community/?post=${POST}#group-${uuid(7)}`);
    // Any other hash asked for something the post now stands over.
    expect(postOnPath("/community/", POST, null, "#ask-a-priest")).toBe(`/community/?post=${POST}`);
  });
});

describe("the older address, which every push and every app in the stores knows", () => {
  it("is turned into the post's page, whatever push it came with", () => {
    const pushed = Object.values(NOTIFICATION_COPY).flatMap(({ url }) => (typeof url === "function" ? [url({ id: POST } as Parameters<typeof url>[0])] : []));
    const toPosts = pushed.filter((url) => url.startsWith("/community#post-"));
    expect(toPosts.length).toBeGreaterThan(4);
    for (const url of [...toPosts, `/community/#post-${POST}`]) expect(asPostPage(url), url).toBe(postHref(POST));
  });

  it("and no other address is touched", () => {
    for (const url of ["/", "/community", "/community/", "/community#ask-a-priest", `/community#group-${POST}`, "/community#@the.reader", "/community#post-12", `/communityrules#post-${POST}`, `/prayers/morning#post-${POST}`, postHref(POST, REPLY)]) {
      expect(asPostPage(url), url).toBe(url);
    }
  });

  it("names a post only by a whole id", () => {
    expect(postIdOfHash(`#post-${POST}`)).toBe(POST);
    for (const hash of ["", "#post-", "#post-12", `#reply-${REPLY}`, `#post-${POST}-x`]) expect(postIdOfHash(hash), hash).toBeNull();
  });
});
