// The welcome behind "Open Purify": who sees the front page first, what the tap brings, where each way out leads, and what
// is counted. Each way of coming is walked in a browser of its own.
//
//   node docs/plans/v2.1/suggestions/notes/15-front-page/welcome.mjs <port> [<folder for the pictures>]
//
// On a built website a step is counted once; the dev server runs every effect twice and counts it twice.
import { createRequire } from "node:module";

import { signIn } from "../reader.mjs";

const { chromium, devices } = createRequire(new URL("../../../../../../package.json", import.meta.url))("playwright");
const [port, pictures] = process.argv.slice(2);
const HOME = `http://localhost:${port}/`;
// A headless Chrome is taken for a machine and is not counted, so it goes by an ordinary one's name.
const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
let failed = 0;
const say = (ok, what) => {
  if (!ok) failed++;
  console.log(`${ok ? "pass" : "FAIL"}  ${what}`);
};
const dialog = (page) => page.locator('[role="dialog"][aria-modal="true"]');
const button = (page) => page.getByRole("link", { name: "Open Purify", exact: true }).first();
const comes = (page, ms = 8000) => dialog(page).waitFor({ timeout: ms }).then(() => true, () => false);
const says = async (page, words) => (await dialog(page).innerText()).includes(words);
const at = (page) => new URL(page.url()).pathname;
const picture = (page, name) => (pictures ? page.screenshot({ path: `${pictures}/${name}.png` }) : null);

async function visitor(name, walk, over = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, userAgent: CHROME, ...over });
  await ctx.addInitScript(() => Object.defineProperty(navigator, "webdriver", { get: () => false }));
  const page = await ctx.newPage();
  const counted = [];
  page.on("request", (r) => {
    if (!r.url().includes("/api/track/event")) return;
    const { name: event, props } = JSON.parse(r.postData() ?? "{}");
    if (/^onboarding/.test(event)) counted.push(`${event.slice(11)} ${props.step ?? props.at ?? props.question ?? ""}`.trim() + (props.route === "new" && props.platform === "web" ? "" : ` ${JSON.stringify(props)}`));
  });
  const go = async (wait = 2500) => {
    await page.goto(HOME, { waitUntil: "load", timeout: 90_000 });
    await page.waitForTimeout(wait);
  };
  try {
    await walk({ ctx, page, counted, go });
  } catch (e) {
    say(false, `${name}: ${String(e).split("\n")[0]}`);
  }
  await ctx.close();
}

await visitor("a new visitor who skips", async ({ page, counted, go }) => {
  await go(8000);
  say(!(await dialog(page).count()) && !counted.length, "new, on a computer: eight seconds on, nothing covers the page and nothing is counted");
  await picture(page, "1-front");
  await button(page).click();
  say(await comes(page, 3000), "the tap brings the welcome");
  await page.waitForTimeout(900);
  await picture(page, "2-welcome");
  say(at(page) === "/", "on the same address");
  say(await page.evaluate(() => document.activeElement?.getAttribute("role") === "dialog"), "the keyboard is in it");
  say(await page.evaluate(() => [...document.querySelectorAll(".mist-hero-mist > [data-layer], .front-turns > span")].every((e) => getComputedStyle(e).animationName === "none" || getComputedStyle(e).animationPlayState === "paused")), "the mist and the title stand still under it");
  await dialog(page).getByRole("button", { name: "Skip", exact: true }).click();
  await page.waitForURL("**/prayers/today", { timeout: 60_000 });
  say(true, "a skip leads to Today");
  await page.waitForTimeout(1500);
  console.log("      counted:", counted.join(", "));
  await go(6000);
  say(!(await dialog(page).count()), "back on the front page, nothing opens");
  await button(page).click();
  await page.waitForURL("**/prayers/today", { timeout: 60_000 });
  say(!(await dialog(page).count()), "and the button is a plain way in");
});

