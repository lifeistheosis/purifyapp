import { test, expect, devices } from "@playwright/test";
import { NATIVE_UA_TOKEN } from "@/lib/platform/token";

/**
 * The native shell on a tablet.
 *
 * Runs only in the `tablet-shell` Playwright project (iPad landscape,
 * 1024x768, pinned to chromium). The phone/desktop fork in this codebase is
 * the md breakpoint, and until 1.4 the native shell was assumed never to
 * reach it: MobileTabBar, MobileTopBar and every Sheet are md:hidden. An
 * iPad crosses md, so without the `native:` variant in globals.css a tablet
 * got a screen with no navigation at all. These tests hold that variant in
 * place.
 *
 * Same established-user setup as mobile-shell.spec.ts, for the same reason:
 * the first-run overlay must not intercept the taps (the welcome's current
 * version finished, the release notes seen).
 */
// A number no version of the questions reaches, as the release notes' is: the
// version follows a flag since 1.9 (lib/onboarding/state.ts) and is no longer
// one number to read from the source.
const ONBOARDED = "99";

test.beforeEach(async ({ page }) => {
  expect(ONBOARDED, "the welcome's version, read from lib/onboarding/state.ts").toMatch(/^\d+$/);
  await page.addInitScript((onboarded) => {
    try {
      window.localStorage.setItem("purify:calendar.style", "new");
      window.localStorage.setItem("purify:onboarded", onboarded);
      window.localStorage.setItem("purify:whatsNewSeen", "99");
    } catch {
      /* ignore */
    }
  }, ONBOARDED);
});

test.describe("native app shell on a tablet (Capacitor UA, 1024x768)", () => {
  test.use({
    userAgent: `${devices["iPad (gen 7) landscape"].userAgent} ${NATIVE_UA_TOKEN}`,
  });

  test("tab bar stays on screen above md", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
    const scrollW = await page.evaluate(() => document.documentElement.scrollWidth);
    const innerW = await page.evaluate(() => window.innerWidth);
    expect(scrollW).toBeLessThanOrEqual(innerW + 1);
  });

  test("Bible index is one page, and both Testaments stand side by side on it", async ({ page }) => {
    await page.goto("/bible");
    await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
    // One page for the website and the apps (note 70, 2026-12-27): there is
    // no second one for a computer that could be painted here as well.
    await expect(page.locator("h1").filter({ visible: true })).toHaveCount(1);
    const old = await page.locator('main a[href^="/bible/genesis"]').filter({ visible: true }).first().boundingBox();
    const fresh = await page.locator('main a[href^="/bible/matthew"]').filter({ visible: true }).last().boundingBox();
    expect(old, "Genesis is on the page").not.toBeNull();
    expect(fresh, "Matthew is on the page").not.toBeNull();
    expect(Math.abs(old!.y - fresh!.y), "the two Testaments begin on one line").toBeLessThan(4);
  });

  test("Bible chapter keeps the phone's round buttons and the chapter pill", async ({ page }) => {
    await page.goto("/bible/john/1");
    // The way back and •••, on round plates over the page (1.8, "The page"),
    // with the reader's settings inside ••• as on a phone (his pick B of
    // 2026-10-28; scripts/export-walk.mjs, section 33, walks the iPad too).
    await expect(page.getByLabel("Back").filter({ visible: true }).first()).toBeVisible();
    await expect(page.getByLabel("More actions").filter({ visible: true }).first()).toBeVisible();
    await expect(page.getByLabel("Reader settings").filter({ visible: true })).toHaveCount(0);
    // The desktop chapter sidebar is native-md-hidden in the shell.
    await expect(page.locator("aside.hidden.md\\:block.md\\:native\\:hidden")).toBeHidden();
  });

  test("account stays on the mobile screen instead of bouncing to the desktop dashboard", async ({ page }) => {
    await page.goto("/account");
    await page.waitForTimeout(500);
    expect(page.url()).not.toContain("/account/profile");
  });
});

/**
 * iPad multitasking. From 1.4 the iOS target no longer sets
 * UIRequiresFullScreen, so the shell can be any width Split View, Slide Over
 * or a Stage Manager window gives it, down to 320px. The widths below are the
 * narrow ends of those modes; the full-screen sizes are covered above.
 */
test.describe("native app shell in an iPad multitasking window", () => {
  test.use({
    userAgent: `${devices["iPad (gen 7) landscape"].userAgent} ${NATIVE_UA_TOKEN}`,
  });

  for (const width of [320, 375, 507, 678]) {
    test(`${width}px: no sideways scroll, and every tab label reads in full`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1024 });
      for (const path of ["/", "/bible/john/1", "/saints"]) {
        await page.goto(path);
        const nav = page.getByRole("navigation", { name: "Primary" });
        await expect(nav).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, `${path} scrolls sideways at ${width}px`).toBeLessThanOrEqual(1);
        // The tab bar fits its labels by stepping the row's size down
        // (lib/ui/tabLabelFit.ts). In English every label must fit whole.
        const cut = await nav.evaluate((el) =>
          [...el.querySelectorAll<HTMLElement>("[data-tab-label]")]
            .filter((label) => label.scrollWidth > label.clientWidth + 1)
            .map((label) => label.textContent),
        );
        expect(cut, `${path} truncates tab labels at ${width}px`).toEqual([]);
      }
    });
  }
});
