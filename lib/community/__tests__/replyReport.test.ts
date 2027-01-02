// Report on a reply (1.9, campaigns-fable.md section 9, item 5).
//
// No screen offered it: the report route took a reply's id and only a post's
// menu called it, so a hurtful reply under a good post could not be reported.
// A reply now has the ⋯ menu a post has (components/community/ReplyMenu.tsx),
// with the same words and the same behaviour: offered to a signed-in reader
// on someone else's reply, "Reported" at once, undone and said if it did not
// send.
//
// vitest runs in node with no DOM (vitest.config.ts); react-dom/server needs
// none, and the menu's button is all in the markup. What a tap does is tried
// on the real page (./screen.ts).

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { ReplyMenu, replyMenuItems, replyReporter } from "@/components/community/ReplyMenu";
import { getMessages } from "@/lib/i18n";
import { LOCALES } from "@/lib/i18n/locales";

import { aPost, aReply, attr, replies, tags, uuid } from "./drawn";
import { asked, community, freshServer, mine, say, server } from "./screen";
import { closePage, control, here, shows, tap } from "./standIn";

const root = join(__dirname, "..", "..", "..");
const read = (p: string) => readFileSync(join(root, p), "utf8").replace(/\r\n/g, "\n");

const en = getMessages("en") as Record<string, string>;
const t = (key: string) => en[key] ?? key;

const items = (over: Partial<Parameters<typeof replyMenuItems>[0]> = {}) =>
  replyMenuItems({
    signedIn: true,
    mine: false,
    reported: false,
    canViewProfile: true,
    t,
    onReport: () => {},
    onViewProfile: () => {},
    ...over,
  });

describe("what a reply's menu holds", () => {
  it("offers Report on someone else's reply, beside their profile, as a post's menu does", () => {
    expect(items().map((i) => [i.label, Boolean(i.disabled)])).toEqual([
      ["View profile", false],
      ["Report", false],
    ]);
  });

  it("says Reported once sent, and cannot be sent twice", () => {
    const report = items({ reported: true }).at(-1)!;
    expect(report.label).toBe("Reported");
    expect(report.disabled).toBe(true);
  });

  it("offers no Report on the reader's own reply, and nothing to a reader signed out", () => {
    // Their own reply has Edit and Delete instead (build 95 note 10,
    // ownWords.test.ts); a reader does not report their own words.
    expect(items({ mine: true }).map((i) => i.label)).not.toContain("Report");
    expect(items({ signedIn: false })).toEqual([]);
  });

  it("still offers Report on a reply with no @handle to open", () => {
    expect(items({ canViewProfile: false }).map((i) => i.label)).toEqual(["Report"]);
  });
});

describe("sending it", () => {
  it("sends the reply's id, and nothing else, to the report route", async () => {
    const send = vi.fn(async () => ({ ok: true }));
    const set = vi.fn();
    const fail = vi.fn();
    await replyReporter("reply-1", { set, fail }, send)();
    expect(send).toHaveBeenCalledWith({ replyId: "reply-1" });
    expect(set.mock.calls).toEqual([[true]]);
    expect(fail).not.toHaveBeenCalled();
  });

  it("goes back to Report, and says why in the reader's own language, when it did not send", async () => {
    // The server's sentence is English alone: what is said is a key of ours (note 45).
    const why = async (refusal: { status?: number; code?: string }) => {
      const set = vi.fn();
      const fail = vi.fn();
      await replyReporter("reply-1", { set, fail }, async () => ({ ok: false, error: "Too many reports just now.", ...refusal }))();
      expect(set.mock.calls).toEqual([[true], [false]]);
      return fail.mock.calls;
    };
    expect(await why({ status: 500 })).toEqual([["community.reportFailed"]]);
    expect(await why({ status: 429 })).toEqual([["community.err.slowDownChanges"]]);
    expect(await why({ code: "unreached" })).toEqual([["auth.noSignal"]]);
  });

  it("the route takes a reply's id, one thing at a time", () => {
    const route = read("app/api/community/report/route.ts");
    expect(route).toMatch(/replyId:\s*z\.string\(\)\.uuid\(\)\.optional\(\)/);
    expect(route).toContain("reply_id: replyId ?? null");
  });
});

