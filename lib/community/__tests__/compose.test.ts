// Making a post in Community, on a page of its own (1.8; the page of 2.1, his note 45: "a better community system. (i.e
// making post, liking, commenting, emoji reactions to a post, etc)").
//
// What a reader would notice if this broke: a way in that no longer opens (the feed's field, a parish group, Start a
// conversation under a chapter, Ask a Priest), a post sent to the wrong place (a group's in the public feed, a chapter's
// not about it), a question sent as a discussion, the page moving as the keyboard comes, or the words of a post lost: to
// a stray close, to a refusal, to the app being closed.
//
// This reads the rules in lib/community/compose.ts, and goes in each way, writes and posts on the real Community
// (./screen.ts). How the built app draws the page is the export walk's section 47.

import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { WRITE_OUT_MS } from "@/components/community/write/WriteLayer";
import {
  COMPOSE_KIND_KEYS,
  composeAbout,
  composeAudience,
  composeKindIn,
  composeKinds,
  composeOpening,
  composeSendKey,
  lineBegins,
  lineToShare,
  shareLocator,
  shareSource,
  type ComposeKind,
} from "@/lib/community/compose";
import { LEFT_KEY } from "@/lib/community/leftWords";
import type { FlorilegiumItem } from "@/lib/florilegium/florilegium";

import { aPost, en, uuid } from "./drawn";
import { community, freshServer, hold, nothing, say, server } from "./screen";
import { closePage, control, give, here, settle, shows, tap, write, type El } from "./standIn";

const ROOT = path.join(__dirname, "..", "..", "..");
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
const sheet = read("components/community/write/write.css");
const layer = read("components/community/write/WriteLayer.tsx");

beforeEach(freshServer);
afterEach(closePage);

/** The page that is open to write on, and what stands on it. */
const page = () => here.doc.querySelector("[data-write-page]");
const on = (what: string) => page()!.querySelector(what);
const doors = () => page()!.querySelectorAll("[data-compose-door]");
const kinds = () => doors().map((d) => d.getAttribute("data-compose-door"));
const kind = () => (page() ? doors().find((d) => d.getAttribute("aria-checked") === "true")?.getAttribute("data-compose-door") : undefined);
const title = () => on(".write-title") as El;
const words = () => on(".write-words") as El;
const send = () => on("[data-compose-send]")!;
const field = () => here.doc.querySelector('[data-compose-open="field"]');
const posts = () => here.doc.querySelectorAll("article[data-post]");
/** Closes the page, and waits until it has gone back down. */
const close = async () => {
  await tap(on("[data-compose-close]"));
  await settle(WRITE_OUT_MS);
};
/** Writes this and posts it, and says what went to the website. */
async function post(what: string) {
  await write(words(), what);
  await tap(send());
  await settle(WRITE_OUT_MS);
  return server.sent["POST /api/community/posts"];
}

const FEED = { inGroup: false, asking: false };
const LANGS = ["ar", "bg", "de", "el", "en", "es", "fil", "fr", "hu", "id", "it", "ka", "ne", "pl", "pt", "ro", "ru", "sr", "tr", "uk", "ur"];
const catalogs = LANGS.map((l) => [l, JSON.parse(read(`lib/i18n/messages/${l}.json`)) as Record<string, string>] as const);

/** A line gathered from Scripture, and one from a Father. */
const john: FlorilegiumItem = {
  id: "a",
  addedAt: 2,
  kind: "scripture",
  text: "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.",
  reference: "John 3:16",
  book: "john",
  chapter: 3,
  verse: 16,
};
const athanasius: FlorilegiumItem = {
  id: "b",
  addedAt: 1,
  kind: "father",
  text: "He was made man that we might be made God.",
  author: "St. Athanasius the Great",
  work: "On the Incarnation",
  href: "/saints/athanasius-the-great/on-the-incarnation#s54",
};
const gathered = (...items: FlorilegiumItem[]) => ({ "purify:florilegia": JSON.stringify([{ id: "f", title: "Lines", createdAt: 1, updatedAt: 1, items }]) });

