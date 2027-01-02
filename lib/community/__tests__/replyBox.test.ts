// The reply box (2026-12-03, the owner, from his phone, with two screenshots: "allow the text
// preview to show what the user is typing (and ensure its optimized in regards to formatting and
// spacing)", and "also ensure replies and the typing system incorporated true formatting (breaks
// etc)").
//
// What a reader would notice if this broke: the box is one line again, so the words run off its
// left edge while they type and they cannot read back what they wrote; or Enter on a phone sends a
// half-written reply, since its keyboard has no Shift; or a reply's paragraphs arrive as one block
// with a double space where each ended (his answer on the Reina-Valera, 3 December); or a reply
// pushes the thread down with a wall of empty lines.
//
// From 2.1 (note 44) the box is held at the foot of the post's own page (ReplyBar.tsx), one and the
// same for a new reply and for a change to one; its look is in the feed's own sheet.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { enterSends, tidyReply } from "../replyWords";

import { aPost, aReply, attr, en, replies, replyBar, tags, uuid } from "./drawn";
import { asked, community, freshServer, hold, mine, server } from "./screen";
import { closePage, control, give, here, settle, shows, tap, write, type El } from "./standIn";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8").replace(/\s+/g, " ");

describe("a reply's words", () => {
  it("keep their lines and paragraphs", () => {
    const written = "Hey Athan, great question.\n\nWe chose it for one reason.\nIt is public domain.\n\nGod bless!";
    expect(tidyReply(written)).toBe(written);
  });

  it("lose only what no reader means: Windows line ends, spaces at a line's end, a wall of empty lines", () => {
    expect(tidyReply("One.\r\n\r\nTwo.\rThree.")).toBe("One.\n\nTwo.\nThree.");
    expect(tidyReply("One.   \nTwo.\t\n")).toBe("One.\nTwo.");
    expect(tidyReply("One.\n\n\n\n\n\nTwo.")).toBe("One.\n\nTwo.");
    expect(tidyReply("  \n\n  Indented line.\n    kept.\n\n")).toBe("Indented line.\n    kept.");
    expect(tidyReply(" \n\n \t ")).toBe("");
  });
});

describe("Enter in the box", () => {
  const key = (over: Partial<{ key: string; shiftKey: boolean; nativeEvent: { isComposing?: boolean } }> = {}) => ({
    key: "Enter",
    shiftKey: false,
    ...over,
  });

  it("is a new line on a phone or a tablet, whose keyboard has no Shift", () => {
    expect(enterSends(key(), true)).toBe(false);
  });

  it("sends with a computer's keyboard, as before, and Shift+Enter is the new line", () => {
    expect(enterSends(key(), false)).toBe(true);
    expect(enterSends(key({ shiftKey: true }), false)).toBe(false);
    expect(enterSends(key({ key: "a" }), false)).toBe(false);
  });

  it("never sends while a word is still being composed", () => {
    expect(enterSends(key({ nativeEvent: { isComposing: true } }), false)).toBe(false);
  });
});

