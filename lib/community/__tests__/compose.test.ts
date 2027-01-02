// Making a post in Community, a page of its own (1.8): the owner's pick of
// r3-24, "B, a page of its own" (his note 69 of build 86, "So I want this
// create a post screen revamped"). The open form left the feed for a page
// over everything, built like the saint's page he locked: the kind's picture
// fading in at the head, the kinds as a saint's page's doors, the words with
// no box, and who reads it beside Post at the thumb, riding the keyboard.
//
// What a reader would notice if this broke: a way in that no longer opens
// (the feed's field, a parish group, Start a conversation under a chapter,
// the Ask a Priest tab), a post sent to the wrong place (a group's post in
// the public feed, a chapter's conversation not about it), a question sent
// as a discussion, Post under the keyboard, the page moving as the keyboard
// comes, or the draft lost to a stray close.
//
// This reads the rules in lib/community/compose.ts and the page's source, and
// goes in each way, writes and posts on the real Community (./screen.ts); how
// the built app draws the page, and that nothing moves as the keyboard comes,
// is the export walk's section 47.

import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { COMMUNITY_PICTURE } from "@/components/community/CommunityHead";
import { COMPOSE_OUT_MS } from "@/components/community/ComposePage";
import {
  COMPOSE_KIND_KEYS,
  COMPOSE_PICTURES,
  composeAbout,
  composeAudience,
  composeCover,
  composeHead,
  composeKindIn,
  composeKinds,
  composeOpening,
  composeSendKey,
  lineToShare,
  shareLocator,
  shareSource,
  type ComposeKind,
} from "@/lib/community/compose";
import type { FlorilegiumItem } from "@/lib/florilegium/florilegium";
import { COVER_PLATE } from "@/lib/readAloud/covers";

import { aPost, en, uuid } from "./drawn";
import { community, freshServer, server } from "./screen";
import { closePage, control, give, here, settle, shows, tap, write, type El } from "./standIn";

const ROOT = path.join(__dirname, "..", "..", "..");
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
/** A file's code without its notes, so a note about the old form is not read as the form. */
const code = (rel: string) =>
  read(rel)
    .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
const css = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");
const page = code("components/community/ComposePage.tsx");

beforeEach(freshServer);
afterEach(closePage);
/** The page that is open to write on, and what stands on it. */
const open = () => here.doc.querySelector("[data-compose-page]");
const on = (what: string) => open()!.querySelector(what);
const kind = () => open()?.getAttribute("data-compose-kind");
const doors = () => open()!.querySelectorAll("[data-compose-door]").map((d) => d.getAttribute("data-compose-door"));
const words = () => on("[data-compose-words] textarea") as El;
const field = () => here.doc.querySelector('[data-compose-open="field"]');
/** Writes this and posts it, and says what went to the website. */
async function post(what: string) {
  await write(words(), what);
  await tap(on("[data-compose-send]"));
  await settle(COMPOSE_OUT_MS);
  return server.sent["POST /api/community/posts"];
}

const FEED = { inGroup: false, asking: false };
const LANGS = ["ar", "bg", "de", "el", "en", "es", "fil", "fr", "hu", "id", "it", "ka", "ne", "pl", "pt", "ro", "ru", "sr", "tr", "uk", "ur"];
const catalogs = LANGS.map((l) => [l, JSON.parse(read(`lib/i18n/messages/${l}.json`)) as Record<string, string>] as const);

/** A line gathered from Scripture. */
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

