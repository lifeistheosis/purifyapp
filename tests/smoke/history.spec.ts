import { test, expect } from "@playwright/test";
import { expectNoA11yViolations } from "./_axe";

/**
 * Orthodox History since 2.2 (N16): eleven ages, each a page of its events, and every event's account. The doors are
 * plain links, so a tap that lands before the page is awake opens the same page.
 */
test("the front: eleven ages in the order of time, and today", async ({ page }) => {
  await page.goto("/history");
  await expect(page.locator("h1")).toHaveText("Orthodox History");
  const ages = page.locator("ol.history-ages > li");
  await expect(ages).toHaveCount(12);
  await expect(ages.first()).toContainText("33\u2013100");
  await expect(ages.first()).toContainText("Apostolic age");
  await expect(ages.last().locator("a").first()).toHaveAttribute("href", "/start/first-liturgy");
  await expect(page.locator("text=/Application error/i")).toHaveCount(0);
  await expectNoA11yViolations(page);
});

test("an age opens its events, one opens its account, and Back is the age again", async ({ page }) => {
  await page.goto("/history");
  await page.locator("ol.history-ages a[href='/history/ages/imperial-conciliar']").click();
  await expect(page).toHaveURL(/\/history\/ages\/imperial-conciliar/);
  await expect(page.locator("h1")).toHaveText("Imperial and conciliar Church");
  await expectNoA11yViolations(page);
  await page.locator(".history-age-events a[href='/history/first-council-of-nicaea']").click();
  await expect(page).toHaveURL(/\/history\/first-council-of-nicaea/);
  await expect(page.locator("h1")).toContainText(/Nicaea/);
  await page.goBack();
  await expect(page).toHaveURL(/\/history\/ages\/imperial-conciliar/);
  await expect(page.locator(".history-age-events a[href='/history/first-council-of-nicaea']")).toBeVisible();
});

test("the history reads on: an age's page leads to the next, and an event's to the next event", async ({ page }) => {
  await page.goto("/history/ages/apostolic");
  await page.locator("nav.history-later a").click();
  await expect(page).toHaveURL(/\/history\/ages\/persecution/);
  await page.goto("/history/pentecost");
  await page.locator(".history-foot nav a").last().click();
  await expect(page).toHaveURL(/\/history\/neronian-persecution/);
});

test("the addresses the one long timeline wrote open the same age and the same event", async ({ page }) => {
  for (const [old, now] of [
    ["/history?era=ottoman", /\/history\/ages\/ottoman/],
    ["/history?e=great-schism-1054", /\/history\/great-schism-1054/],
    ["/history?era=global-missions", /\/history\/alaska-mission/],
  ] as const) {
    await page.goto(old);
    await expect(page, old).toHaveURL(now);
    await expect(page.locator("h1"), old).toHaveCount(1);
  }
});

test("an event's page: four parts, how sure we are, its sources, and JSON-LD", async ({ page }) => {
  await page.goto("/history/great-schism-1054");
  await expect(page.locator("h1")).toContainText(/1054/);
  for (const part of [/what happened/i, /why it matters/i, /the people/i, /sources/i]) {
    await expect(page.getByRole("region", { name: part })).toHaveCount(1);
  }
  await expect(page.getByRole("region", { name: /sources/i }).locator("li").first()).toBeVisible();
  await expect(page.locator("body")).toContainText(/Historically attested/i);
  const jsonLd = await page.locator("script[type='application/ld+json']").textContent();
  expect(jsonLd).toContain('"@type":"Article"');
  await expectNoA11yViolations(page);
});

test("the lines of the twelve Churches are not on the website before his priest has read them", async ({ page, request }) => {
  // The day they open (lib/history/linesOpen.ts) this test becomes theirs.
  for (const address of ["/history/apostolic-succession/russia", "/history/apostolic-succession/constantinople/jeremias-ii", "/history/apostolic-succession/russia/man?who=nikon", "/history-data/russia.json"]) {
    expect((await request.get(address)).status(), address).toBe(404);
  }
  await page.goto("/history");
  await expect(page.locator("a[href='/history/apostolic-succession']")).toHaveCount(1);
  await expect(page.locator(".line-front")).toHaveCount(0);
  await page.goto("/history/apostolic-succession");
  await expect(page.locator("h1")).toHaveText("From Bartholomew back to Christ");
});
