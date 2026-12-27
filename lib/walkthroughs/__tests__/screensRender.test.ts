import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { BookWalkClient } from "@/components/walkthrough/BookWalkClient";
import { ChapterWalkClient } from "@/components/walkthrough/ChapterWalkClient";
import { WalkthroughsHub } from "@/components/walkthrough/WalkthroughsHub";
import { getMessages } from "@/lib/i18n";
import { BOOK_CHAPTERS, getChapterWalk, movementOf } from "@/lib/walkthroughs";
import { bookMeta } from "@/lib/walkthroughs/bookPage";
import { JOB } from "@/lib/walkthroughs/job";

// What the server writes for the walkthroughs (1.7): the HTML the website sends
// and the apps' static export carries. The reader's walk lives on the device,
// so before it is read the hub shows the walk as new, the book page offers
// Begin, and a chapter is its verses with each note's name under its verse,
// then the three steps. In every language the words are the reader's and
// never a raw key; the walk's own words are English for now.

const html = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");

type ProviderProps = Parameters<typeof MessagesProvider>[0];

function render(node: React.ReactElement, code: string): string {
  return renderToString(createElement(MessagesProvider, { locale: code, messages: getMessages(code) } as ProviderProps, node));
}

const verses = (n: number) =>
  (JSON.parse(fs.readFileSync(path.join(process.cwd(), `data/bible/job/${n}.json`), "utf8")) as { verses: { n: number; text: string }[] }).verses;

describe("the server's first drawing of a walk", () => {
  it("of the hub is its name, its line, and the walk as a cover row", () => {
    for (const code of ["en", "el", "ar"]) {
      const words = getMessages(code);
      const out = render(
        createElement(WalkthroughsHub, {
          books: [{ book: "job", title: JOB.title, intro: JOB.intro, total: BOOK_CHAPTERS.job, cover: JOB.cover }],
        }),
        code,
      );
      expect(out, code).toContain('id="walk-hub-title"');
      expect(out, code).toContain(html(words["walk.hubTitle"]));
      expect(out, code).toContain('href="/walkthroughs/job"');
      expect(out, code).toContain(html(JOB.title));
      // A walk not yet begun: its length and that it is free, in plain words.
      expect(out, code).toContain(html(words["walk.free"]));
      expect(out, code).toContain(`src="${JOB.cover}"`);
      expect(out, code).not.toMatch(/walk\.[a-zA-Z]/);
    }
  });

  it("of a book is its icon, its name, Begin, and the story in its parts with every chapter", () => {
    for (const code of ["en", "ka", "ar"]) {
      const words = getMessages(code);
      const out = render(createElement(BookWalkClient, { meta: bookMeta(JOB) }), code);
      // What a reader reads: a part's arrow stands inside its name's last line, so the tags are taken out first.
      const said = out.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, "");
      expect(out, code).toContain('id="walk-book-title"');
      expect(out, code).toContain(`src="${JOB.cover}"`);
      expect(said, code).toContain(html(words["walk.begin"]));
      for (const c of JOB.chapters) {
        expect(out, `chapter ${c.n}`).toContain(`href="/walkthroughs/job/${c.n}"`);
        expect(said, `chapter ${c.n}`).toContain(html(c.title));
      }
      for (const p of bookMeta(JOB).parts) {
        expect(said, p.id).toContain(html(p.title));
        expect(said, p.id).toContain(html(p.line));
      }
      expect(said, code).toContain(html(JOB.intro));
      expect(said, code).toContain(html(JOB.how));
      // The part in hand is open and the others are closed, one of ten, once a script runs.
      const parts = out.split('<li class="wk-part"').slice(1);
      expect(parts, code).toHaveLength(JOB.movements.length);
      expect(parts.filter((p) => /^[^>]*data-open="true"/.test(p)), code).toHaveLength(1);
      // Without one, and for a search engine, every chapter is there to be seen and opened: nothing round it is hidden, and no
      // button says it is closed. Forty of the forty-two were behind `hidden`.
      for (const p of parts) expect(p, code).toMatch(/<div (?![^>]*hidden)[^>]*class="wk-part-chapters"/);
      expect(out, code).not.toContain("aria-expanded");
      // The first chapter is the one to walk next, and a screen reader hears it.
      expect(said, code).toContain(html(words["walk.upNext"]));
      // The reader's own sentences are not there before there are any.
      expect(out, code).not.toContain("walk-ledger");
      expect(out, code).not.toMatch(/walk\.[a-zA-Z]/);
    }
  });

  it("of a chapter is its verses, each note's name under its verse, then the steps", () => {
    for (const code of ["en", "ru"]) {
      const words = getMessages(code);
      const n = 1;
      const walk = getChapterWalk("job", n)!;
      const out = render(
        createElement(ChapterWalkClient, {
          meta: {
            book: "job",
            bookName: JOB.bookName,
            title: JOB.title,
            fatherSource: JOB.fatherSource,
            movementTitle: movementOf(JOB, n)?.title ?? "",
            total: BOOK_CHAPTERS.job,
            movements: JOB.movements,
            chapters: JOB.chapters.map((c) => ({ n: c.n, title: c.title })),
          },
          walk,
          verses: verses(n),
          prev: null,
          next: 2,
        }),
        code,
      );
      expect(out, code).toContain('id="walk-chapter-title"');
      expect(out, code).toContain(html(walk.title));
      expect(out, code).toContain(html(words["walk.chapterOf"].replace("{n}", "1").replace("{total}", "42")));
      expect(out, code).toContain("data-walk-progress=");
      // Every verse, and every note's way in sitting inside its own verse.
      for (const v of verses(n)) expect(out, `${code} v${v.n}`).toContain(`id="v${v.n}"`);
      for (const card of walk.cards) {
        const at = out.indexOf(`id="v${card.verse}"`);
        const door = out.indexOf(`data-walk-note="${card.id}"`);
        const nextVerse = out.indexOf(`id="v${card.verse + 1}"`);
        expect(door, card.id).toBeGreaterThan(at);
        if (nextVerse > -1) expect(door, card.id).toBeLessThan(nextVerse);
      }
      // No note is open, and none rises by itself.
      expect(out, code).not.toContain('role="dialog"');
      // Then the steps, after the text.
      expect(out.indexOf(html(words["walk.synthesisTitle"])), code).toBeGreaterThan(out.indexOf(`id="v${verses(n).length}"`));
      expect(out, code).toContain(html(words["walk.orderTitle"]));
      expect(out, code).toContain('href="/walkthroughs/job/2"');
      expect(out, code).not.toMatch(/walk\.[a-zA-Z]/);
    }
  });
});
