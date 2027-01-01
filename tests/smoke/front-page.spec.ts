import { test, expect, type Page } from "@playwright/test";

// The front page under its first screen, as it moves (2.1). What it says and shows is held by the unit tests
// (lib/marketing/__tests__/frontPath.test.ts and frontPathPage.test.ts); this is what only a browser can tell. A checker
// broke each of these on 2026-12-27 and no test said so.

const COMPUTER = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
const PIECES = ["path-apostles", "path-learn", "path-sing", "path-read", "path-discover", "path-app"];

/** The page's headings that a visitor sees in the window now, by their ids. */
const seen = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>(".path h2")]
      .filter((h) => {
        const box = h.getBoundingClientRect();
        if (box.width < 2 || box.bottom < 80 || box.top > innerHeight) return false;
        // Its words come one after another inside it: the last of them says whether it stands there.
        for (let e: Element | null = h.querySelector("[data-comes]:last-child") ?? h; e; e = e.parentElement) {
          const look = getComputedStyle(e);
          if (look.visibility === "hidden" || Number(look.opacity) < 0.9) return false;
        }
        return true;
      })
      .map((h) => h.id),
  );

/** Brings a piece's thing to the middle of the window. */
const goTo = (page: Page, i: number) =>
  page.evaluate((i) => {
    const box = document.querySelectorAll("[data-path-thing]")[i].getBoundingClientRect();
    scrollTo({ top: scrollY + box.top + box.height / 2 - innerHeight / 2, behavior: "instant" });
  }, i);

const shares = (page: Page) => page.locator('.path-grid[data-shares="moves"]');

test.describe("the round arrow under the opening", () => {
  for (const size of [COMPUTER, { width: 820, height: 1180 }, { width: 844, height: 390 }]) for (const by of ["the mouse", "a key"])
    test(`brings the first piece at ${size.width} by ${size.height}, by ${by}`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto("/");
      await expect(page.locator(".path-grid[data-shares]")).toHaveCount(1);
      const arrow = page.locator("main button[aria-label=Continue]").first();
      // The piece stands right under the bar: its top is near the window's.
      const top = () => page.evaluate(() => {
        const piece = document.getElementById("path-apostles")!.closest("section")!;
        const box = piece.getClientRects().length ? piece : piece.querySelector("[data-path-thing]")!;
        return Math.abs(box.getBoundingClientRect().top);
      });
      expect(await top()).toBeGreaterThan(200);
      if (by === "the mouse") await arrow.click();
      else {
        await arrow.focus();
        await expect(arrow).toBeFocused();
        await page.keyboard.press("Enter");
      }
      await expect.poll(top).toBeLessThan(90);
      // On a computer it fills the window, and all of it is there, its last line too.
      if (size === COMPUTER) await expect.poll(() => page.locator("[data-wait]").evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().top < innerHeight).length)).toBe(0);
    });
});

test.describe("the words of every piece", () => {
  test("are those of the thing beside them, one at a time, on a computer, down and up again", async ({ page }) => {
    await page.setViewportSize(COMPUTER);
    await page.goto("/");
    await expect(shares(page)).toHaveCount(1);
    for (const i of [0, 1, 2, 3, 4, 5, 3, 0]) {
      await goTo(page, i);
      await expect.poll(() => seen(page), { message: PIECES[i] }).toEqual([PIECES[i]]);
    }
  });

  for (const size of [COMPUTER, PHONE])
    test(`are all there when the script never comes, at ${size.width}`, async ({ page }) => {
      await page.setViewportSize(size);
      let refused = 0;
      await page.route(/\/_next\/static\/.*\.js/, (route) => {
        refused++;
        return route.abort();
      });
      await page.goto("/");
      expect(refused).toBeGreaterThan(3);
      for (const [i, id] of PIECES.entries()) {
        // On a computer beside their own thing; on a phone over it.
        if (size === COMPUTER) await goTo(page, i);
        else await page.locator(`#${id}`).evaluate((h) => h.scrollIntoView({ block: "center", behavior: "instant" }));
        expect(await seen(page), id).toContain(id);
      }
    });

  test("stand beside their thing until a late script is there, and then in their place", async ({ page }) => {
    await page.setViewportSize(COMPUTER);
    let come = () => {};
    const late = new Promise<void>((done) => (come = done));
    await page.route(/\/_next\/static\/.*\.js/, async (route) => {
      await late;
      await route.continue();
    });
    await page.goto("/", { waitUntil: "commit" });
    await page.locator(".path-close").waitFor({ state: "attached" });
    await goTo(page, 3);
    await expect.poll(() => seen(page)).toEqual(["path-read"]);
    await expect(page.locator(".path-grid[data-shares]")).toHaveCount(0);
    come();
    await expect(shares(page)).toHaveCount(1);
    await expect.poll(() => seen(page)).toEqual(["path-read"]);
  });
});