describe("the ways in", () => {
  it("the feed: its one field opens a discussion for the whole Community, in use inside the tap", async () => {
    expect(composeOpening({ from: "field" }, FEED)).toEqual({ kind: "discussion", chapter: null });
    expect(composeKinds(false)).toEqual(["discussion", "question", "share"]);
    expect(composeAudience(false)).toEqual({ key: "community.postingPublicly", mark: "globe" });
    expect(composeSendKey("discussion")).toBe("community.post");
    // One way in at the top of the feed (the fifty, 34, his yes of 2026-12-14), and nothing to write in until it opens.
    await community();
    expect(here.doc.querySelectorAll("[data-compose-open]")).toHaveLength(1);
    expect(here.doc.querySelector("textarea")).toBeNull();
    // Inside the tap itself, its field in use: only then does a phone raise its keyboard for it.
    give(field()!, "click");
    expect(here.doc.activeElement === words()).toBe(true);
    expect([kind(), kinds()]).toEqual(["discussion", ["discussion", "question", "share"]]);
    expect(shows(on("[data-compose-audience]")!)).toBe(en["community.postingPublicly"]);
    // The head of it is the writer's own, as its card will have it.
    expect(shows(page()!)).toContain(server.name);
    await write(title(), "  A name for it ");
    expect(await post("  A few words.  ")).toMatchObject({ kind: "discussion", title: "A name for it", body: "A few words.", category: null, chapterRef: null, groupId: null });
  });

  it("a parish group: two kinds and the group's own words, and the post goes to the group", async () => {
    expect(composeKinds(true)).toEqual(["discussion", "share"]);
    expect(composeAudience(true)).toEqual({ key: "community.postingToGroup", mark: "church" });
    // A group's thread has no Ask a Priest: questions go to the whole Community.
    expect(composeOpening({ from: "field" }, { inGroup: true, asking: true }).kind).toBe("discussion");
    expect(composeKindIn("question", true)).toBe("discussion");
    expect(composeKindIn("share", true)).toBe("share");
    // Both kinds of post carry the group: the one way the route learns it.
    const group = uuid(7);
    server.kept = gathered(john);
    await community(`/community/#group-${group}`);
    expect(shows(field()!)).toBe(en["community.composePromptGroup"]);
    await tap(field());
    expect([kind(), kinds()]).toEqual(["discussion", ["discussion", "share"]]);
    expect(shows(on("[data-compose-audience]")!)).toBe(en["community.postingToGroup"]);
    expect(await post("A few words for the group.")).toMatchObject({ kind: "discussion", body: "A few words for the group.", groupId: group });
    await tap(field());
    await tap(on('[data-compose-door="share"]'));
    expect(await post("And a line.")).toMatchObject({ kind: "scripture", book: "john", chapter: 3, verse: 16, body: "And a line.", groupId: group });
  });

  it("Start a conversation under a chapter: a discussion about it, asked for once", async () => {
    expect(composeOpening({ from: "chapter", chapter: "john/3" }, FEED)).toEqual({ kind: "discussion", chapter: "john/3" });
    expect(composeAbout("question", "john/3")).toBe("john/3");
    expect(composeAbout("discussion", "john/3")).toBe("john/3");
    // A shared line carries its own place, so it is about no chapter.
    expect(composeAbout("share", "john/3")).toBeNull();
    expect(read("components/bible/ChapterDiscussions.tsx")).toContain("href={`/community?about=${encodeURIComponent(ref)}#conversations`}");
    await community("/community/?about=john%2F3#conversations");
    const about = en["community.aboutChapter"].replace("{chapter}", "John 3");
    expect([kind(), shows(on("[data-compose-about]")!)]).toEqual(["discussion", about]);
    // A reload does not open it again, and neither does a look at Pray together and back.
    expect(here.win.location.search).toBe("");
    await close();
    await settle(WRITE_OUT_MS);
    expect(page()).toBeNull();
    await tap(field());
    expect(on("[data-compose-about]")).toBeNull();
    await close();
    await closePage();
    freshServer();
    await community("/community/?about=john%2F3#conversations");
    expect(await post("A few words about it.")).toMatchObject({ kind: "discussion", chapterRef: "john/3", groupId: null });
  });

  it("and its chapter can be taken off it", async () => {
    await community("/community/?about=john%2F3#conversations");
    await tap(on("[data-compose-about]"));
    expect(on("[data-compose-about]")).toBeNull();
    expect(await post("A few words about nothing in particular.")).toMatchObject({ chapterRef: null });
  });

  it("Ask a Priest chosen in the feed: a question, sent as Ask, and public as before", async () => {
    expect(composeOpening({ from: "field" }, { inGroup: false, asking: true })).toEqual({ kind: "question", chapter: null });
    expect(composeSendKey("question")).toBe("community.askSend");
    await community();
    await tap(control(en["community.filterQuestions"]));
    expect(shows(field()!)).toBe(en["community.askPrompt"]);
    await tap(field());
    expect([kind(), shows(send())]).toEqual(["question", en["community.askSend"]]);
    expect(shows(on("[data-compose-note]")!)).toContain(en["community.askNote"]);
    // Questions to clergy stay public: the owner's default, told and not refused.
    expect(shows(on("[data-compose-audience]")!)).toBe(en["community.postingPublicly"]);
    expect(await post("A few words to ask.")).toMatchObject({ kind: "discussion", category: "question", groupId: null });
  });
});