await visitor("a new visitor who answers", async ({ page, counted, go }) => {
  await go();
  await button(page).click();
  for (let i = 0; i < 20 && at(page) === "/"; i++) {
    await page.waitForTimeout(900);
    if (!(await dialog(page).count())) break;
    if (await says(page, "Setting up your space")) {
      await page.waitForURL((u) => u.pathname !== "/", { timeout: 60_000 }).catch(() => {});
      break;
    }
    const tap = async (name) => {
      const b = dialog(page).getByRole("button", { name }).first();
      if (!(await b.count()) || !(await b.isEnabled())) return false;
      await b.click();
      return true;
    };
    const picked = /Continue with \d/.test(await dialog(page).innerText());
    if ((await says(page, "What are you looking for?")) && !picked && (await tap(/Gospel/))) continue;
    if ((await tap(/^Begin$/)) || (await tap(/^(Continue without|Not now|Not yet)/)) || (await tap(/^Continue/)) || (await tap(/^Protestant/))) continue;
  }
  await page.waitForTimeout(1500);
  say(at(page) !== "/", `answered to the end, it leads to the first step (${at(page)})`);
  console.log("      counted:", counted.join(", "));
});

await visitor("a visitor who left halfway", async ({ page, go }) => {
  await go();
  await page.evaluate(() => localStorage.setItem("purify:onboarding.stage", "assessment"));
  await go(6000);
  say(!(await dialog(page).count()), "left halfway on an earlier visit: the page is seen first");
  await button(page).click();
  say((await comes(page, 3000)) && (await says(page, "Where are you coming from?")), "and the tap goes on where they left");
});

await visitor("a sign-in that leaves the page and comes back", async ({ ctx, page, go }) => {
  await go();
  await button(page).click();
  await comes(page, 3000);
  await page.waitForTimeout(700);
  await dialog(page).getByRole("button", { name: "Begin", exact: true }).click();
  await page.waitForTimeout(1200);
  await page.evaluate(() => localStorage.setItem("purify:onboarding.stage", "assessment"));
  await signIn(ctx, port, new Date().toISOString().slice(0, 10), "new");
  await go();
  say((await comes(page)) && (await says(page, "Where are you coming from?")), "back from a sign-in, in the same tab: it goes on by itself");
  await dialog(page).getByRole("button", { name: "Skip", exact: true }).click();
  await page.waitForURL("**/prayers/today", { timeout: 60_000 });
  say(true, "and its skip leads to Today");
});

await visitor("a reader who is signed in", async ({ ctx, page, go }) => {
  await signIn(ctx, port, new Date().toISOString().slice(0, 10));
  await go();
  say(await comes(page), "signed in and not asked yet: the questions come by themselves, as before");
  await page.waitForTimeout(900);
  await dialog(page).getByRole("button", { name: /^(Skip|Not now)$/ }).first().click();
  await page.waitForTimeout(3500);
  say(at(page) === "/" && !(await dialog(page).count()), "and a skip leaves them where they are, as before");
});

await visitor("a click that is the link's own", async ({ ctx, page, go }) => {
  await go();
  const [tab] = await Promise.all([ctx.waitForEvent("page"), button(page).click({ modifiers: ["Control"] })]);
  await tab.waitForURL("**/prayers/today", { timeout: 60_000 });
  say(!(await dialog(page).count()), "with Control held: Today in a new tab, and the page stays");
  await page.getByRole("link", { name: "Open Purify", exact: true }).last().focus();
  await page.keyboard.press("Enter");
  say(await comes(page, 3000), "the button at the page's foot, by the keyboard: the welcome");
});

const device = (name) => ({ ...devices[name], defaultBrowserType: undefined });
await visitor("a phone", async ({ page, go }) => {
  await go(6500);
  say(!(await dialog(page).count()) && !(await button(page).isVisible()), "a phone: nothing opens, and its button is the store's, as before");
}, device("Pixel 7"));

await visitor("a tablet", async ({ page, go }) => {
  await go(6500);
  say(!(await dialog(page).count()), "a tablet: nothing opens");
  await button(page).tap();
  say((await comes(page, 5000)) && (await says(page, "Purify is better in the app")), "its button asks for the app first, as before");
  await dialog(page).getByRole("button", { name: "I'm just looking around" }).tap();
  await page.waitForURL("**/prayers/today", { timeout: 60_000 });
  await page.waitForTimeout(2500);
  say(!(await dialog(page).count()), "and leads to Today with no questions");
}, device("iPad (gen 7) landscape"));

await browser.close();
console.log(failed ? `${failed} failed` : "all pass");
process.exit(failed ? 1 : 0);
