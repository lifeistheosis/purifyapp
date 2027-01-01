// A word's card with its plain meaning first (N60), opened as a reader opens it, in an export made with the patch:
//   READER_OUT=<the export> node plain-meaning.mjs <folder for the pictures> [names]
// For each place: what the card says in English, line by line, and whether that is what it should say.
import fs from "node:fs";
import path from "node:path";
import { browser, bring, files, hold, inBible, phone, shot, tap } from "../phone.mjs";
import { checkMock, EVERY, printMockCheck } from "../../../../../scripts/mock-check.mjs";

const to = path.resolve(process.argv[2] ?? "."); fs.mkdirSync(to, { recursive: true });
const only = process.argv[3]?.split(",");
const WEB = /World English/, LIGHT = { "purify.reader.theme": "parchment" }, GREEK = { "purify:interlinear": "1" };
// name: the chapter, the verse (its place on a downloaded page), the word, the plain line, or null where Strong's stands alone.
const PLACES = {
  dwelt: ["/bible/john/1/", 14, "dwelt", "I dwell as in a tent, encamp"],
  "dwelt-light": ["/bible/john/1/", 14, "dwelt", "I dwell as in a tent, encamp", { set: LIGHT }],
  "dwelt-arabic": ["/bible/john/1/", 14, "dwelt", "I dwell as in a tent, encamp", { l: "ar" }],
  "the-word": ["/bible/john/1/", 1, "Word", null],
  god: ["/bible/john/1/", 1, "God", null],
  spirit: ["/bible/romans/8/", 16, "Spirit", null],
  form: ["/bible/philippians/2/", 6, "form", null],
  favoured: ["/bible/luke/1/", 28, "favoured", null],
  upon: ["/bible/luke/1/", 35, "come", null],
  cried: ["/bible/luke/23/", 46, "cried", null],
  retain: ["/bible/john/20/", 23, "retain", null],
  revealed: ["/bible/luke/2/", 26, "revealed", null],
  devised: ["/bible/2-peter/1/", 16, "devised", null],
  love: ["/bible/john/3/", 16, "loved", "I love"],
  beginning: ["/bible/genesis/1/", 1, "beginning", "ruler, beginning", { reach: 0.3 }],
  "repentance-web": ["/bible/romans/2/", 4, "repentance", "repentance, a change of mind", { bible: WEB }],
  "repentance-web-greek": ["/bible/romans/2/", 4, "repentance", "repentance, a change of mind", { bible: WEB, set: GREEK }],
  "spirit-web": ["/bible/romans/8/", 16, "Spirit", null, { bible: WEB }],
  // Strong's whole entry is the same words: said once.
  once: ["/bible/matthew/6/", 24, "two", null, { once: "two" }],
};
// The sheet on a phone, and the card beside the word on a tablet.
const CARD = "[data-word-sheet], body > [role=dialog].shadow-pop";
const SIZES = [[390, 844], [800, 1280], [1032, 1366]];
// The card beside the word closes as the page scrolls, and putting a look on scrolls it: it is kept open while it is measured, on every palette and look.
const keepOpen = () => window.addEventListener("scroll", (e) => { if (window.__measured) e.stopImmediatePropagation(); }, { capture: true });
let wrong = 0;
for (const [name, [address, verse, word, plain, { bible, once, reach = 0.65, ...o } = {}]] of Object.entries(PLACES)) {
  if (only && !only.includes(name)) continue;
  for (const [w, h] of [[434, 964], ...(["dwelt", "dwelt-light", "dwelt-arabic"].includes(name) ? SIZES : [])]) {
    const mine = w === 434;
    const p = await phone(address, { ready: "#v1", w, h, scale: mine ? 2.8125 : 1, ...o, init: bible ? files : keepOpen });
    try {
      let held = `#v${verse}`;
      if (bible) { await inBible(p, bible); held = `[data-downloaded-verse] >> nth=${verse - 1}`; }
      await bring(p, held, 430);
      await hold(p, held, { dx: 0.3, dy: bible ? 0.3 : reach });
      await p.page.waitForSelector("[data-verse-focus] [data-word-opens]", { timeout: 8000 });
      const i = await p.page.evaluate((word) => [...document.querySelectorAll("[data-verse-focus] [data-word-idx]")].findLastIndex((e) => e.textContent.replace(/[^\p{L}-]/gu, "") === word && e.hasAttribute("data-word-opens")), word);
      if (i < 0) throw new Error(`"${word}" does not open, and these do: ${await p.page.evaluate(() => [...document.querySelectorAll("[data-verse-focus] [data-word-opens]")].map((e) => e.textContent.trim()).join(" "))}`);
      await tap(p, p.page.locator("[data-verse-focus] [data-word-idx]").nth(i), { after: 1400 });
      const lines = await p.page.evaluate((card) => [...document.querySelectorAll(card.split(", ").map((c) => `${c} p[lang=en]`).join(", "))].map((e) => e.textContent.trim()), CARD);
      const good = once ? lines.length === 1 && lines[0].includes(once) : plain === null ? lines.length === 1 : lines.length === 2 && lines[0] === plain;
      if (!good || p.errors.length) wrong++;
      console.log(`${good ? "✓" : "✗"} ${name} ${w}: ${lines.map((l) => `"${l.slice(0, 90)}"`).join(" / ")}${p.errors.length ? `  ERRORS ${p.errors[0]}` : ""}`);
      await shot(p, path.join(to, `plain-${name}${mine ? "" : `-${w}`}.jpg`));
      await p.page.evaluate(() => { window.__measured = true; });
      if (!mine && !printMockCheck(await checkMock(p.page, CARD, { palettes: EVERY, pixels: true }), `${name} ${w}, ${EVERY.length} palettes and looks`)) wrong++;
    } catch (e) { wrong++; console.log(`✗ ${name} ${w}: ${String(e).slice(0, 300)}`); await shot(p, path.join(to, `plain-${name}-${w}-lost.jpg`)); }
    await p.ctx.close();
  }
}
console.log(wrong ? `${wrong} WRONG` : "all as they should be");
await browser.close();
process.exit(wrong ? 1 : 0);
