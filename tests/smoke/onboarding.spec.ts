import { test, expect, type Page } from "@playwright/test";

/**
 * The welcome questions on the website's front page, on a computer. A new
 * visitor sees the page first, and the welcome comes up when they tap "Open
 * Purify" (2.1, lib/onboarding/openPurify.ts); passed by or finished, it does
 * not come back, and the button is a plain way in.
 *
 * Each test runs in a fresh Playwright context, so localStorage starts empty:
 * that IS the new visitor, no clearing needed. Note: an `addInitScript` runs
 * on every navigation including reload, so it only ever seeds a key, never
 * clears one (clearing on reload would wipe the very persistence asserted).
 * The mobile website never shows it on the front page, and the apps show it on
 * their own home (lib/onboarding/__tests__/openPurify.test.ts holds both).
 */

const WELCOME = /A quiet place to pray/i;
const openPurify = (page: Page) => page.getByRole("link", { name: /^Open Purify$/ }).first();

test("a new visitor sees the front page until they open Purify", async ({ page }) => {
  await page.goto("/");
  await expect(openPurify(page)).toBeVisible();
  // Twice as long as it used to take to come up by itself.
  await page.waitForTimeout(5000);
  await expect(page.getByText(WELCOME)).toHaveCount(0);
  await openPurify(page).click();
  await expect(page.getByText(WELCOME)).toBeVisible();
  await expect(page).toHaveURL("/");
});

test("skipping the questions opens Purify, and they do not come back", async ({ page }) => {
  await page.goto("/");
  // Tapped before the page is awake it is a plain link, and the questions come by themselves on Today. Either way a skip
  // ends there.
  await openPurify(page).click();
  await page.getByRole("button", { name: /^Skip$/ }).click();
  await expect(page).toHaveURL("/prayers/today");

  // The onboarded flag is in localStorage, which survives a new page load
  // within the same context.
  await page.goto("/");
  await openPurify(page).click();
  await expect(page).toHaveURL("/prayers/today");
  await expect(page.getByText(WELCOME)).toHaveCount(0);
});