describe("the page", () => {
  it("is over everything, as a sheet is: the feed held still, the tab bar aside, closed by Escape and the phone's Back", async () => {
    expect(layer).toMatch(/lockBodyScroll\(\);\s*setOverlayOpen\(true\);/);
    expect(layer).toMatch(/unlockBodyScroll\(\);\s*setOverlayOpen\(false\);/);
    expect(layer).toContain("useAndroidBack(open && !asking, onClose);");
    // Tab goes round the page, never out to the feed behind it.
    expect(layer).toContain("focusablesIn(root.current)");
    await community();
    field()!.focus();
    await tap(field());
    expect([page()!.getAttribute("role"), page()!.getAttribute("aria-modal"), page()!.getAttribute("aria-label")]).toEqual(["dialog", "true", en["community.composeTitle"]]);
    give(words(), "keydown", { key: "Escape" });
    await settle(WRITE_OUT_MS);
    expect(page()).toBeNull();
    // The one that opened it has the focus again.
    expect(here.doc.activeElement === field()).toBe(true);
  });

  it("is as tall as what the keyboard leaves, and nothing in it is measured in parts of the screen", () => {
    expect(layer).toContain("const frame = useVisibleFrame();");
    expect(layer).toContain("style={frame ? { top: frame.top, height: frame.height } : undefined}");
    expect(sheet).not.toMatch(/\d[sdl]?vh/);
    // Its one button is in the bar at the top, so no foot rides the keyboard (until 2.1 one did).
    expect(layer).not.toContain("useKeyboardUp");
  });

  it("comes up from the foot opaque, goes down the same way, and is drawn until it has gone", () => {
    const rise = sheet.slice(sheet.indexOf("@keyframes write-in {"), sheet.indexOf("@keyframes write-out {"));
    expect(rise).toContain("transform: translateY(100%);");
    expect(rise).not.toContain("opacity");
    expect(sheet).toMatch(/\.write-page\[data-leaving\] \{\s*pointer-events: none;\s*animation: write-out 300ms /);
    expect(WRITE_OUT_MS).toBe(300);
    // With Purify's motion off it is there, and gone, at once.
    expect(sheet).toMatch(/:where\(\[data-motion="reduce"\]\) \.write-page \{\s*animation: none;/);
    expect(layer).toMatch(/if \(prefersReducedMotion\(\)\) setDrawn\(false\);\s*else setLeaving\(true\);/);
  });

  it("has no box round the words that are written (his choice, 2026-12-06: No box at all), and a keyboard keeps its ring", () => {
    expect(sheet).toMatch(/:where\(html\[data-input="pointer"\]\) :is\(\.write-title, \.write-words\):focus-visible \{\s*outline: none;\s*\}/);
    expect(sheet).not.toContain('html[data-input="keyboard"]');
  });

  it("keeps the title larger than the words on a phone, where every field is held to 16px", () => {
    const size = (of: string) => Number(new RegExp(`\\n\\.write-page ${of.replace(".", "\\.")} \\{\\s*font-size: (\\d+)px;`).exec(sheet)?.[1]);
    expect([size(".write-title"), size(".write-words")]).toEqual([22, 17]);
  });

  it("goes on from the title to the words with Enter, and takes no break into a title", async () => {
    await community();
    await tap(field());
    title().focus();
    const enter = give(title(), "keydown", { key: "Enter", isComposing: false });
    await settle();
    expect(enter.defaultPrevented).toBe(true);
    expect(here.doc.activeElement === words()).toBe(true);
    await write(title(), "One\n  two");
    expect(title().value).toBe("One two");
  });

  it("sends nothing of a letter or two of nothing", async () => {
    await community();
    await tap(field());
    expect(send().hasAttribute("disabled")).toBe(true);
    await write(words(), "  a ");
    expect(send().hasAttribute("disabled")).toBe(true);
    await write(words(), "ab");
    expect(send().hasAttribute("disabled")).toBe(false);
  });

  it("has every word it asks for in all 21 languages", () => {
    const keys = new Set<string>([
      ...Object.values(COMPOSE_KIND_KEYS),
      ...(["discussion", "question", "share"] as ComposeKind[]).map(composeSendKey),
      composeAudience(false).key,
      composeAudience(true).key,
      "community.composeKinds",
      "community.composeTitle",
      "community.composeTitleGroup",
      "community.yourFlorilegium",
    ]);
    for (const [lang, messages] of catalogs) {
      for (const key of keys) expect(messages[key], `${lang} ${key}`).toBeTruthy();
      // Translated, not the English copied.
      if (lang !== "en") expect(messages["community.composeKinds"], lang).not.toBe("Kind of post");
      // The page is called what the field asks, without its dots.
      expect(`${messages["community.composeTitle"]}…`, lang).toBe(messages["community.composePrompt"]);
      expect(`${messages["community.composeTitleGroup"]}…`, lang).toBe(messages["community.composePromptGroup"]);
    }
  });
});

describe("what was written waits (his note 45)", () => {
  it("through a close, and in the field as its own first words", async () => {
    await community();
    await tap(field());
    await write(title(), "A name");
    await write(words(), "A few words,\n\nnot posted yet.");
    await close();
    expect(page()).toBeNull();
    expect(shows(field()!)).toBe("A name A few words, not posted yet.");
    // To a screen reader the field is still what it is for.
    expect(field()!.getAttribute("aria-label")).toBe(`${en["community.composePrompt"]} A name A few words, not posted yet.`);
    await tap(field());
    expect([title().value, words().value]).toEqual(["A name", "A few words,\n\nnot posted yet."]);
    // Only a post sent clears them.
    await post("A few words, posted.");
    expect(page()).toBeNull();
    expect(shows(field()!)).toBe(en["community.composePrompt"]);
    await tap(field());
    expect([title().value, words().value]).toEqual(["", ""]);
  });

  it("through the app being closed, and for its own reader alone", async () => {
    await community();
    await tap(field());
    await tap(on('[data-compose-door="question"]'));
    await write(words(), "Something to ask, begun on the bus.");
    await settle(600);
    const phone = here.win.localStorage.getItem(LEFT_KEY)!;
    await closePage();

    freshServer();
    server.kept = { [LEFT_KEY]: phone };
    await community();
    expect(shows(field()!)).toBe("Something to ask, begun on the bus.");
    await tap(field());
    expect([kind(), words().value]).toEqual(["question", "Something to ask, begun on the bus."]);
    await closePage();

    // Another reader on the same phone sees nothing of it.
    freshServer();
    server.kept = { [LEFT_KEY]: phone.replace('"uid":"u1"', '"uid":"u2"') };
    await community();
    expect(shows(field()!)).toBe(en["community.composePrompt"]);
  });

  it("each in its own place: a group's is not in the feed, and a chapter's opens from its chapter", async () => {
    const group = uuid(7);
    await community(`/community/#group-${group}`);
    await tap(field());
    await write(words(), "For the group alone.");
    await close();
    await settle(600);
    const phone = here.win.localStorage.getItem(LEFT_KEY)!;
    await closePage();
    freshServer();
    server.kept = { [LEFT_KEY]: phone };
    await community();
    expect(shows(field()!)).toBe(en["community.composePrompt"]);
  });
});

describe("sent", () => {
  it("its card stands in the feed as the page goes down, before any read has it, and comes in once", async () => {
    server.posts = [aPost({ id: uuid(1), body: "One that was there." })];
    await community();
    expect(posts().map(shows)[0]).toContain("One that was there.");
    // From here on the feed is not read again: what stands in it is what the page itself knows.
    hold("GET /api/community/posts?");
    await tap(field());
    await write(title(), "A name");
    await write(words(), "New here, and glad of it.");
    await tap(send());
    const first = posts()[0];
    expect(shows(first)).toContain("New here, and glad of it.");
    expect(shows(first)).toContain("A name");
    expect(shows(first)).toContain(server.name);
    expect(first.closest("[data-fresh]")).not.toBeNull();
    await settle(1000);
    expect(posts()[0].closest("[data-fresh]")).toBeNull();
    expect(posts()).toHaveLength(2);
    // Said to a screen reader as well.
    expect(here.doc.querySelectorAll('[role="status"]').map((e) => e.textContent)).toContain(en["writeNew.posted"]);
  });

  it("shows itself: where the list that is open would not hold it, All is opened", async () => {
    await community();
    await tap(control(en["community.filterQuestions"]));
    await tap(field());
    await tap(on('[data-compose-door="discussion"]'));
    await post("Not a question after all.");
    const all = control(en["community.filterAll"])!;
    expect(all.getAttribute("aria-pressed") ?? all.getAttribute("aria-selected") ?? all.getAttribute("aria-checked")).toBe("true");
    expect(shows(posts()[0])).toContain("Not a question after all.");
  });

  it("a shared line stands as the card it was on the page it was written on", async () => {
    server.kept = gathered(john);
    await community();
    hold("GET /api/community/posts?");
    await tap(field());
    await tap(on('[data-compose-door="share"]'));
    const looks = (card: El | null) => ({ words: card?.querySelector("blockquote p")?.textContent, set: card?.querySelector("blockquote p")?.getAttribute("class") });
    const there = looks(on("[data-compose-card]"));
    expect(there.words).toBe(john.text);
    await tap(send());
    await settle(WRITE_OUT_MS);
    expect(looks(posts()[0].querySelector("figure"))).toEqual(there);
    // What went to the website is where it is from, and never its words.
    expect(JSON.stringify(server.sent["POST /api/community/posts"])).not.toContain("begotten");
  });
});

describe("not sent", () => {
  const refused = async (answer: () => Response) => {
    await community();
    await tap(field());
    await write(words(), "A few words.");
    server.says["POST /api/community/posts"] = answer;
    await tap(send());
    return { why: page()?.querySelector('[role="alert"]')?.textContent ?? null, words: page() ? words().value : null };
  };

  it("keeps its words on the page, with the reason over them in the reader's own language", async () => {
    expect(await refused(say({ error: "x", code: "duplicate" }, 409))).toEqual({ why: en["community.err.duplicate"], words: "A few words." });
    await closePage();
    freshServer();
    expect(await refused(nothing)).toEqual({ why: en["auth.noSignal"], words: "A few words." });
    await closePage();
    freshServer();
    expect(await refused(say({ error: "x" }, 500))).toEqual({ why: en["community.postFailed"], words: "A few words." });
  });

  it("closed while it was on its way, says so at the foot, and its words are in the field", async () => {
    await community();
    await tap(field());
    await write(words(), "On the way out of the door.");
    const go = hold("POST /api/community/posts");
    server.says["POST /api/community/posts"] = nothing;
    await tap(send());
    await close();
    go();
    await settle();
    expect(shows(here.doc.querySelector("[data-undo-bar]")!)).toContain(en["auth.noSignal"]);
    expect(shows(field()!)).toBe("On the way out of the door.");
  });

  it("asks first where the word filter would hide some of it, and the card shows what it leaves", async () => {
    await community();
    await tap(field());
    await write(words(), "A few darn words.");
    server.says["POST /api/community/posts"] = say({ error: "x", code: "filtered", preview: { title: null, body: "A few **** words." } }, 409);
    await tap(send());
    expect(control(en["community.filteredPost"])).toBeDefined();
    server.says = {};
    hold("GET /api/community/posts?");
    await tap(control(en["community.filteredPost"]));
    await settle(WRITE_OUT_MS);
    expect(server.sent["POST /api/community/posts"]).toMatchObject({ body: "A few darn words.", confirmFiltered: true });
    expect(shows(posts()[0])).toContain("A few **** words.");
  });

  it("held for a moderator, says so, and stands nowhere yet", async () => {
    await community();
    await tap(field());
    server.says["POST /api/community/posts"] = say({ ok: true, id: uuid(700), held: true, code: "held" });
    await post("A few words to be looked at.");
    expect(posts()).toHaveLength(0);
    expect(shows()).toContain(en["community.heldNotice"]);
    expect(shows(field()!)).toBe(en["community.composePrompt"]);
  });
});

describe("a shared line", () => {
  it("is the one picked, and until one is, the newest gathered", () => {
    expect(lineToShare([john, athanasius], null)).toBe(john);
    expect(lineToShare([john, athanasius], "b")).toBe(athanasius);
    // A pick no longer in the Florilegium gives way to the newest.
    expect(lineToShare([john], "b")).toBe(john);
    expect(lineToShare([], null)).toBeNull();
  });

  it("is sent as where it is from, never as its words, and printed with its source", () => {
    expect(shareLocator(john)).toEqual({ kind: "scripture", book: "john", chapter: 3, verse: 16 });
    expect(shareLocator(athanasius)).toEqual({
      kind: "father",
      saintSlug: "athanasius-the-great",
      work: "on-the-incarnation",
      quoteText: athanasius.text,
    });
    // A Father's line with no way back to its work cannot be verified, so it is refused.
    expect(shareLocator({ ...athanasius, href: undefined })).toBeNull();
    expect(shareSource(john)).toBe("John 3:16");
    expect(shareSource(athanasius)).toBe("St. Athanasius the Great, On the Incarnation");
  });

  it("begins, in the list, with whole words of its own and no dots after them", () => {
    expect(lineBegins(athanasius.text)).toBe(athanasius.text);
    const long = lineBegins(john.text, 40);
    expect(john.text.startsWith(long)).toBe(true);
    expect(john.text[long.length]).toBe(" ");
    expect(long).not.toMatch(/…|\.\.\.$/);
  });

  it("is chosen in the list, one at a time, and with none gathered the page says where they come from", async () => {
    server.kept = gathered(john, athanasius);
    await community();
    await tap(field());
    await tap(on('[data-compose-door="share"]'));
    const chosen = () => page()!.querySelectorAll("[data-compose-line]").map((l) => l.getAttribute("aria-checked"));
    expect(chosen()).toEqual(["true", "false"]);
    await tap(on('[data-compose-line="b"]'));
    expect(chosen()).toEqual(["false", "true"]);
    expect(on("[data-compose-card] blockquote p")!.textContent).toBe(athanasius.text);
    await closePage();
    freshServer();
    await community();
    await tap(field());
    await tap(on('[data-compose-door="share"]'));
    expect(on("[data-compose-card]")).toBeNull();
    expect(send().hasAttribute("disabled")).toBe(true);
    expect(control(en["community.openFlorilegium"])?.getAttribute("href")).toBe("/florilegium");
  });
});

describe("the walk", () => {
  it("opens the page each way on the built app, and watches the keyboard come", () => {
    const walk = read("scripts/export-walk.mjs");
    const at = walk.indexOf("await section(47, async () => {");
    expect(at).toBeGreaterThan(-1);
    const section = walk.slice(at, walk.indexOf("\n});", at));
    for (const way of ['[data-compose-open="field"]', '[data-compose-door="share"]', 'en["community.filterQuestions"]', "/community/#group-", 'a[href*="about=john"]']) {
      expect(section, way).toContain(way);
    }
    expect(section).toContain("nothing moves as the keyboard comes");
    expect(section).toContain("window.__keyboard(px)");
  });
});
