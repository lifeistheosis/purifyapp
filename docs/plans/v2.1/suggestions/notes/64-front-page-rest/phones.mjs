// The two screens of the app in the front page's phones, photographed from the site's own code as the Android app sees it.
//   node docs/plans/v2.1/suggestions/notes/64-front-page-rest/phones.mjs <port> <outDir>     writes <name>.webp, for public/marketing/
import path from "node:path";
import { createRequire } from "node:module";
import { open, parse } from "../shoot.mjs";
const require = createRequire(new URL("../../../../../../package.json", import.meta.url));
const { chromium } = require("playwright");
const sharp = require("sharp");
const [port, out] = process.argv.slice(2);
const SCREENS = { "app-today.v3": "app:/@2027-01-18", "app-matthew.v1": "app:/bible/matthew/5@2027-01-18" };
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
// A reader past the first questions, so no card of the first days stands on Today.
browser.on?.("disconnected", () => {});
const newContext = browser.newContext.bind(browser);
browser.newContext = async (o) => {
  const c = await newContext(o);
  await c.addInitScript(() => {
    for (const k of ["purify:secondchance.done", "purify:plusintro", "purify:firststeps.dismissed"]) localStorage.setItem(k, "1");
    localStorage.setItem("purify:keep", "done");
  });
  return c;
};
await Promise.all(
  Object.entries(SCREENS).map(async ([name, spec]) => {
    const { ctx, page } = await open(browser, port, parse(`${name}=${spec}`));
    const shot = await page.screenshot();
    await ctx.close();
    await sharp(shot).webp({ quality: 82, effort: 6 }).toFile(path.join(out, `${name}.webp`));
    console.log(name, (await sharp(shot).metadata()).width);
  }),
);
await browser.close();
