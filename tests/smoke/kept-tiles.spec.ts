import fs from "node:fs";
import path from "node:path";

import { test, expect } from "@playwright/test";

/**
 * The shelf of what a reader has kept, on You (components/you/KeptShelf.tsx), measured as drawn: every name it can
 * wear, in a phone's tile. Until 2026-12-27 a name was cut to one line: "Your jour..." at 390 wide.
 */
const LOCALES = ["en", "ar", "bg", "de", "el", "es", "fil", "fr", "hu", "id", "it", "ka", "ne", "pl", "pt", "ro", "ru", "sr", "tr", "uk", "ur"];
const WIDTHS = [320, 360, 375, 390, 393, 402, 430];
test.use({ isMobile: true, hasTouch: true });

const NAMES = ["study.saved.verses", "saved.filter.writings", "study.saved.saints", "nav.prayers", "saved.filter.readings", "saved.filter.icons", "journal.title"];

for (const locale of LOCALES) {
  test(`no name on the kept shelf is cut, in ${locale}`, async ({ page, context, baseURL }) => {
    const catalog = JSON.parse(fs.readFileSync(path.join(process.cwd(), `lib/i18n/messages/${locale}.json`), "utf8")) as Record<string, string>;
    await context.addCookies([{ name: "purify_locale", value: locale, url: baseURL! }]);
    await page.addInitScript(() => {
      const at = "2026-12-01T09:00:00.000Z";
      localStorage.setItem("purify:onboarded", "99");
      localStorage.setItem("purify:whatsNewSeen", "99");
      localStorage.setItem("purify:bookmarks", JSON.stringify([
        { id: "d1", addedAt: Date.parse(at), label: "John 1:5", kind: "bible-verse", book: "john", bookName: "John", chapter: 1, verse: 5 },
        { id: "d2", addedAt: Date.parse(at), label: "St. Mary of Egypt", kind: "saint", saintSlug: "mary-of-egypt", saintName: "St. Mary of Egypt" },
      ]));
      localStorage.setItem("purify:journal", JSON.stringify([{ id: "j1", kind: "reflection", body: "A quiet morning, and a long walk home after the Liturgy.", createdAt: at, updatedAt: at }]));
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/you");
    const shelf = page.locator("[data-you-kept]").first();
    await expect(shelf.locator("li")).toHaveCount(3);
    await page.evaluate(() => document.fonts.ready);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 844 });
      const seen = await shelf.evaluate((el, names) => {
        const tiles = [...el.querySelectorAll<HTMLElement>("li > a")];
        const out = names.flatMap((name) =>
          // The first tile wears each name in turn, over the journal's two lines of words too.
          [tiles[0]!, tiles[2]!].map((tile) => {
            const label = tile.querySelector<HTMLElement>(".font-heading")!;
            const was = label.textContent!;
            label.textContent = name;
            const text = label.firstChild as Text;
            const range = document.createRange();
            const broken = [...name.matchAll(/\S+/gu)].some((m) => {
              range.setStart(text, m.index);
              range.setEnd(text, m.index + m[0].length);
              return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size > 1;
            });
            range.selectNodeContents(text);
            const words = range.getBoundingClientRect();
            const box = tile.getBoundingClientRect();
            const style = getComputedStyle(label);
            const res = {
              name,
              broken,
              cut: style.textOverflow === "ellipsis" && label.scrollWidth > label.clientWidth,
              inside: words.left >= box.left + 1.5 && words.right <= box.right - 1.5,
              lines: Math.round(label.getBoundingClientRect().height / parseFloat(style.lineHeight)),
              underTheCount: words.top >= label.parentElement!.previousElementSibling!.getBoundingClientRect().bottom,
              // The journal's tile has a cross for its picture: its strokes keep off the words and off the count.
              offTheCross: [...tile.querySelectorAll("svg *")].every((s) => {
                const ink = s.getBoundingClientRect();
                const pill = label.parentElement!.previousElementSibling!.getBoundingClientRect();
                return ink.bottom <= words.top + 2 && (ink.top >= pill.bottom || ink.right <= pill.left || ink.left >= pill.right);
              }),
              overTheLine: words.bottom <= label.nextElementSibling!.getBoundingClientRect().top + 3,
            };
            label.textContent = was;
            return res;
          }),
        );
        return { names: out, sizes: new Set(tiles.map((a) => getComputedStyle(a.querySelector(".font-heading")!).fontSize)).size, heights: tiles.map((a) => a.getBoundingClientRect().height) };
      }, NAMES.map((key) => catalog[key]!));
      for (const { name, lines, ...rest } of seen.names) {
        expect(rest, `${name} at ${width}`).toEqual({ broken: false, cut: false, inside: true, underTheCount: true, offTheCross: true, overTheLine: true });
        // One name in one place needs a third small line: Greek's journal at 320, whose second line cannot hold two words at 11px.
        expect(lines, `${name} at ${width}`).toBeLessThanOrEqual(locale === "el" && width === 320 && name === catalog["journal.title"] ? 3 : 2);
      }
      expect(seen.sizes).toBe(1);
      expect(seen.heights).toEqual([130, 130, 130]);
    }
  });
}
