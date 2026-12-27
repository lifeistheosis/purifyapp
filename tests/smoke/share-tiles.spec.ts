import { test, expect } from "@playwright/test";

/**
 * The three layouts in the share sheet (components/share/PictureSheet.tsx, LayoutTile), measured as drawn. Until
 * 2026-12-27 the first name was cut inside the word on most phones: "Portrai / t" at 390 wide.
 */
const LOCALES = ["en", "ar", "bg", "de", "el", "es", "fil", "fr", "hu", "id", "it", "ka", "ne", "pl", "pt", "ro", "ru", "sr", "tr", "uk", "ur"];
const WIDTHS = [320, 360, 375, 390, 393, 402, 430];

for (const locale of LOCALES) {
  test(`the layouts' names stand whole in their tiles, in ${locale}`, async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: "purify_locale", value: locale, url: baseURL! }]);
    await page.addInitScript(() => {
      localStorage.setItem("purify:onboarded", "99");
      localStorage.setItem("purify:whatsNewSeen", "99");
      localStorage.setItem("purify.motion.notice", "1");
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/councils/chalcedon");
    await page.locator("[data-council-share]").click();
    const row = page.locator("[data-quote-looks] [role=group]").first();
    await expect(row.locator("button")).toHaveCount(3);
    await page.evaluate(() => document.fonts.ready);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 844 });
      const tiles = await row.evaluate((el) =>
        [...el.querySelectorAll("button")].map((tile) => {
          const text = tile.lastElementChild!.firstChild as Text;
          const range = document.createRange();
          const lines = [...text.data.matchAll(/\S+/gu)].map((m) => {
            range.setStart(text, m.index);
            range.setEnd(text, m.index + m[0].length);
            return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
          });
          range.selectNodeContents(text);
          const [words, box, picture] = [range, tile, tile.querySelector("canvas")!].map((x) => x.getBoundingClientRect()) as [DOMRect, DOMRect, DOMRect];
          return {
            name: text.data,
            broken: lines.some((n) => n > 1),
            inside: words.left >= box.left + 2 && words.right <= box.right - 2 && words.bottom <= box.bottom && words.top >= picture.bottom - 1,
            top: box.top,
            height: box.height,
            shape: picture.width / picture.height,
          };
        }),
      );
      for (const tile of tiles) {
        expect(tile, `${tile.name} at ${width}`).toMatchObject({ broken: false, inside: true, top: tiles[0]!.top, height: tiles[0]!.height });
        expect(tile.shape).toBeCloseTo(38 / 44, 2);
      }
    }
  });
}
