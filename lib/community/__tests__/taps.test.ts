// A tap in Community is answered (2.1, his note 45; the check of Android 130, finds 1 and 4).
//
// What a reader would notice if this broke: signed out, a like and the candle that do nothing and say nothing; or the
// phone's Back leaving the page with a menu still open over it.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { postHref } from "../postAddress";

import { aPost, aReply, en, uuid } from "./drawn";
import { asked, community, freshServer, server } from "./screen";
import { closePage, here, settle, shows, tap } from "./standIn";

const pressed = vi.hoisted(() => ({ by: [] as (() => void)[] }));
vi.mock("@capacitor/app", () => ({
  App: {
    addListener: async (_: string, fn: () => void) => {
      pressed.by.push(fn);
      return { remove: async () => void (pressed.by = pressed.by.filter((f) => f !== fn)) };
    },
  },
}));

beforeEach(freshServer);
afterEach(async () => {
  await closePage();
  pressed.by = [];
});

const like = () => here.page.querySelector("[data-like]");
const candle = () => here.page.querySelector("[data-response-candle]")!;
const foot = () => here.doc.querySelector("[data-undo-bar]");

describe("signed out", () => {
  it("a like and the candle say that it takes an account, with the way there and back", async () => {
    server.signedIn = false;
    server.posts = [aPost({ like_count: 3 })];
    await community();
    for (const [what, button] of [
      ["the like", like],
      ["the candle", candle],
    ] as const) {
      await tap(button());
      expect(shows(foot()!), what).toBe(`${en["community.signInToReact"]} ${en["community.signIn"]}`);
      expect(foot()!.querySelector("a")!.getAttribute("href"), what).toBe(`/signin?next=${encodeURIComponent(postHref(uuid(1)))}`);
      // It goes by itself: its five seconds, and the moment it takes to leave.
      await settle(5100);
      await settle(300);
      expect(foot() === null, what).toBe(true);
    }
    // Nothing was given, and nothing says it was.
    expect(asked("POST")).toEqual([]);
    expect(like()!.getAttribute("aria-pressed")).toBe("false");
    expect(here.doc.querySelector("[data-response-tray]")).toBeNull();
  });

  it("says nothing before it is known who reads", async () => {
    server.posts = [aPost()];
    await community();
    await tap(like());
    expect(foot()).toBeNull();
    expect(asked("POST /api/community/reactions")).toHaveLength(1);
  });
});

describe("the phone's Back", () => {
  /** From here on the page is the Android app's. */
  const app = () => Object.assign(here.win, { Capacitor: { isNativePlatform: () => true } });
  /** One press: everyone who listens hears it. */
  const back = async () => {
    for (const fn of [...pressed.by]) fn();
    await settle(400);
  };
  const menu = () => here.doc.querySelector('[role="menu"]');

  it("closes a post's menu, a reply's menu and the candle's tray, and goes no further", async () => {
    server.posts = [aPost({ reply_count: 1 })];
    server.replies = { [uuid(1)]: [aReply()] };
    await community(`/community/?post=${uuid(1)}`);
    app();
    const open = here.page.querySelector("[data-post-page]")!;
    const ways: [string, () => Promise<unknown>, () => unknown][] = [
      ["the post's menu", () => tap(open.querySelector('article [aria-haspopup="menu"]')), menu],
      ["the reply's menu", () => tap(open.querySelector('[data-replies] [aria-haspopup="menu"]')), menu],
      ["the tray", () => tap(open.querySelector("[data-response-candle]")), () => here.doc.querySelector("[data-response-tray]")],
    ];
    const at = here.win.location.href;
    const nobody = pressed.by.length;
    for (const [what, show, shown] of ways) {
      await show();
      await settle();
      expect(shown(), what).not.toBeNull();
      // One of them has it, and only while it is open.
      expect(pressed.by, what).toHaveLength(nobody + 1);
      await back();
      expect(shown(), what).toBeNull();
      expect(pressed.by, what).toHaveLength(nobody);
      expect(here.win.location.href, what).toBe(at);
    }
  });
});
