// The verse's card where the patch touches it: the King James and the World English Bible, dark and light, and in Arabic.
//   READER_OUT=<an export made with the patch> node card.mjs <folder for the pictures>
// It says, for each, how many words wear the line, opens the first and the last of them, and taps one that wears none.
import path from "node:path";
import { phone, hold, tap, shot, bring, files, inBible, browser } from "../phone.mjs";
const to = path.resolve(process.argv[2] ?? ".");

async function look(name, { address = "/bible/john/1/", verse = "#v14", word = 5, bible, ...o }) {
  const p = await phone(address, { scale: 1.5, ready: "#v1", ...o, init: bible ? files : undefined });
  let held = `${verse} [data-word-idx='${word}']`;
  if (bible) { await inBible(p, bible); held = "[data-downloaded-verse] >> nth=13"; }
  await bring(p, held, 430);
  await hold(p, held); await p.page.waitForTimeout(500);
  await shot(p, path.join(to, `card-${name}.jpg`));
  const is = await p.page.evaluate(() => { const w = [...document.querySelectorAll("[data-verse-focus] [data-word-idx]")]; const line = (e) => getComputedStyle(e).textDecorationLine.includes("underline"); return { says: document.querySelector("[data-verse-focus] article p")?.textContent, all: w.length, open: w.filter((e) => e.hasAttribute("data-word-opens")).length, lined: w.filter(line).length, wrong: w.filter((e) => line(e) !== e.hasAttribute("data-word-opens")).length, quiet: w.findIndex((e) => !e.hasAttribute("data-word-opens")), last: w.findLastIndex((e) => e.hasAttribute("data-word-opens")) }; });
  const card = () => p.page.evaluate(() => document.querySelector("[data-word-sheet]")?.getAttribute("aria-label") ?? "nothing");
  let quiet = "none quiet";
  if (is.quiet >= 0) { await tap(p, `[data-verse-focus] [data-word-idx='${is.quiet}']`, { after: 600 }); quiet = `${await card()}, the card ${(await p.page.locator("[data-verse-focus]").count()) ? "stays" : "WENT"}`; }
  if (is.last >= 0) { await tap(p, `[data-verse-focus] [data-word-idx='${is.last}']`, { after: 1000 }); await shot(p, path.join(to, `card-${name}-word.jpg`)); }
  console.log(`${name}: ${is.says}; ${is.all} words, ${is.open} open, ${is.lined} lined, ${is.wrong} wrong; a quiet word opens ${quiet}; the last opens ${await card()}; errors ${p.errors.length}${p.errors.length ? ` (${p.errors[0].slice(0, 120)})` : ""}`);
  await p.ctx.close();
}
const only = process.argv[3]?.split(",");
const all = {
  "kjv-dark": {}, "kjv-light": { set: { "purify.reader.theme": "parchment" } }, arabic: { l: "ar" }, "old-testament": { address: "/bible/genesis/1/", verse: "#v2" },
  "web-dark": { bible: /World English/, set: { "purify:interlinear": "1" } }, "web-light": { bible: /World English/, set: { "purify:interlinear": "1", "purify.reader.theme": "parchment" } }, "web-plain": { bible: /World English/ },
};
for (const [name, o] of Object.entries(all)) if (!only || only.includes(name)) { try { await look(name, o); } catch (e) { console.log(`${name}: ${String(e).slice(0, 400)}`); process.exitCode = 1; } }
await browser.close();
