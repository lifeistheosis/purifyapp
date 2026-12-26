// Note 54's pictures and its two hand checks, from a running website (`npx next dev -p 3101` in a copy).
//
//   node draw.mjs <copy> <port> sets <out.png> [width]     the sets, as one phone screen
//   node draw.mjs <copy> <port> profiles <folder>          the six open profiles, each piece at its best moment
//   node draw.mjs <copy> <port> frames <folder>            the four frames, large
//   node draw.mjs <copy> <port> film <effect> <folder>     one effect in motion, at four moments
//   node draw.mjs <copy> <port> tap                        the season's logic, tapped, and what a save sends
//
// <copy> is a git worktree with its own node_modules and held.patch. For today's pictures it holds only the patch's
// app/draft/pieces/page.tsx. MOVE=1 takes the sets and the profiles in motion, LIGHT=1 the sets in Light, LOCALE=ar in
// Arabic. The reader is made up (Philip, in his
// own saint's icon), every call is answered in the page, and nothing leaves this machine.
import { createRequire } from "node:module";
import path from "node:path";
import { open } from "../shoot.mjs";

const [copy, port, what, a, b] = process.argv.slice(2);
const require = createRequire(path.join(copy, "package.json"));
const { chromium } = require("playwright");
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
const own = (still) => ({
  newContext: async (o) => {
    const c = await browser.newContext({ ...o, reducedMotion: still ? "reduce" : "no-preference" });
    await c.addInitScript((light) => {
      localStorage.setItem("purify.motion.notice", "1");
      if (light) localStorage.setItem("purify.reader.theme", "parchment");
    }, Boolean(process.env.LIGHT));
    if (process.env.LOCALE) await c.addCookies([{ name: "purify_locale", value: process.env.LOCALE, url: `http://localhost:${port}` }]);
    return c;
  },
});
const go = async (query, still = !process.env.MOVE, over = {}, kind = "app") => {
  const { page } = await open(own(still), port, { kind, path: `/draft/pieces?${query}`, day: "2026-12-26", time: "09:20" }, over);
  await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  return page;
};
const PAIRS = [
  ["eggs-and-candles", "frame=pascha-eggs&fx=paschal-embers"],
  ["star-and-snow", "frame=nativity-star&fx=snowfall"],
  ["dove-and-river", "frame=theophany-dove&fx=theophany-drops"],
  ["lilies-and-incense", "frame=dormition-lilies&fx=incense"],
  ["gold-dust", "fx=gold-dust"],
  ["candlelight", "fx=candlelight"],
];

if (what === "sets") {
  const w = Number(b ?? 390);
  const page = await go("s=editor&frame=nativity-star&fx=gold-dust", undefined, { viewport: { width: w, height: Math.round((w * 844) / 390) } }, process.env.LOCALE ? "phone" : "app");
  const set = page.locator("[role=group]").filter({ has: page.locator("[data-piece]") }).first();
  await set.waitFor({ timeout: 40000 });
  // The tiles start right under the bar, so all ten stand on one screen.
  await set.evaluate((el) => scrollTo(0, el.getBoundingClientRect().top + scrollY - 80));
  await page.waitForTimeout(3000);
  await page.screenshot({ path: a });
}

if (what === "profiles") {
  await Promise.all(PAIRS.map(async ([name, q]) => {
    const page = await go(`s=viewer&${q}`, undefined, {}, "phone");
    await page.locator("[data-profile-card]").first().waitFor({ timeout: 40000 });
    // Whole: the verse has come, and the patron's icon.
    await page.getByText("And the light shineth").first().waitFor({ timeout: 40000 });
    await page.locator("[data-profile-card] img[src*='apostle-philip'], [data-profile-card] img[srcset*='apostle-philip']").first().waitFor({ timeout: 20000 });
    await page.waitForTimeout(Number(process.env.WAIT ?? 1600));
    await page.screenshot({ path: `${a}/${name}.png` });
  }));
}

if (what === "frames") {
  await Promise.all(["pascha-eggs", "nativity-star", "theophany-dove", "dormition-lilies"].map(async (id) => {
    const page = await go(`s=face&frame=${id}&size=200`, true, { viewport: { width: 330, height: 330 }, deviceScaleFactor: 3 }, "phone");
    await page.locator("[data-face]").waitFor({ timeout: 40000 });
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${a}/${id}.png` });
  }));
}

if (what === "film") {
  const page = await go(`s=card&fx=${a}&frame=nativity-star`, false);
  await page.locator("[data-card]").waitFor({ timeout: 40000 });
  for (const s of [0.4, 3, 7, 13]) {
    await page.evaluate((ms) => document.getAnimations().forEach((x) => { x.pause(); x.currentTime = ms; }), s * 1000);
    await page.waitForTimeout(150);
    await page.screenshot({ path: `${b}/${a}-${s}.png` });
  }
}

if (what === "tap") {
  const page = await go("s=editor", false);
  await page.locator("[data-piece]").first().waitFor({ timeout: 40000 });
  const sent = [];
  await page.exposeFunction("sentToServer", (x) => sent.push(x));
  await page.evaluate(() => {
    const f = window.fetch;
    window.fetch = (i, o) => {
      if (/api\/profile\/me/.test(String(i.url ?? i)) && o?.method && o.method !== "GET") window.sentToServer(String(o.body));
      return f(i, o);
    };
  });
  const say = async (label) => console.log(label.padEnd(40), await page.evaluate(() => {
    const bar = document.querySelector("[data-foot-bar][role=region]");
    const on = [...document.querySelectorAll("[data-piece]")].filter((e) => e.getAttribute("aria-checked") === "true" || e.getAttribute("aria-pressed") === "true").slice(0, 2);
    return JSON.stringify({ bar: bar?.querySelector("[role=status]")?.textContent ?? null, buttons: [...(bar?.querySelectorAll("button") ?? [])].map((x) => x.textContent), on: on.map((e) => e.querySelector("[data-piece-name]").textContent) });
  }));
  const tap = async (name) => { await page.locator("[data-piece]").filter({ has: page.locator("[data-piece-name]", { hasText: new RegExp(`^${name}$`) }) }).first().click(); await page.waitForTimeout(500); };
  await say("at first");
  await tap("Theophany dove"); await say("the dove, before its season");
  await tap("Theophany dove"); await say("tapped again");
  await tap("Theophany dove"); await tap("Nativity star"); await say("the star, which is in season");
  await page.getByRole("button", { name: "Save", exact: true }).click(); await page.waitForTimeout(3300); await say("saved");
  console.log("sent:", sent.join(" | "));
}
await browser.close();
