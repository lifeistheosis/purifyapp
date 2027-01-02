// The Florilegium's screens (update notes, N12), each opened on the phones' own export as a reader opens it, held to
// checkMock on every palette the app has, in Arabic's direction, with the words that stand on a picture read from its
// pixels, and photographed.
//
//   npm run build:android          (writes out/)
//   node scripts/mock-florilegium.mjs [folder] [--wide=390,800,1032] [--only=word]
//
// What it draws with: real verses, word for word from data/bible, and a line of a Father from the app's own library with its
// author and work (data/plans/sayings.json). Nothing is invented. Using the page, and not only looking at it:
// scripts/florilegium-walk.mjs. A reader whose Plus has lapsed: lib/florilegium/__tests__/lapsedReadOnly.test.ts, since a
// build made here carries no purchase key and lets every reader in.
import fs from "node:fs";
import path from "node:path";

import { checkMock, openPhone } from "./mock-check.mjs";
import { go } from "./lib/shell-server.mjs";

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const folder = path.resolve(process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : "florilegium-stills");
const widths = (arg("wide") ?? "390,800,1032").split(",").map(Number);
fs.mkdirSync(folder, { recursive: true });

const bible = (book, chapter) => JSON.parse(fs.readFileSync(path.resolve(`data/bible/${book}/${chapter}.json`), "utf8")).verses;
const verse = (book, name, chapter, n, note) => ({ id: `${book}-${chapter}-${n}`, addedAt: 1, kind: "scripture", text: bible(book, chapter).find((v) => v.n === n).text, reference: `${name} ${chapter}:${n}`, book, chapter, verse: n, ...(note ? { note } : {}) });
const saying = JSON.parse(fs.readFileSync(path.resolve("data/plans/sayings.json"), "utf8")).gospels?.["69"];
const father = saying ? [{ id: "father", addedAt: 2, kind: "father", text: saying.text, author: saying.author, work: saying.work, ...(saying.saintSlug ? { saintSlug: saying.saintSlug } : {}) }] : [];
const prologue = JSON.parse(fs.readFileSync(path.resolve("data/florilegium/starters.json"), "utf8")).starters.find((s) => s.id === "prologue");
const MINE = [
  // The reader's own copy of a passage, as Keep writes it: named and described as the passage is.
  { id: "kept-prologue", title: "The Prologue of John", description: "John 1:1-18", createdAt: 4, updatedAt: 4, items: [...prologue.lines].reverse().map((l) => verse("john", "John", 1, l.verse)) },
  { id: "on-the-light", title: "On the light", createdAt: 3, updatedAt: 3, items: [verse("john", "John", 1, 5, "Read at Pascha."), ...father, verse("john", "John", 8, 12), verse("psalms", "Psalm", 26, 1)] },
  { id: "for-the-fast", title: "For the fast", createdAt: 2, updatedAt: 2, items: [verse("matthew", "Matthew", 6, 21), verse("psalms", "Psalm", 50, 10)] },
  { id: "empty", title: "For Pascha", createdAt: 1, updatedAt: 1, items: [] },
];

const HUB = '[data-florilegium-page="hub"]';
const PAGE = '[data-florilegium-page="gathering"]';
const SHEET = '[role="dialog"]';
// Each: a name, what the phone keeps, an address, what is touched, and the part that is measured.
const SCREENS = [
  ["first-page", MINE, "/florilegium/", [], HUB],
  ["nothing-yet", [], "/florilegium/", [], HUB],
  ["naming", MINE, "/florilegium/", ["[data-florilegium-begin]"], SHEET],
  ["a-line", MINE, "/florilegium/", ["[data-deck-open]"], SHEET],
  ["gathering", MINE, "/florilegium/gathering/?g=on-the-light", [], PAGE],
  ["passage-kept", MINE, "/florilegium/gathering/?g=kept-prologue", [], PAGE],
  ["empty", MINE, "/florilegium/gathering/?g=empty", [], PAGE],
  ["line-tools", MINE, "/florilegium/gathering/?g=on-the-light", ["[data-line-more]"], SHEET],
  ["noting", MINE, "/florilegium/gathering/?g=on-the-light", ["[data-gathered-note]"], SHEET],
  ["more", MINE, "/florilegium/gathering/?g=on-the-light", ["[data-gathering-more]"], SHEET],
  ["whole-passage", MINE, "/florilegium/begin/beatitudes/", [], "[data-starter-page]"],
  ["whole-passage-kept", MINE, "/florilegium/begin/prologue/", [], "[data-starter-page]"],
  ["picker", [], "/florilegium/", ["[data-gather]"], SHEET],
].filter(([name]) => !arg("only") || arg("only").split(",").includes(name));