describe("the menu on the page", () => {
  const draw = (mine: boolean, signedIn = true) =>
    renderToStaticMarkup(
      createElement(
        MessagesProvider,
        { locale: "en", messages: getMessages("en") } as Parameters<typeof MessagesProvider>[0],
        createElement(ReplyMenu, { replyId: "reply-1", signedIn, mine, onViewProfile: null, onFailed: () => {} }),
      ),
    );

  it("draws the ⋯ button, named, 44px to the touch, on someone else's reply", () => {
    const html = draw(false);
    expect(html).toContain('aria-label="More options"');
    expect(html).toContain('aria-haspopup="menu"');
    expect(html).toContain("hit-44");
  });

  it("draws nothing signed out, nor on the reader's own reply when there is nothing to offer", () => {
    // In a thread their own reply always offers Edit and Delete (Thread.tsx
    // passes both); with neither and no profile, no menu.
    expect(draw(true)).toBe("");
    expect(draw(false, false)).toBe("");
  });

  it("each item of the menu is 44px to the touch", () => {
    // checkMock on the export measured the items at 41.4px.
    expect(read("components/community/ActionMenu.tsx")).toMatch(/"ui-row whitespace-nowrap/);
    expect(read("app/pieces.css")).toMatch(/\.ui-row \{[^}]*min-height: 52px;/);
  });

  it("a reply's picture is the 44px way to its writer, its name is allowed by name, and both turn in Arabic", () => {
    // The arbiter's yes, 2026-11-10: the picture reaches 44px (its reach fits
    // the gap beside it); a 44px reach on the name would cover the reply's
    // first line, so the name says why it is smaller, for checkMock. And both
    // were set with text-left, which stays left in Arabic.
    const html = replies({ replies: [aReply()] });
    const [picture, name] = tags(html, "group text-start");
    expect(attr(picture, "class")).toContain("hit-44");
    expect(attr(picture, "aria-hidden")).toBe("true");
    expect(attr(name, "data-mock-allow")).toBe("target");
    expect(attr(name, "data-mock-why")).toMatch(/the 44px way to the profile/);
    expect(html).not.toMatch(/text-left|text-right/);
  });

  it("uses words every language already has, in its own file", () => {
    // Read from each language's own file, not through getMessages, which
    // fills a missing line with the English one.
    for (const { code } of LOCALES) {
      const m = JSON.parse(read(`lib/i18n/messages/${code}.json`)) as Record<string, string>;
      for (const key of ["community.report", "community.reported", "community.reportFailed", "community.viewProfile", "profile.moreActions"]) {
        expect(m[key], `${code}: ${key}`).toBeTruthy();
      }
    }
  });
});

describe("the menu in a thread", () => {
  beforeEach(freshServer);
  afterEach(closePage);

  /** Opens the ··· of the reply with this id, and says what it holds. */
  const open = async (id: string) => {
    await tap(here.doc.getElementById(`reply-${id}`)!.querySelector('[aria-haspopup="menu"]'));
    return here.doc.querySelectorAll('[role="menuitem"]').map((i) => i.textContent);
  };
  const thread = async () => {
    server.posts = [aPost({ reply_count: 2 })];
    server.replies = { [uuid(1)]: [aReply(), aReply({ id: uuid(102) })] };
    // The reader's own replies are known from the same call as their posts.
    server.mine = mine({ replyIds: [uuid(102)] });
    await community(`/community/?post=${uuid(1)}`);
  };

  it("is on every reply: Report on someone else's, and on the reader's own never", async () => {
    await thread();
    expect(await open(uuid(101))).toEqual(["View profile", "Report"]);
    await tap(here.doc.body);
    expect(await open(uuid(102))).toEqual(["View profile", "Edit", "Delete"]);
  });

  it("sends the report of that reply, and has it as Reported from then on", async () => {
    await thread();
    server.says["POST /api/community/report"] = say({ ok: true });
    await open(uuid(101));
    await tap(control("Report"));
    expect(asked("POST /api/community/report")).toHaveLength(1);
    expect(await open(uuid(101))).toEqual(["View profile", "Reported"]);
  });

  it("says why it did not send, and offers it again", async () => {
    await thread();
    server.says["POST /api/community/report"] = say({ error: "Too many reports just now. Please try again shortly." }, 429);
    await open(uuid(101));
    await tap(control("Report"));
    // In the reader's language, and not the server's own English sentence.
    expect(shows()).toContain(en["community.err.slowDownChanges"]);
    expect(await open(uuid(101))).toEqual(["View profile", "Report"]);
  });
});
