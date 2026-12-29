// What he says yes to on his page, each as one picture to pan along on a phone: the letter, and the words of the day.
//
//   NEXT_PUBLIC_SITE_URL=https://purifyapp.net RELEASE_EMAIL_PREVIEW=<folder> npx vitest run lib/email/__tests__/releaseEmail.test.ts
//   node docs/plans/v2.1/email-pictures/strips.mjs <folder>
//
// The first writes the letter, with the address the live server has. The second writes letter.jpg and words.jpg here.
// Both are made from the thing itself: the letter's own page, cut between its pieces, and the words as they stand in
// ../drop.json. So a yes to the picture is a yes to the file. The cards' sheet comes from
// docs/brand/kit/cards/release-set.mjs.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { chromium } from "playwright";

const here = path.dirname(fileURLToPath(import.meta.url));
const letter = path.join(process.argv[2] ?? "", "release-night.html");
if (fs.existsSync(letter) && !fs.readFileSync(letter, "utf8").includes("https://purifyapp.net/whats-new")) throw new Error("The letter does not carry the live address: set NEXT_PUBLIC_SITE_URL as above");
if (!process.argv[2] || !fs.existsSync(letter)) throw new Error("Which folder holds the letter's preview, release-night.html?");
const out = process.argv[3] ?? here;
const GROUND = "#101013";
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
const ready = async (page, file) => {
  await page.goto(`file://${path.resolve(file)}`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
};

// The letter: its head, each point with a picture, and its foot, side by side. A point without one stands with the foot.
async function theLetter() {
  const page = await browser.newPage({ viewport: { width: 412, height: 900 }, deviceScaleFactor: 2, isMobile: true });
  await ready(page, letter);
  const { cards, end } = await page.evaluate(() => {
    const cards = [...document.querySelectorAll("h2")]
      .map((h) => h.closest("table"))
      .filter((card) => card.querySelector("img"))
      .map((card) => [Math.round(card.getBoundingClientRect().top), Math.round(card.getBoundingClientRect().bottom)]);
    return { cards, end: document.documentElement.scrollHeight };
  });
  const whole = await page.screenshot({ fullPage: true });
  await page.close();
  const pieces = [[0, cards[0][0] - 8], ...cards.map(([top, foot]) => [top - 8, foot + 8]), [cards.at(-1)[1] + 8, end]];
  const tall = Math.max(...pieces.map(([top, foot]) => foot - top));
  const parts = await Promise.all(
    pieces.map(async ([top, foot], i) => ({ input: await sharp(whole).extract({ left: 0, top: top * 2, width: 824, height: (foot - top) * 2 }).toBuffer(), left: i * 840, top: 0 })),
  );
  const strip = await sharp({ create: { width: pieces.length * 840 - 16, height: tall * 2, channels: 3, background: GROUND } }).composite(parts).png().toBuffer();
  return sharp(strip).resize({ height: 1200 }).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(out, "letter.jpg"));
}

// The words: a column for each place they go. Discord's say the same points, so they are left to drop.md.
async function theWords() {
  const { pieces } = JSON.parse(fs.readFileSync(path.join(here, "../drop.json"), "utf8"));
  const words = (id) => {
    const piece = pieces.find((p) => p.id === id);
    if (!piece) throw new Error(`no piece called ${id}`);
    const english = /<en-US>\n([\s\S]*?)\n<\/en-US>/.exec(piece.text)?.[1] ?? piece.text;
    return piece.channel === "push" ? `${piece.subject}\n\n${english}` : english;
  };
  const columns = [
    ["App Store", "What's new · it goes in with the build", "appstore-whats-new"],
    ["Google Play", "Release notes · with twenty more languages", "play-whats-new"],
    ["App Store", "The promotional text, above What's new", "appstore-promo", "under"],
    ["Community", "The post in the app", "community-post"],
    ["Instagram", "The caption", "instagram-caption"],
    ["TikTok", "The caption", "tiktok-caption", "under"],
    ["On phones", "The notification", "push", "under"],
  ];
  const [W, H] = [780, 1440];
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  const body = columns
    .map(([name, what, id, under]) => `<section class="${under ?? ""}"><h2>${name}</h2><div>${what}</div>${esc(words(id)).split(/\n{2,}/).map((p) => `<p>${p}</p>`).join("")}</section>`)
    .join("");
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  await page.setContent(
    `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,700&display=swap"><style>
*{box-sizing:border-box;margin:0}body{background:${GROUND};font-family:"DM Sans",sans-serif;color:#c3c3c4}
main{height:${H}px;width:${W}px;padding:56px 0 48px;column-width:${W}px;column-gap:0;column-fill:auto}
section{break-before:column;padding:0 48px}section:first-child{break-before:auto}.under{break-before:auto;break-inside:avoid;margin-top:64px}
h2{font-size:52px;line-height:60px;font-weight:700;letter-spacing:-1px;color:#fff}div{font-size:30px;line-height:40px;color:#939395;margin:4px 0 28px}
p{font-size:31px;line-height:43px;white-space:pre-wrap;overflow-wrap:anywhere;margin:0 0 20px}</style><main>${body}</main>`,
    { waitUntil: "networkidle" },
  );
  await page.evaluate(() => document.fonts.ready);
  const wide = await page.evaluate(() => document.querySelector("main").scrollWidth);
  await page.setViewportSize({ width: Math.round(wide / W) * W, height: H });
  const strip = await page.screenshot();
  await page.close();
  return sharp(strip).jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(out, "words.jpg"));
}

const [a, b] = await Promise.all([theLetter(), theWords()]);
await browser.close();
console.log(`letter.jpg ${a.width} by ${a.height}, words.jpg ${b.width} by ${b.height}`);
