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

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { enterSends, tidyReply } from "../replyWords";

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
  const card = read("components/community/CommunityClient.tsx");
  const field = read("components/community/MentionField.tsx");
  const edit = read("components/community/EditWords.tsx");

  it("is a box that grows with the words, never one line", () => {
    const box = card.slice(card.indexOf('data-reply-box=""'), card.indexOf('{t("community.reply")}'));
    expect(box).toContain('<MentionField as="textarea" rows={1} grow');
    expect(box).toContain("className={cn(field, REPLY_SIZE)}");
    expect(box).not.toContain('as="input"');
    // Reply stays at its foot, by the line being written.
    expect(card).toContain('<div className="flex items-end gap-2" data-reply-box="">');
  });

  it("grows a line at a time to about six, then scrolls within itself, on every engine", () => {
    expect(field).toContain('export const REPLY_SIZE = "min-h-11 max-h-[min(9.625rem,38svh)] !py-[calc(0.6875rem-1px)] leading-[1.375rem]";');
    expect(field).toContain('className={cn(className, grow && "block resize-none overflow-y-auto field-sizing-content")}');
    // Where the engine has no field-sizing, the height follows the words by hand.
    expect(field).toContain('CSS.supports("field-sizing", "content")');
    expect(field).toContain("el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;");
    // Written on at the end past six lines, the last line keeps its room below, not against the edge.
    expect(field).toContain("if (document.activeElement === el && el.selectionEnd === el.value.length && el.scrollHeight > el.clientHeight) el.scrollTop = el.scrollHeight;");
  });

  it("sends the words tidied, by Enter only where Enter sends", () => {
    expect(card).toContain("if (!enterSends(e, typingByTouch())) return;");
    expect(card).toContain("void sendReply(tidyReply(draft));");
    expect(card).toContain("onClick={() => void sendReply(tidyReply(draft))}");
    expect(card).toContain("disabled={busy || !tidyReply(draft)}");
  });

  it("is the same box when a reply is opened to edit, with the same Enter", () => {
    expect(edit).toContain("if (reply && enterSends(e, typingByTouch())) {");
    expect(edit).toContain('rows={reply ? 1 : 3} grow');
    expect(edit).toContain('reply ? REPLY_SIZE : "min-h-24 leading-[22px]"');
    expect(card).toContain("const text = tidyReply(replyEdit);");
    expect(card).toContain("canSave={!busy && tidyReply(replyEdit).length > 0 && tidyReply(replyEdit) !== r.body}");
  });

  it("shows a reply with its breaks, and one still sending in the same type and spacing", () => {
    expect(card).toContain('className="mt-0.5 whitespace-pre-wrap break-words font-sans text-[13.5px] leading-[1.48] text-paper/85"> <MentionText text={r.body} links={Boolean(r.author_staff)} />');
    expect(card).toContain('"mt-0.5 whitespace-pre-wrap break-words font-sans text-[13.5px] leading-[1.48] " +');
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
