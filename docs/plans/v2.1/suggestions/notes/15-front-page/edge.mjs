// Does his picture end anywhere at an edge? In a window where the cut ends inside it, the picture has to have gone dark
// before it does. At each end of the picture that stands inside the window, the points two left and two right of it are
// compared on every row: a step of more than 5 in 255 over 25 rows or more is an edge a visitor sees.
//
//   node docs/plans/v2.1/suggestions/notes/15-front-page/edge.mjs <port> [en,ar …] [list]
//
// "list" prints every window where the picture ends inside, with how large the step is, and not only the faults.
// MODE=parchment (Light), black, candlelight, monastery   the palette the page wears
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../../../../../", import.meta.url));
const require = createRequire(`${ROOT}package.json`);
const { chromium } = require("playwright");
const sharp = require("sharp");

const [port, langs = "en,ar", list] = process.argv.slice(2);
const windows = [];
for (const [w, hs] of [
  // Phones on their side, foldables and small tablets, by name first.
  [956, [440]], [932, [430]], [926, [428]], [923, [412]], [915, [412]], [912, [420]], [896, [414]], [874, [402]], [852, [393]], [844, [390]], [812, [375]], [667, [375]], [568, [320]],
  [960, [600, 540]], [1000, [420]], [884, [1104]], [720, [540, 512]], [673, [841]], [600, [961, 962]], [653, [512]],
]) for (const h of hs) windows.push([w, h]);
for (let w = 320; w <= 1023; w += 37) for (const h of [320, 360, 400, 440, 480, 520, 560, 600, 640, 660, 680, 700, 720, 768, 844, 932, 1024, 1180]) windows.push([w, h]);
for (const w of [450, 460, 470, 480, 490]) for (const h of [600, 606, 614, 620, 630, 640, 650, 656]) windows.push([w, h]);
for (const w of [780, 800, 812, 814, 820, 830, 844, 860, 880, 900, 926, 956, 980, 1000, 1023]) for (const h of [560, 580, 600, 612, 620, 640, 660, 680, 700, 720, 740]) windows.push([w, h]);
for (const w of [1024, 1100, 1180, 1279, 1280, 1366, 1440, 1600, 1920, 2560, 3440]) for (const h of [420, 500, 600, 700, 768, 800, 900, 1080, 1300, 1440]) windows.push([w, h]);

const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
let faults = 0, inside = 0, looked = 0, worst = 0;
for (const lang of langs.split(",")) for (const motion of ["no-preference", "reduce"]) {
  const context = await browser.newContext({ viewport: { width: 1000, height: 420 }, reducedMotion: motion, deviceScaleFactor: 1 });
  await context.addCookies([{ name: "purify_locale", value: lang, domain: "localhost", path: "/" }]);
  await context.addInitScript(() => { try { localStorage.setItem("purify.motion.notice", "1"); } catch { /* none */ } });
  const page = await context.newPage();
  await page.goto(`http://localhost:${port}/`, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  // The words may cross the picture's end on a wide screen: they are no part of it.
  await page.addStyleTag({ content: ".mist-hero-words { visibility: hidden }" });
  if (motion === "no-preference") await page.waitForSelector(".mist-hero-mist[data-on]", { timeout: 20000 });
  await page.waitForTimeout(1800);
  // The page puts on the reader's own palette as it wakes, so this one comes after, and has to have stayed.
  if (process.env.MODE) await page.evaluate((mode) => document.documentElement.setAttribute("data-reading-mode", mode), process.env.MODE);
  await page.waitForTimeout(300);
  const wears = await page.evaluate(() => [document.documentElement.getAttribute("data-reading-mode") ?? "night", getComputedStyle(document.body).backgroundColor]);
  if (process.env.MODE && wears[0] !== process.env.MODE) throw new Error(`the page wears ${wears[0]}`);
  console.log(`${lang}, ${motion === "reduce" ? "still" : "moving"}, on ${wears.join(", ")}`);
  for (const [width, height] of windows) {
    await page.setViewportSize({ width, height });
    const box = await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      const art = document.querySelector(".mist-hero-art").getBoundingClientRect();
      const pic = document.querySelector(".mist-hero-picture").getBoundingClientRect();
      const bar = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
      done({ left: art.left, right: art.right, top: Math.max(pic.top, bar), bottom: Math.min(pic.bottom, innerHeight), w: document.documentElement.clientWidth });
    }))));
    looked++;
    for (const [name, x] of [["left", box.left], ["right", box.right]]) {
      if (x < 3 || x > box.w - 3) continue;
      inside++;
      const cx = Math.round(x), y = Math.ceil(box.top), h = Math.floor(box.bottom) - y;
      const shot = await page.screenshot({ clip: { x: cx - 3, y, width: 6, height: h } });
      const { data, info } = await sharp(shot).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      let rows = 0, most = 0;
      for (let r = 0; r < info.height; r++) {
        let step = 0;
        for (let c = 0; c < 3; c++) step = Math.max(step, Math.abs(data[(r * info.width + 1) * 3 + c] - data[(r * info.width + 5) * 3 + c]));
        if (step > 5) rows++;
        most = Math.max(most, step);
      }
      worst = Math.max(worst, most);
      const bad = rows >= 25;
      if (bad) faults++;
      if (bad || list) console.log(`${bad ? "EDGE" : "ok  "} ${lang} ${motion === "reduce" ? "still " : "moving"} ${width}x${height} its ${name} end at ${x.toFixed(1)}: ${rows} rows, largest step ${most}`);
    }
  }
  await context.close();
}
await browser.close();
console.log(`${looked} windows looked at, the picture ends inside ${inside} times, ${faults} with an edge, the largest step anywhere ${worst}`);
process.exit(faults ? 1 : 0);