async function open(width, kept) {
  const p = await openPhone({ scale: 1, set: { "purify:florilegia": JSON.stringify(kept) } });
  await p.page.setViewportSize({ width, height: width > 500 ? 1100 : 844 });
  // The faces are on the website and not in the apps: answered from this checkout, so nothing leaves the machine.
  await p.ctx.route("https://purifyapp.net/covers/**", (route) => {
    const file = path.resolve("public", decodeURIComponent(new URL(route.request().url()).pathname).replace(/^\/+/, ""));
    if (!file.startsWith(path.resolve("public", "covers")) || !fs.existsSync(file)) return route.abort();
    return route.fulfill({ status: 200, contentType: file.endsWith(".avif") ? "image/avif" : "image/jpeg", body: fs.readFileSync(file) });
  });
  return p;
}

let failed = 0;
const eye = new Set();
const jobs = widths.flatMap((w) => SCREENS.map((s) => [w, ...s]));
const all = jobs.length;
await Promise.all(
  Array.from({ length: 3 }, async () => {
    for (let job; (job = jobs.shift()); ) {
      const [width, name, kept, to, taps, root] = job;
      const { browser, page } = await open(width, kept);
      try {
        await go(page, to);
        await page.waitForSelector("[data-florilegium-hub], [data-gathering-page], [data-starter-page]", { timeout: 20000 });
        await page.waitForTimeout(900);
        for (const css of taps) {
          await page.locator(css).first().tap();
          await page.waitForTimeout(800);
        }
        // No field in use and no pointer resting: a phone at rest.
        await page.evaluate(() => (document.activeElement instanceof HTMLElement ? document.activeElement.blur() : null));
        await page.mouse.move(1, 1);
        await page.waitForTimeout(400);
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        await page.screenshot({ path: path.join(folder, `${name}-${width}.png`) });
        const r = await checkMock(page, root, { pixels: true });
        if (wide > 0) r.failures.push({ check: "wide", what: "the page", detail: `runs ${wide}px past the screen` });
        failed += r.failures.length ? 1 : 0;
        for (const b of r.byEye) eye.add(b);
        console.log(`${r.failures.length ? "NO  " : "ok  "} ${name} at ${width}${r.unmeasured.length ? `  (${r.unmeasured.length} to look at: ${[...new Set(r.unmeasured)].slice(0, 2).join("; ").slice(0, 160)})` : ""}`);
        const said = new Map();
        for (const f of r.failures) said.set(`${f.check}: ${f.what}: ${f.detail}`, [...(said.get(`${f.check}: ${f.what}: ${f.detail}`) ?? []), f.palette].filter(Boolean));
        for (const [line, on] of [...said].slice(0, 8)) console.log(`        ${line}${on.length ? `  [${on.join(", ")}]` : ""}`);
      } catch (e) {
        failed += 1;
        console.log(`NO   ${name} at ${width}\n        ${String(e.message ?? e).split("\n")[0]}`);
      }
      await browser.close();
    }
  }),
);
console.log(`\n${all - failed} of ${all} as they should be. By eye, in ${folder}:`);
for (const b of eye) console.log(`  - ${b}`);
process.exit(failed ? 1 : 0);