test.describe("what comes in as a visitor reaches it", () => {
  const waiting = (page: Page) => page.locator("[data-wait]").count();
  /** What still waits though it stands well inside the window. */
  const left = (page: Page) =>
    page.evaluate(() => [...document.querySelectorAll("[data-wait]")].filter((e) => {
      const box = e.getBoundingClientRect();
      return box.bottom > 0 && box.top < innerHeight * 0.75 && box.right > 0 && box.left < innerWidth;
    }).map((e) => (e.textContent || e.className).slice(0, 40)));

  for (const size of [COMPUTER, PHONE])
    test(`comes, all of it, by the time they are there, at ${size.width}`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto("/");
      await expect(page.locator(".path-grid[data-shares]")).toHaveCount(1);
      expect(await waiting(page), "before a hand moves").toBe(0);
      // Each comes in: it is not only there all at once.
      await page.evaluate(() => {
        const came = new Set<Node>();
        Object.assign(window, { came });
        new MutationObserver((all) => all.forEach((m) => (m.target as Element).hasAttribute("data-coming") && came.add(m.target))).observe(document.querySelector(".path")!, { subtree: true, attributeFilter: ["data-coming"] });
      });
      await page.mouse.move(200, 200);
      await expect.poll(() => waiting(page)).toBeGreaterThan(8);
      const end = await page.evaluate(() => document.querySelector(".path-close")!.getBoundingClientRect().bottom + scrollY - innerHeight);
      for (let y = 0; y < end + size.height / 2; y += size.height / 2) {
        await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y);
        await expect.poll(() => left(page), { message: `at ${y}` }).toEqual([]);
      }
      await expect.poll(() => waiting(page)).toBeLessThan(3);
      expect(await page.evaluate(() => (window as unknown as { came: Set<Node> }).came.size)).toBeGreaterThan(20);
    });

  test("is there at once for a keyboard, before its ring is", async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto("/");
    await expect(page.locator(".path-grid[data-shares]")).toHaveCount(1);
    await page.keyboard.press("Shift");
    const door = page.locator('.path-close a[href="/parishes"]');
    await expect.poll(() => door.evaluate((e) => !!e.closest("[data-wait]"))).toBe(true);
    // Looked at in the same moment: a breath later it would have come as anything else does.
    expect(await door.evaluate((e: HTMLElement) => {
      e.focus({ preventScroll: true });
      return [e.matches(":focus-visible"), !!e.closest("[data-wait], [data-coming]")];
    })).toEqual([true, false]);
  });

  test("never waits for one who asks for less motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize(PHONE);
    await page.goto("/");
    await expect(page.locator(".path-grid[data-shares]")).toHaveCount(1);
    await page.mouse.move(200, 200);
    await page.mouse.wheel(0, 300);
    await page.waitForTimeout(600);
    expect(await page.locator("[data-wait], [data-coming]").count()).toBe(0);
  });
});

test.describe("with scripts turned off", () => {
  test.use({ javaScriptEnabled: false });
  test("all of it is there", async ({ page }) => {
    await page.setViewportSize(COMPUTER);
    await page.goto("/");
    for (const id of [...PIECES, "path-reviews", "path-close"]) {
      await page.locator(`#${id}`).scrollIntoViewIfNeeded();
      expect(await seen(page), id).toContain(id);
    }
  });
});
