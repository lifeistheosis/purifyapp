// The stills of "The Pope", side by side (note 22), from a dev server that runs the held patch.
//
//   node docs/plans/v2.1/side-by-side/pictures.mjs <port> <outDir> [name ...]
import { createRequire } from "node:module";

import { open } from "../suggestions/notes/shoot.mjs";

const { chromium } = createRequire(new URL("../../../../package.json", import.meta.url))("playwright");
const [port, out, ...only] = process.argv.slice(2);
const path = "/orthodox-and-catholic/the-pope";
// from: the heading that stands just under the top bar; foot: the page's own end.
const STILLS = [
  { name: "phone", kind: "phone" },
  { name: "phone-rock", kind: "phone", from: "On what rock" },
  { name: "phone-last-word", kind: "phone", from: "Who has the last" },
  { name: "phone-foot", kind: "phone", foot: true },
  { name: "computer", kind: "desk" },
  { name: "computer-below", kind: "desk", from: "Does the Church" },
];
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
for (const { name, kind, from, foot } of STILLS.filter((s) => !only.length || only.includes(s.name))) {
  const { ctx, page } = await open(browser, port, { kind, path, day: "2026-12-26", time: "09:20" });
  if (from || foot) {
    // Under the phone's top bar (57), or the computer's (64), with a little air; the foot stands at the bottom.
    await page.evaluate(
      ({ from, foot, bar }) => {
        const page = document.querySelector("[data-side-by-side]");
        const top = foot ? page.getBoundingClientRect().bottom + scrollY - innerHeight : [...page.querySelectorAll("h2")].find((h) => h.textContent.startsWith(from)).getBoundingClientRect().top + scrollY - bar - 20;
        scrollTo(0, top);
      },
      { from, foot, bar: kind === "phone" ? 57 : 64 },
    );
    await page.waitForTimeout(1200);
    await page.evaluate(() => Promise.all([...document.images].filter((i) => i.getBoundingClientRect().top < innerHeight && i.getBoundingClientRect().bottom > 0).map((i) => i.decode().catch(() => {}))));
  }
  await page.screenshot({ path: `${out}/${name}.png` });
  console.log(name);
  await ctx.close();
}
await browser.close();
