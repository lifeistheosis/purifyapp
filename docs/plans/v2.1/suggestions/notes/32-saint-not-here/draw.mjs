// The screens of note 32, as a made-up reader meets them in the app, from a server that holds notes 31 and 32.
//
//   node docs/plans/v2.1/suggestions/notes/32-saint-not-here/draw.mjs <port> <outDir> <prefix> [step ...]
//
// steps  profile, list, search, found (others by that name), end (the list's last row), write, kept, reopened
// W, H   the screen, 390 by 844 when not said · KIND=app|phone|desk · MODE=parchment · LANG_TO=ar
//        KEYS=1   the phone's keyboard is up: the page is given the room it leaves, and a plain one is drawn under it
//        CHECK=1  checkMock with pixels on each step instead of a picture
//        TYPED    what the reader types ("St. Kyranna", a saint the library does not have)
import { createRequire } from "node:module";

import { checkMock, printMockCheck } from "../../../../../../scripts/mock-check.mjs";
import { PROFILE } from "../reader.mjs";
import { open } from "../shoot.mjs";
import { keyboard, KEYS_HIGH } from "./keyboard.mjs";

process.env.READER ||= "new";
const require = createRequire(new URL("../../../../../../package.json", import.meta.url));
const { chromium } = require("playwright");
const sharp = require("sharp");
const [port, out, prefix, ...only] = process.argv.slice(2);
const { W = "390", H = "844", KIND = "app", TYPED = "St. Kyranna", OWN = "", KEYS, CHECK, LANG_TO } = process.env;
const wide = Number(W);
const high = Number(H) - (KEYS ? KEYS_HIGH : 0);

/** A made-up reader on the day they fill in their profile: a picture, a Church, and no patron saint yet. */
const list = await (await fetch(`http://localhost:${port}/api/saints/patrons`)).text();
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
const fresh = browser.newContext.bind(browser);
let kept = OWN || null;
browser.newContext = async (o) => {
  const ctx = await fresh(o);
  const json = (r, body) => r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" }, body: typeof body === "string" ? body : JSON.stringify(body) });
  await ctx.route("**/api/saints/patrons*", (r) => json(r, list));
  // The palette and the language as the app keeps them: set on the page alone, the app puts its own back.
  await ctx.addInitScript(
    ([lang, mode]) => {
      localStorage.setItem("purify:church", "oca");
      if (mode) localStorage.setItem("purify.reader.theme", mode);
      if (lang) localStorage.setItem("CapacitorStorage.purify_locale", lang);
    },
    [LANG_TO, process.env.MODE],
  );
  if (LANG_TO) await ctx.addCookies([{ name: "purify_locale", value: LANG_TO, url: `http://localhost:${port}` }]);
  return ctx;
};
const { ctx, page } = await open(browser, port, { kind: KIND, path: "/account/profile", day: "2027-01-29", time: "09:20" }, { viewport: { width: wide, height: high }, ...(CHECK ? { deviceScaleFactor: 1 } : {}) });
page.setDefaultTimeout(6000);
// After the reader's own answers (shoot.mjs), so that these are asked first.
const card = { ...PROFILE, handle: null, name: "Kyra", status: null, patronSaint: null, favoriteVerse: null, badges: [], allBadges: [], nextNameDay: null };
const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
await ctx.route("**/api/profile/me*", (r) => r.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify({ state: "ok", ok: true, profile: card }) }));
await ctx.route("**/api/profile/patron-saint*", async (r) => {
  if (r.request().method() === "PUT") kept = r.request().postDataJSON().own ?? null;
  await r.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify({ slug: null, own: kept }) });
});
await page.reload({ waitUntil: "load" });
await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
await page.waitForTimeout(1500);

const wanted = (name) => !only.length || only.includes(name);
let failed = 0;
async function shot(name, selector) {
  if (!wanted(name)) return;
  await page.waitForTimeout(450);
  if (CHECK) {
    const ok = printMockCheck(await checkMock(page, selector, { pixels: true }), `${name} at ${wide}`);
    console.log(`== ${name} at ${wide}: ${ok ? "PASS" : "FAIL"}`);
    if (!ok) failed++;
    return;
  }
  const file = `${out}/${prefix}-${name}.png`;
  const app = await page.screenshot({ caret: "initial" });
  if (!KEYS) await sharp(app).toFile(file);
  else {
    const scale = KIND === "desk" ? 2 : 2;
    await sharp({ create: { width: wide * scale, height: Number(H) * scale, channels: 3, background: "#1b1c1f" } })
      .composite([{ input: app, left: 0, top: 0 }, { input: await keyboard(browser, wide), left: 0, top: high * scale }])
      .png()
      .toFile(file);
  }
  console.log(`${prefix}-${name}`);
}
const SHEET = "[role=dialog]";
const field = page.locator('[role=dialog] input[type="search"]');
const step = async (name, go, selector = SHEET) => {
  await go();
  await shot(name, selector);
};
try {
  await shot("profile", "main");
  await page.locator("[data-patron-choose]:visible").first().click();
  await page.waitForTimeout(800);
  await shot("list", SHEET);
  if (wanted("end"))
    await step("end", async () => {
      await page.evaluate(() => (document.querySelector("[data-patron-list]").parentElement.scrollTop = 1e6));
      await page.waitForTimeout(500);
    });
  if (wanted("found")) await step("found", () => field.fill("Timothy"));
  await step("search", () => field.fill(TYPED));
  const door = page.locator("[data-patron-not-here]");
  if (await door.count()) {
    await step("write", () => door.click());
    if (wanted("kept") || wanted("reopened")) {
      await page.locator("[data-patron-writing] button[type=submit]").click();
      await page.waitForTimeout(1200);
      await page.evaluate(() => document.activeElement?.blur());
      await shot("kept", "main");
      if (wanted("reopened")) {
        await page.locator("[data-patron-choose]:visible").first().click();
        await page.waitForTimeout(800);
        await shot("reopened", SHEET);
      }
    }
  }
} catch (e) {
  console.log(String(e).split("\n").slice(0, 6).join("\n"));
  await page.screenshot({ path: `${out}/${prefix}-stopped.png` });
  failed++;
}
await browser.close();
process.exitCode = failed ? 1 : 0;
