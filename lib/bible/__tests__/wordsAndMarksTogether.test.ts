// A chapter opens with its words where they will stand (2.1, N3). His words:
// "opening this screen has the text move for a couple frames weirdly and
// unoptimally".
//
// In the World English Bible each verse asked for the map of its number after
// it was drawn. What a reader saw: the page came in on grey lines, the words
// took their place with grey numbers, and a moment later the numbers turned
// red, took their dots, and pushed every first line seven pixels to the right.
//
// Fails on the code before the mend: a verse drawn with its map in hand had no
// mark, for it looked for the map itself, and only once it was on the page.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {}, prefetch: () => {} }), usePathname: () => "/bible/romans/1/", useSearchParams: () => new URLSearchParams() }));

import { DownloadedChapter } from "@/components/bible/DownloadedChapter";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { compareMapHere, loadCompareMap } from "@/lib/bible/compare";
import { downloadableBible } from "@/lib/bible/downloads/catalog";
import { bookOfAddress } from "@/lib/bible/downloads/readAhead";
import { bookHere, readBibleBook, resetBibleStoreForTests } from "@/lib/bible/downloads/store";
import { useBibleText, type BibleText } from "@/lib/bible/downloads/useShownBible";
import { getMessages } from "@/lib/i18n";

const WEB = downloadableBible("en-web")!;
const ROMANS = readFileSync(join(process.cwd(), "public/bibles/en-web/romans.json"), "utf8");
const readRomans = () => readBibleBook("en-web", "romans", { native: false, fetcher: async () => new Response(ROMANS) });

/** What the hook answers at a chapter's very first draw. */
function firstDraw(): BibleText | null {
  let seen: BibleText | null = null;
  const Probe = () => {
    seen = useBibleText(WEB, "romans", 1, 16);
    return null;
  };
  renderToStaticMarkup(createElement(Probe));
  return seen;
}

afterEach(() => resetBibleStoreForTests());

describe("the words and their marks are one thing", () => {
  it("a book not read yet is waited for; once it and the map are here, the first draw has both", async () => {
    expect(firstDraw()).toEqual({ state: "loading" });
    await Promise.all([readRomans(), loadCompareMap("en-web")]);
    expect(bookHere("en-web", "romans")?.book).toBe("romans");
    expect(compareMapHere("en-web")).toBeTruthy();
    const first = firstDraw();
    expect(first?.state).toBe("ready");
    expect(first?.state === "ready" && first.map).toBe(compareMapHere("en-web"));
  });

  it("so a verse the Fathers comment on wears its red number and its dot in the draw that brings its words", async () => {
    await Promise.all([readRomans(), loadCompareMap("en-web")]);
    const text = firstDraw() as Extract<BibleText, { state: "ready" }>;
    const html = renderToStaticMarkup(
      createElement(
        MessagesProvider,
        { locale: "en", messages: getMessages("en") } as Parameters<typeof MessagesProvider>[0],
        createElement(DownloadedChapter, { bible: WEB, text, book: "romans", bookName: "Romans", chapter: 1, fathersVerses: [1, 3] }),
      ),
    );
    expect(html.replace(/<[^>]+>/g, "")).toContain("Paul, a servant of Jesus Christ");
    expect(html).toContain('data-fathers-mark="1"');
    expect(html).toContain('data-fathers-mark="3"');
    expect(html).not.toContain('data-fathers-mark="2"');
  });

  it("and no verse goes looking for the map itself", () => {
    expect(readFileSync(join(process.cwd(), "components/bible/DownloadedVerse.tsx"), "utf8")).not.toContain("loadCompareMap");
  });
});

describe("the book is read as the finger lands", () => {
  it("on a door to a chapter, and on nothing else", () => {
    expect(bookOfAddress("/bible/romans/1/")).toBe("romans");
    expect(bookOfAddress("/bible/1-corinthians/13")).toBe("1-corinthians");
    for (const path of ["/bible/", "/bible/romans/", "/prayers/morning/", "/bible/romans/1/notes/"]) expect(bookOfAddress(path), path).toBeNull();
  });

  it("is heard in the apps, wherever the door stands", () => {
    expect(readFileSync(join(process.cwd(), "components/nav/ReadyAhead.tsx"), "utf8")).toContain("isNativeClient() ? watchBibleDoors() : undefined");
  });
});
