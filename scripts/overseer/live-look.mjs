// The first look at the live website after a push: what answers, what throws, and a picture of each page for the eye.
//   node scripts/overseer/live-look.mjs [the pushed commit]
// About half a minute. It reads only: no visit is counted (/api/track is blocked) and nobody is signed in.
// The pictures go to node_modules/.cache/overseer/live/. Look at them: a page can answer 200, throw nothing and be wrong.
// What it cannot say: Safari, a real phone, an account, a purchase, a letter truly sent.
import fs from "node:fs";
import { chromium } from "playwright";

const SITE = "https://purifyapp.net";
const OUT = new URL("../../node_modules/.cache/overseer/live/", import.meta.url).pathname;
const COMPUTER = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
const PHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";
const ANSWER = ["/", "/discover", "/calendar", "/bible/john/1", "/prayers", "/prayers/today", "/saints", "/shop", "/pricing", "/privacy", "/terms", "/community", "/history", "/theology", "/reading", "/support", "/whats-new", "/signin", "/sitemap.xml", "/robots.txt"];
// By design: no campaign is open.
const KNOWN = /\/api\/(track|campaigns\/open)/;

let no = 0;
const say = (good, what, more = "") => {
  if (!good) no += 1;
  console.log(`${good ? "yes" : "NO "}  ${what}${more ? `  (${more})` : ""}`);
};

async function addresses() {
  const codes = await Promise.all(ANSWER.map(async (p) => [p, (await fetch(SITE + p, { redirect: "manual", headers: { "user-agent": COMPUTER } })).status]));
  const bad = codes.filter(([, c]) => c !== 200);
  say(!bad.length, `${ANSWER.length} addresses answer`, bad.map((b) => b.join(" ")).join(", "));
  say((await fetch(`${SITE}/there-is-no-such-page`)).status === 404, "one that is not there says so");
  const version = (await (await fetch(`${SITE}/calendar`)).text()).match(/data-dpl-id="([^"]*)"/)?.[1] ?? "none";
  const want = process.argv[2];
  say(!want || version.startsWith(want), "the version", version);
}

async function look(browser, [path, w, h, prove]) {
  const phone = w < 1000;
  const context = await browser.newContext({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone, userAgent: phone ? PHONE : COMPUTER });
  await context.route("**/api/track**", (r) => r.abort());
  const page = await context.newPage();
  const wrong = new Set();
  page.on("pageerror", (e) => wrong.add(e.message.slice(0, 140)));
  page.on("response", (r) => r.status() >= 400 && r.url().startsWith(SITE) && !KNOWN.test(r.url()) && wrong.add(`${r.status()} ${r.url().slice(SITE.length, SITE.length + 90)}`));
  let proof = "";
  try {
    await page.goto(SITE + path, { waitUntil: "load", timeout: 40000 });
    await page.waitForTimeout(4000);
    if (prove) proof = (await prove(page)) ? "" : "what it must show is not there";
    await page.screenshot({ path: `${OUT}${path === "/" ? "front" : path.slice(1).replace(/\//g, "-")}-${w}x${h}.png` });
  } catch (e) {
    wrong.add(e.message.slice(0, 160));
  }
  say(!wrong.size && !proof, `${path} at ${w} by ${h}`, [proof, ...wrong].filter(Boolean).slice(0, 4).join(" | "));
  await context.close();
}

const text = (page) => page.locator("body").innerText();
const PAGES = [
  ...[[375, 553], [390, 844], [768, 1024], [956, 440], [1440, 900]].map(([w, h]) => ["/", w, h, async (p) => (await p.locator("h1").count()) === 1 && !(await p.locator('[role="dialog"]').count())]),
  ...["/discover", "/calendar", "/saints", "/bible/john/1", "/prayers/today", "/community"].flatMap((p) => [[p, 390, 844], [p, 1440, 900]]),
  ["/shop", 1440, 900],
  ["/shop/jewelry/icxc-bracelet", 390, 844, async (p) => /\$\s?\d/.test(await text(p)) && /add to cart/i.test(await text(p))],
  ["/pricing", 390, 844, async (p) => /\$\s?\d/.test(await text(p))],
  ["/signin", 390, 844, async (p) => (await p.locator('input[type="email"]').count()) > 0],
];

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
const left = [...PAGES];
await Promise.all([addresses(), ...Array.from({ length: 5 }, async () => {
  for (let p = left.shift(); p; p = left.shift()) await look(browser, p);
})]);
await browser.close();
console.log(no ? `\n${no} said NO` : `\nall yes. Now look at the pictures: ${OUT}`);
process.exitCode = no ? 1 : 0;