describe("the four ways in", () => {
  it("the feed: its field opens a discussion for the whole Community, and Share a line opens Share a line", async () => {
    const opened = composeOpening({ from: "field" }, FEED);
    expect(opened).toEqual({ kind: "discussion", chapter: null });
    expect(composeKinds(false)).toEqual(["discussion", "question", "share"]);
    expect(composeHead("discussion", { inGroup: false, chapter: null })).toEqual({
      picture: COMMUNITY_PICTURE,
      fallback: null,
      position: "50% 30%",
      titleKey: "community.composeTitle",
    });
    expect(composeAudience(false)).toEqual({ key: "community.postingPublicly", mark: "globe" });
    expect(composeSendKey("discussion")).toBe("community.post");

    expect(composeOpening({ from: "share" }, FEED)).toEqual({ kind: "share", chapter: null });
    const share = composeHead("share", { inGroup: false, chapter: null });
    expect(share.picture).toBe("/premium/scribe.v1.webp");
    expect(share.titleKey).toBe("community.shareALine");

    // One way in at the top of the feed (the fifty, 34, his yes of 2026-12-14): the page holds the three kinds, so the
    // Share a line pill beside the field went. And no form in a card above the posts: nothing to write in until it opens.
    await community();
    expect(here.doc.querySelectorAll("[data-compose-open]")).toHaveLength(1);
    expect(here.doc.querySelector("textarea")).toBeNull();
    // It opens inside the tap itself, its field in use: only then does a phone raise its keyboard for it.
    give(field()!, "click");
    expect(here.doc.activeElement === words()).toBe(true);
    expect([kind(), doors()]).toEqual(["discussion", ["discussion", "question", "share"]]);
    expect(shows(on("[data-compose-audience]")!)).toBe(en["community.postingPublicly"]);
    await tap(on('[data-compose-door="share"]'));
    expect(kind()).toBe("share");
  });

  it("a parish group: two doors and the group's own words, and the post goes to the group", async () => {
    const opened = composeOpening({ from: "field" }, { inGroup: true, asking: false });
    expect(opened).toEqual({ kind: "discussion", chapter: null });
    expect(composeKinds(true)).toEqual(["discussion", "share"]);
    expect(composeHead("discussion", { inGroup: true, chapter: null }).titleKey).toBe("community.composeTitleGroup");
    expect(composeAudience(true)).toEqual({ key: "community.postingToGroup", mark: "church" });
    // A group's thread has no Ask a Priest: questions go to the whole Community.
    expect(composeOpening({ from: "field" }, { inGroup: true, asking: true }).kind).toBe("discussion");
    expect(composeKindIn("question", true)).toBe("discussion");
    expect(composeKindIn("share", true)).toBe("share");
    // Both kinds of post carry the group: the one way the route learns it.
    const group = uuid(7);
    server.kept = { "purify:florilegia": JSON.stringify([{ id: "f", title: "Lines", createdAt: 1, updatedAt: 1, items: [john] }]) };
    await community(`/community/#group-${group}`);
    expect(shows(field()!)).toBe(en["community.composePromptGroup"]);
    await tap(field());
    expect([kind(), doors()]).toEqual(["discussion", ["discussion", "share"]]);
    expect(shows(on("[data-compose-audience]")!)).toBe(en["community.postingToGroup"]);
    expect(await post("A few words for the group.")).toMatchObject({ kind: "discussion", body: "A few words for the group.", groupId: group });
    await tap(field());
    await tap(on('[data-compose-door="share"]'));
    expect(await post("And a line.")).toMatchObject({ kind: "scripture", book: "john", chapter: 3, verse: 16, body: "And a line.", groupId: group });
  });

  it("Start a conversation under a chapter: a discussion about it, the chapter's own cover at its head", async () => {
    expect(composeOpening({ from: "chapter", chapter: "john/3" }, FEED)).toEqual({ kind: "discussion", chapter: "john/3" });
    // St John's cover, which the apps ask of the website, and the plate they carry without a signal.
    const head = composeHead("discussion", { inGroup: false, chapter: "john/3" });
    expect(head.picture).toBe("/covers/john.v1.jpg");
    expect(head.fallback).toBe(COVER_PLATE);
    expect(head.titleKey).toBe("community.composeTitle");
    expect(composeCover("john/3")).toEqual({ picture: "/covers/john.v1.jpg", fallback: COVER_PLATE });
    // A book with no figure of its own wears the plate.
    expect(composeCover("jude/1").picture).toBe(COVER_PLATE);
    // A question keeps its own icon; the chapter is still what it is about. A
    // shared line carries its own place, so it is about no chapter.
    expect(composeHead("question", { inGroup: false, chapter: "john/3" }).picture).toBe(COMPOSE_PICTURES.question);
    expect(composeAbout("question", "john/3")).toBe("john/3");
    expect(composeAbout("discussion", "john/3")).toBe("john/3");
    expect(composeAbout("share", "john/3")).toBeNull();
    // The way in itself: the chapter's link, Community reading it, the page opening on it, the post about it.
    expect(code("components/bible/ChapterDiscussions.tsx")).toContain("href={`/community?about=${encodeURIComponent(ref)}#conversations`}");
    await community("/community/?about=john%2F3#conversations");
    expect([kind(), shows(on("#compose-title")!)]).toEqual(["discussion", en["community.composeTitle"]]);
    expect(on("[data-compose-picture] img")?.getAttribute("src")).toMatch(/\/covers\/john\.v1\.jpg$/);
    expect(shows(open()!)).toContain(en["community.aboutChapter"].replace("{chapter}", "John 3"));
    // Heard once: a reload does not open it again.
    expect(here.win.location.search).toBe("");
    expect(await post("A few words about it.")).toMatchObject({ kind: "discussion", chapterRef: "john/3", groupId: null });
  });

  it("Ask a Priest chosen in the feed: a question under the Three Hierarchs, sent as Ask, and public as before", async () => {
    expect(composeOpening({ from: "field" }, { inGroup: false, asking: true })).toEqual({ kind: "question", chapter: null });
    const head = composeHead("question", { inGroup: false, chapter: null });
    expect(head.picture).toBe("/icons/prayer/three-hierarchs.v2.jpg");
    expect(head.titleKey).toBe("community.askAPriest");
    expect(composeSendKey("question")).toBe("community.askSend");
    // Questions to clergy stay public: the owner's default, told and not refused.
    expect(composeAudience(false).key).toBe("community.postingPublicly");
    // The chip is what says so: the field asks in its words, and a question is sent as one.
    await community();
    await tap(control(en["community.filterQuestions"]));
    expect(shows(field()!)).toBe(en["community.askPrompt"]);
    await tap(field());
    expect([kind(), shows(on("[data-compose-send]")!)]).toEqual(["question", en["community.askSend"]]);
    expect(shows(on("[data-compose-note] p")!)).toBe(en["community.askNote"]);
    expect(shows(on("[data-compose-audience]")!)).toBe(en["community.postingPublicly"]);
    expect(await post("A few words to ask.")).toMatchObject({ kind: "discussion", category: "question", groupId: null });
    // Its note to the reader, in its own light, under the seal.
    expect(page).toMatch(/data-compose-note="" className="community-clergy-answer /);
  });
});

describe("the page", () => {
  it("is over everything, as a profile is: the feed held still, the tab bar aside, closed by Android's back", () => {
    expect(page).toContain("createPortal(");
    expect(page).toMatch(/className="compose-page fixed inset-0 z-\[80\] bg-night"/);
    expect(page).toMatch(/lockBodyScroll\(\);\s*setOverlayOpen\(true\);/);
    expect(page).toMatch(/unlockBodyScroll\(\);\s*setOverlayOpen\(false\);/);
    expect(page).toContain("useAndroidBack(open && !askFiltered, onClose);");
    expect(page).toMatch(/role="dialog"\s+aria-modal="true"\s+aria-labelledby="compose-title"/);
    // Tab goes round the page, never out to the feed behind it.
    expect(page).toContain("focusablesIn(rootRef.current)");
  });

  it("is as tall as what the keyboard leaves, so only the foot moves as it comes", () => {
    expect(page).toContain("const frame = useVisibleFrame();");
    expect(page).toContain("style={frame ? { top: frame.top, height: frame.height } : undefined}");
    // The words scroll in the middle; the foot, who reads it and Post, is the column's last part.
    const scroll = page.indexOf('data-compose-scroll=""');
    const foot = page.indexOf('data-compose-foot=""');
    expect(scroll).toBeGreaterThan(-1);
    expect(foot).toBeGreaterThan(scroll);
    expect(page).toMatch(/className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain"/);
    expect(page).toMatch(/compose-foot relative z-10 shrink-0/);
    // Over the keyboard there is no home bar to clear.
    expect(page).toContain('!keyboard && "safe-pb-edge pb-[env(safe-area-inset-bottom,0px)]"');
    // Nothing else asks after the keyboard: the page does not fold or scroll
    // as it comes. The first words fold it, from the doors' own place.
    expect(page.match(/\bkeyboard\b/g)).toHaveLength(2);
    expect(page).toMatch(/const by = doors\.getBoundingClientRect\(\)\.bottom - /);
    expect(page).toMatch(/if \(!open \|\| !writing \|\| was \|\| folded/);
  });

  it("keeps the draft when it is closed", async () => {
    // Closing only puts the page away, once it has gone back down (build 108 note 8).
    const close = async () => {
      await tap(control(en["common.close"], open()!));
      await settle(COMPOSE_OUT_MS);
    };
    await community();
    await tap(field());
    await write(words(), "A few words, not posted yet.");
    await close();
    expect(open()).toBeNull();
    await tap(field());
    expect(words().value).toBe("A few words, not posted yet.");
    // Only a post sent clears them.
    await post("A few words, posted.");
    expect(open()).toBeNull();
    await tap(field());
    expect(words().value).toBe("");
  });

  it("draws the kinds as a saint's page's doors, never pills", () => {
    // The one choice (app/pieces.css, .ui-choice), as a saint's page and a profile have it: a name, no icon, no pill.
    expect(page).toContain('className="ui-choice mt-7"');
    expect(read("components/saints/SaintDoors.tsx")).toMatch(/className="ui-choice saint-head-in/);
    expect(page).toContain("aria-pressed={k === kind}");
    expect(page).toMatch(/className="min-w-0"\s*>\s*<span className="max-w-full truncate">\{t\(COMPOSE_KIND_KEYS\[k\]\)\}<\/span>\s*<\/button>/);
    expect(page).not.toContain("KindMark");
    // The slim row under the bar is a copy for the eye and the finger.
    expect(page).toMatch(/ref=\{stripRef\}\s+aria-hidden/);
  });

  it("wears Community's own head: the kind's picture fading in under its shade", () => {
    expect(page).toContain('<span key={head.picture} className="community-head-img absolute inset-0">');
    expect(page).toContain('<span className="community-head-shade absolute inset-0" />');
    expect(COMPOSE_PICTURES.discussion).toBe(COMMUNITY_PICTURE);
    // No new pictures: each is in the apps already.
    for (const src of Object.values(COMPOSE_PICTURES)) expect(fs.existsSync(path.join(ROOT, "public", src)), src).toBe(true);
  });

  it("shows a shared line as the card it becomes in the feed", async () => {
    server.posts = [aPost({ kind: "scripture", body: null, quote_text: john.text, quote_source: "John 3:16", quote_href: "/bible/john/3" })];
    server.kept = { "purify:florilegia": JSON.stringify([{ id: "f", title: "Lines", createdAt: 1, updatedAt: 1, items: [john] }]) };
    await community();
    await tap(field());
    await tap(on('[data-compose-door="share"]'));
    // What stands on the card, how its words are set, and whether it is set down the middle. In the feed its Read and
    // Share can be tapped; here they are drawn on it.
    const looks = (card: El | null) => {
      const quote = card?.querySelector("blockquote p");
      return {
        stands: card?.children.map((c) => c.tagName.toLowerCase()),
        words: quote?.textContent,
        set: quote?.getAttribute("class"),
        centred: card?.getAttribute("class")?.includes("text-center"),
      };
    };
    expect(looks(on("[data-compose-card]"))).toEqual(looks(here.doc.querySelector("article[data-post] figure")));
  });

  it("rings what is chosen, with no light round it", () => {
    expect(css).toMatch(/\.compose-lit \{\s*box-shadow: 0 0 0 1px [^,;]*;/);
    // The page's own chrome has no gold: only the reader's Plus frame may wear it.
    expect(page).not.toMatch(/gold|amber|yellow|premium/i);
    expect(page).toContain("decoration={decoration}");
  });

  it("moves only on Purify's motion switch", () => {
    expect(css).toMatch(/\.compose-page \{\s*animation: compose-in 440ms var\(--ease-house\) backwards;/);
    expect(css).toMatch(/:where\(\[data-motion="reduce"\]\) \.compose-page,\s*:where\(\[data-motion="reduce"\]\) \.compose-page\[data-leaving\] \{\s*animation: none;/);
    expect(css).toMatch(/:where\(\[data-motion="reduce"\]\) \.compose-fold,\s*:where\(\[data-motion="reduce"\]\) \[data-folded\] \.compose-fold \{\s*transition: none;/);
    // The fold's scroll, on the same switch. From 1.9 it goes a frame at a
    // time (lib/ui/glideScroll.ts): a smooth scrollBy was ended by the caret
    // of the letter typed, and the head never folded.
    expect(page).toContain("glideScroll(root, by, { smooth: !prefersReducedMotion() })");
    // Beside Community's own CSS, not at the end of the file.
    const raw = read("app/globals.css");
    const at = raw.indexOf("/* ── Making a post: a page of its own (1.8)");
    expect(at).toBeGreaterThan(raw.indexOf("/* ── Community: Pray together and Talk together (1.8)"));
    expect(at).toBeLessThan(raw.indexOf("/* Route entrance."));
  });

  it("has every word it asks for in all 21 languages, beside its feature's own", () => {
    const keys = new Set<string>([
      ...Object.values(COMPOSE_KIND_KEYS),
      ...(["discussion", "question", "share"] as ComposeKind[]).flatMap((k) => [
        composeHead(k, { inGroup: false, chapter: null }).titleKey,
        composeHead(k, { inGroup: true, chapter: null }).titleKey,
        composeSendKey(k),
      ]),
      composeAudience(false).key,
      composeAudience(true).key,
      "community.composeKinds",
      "community.yourFlorilegium",
    ]);
    for (const [lang, messages] of catalogs) {
      for (const key of keys) expect(messages[key], `${lang} ${key}`).toBeTruthy();
      // Translated, not the English copied.
      if (lang !== "en") expect(messages["community.composeKinds"], lang).not.toBe("Kind of post");
      // The head says what the folded row asks, without its dots.
      expect(`${messages["community.composeTitle"]}…`, lang).toBe(messages["community.composePrompt"]);
      expect(`${messages["community.composeTitleGroup"]}…`, lang).toBe(messages["community.composePromptGroup"]);
      const order = Object.keys(messages);
      expect(order.indexOf("community.composeTitle"), lang).toBe(order.indexOf("community.composePromptGroup") + 1);
      expect(order.indexOf("community.yourFlorilegium"), lang).toBe(order.indexOf("community.moreInFlorilegium") + 1);
    }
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

describe("a shared line", () => {
  const athanasius: FlorilegiumItem = {
    id: "b",
    addedAt: 1,
    kind: "father",
    text: "He was made man that we might be made God.",
    author: "St. Athanasius the Great",
    work: "On the Incarnation",
    href: "/saints/athanasius-the-great/on-the-incarnation#s54",
  };

  it("is the one picked, and until one is, the newest gathered, as the sheet draws it", () => {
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
});

describe("the page comes up and goes down whole (build 108 note 8)", () => {
  // His word, 2026-12-06: "it's very buggy and laggy when pulling the menu up and out". Filmed on the
  // export: it faded in over the feed, whose words read through it for a third of a second, and it was
  // cut away at once on closing.
  const css = read("app/globals.css");
  const page = read("components/community/ComposePage.tsx");

  it("rises from the foot of the screen, opaque all the way, as a sheet does", () => {
    const rise = css.slice(css.indexOf("@keyframes compose-in {"), css.indexOf("@keyframes compose-out {"));
    expect(rise).toContain("transform: translateY(100%);");
    expect(rise).not.toContain("opacity");
  });

  it("goes back down the same way as it closes, at a sheet's close, and is drawn until it has gone", () => {
    expect(css).toMatch(/@keyframes compose-out \{\s*to \{\s*transform: translateY\(100%\);/);
    expect(css).toMatch(/\.compose-page\[data-leaving\] \{\s*pointer-events: none;\s*animation: compose-out 300ms cubic-bezier\(0\.4, 0, 1, 1\) forwards;/);
    expect(page).toContain("export const COMPOSE_OUT_MS = 300;");
    expect(page).toContain('data-leaving={leaving ? "" : undefined}');
    expect(page).toContain("if (!drawn || typeof document === \"undefined\") return null;");
    // With Purify's motion off it goes at once.
    expect(page).toMatch(/if \(prefersReducedMotion\(\)\) setDrawn\(false\);\s*else setLeaving\(true\);/);
  });
});

describe("the page holds still as the keyboard comes and goes (build 108 note 8)", () => {
  // His screenshots of 2026-12-06: with the keyboard up the head was folded; with it down, the head popped
  // back open and the words jumped 36px. The words' box was a share of the window's height (36svh), which
  // grows back as the keyboard goes, and the page was then not tall enough to stay where it was.
  const page = read("components/community/ComposePage.tsx");

  it("keeps the words' box one height, keyboard up or down", () => {
    // A discussion's or a question's words (a shared line's note is a box of its own, the one before).
    const box = /data-compose-words="" className="mt-4">[\s\S]*?as="textarea"[\s\S]*?className="([^"]+)"/.exec(page)![1];
    expect(box).toContain("min-h-[12rem]");
    expect(box).not.toMatch(/[sdl]?vh/);
  });

  it("keeps room after the page's end once the first words have folded the head, until it opens again", () => {
    expect(page).toContain("if (by > 0) setFoldRoom(Math.ceil(by));");
    expect(page).toMatch(/if \(open\) \{\s*setFolded\(false\);\s*setFoldRoom\(0\);\s*\}/);
    expect(page).toContain('style={foldRoom ? { minHeight: `calc(100% + ${foldRoom}px)` } : undefined}');
  });
});

describe("a post's words, tapped (build 108 note 7)", () => {
  // His screenshot of "dsjn": the house's fine edge round a tapped field, drawn round words with no padding,
  // set the first letters in its corner. His choice of 2026-12-06: "No box at all".
  const css = read("app/globals.css");

  it("show they are being written by the caret alone, and a keyboard keeps its ring", () => {
    expect(css).toMatch(/:where\(html\[data-input="pointer"\]\) \[data-compose-words\] textarea:focus-visible \{\s*outline: none;\s*\}/);
    // Scoped to a finger or a mouse: nothing here touches html[data-input="keyboard"].
    expect(css).not.toMatch(/html\[data-input="keyboard"\][^{]*\[data-compose-words\]/);
  });
});
