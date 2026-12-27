// Note 54's stills, from a running website (`npx next dev -p 3101` in a copy that holds held.patch).
//
//   node stills.mjs <port> <folder> <name>=<query>[@WxH[xDPR]] ...
//
//   "crown=s=viewer&fx=paschal-embers@390x844x2"   the picture on his page (780 by 1688)
//   s=viewer, card (the shared page), editor, try, face; what each takes stands in app/draft/pieces/page.tsx
//   LOOK=parchment (Light), LOCALE=ar, KIND=app, MOVE=1 (in motion), TAP="Profile effect" (a switch pressed first),
//   AT="Paschal light" (the editor moved to that plate), CSS=<file> (rules tried before they are written)
//
// The reader is made up, every call is answered in the page, and nothing leaves this machine. Less motion is asked for,
// so each piece stands at its best.
import fs from "node:fs";
import { createRequire } from "node:module";

import { open } from "../shoot.mjs";

const require = createRequire(new URL("../../../../../../package.json", import.meta.url));
const { chromium } = require("playwright");
const [port, out, ...specs] = process.argv.slice(2);
const { MOVE, LOOK, LOCALE, KIND = "phone", TAP, AT, CSS } = process.env;
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
const own = {
  newContext: async (o) => {
    const c = await browser.newContext({ ...o, reducedMotion: MOVE ? "no-preference" : "reduce" });
    await c.addInitScript((look) => {
      localStorage.setItem("purify.motion.notice", "1");
      if (look) localStorage.setItem("purify.reader.theme", look);
    }, LOOK ?? "");
    if (LOCALE) await c.addCookies([{ name: "purify_locale", value: LOCALE, url: `http://localhost:${port}` }]);
    return c;
  },
};
/** What says that a place is whole. */
const READY = { viewer: "[data-profile-card]", card: "[data-card] h2", editor: "[data-piece]", try: "[data-piece]", face: "[data-face]" };

let last = Promise.resolve();
for (let i = 0; i < specs.length; i += 4) {
  await Promise.all(specs.slice(i, i + 4).map(async (spec) => {
    const [, name, query, w = 390, h = 844, dpr = 2] = /^([^=]+)=(.+?)(?:@(\d+)x(\d+)(?:x([\d.]+))?)?$/.exec(spec);
    const { page, ctx } = await open(own, port, { kind: KIND, path: `/draft/pieces?${query}`, day: "2026-12-26", time: "09:20" }, { viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr });
    const place = /s=([a-z]+)/.exec(query)?.[1] ?? "editor";
    await page.locator(READY[place]).first().waitFor({ timeout: 60_000 });
    if (place === "viewer" && !/bare=1/.test(query)) await page.getByText("And the light shineth").first().waitFor({ timeout: 40_000 });
    if (TAP) await page.getByText(TAP, { exact: true }).first().click();
    if (AT) await page.evaluate((what) => {
      const plate = [...document.querySelectorAll("[data-piece-name]")].find((e) => e.textContent.replace(/\u00ad/g, "") === what);
      scrollTo(0, plate.getBoundingClientRect().top + scrollY - 260);
    }, AT);
    if (CSS) await page.addStyleTag({ content: fs.readFileSync(CSS, "utf8") });
    await page.waitForTimeout(1600);
    // One picture at a time, whoever is ready first.
    last = last.then(() => page.screenshot({ path: `${out}/${name}.png` }));
    await last;
    await ctx.close();
  }));
}
await browser.close();
console.log(`${specs.length} in ${out}`);
