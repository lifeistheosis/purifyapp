// The four stills of a day's page (note 44), from a dev server that runs the held patch.
//
//   node docs/plans/v2.1/day-pages/pictures.mjs <port> <outDir>
import { createRequire } from "node:module";

import { open } from "../suggestions/notes/shoot.mjs";

const { chromium } = createRequire(new URL("../../../../package.json", import.meta.url))("playwright");
const [port, out] = process.argv.slice(2);
const STILLS = [
  { name: "january-7", path: "/calendar/january-7" },
  { name: "january-7-new", path: "/calendar/january-7", style: "new" },
  { name: "january-7-below", path: "/calendar/january-7", style: "new", from: "Fasting" },
  { name: "march-4", path: "/calendar/march-4" },
];
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
for (const { name, path, style, from } of STILLS) {
  const { ctx, page } = await open(browser, port, { kind: "phone", path, day: "2026-12-26", time: "09:20" });
  if (style) await page.getByRole("button", { name: /New calendar/ }).tap();
  if (from) {
    // The heading just under the top bar.
    await page.evaluate((words) => {
      const heading = [...document.querySelectorAll("[data-day-page] [role=heading]")].find((h) => h.offsetParent && h.textContent === words);
      scrollTo(0, heading.getBoundingClientRect().top + scrollY - 57 - 16);
    }, from);
  }
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${out}/${name}.png` });
  console.log(name);
  await ctx.close();
}
await browser.close();
