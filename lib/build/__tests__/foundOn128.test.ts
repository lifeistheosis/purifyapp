// The small finds of the builds' checker on Android 128 that are not a rule of their own (docs/plans/update-notes/test-builds/
// check-128.md). Each was seen on a phone's page first, and after: docs/plans/update-notes/fixes/walks/found128.mjs. Here is what
// would bring it back.
import { readFileSync } from "node:fs";

import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { ChantAbout } from "@/components/chants/ChantAbout";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { KeptShelf } from "@/components/you/KeptShelf";
import { chantBySlug } from "@/lib/chants/registry.server";
import { getMessages } from "@/lib/i18n";
import type { JournalItem } from "@/lib/journal/feed";
import { serializePage } from "@/lib/journal/page";
import { normalize } from "@/lib/search/match";

vi.mock("next/link", () => ({ default: ({ children, ...rest }: { children?: ReactNode }) => createElement("a", rest, children) }));

const read = (file: string) => readFileSync(file, "utf8");
const draw = (node: ReactNode) => renderToStaticMarkup(createElement(MessagesProvider, { locale: "en", messages: getMessages("en") } as Parameters<typeof MessagesProvider>[0], node));

describe("a chant", () => {
  it("names who wrote a source on a line of its own, with no comma before the name", () => {
    const chant = chantBySlug("psalm-135")!;
    const html = draw(createElement(ChantAbout, { chant, variant: chant.variants[0], related: [] }));
    expect(html).toContain('<span class="block">Sir Lancelot C. L. Brenton, 1851</span>');
    expect(html).not.toMatch(/>, [A-Z]/);
  });

  it("opens About where it was left when the reader comes back to it while it sings", () => {
    const page = read("components/chants/ChantPage.tsx");
    expect(page).toContain("onScroll={(e) => keepAbout(e.currentTarget.scrollTop)}");
    expect(page).toContain("about.current?.scrollTo({ top: aboutAt");
  });

  it("holds no room for the other versions' lines once it sings, with the phone's larger letters", () => {
    expect(read("components/chants/chant-page.css")).toMatch(/\.chant-screen\[data-begun\] \.chant-by-other \{\s*overflow: hidden;\s*max-height: max\(0px, \(1\.1 - var\(--letters, 1\)\) \* 99999px\);/);
  });

  it("takes the phone's larger letters out of the words it carries in the fold: the phone puts them in again", () => {
    const fold = read("lib/chants/fold.ts");
    expect(fold).toContain("fontSize: once(fontSize)");
    expect(fold).toContain("lineHeight: once(lineHeight)");
  });
});

describe("the journal", () => {
  const verse = (_: string, chapter: number, n: number) => `John ${chapter}:${n}`;
  const note = (body: string, record: boolean) => ({ id: "x", body, createdAt: "2027-01-02T10:00:00Z", ...(record ? { record: {} } : {}) }) as unknown as JournalItem;

  it("stands on You with the words that were written, without the marks they are kept with", () => {
    const shelf = (j: JournalItem) => draw(createElement(KeptShelf, { feed: [], journal: [j], verseLabel: verse }));
    const html = shelf(note(serializePage({ title: "Before the day", notebook: "Morning", blocks: [{ type: "text", text: "Lord, teach me to treat all that comes." }] }), true));
    expect(html).toContain("Lord, teach me to treat all that comes.");
    expect(html).not.toMatch(/# Before|\[\[|Morning/);
    // A page of a title alone is named by it; a note on a verse is its words as they are.
    expect(shelf(note("# Before the day", true))).toContain(">Before the day<");
    expect(shelf(note("# 1 in my heart", false))).toContain("# 1 in my heart");
  });

  it("closes its search on the phone's Back, as on Cancel", () => {
    const feed = read("components/journal/JournalFeed.tsx");
    expect(feed).toContain("useAndroidBack(searching, endSearch);");
    expect(feed).toContain("onClick={endSearch}");
  });

  it("keeps the day between Back and Done, and the line being written clear of the keys", () => {
    expect(read("components/journal/JournalWritePage.tsx")).toContain("grid-cols-[minmax(max-content,1fr)_minmax(0,auto)_minmax(max-content,1fr)]");
    expect(read("app/globals.css")).toMatch(/html\[data-keyboard="up"\]:has\(\.journal-add\) \{\s*scroll-padding-bottom:/);
  });
});

describe("the names a reader prays for", () => {
  it("are found with or without their accents", () => {
    expect(normalize("Élise")).toContain(normalize("elise"));
    expect(normalize("Νεκτάριος")).toContain(normalize("νεκταριος"));
    expect(read("components/prayers/Diptychs.tsx")).toContain("normalize(s).includes(q)");
  });

  it("can have their nameday taken away again", () => {
    const form = read("components/prayers/NameForm.tsx");
    const clear = form.slice(form.indexOf('data-nameday-none=""'), form.indexOf("</button>", form.indexOf('data-nameday-none=""')));
    expect(clear).toContain("setMonth(null);");
    expect(clear).toContain('onChange("");');
    // "Remove" in the same sheet takes the name out.
    expect(clear).toContain('t("reading.filter.clear")');
  });
});

describe("one thing each", () => {
  it("a paragraph held to be copied wears the ring, and nothing else that is held does", () => {
    const css = read("app/globals.css");
    expect(css).toMatch(/^\[data-press-held\] \{/m);
    expect(css).not.toMatch(/^\[data-held\] \{/m);
    expect(read("components/native/PressToCopy.tsx")).not.toContain('"data-held"');
  });

  it("the chapters' sheet stands still while they are searched", () => {
    expect(read("components/saints/WorkContents.tsx")).toContain('panelClassName={chapters.length >= SEARCHED ? "h-[85dvh]" : undefined}');
  });

  it("a Father's name has the room its longest word takes", () => {
    expect(read("components/reading/Fathers.tsx")).toContain("style={{ width: widthOf(f.name) }}");
  });

  it("a link's name on the profile has the whole line: its kind and Remove stand over it", () => {
    const editor = read("components/community/profile/ProfileEditor.tsx");
    const link = editor.slice(editor.indexOf("{draft.links.map((l, i)"), editor.indexOf('{t("profile.linkAdd")}'));
    expect(link.indexOf("<input")).toBeGreaterThan(link.indexOf('{t("profile.linkRemove")}'));
    expect(link.slice(link.indexOf("</div>"))).toContain("className={FIELD}");
  });
});