describe("the box on a thread", () => {
  beforeEach(freshServer);
  afterEach(closePage);

  const css = read("components/community/feed/feed.css").replace(/\/\*.*?\*\//g, "");
  const rule = (selector: string) => css.split(` ${selector} { `)[1]?.split(" }")[0] ?? "";
  const px = (of: string, what: string) => Number(new RegExp(`(?:^| )${what}: (?:min\\()?(\\d+)px`).exec(rule(of))?.[1]);

  const field = () => here.page.querySelector(".reply-field") as El;
  const button = () => here.page.querySelector(".reply-send")!;
  const lastSaid = () => server.replies[uuid(1)].at(-1)!.body;
  const open = async (before = () => {}) => {
    server.posts = [aPost({ reply_count: 1 })];
    server.replies = { [uuid(1)]: [aReply({ id: uuid(102), body: "One.\n\nTwo." })] };
    server.mine = mine({ replyIds: [uuid(102)] });
    await community(`/community/?post=${uuid(1)}`, before);
    // What is being written is kept as long as the app is open: nothing of the test before this one.
    await write(field(), "");
  };

  it("is a box that grows with the words, never one line", () => {
    const html = replyBar();
    const [box] = tags(html, "<textarea");
    expect(attr(box, "rows")).toBe("1");
    for (const grows of ["field-sizing-content", "resize-none", "overflow-y-auto"]) expect(attr(box, "class")).toContain(grows);
    expect(html).not.toMatch(/<input[^>]*reply-field/);
    // Reply stays at its foot, by the line being written.
    expect(html.indexOf("<textarea")).toBeLessThan(html.indexOf('type="submit"'));
    expect(rule(".reply-box")).toContain("align-items: flex-end;");
  });

  it("grows a line at a time, past five of them, then scrolls within itself", () => {
    const [line, room] = [px(".reply-field", "line-height"), 2 * px(".reply-field", "padding-block")];
    // One line fills the 44 a finger needs exactly, so it stands in the middle.
    expect(line + room).toBe(44);
    expect(px(".reply-field", "min-height")).toBe(44);
    expect((px(".reply-field", "max-height") - room) / line).toBeGreaterThan(5);
    // And never so tall that the thread is not seen over it, on a screen half under a keyboard.
    expect(Number(/max-height: min\(\d+px, (\d+)svh\)/.exec(rule(".reply-field"))![1])).toBeLessThanOrEqual(38);
  });

  it("does so on every engine: where none sizes a field to its words, its height follows them by hand", async () => {
    await open(() => vi.stubGlobal("CSS", { supports: () => false, escape: (s: string) => s }));
    field().scrollHeight = 68;
    await write(field(), "One.\nTwo.");
    expect(field().style.height).toBe("68px");
    // Written on at the end past its last line, that line keeps its room below, not against the edge.
    Object.assign(field(), { scrollHeight: 212, box: { top: 0, left: 0, width: 300, height: 150 } });
    field().focus();
    await write(field(), "One.\nTwo.\nThree.");
    expect(field().scrollTop).toBe(212);
  });

  it("sends the words tidied, once, and not before there are any", async () => {
    await open();
    expect(button().hasAttribute("disabled")).toBe(true);
    await write(field(), "  \n\n ");
    expect(button().hasAttribute("disabled")).toBe(true);
    await write(field(), "\nOne.  \n\n\n\nTwo.\n");
    expect(button().hasAttribute("disabled")).toBe(false);
    const go = hold("POST /api/community/posts/");
    await tap(button());
    expect(field().value).toBe("");
    // On its way: another tap sends nothing, whatever has been written since.
    await write(field(), "Three.");
    expect(button().hasAttribute("disabled")).toBe(true);
    await tap(button());
    go();
    await settle();
    expect(asked("POST /api/community/posts/")).toHaveLength(1);
    expect(lastSaid()).toBe("One.\n\nTwo.");
    expect(field().value).toBe("Three.");
  });

  it("sends by Enter only where Enter sends", async () => {
    await open();
    const enter = async (over: object = {}) => {
      const pressed = give(field(), "keydown", { key: "Enter", ...over });
      await settle();
      return pressed.defaultPrevented;
    };
    await write(field(), "One.");
    // Shift and Enter is a new line, and so is Enter on a phone: the key is left to the field.
    expect(await enter({ shiftKey: true })).toBe(false);
    const computer = window.matchMedia;
    window.matchMedia = ((q: string) => ({ matches: q.includes("pointer: coarse") })) as typeof window.matchMedia;
    expect(await enter()).toBe(false);
    window.matchMedia = computer;
    expect(asked("POST")).toEqual([]);
    expect(await enter()).toBe(true);
    expect(lastSaid()).toBe("One.");
  });

  it("is the same box when a reply is opened to edit, with the same Enter", async () => {
    await open();
    const was = field();
    await write(field(), "A reply begun.");
    await tap(here.page.querySelector('.reply-row [aria-haspopup="menu"]'));
    await tap(control(en["common.edit"]));
    expect(field()).toBe(was);
    expect(here.doc.activeElement).toBe(was);
    expect(field().value).toBe("One.\n\nTwo.");
    expect(shows()).toContain(en["communityNew.editingReply"]);
    expect(button().getAttribute("aria-label")).toBe(en["common.save"]);
    // Nothing to save until something has changed.
    expect(button().hasAttribute("disabled")).toBe(true);
    await write(field(), "One.\n\nTwo.  \n\n\n");
    expect(button().hasAttribute("disabled")).toBe(true);
    await write(field(), "One.\n\n\n\nThree. ");
    give(field(), "keydown", { key: "Enter" });
    await settle();
    expect(asked("PATCH")).toEqual([`PATCH /api/community/replies/${uuid(102)}`]);
    expect(here.page.querySelector(".reply-row .post-words")!.textContent).toBe("One.\n\nThree.");
    // What was being written before waits behind it, and is there again.
    expect(field().value).toBe("A reply begun.");
    expect(button().getAttribute("aria-label")).toBe(en["community.reply"]);
  });

  it("shows a reply with its breaks, and one still sending in the same type and spacing", () => {
    const WORDS = "One.\n\nTwo.";
    const html = replies({ replies: [aReply({ body: WORDS })], pending: [{ tempId: 1, body: WORDS, status: "sending" }] });
    const [there, sending] = tags(html, "post-words").map((p) => attr(p, "class")!.split(" "));
    expect(html.split(WORDS)).toHaveLength(3);
    // The one on its way is quieter, and that is all.
    expect(sending).toEqual([...there, "!text-quiet"]);
    expect(rule(".post-words")).toContain("white-space: pre-wrap;");
    expect(rule(".post-words")).toContain("overflow-wrap: anywhere;");
  });

  it("has no box of its own around the words, and the field's fine edge while it is in use", () => {
    expect(rule(".reply-field:focus-visible")).toContain("outline: none;");
    expect(rule(".reply-box:has(.reply-field:focus)")).toContain("box-shadow: inset 0 0 0 1px var(--quiet);");
    // The keyboard's ring stays, round the whole field.
    expect(rule('html[data-input="keyboard"] .reply-box:has(.reply-field:focus-visible)')).toContain("outline: 2px solid var(--accent);");
  });
});

describe("the server", () => {
  it("keeps a new reply's breaks, tidied as the box tidied them, and refuses one with no words", () => {
    const route = read("app/api/community/posts/[id]/replies/route.ts");
    expect(route).toContain("const ownBody = tidyReply(parsed.data.body);");
    expect(route).toContain('if (!ownBody) { return NextResponse.json({ error: "Write a little more before posting." }, { status: 400 }); }');
  });

  it("keeps an edited reply's breaks the same way", () => {
    expect(read("lib/community/ownWords.ts")).toContain("const body = tidyReply(input.body);");
  });
});
