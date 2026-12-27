// Photographs a drawing at the sizes his page shows, from a server that holds the note's patch.
//
//   node docs/plans/v2.1/suggestions/notes/shoot.mjs <port> <outDir> <name>=<kind>:<path>@<day>[~<HH:MM>] ...
//
// kind   phone  390 by 844, twice the size (780 by 1688): a phone in a browser
//        app    the same, as the Android app sees it (its user agent and a stub of its bridge)
//        desk   1440 by 900, twice the size
// MODE=parchment (Light), black, candlelight, monastery   the palette the page wears
// FRESH=1   a visitor who has never been here: the welcome shows
// READER=1  a made-up reader, signed in, with a few weeks of life in Purify (reader.mjs); new, their first day; plus, a member
import { createRequire } from "node:module";

const require = createRequire(new URL("../../../../../package.json", import.meta.url));
const { chromium } = require("playwright");

const PHONE = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
export const KINDS = {
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: PHONE },
  app: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: `${PHONE} PurifyNative` },
  desk: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 },
};

export function parse(spec) {
  const m = /^([^=]+)=(phone|app|desk):(.+?)@(\d{4}-\d{2}-\d{2})(?:~(\d{2}:\d{2}))?$/.exec(spec);
  if (!m) throw new Error(`not a picture: ${spec}`);
  return { name: m[1], kind: m[2], path: m[3], day: m[4], time: m[5] ?? "09:20" };
}

/** Opens one page as a made-up reader would see it on that day, its pictures loaded and its first movement over. */
export async function open(browser, port, { kind, path, day, time }, over = {}) {
  const ctx = await browser.newContext({ colorScheme: "dark", timezoneId: "America/New_York", locale: "en-US", ...KINDS[kind], ...over });
  await ctx.addInitScript(
    ({ native, fresh }) => {
      if (native) {
        window.androidBridge = { postMessage() {} };
        window.Capacitor = { getPlatform: () => "android", isNativePlatform: () => true };
      }
      if (fresh) return;
      localStorage.setItem("purify:onboarded", "99");
      localStorage.setItem("purify:whatsNewSeen", "99");
      localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" }));
    },
    { native: kind === "app", fresh: process.env.FRESH === "1" },
  );
  if (process.env.READER) await (await import("./reader.mjs")).signIn(ctx, port, day, process.env.READER);
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("  page error:", String(e).slice(0, 160)));
  await page.clock.setFixedTime(new Date(`${day}T${time}:00-05:00`));
  await page.goto(`http://localhost:${port}${path}`, { waitUntil: "load", timeout: 50_000 });
  await page.addStyleTag({ content: "nextjs-portal{display:none!important} html{scrollbar-gutter:auto!important}" });
  await page.waitForTimeout(1500);
  if (process.env.MODE) {
    await page.evaluate((mode) => document.documentElement.setAttribute("data-reading-mode", mode), process.env.MODE);
    await page.waitForTimeout(700);
  }
  await page.evaluate(() => {
    const seen = [...document.images].filter((i) => i.getBoundingClientRect().width > 0 && i.getBoundingClientRect().top < innerHeight);
    return Promise.race([Promise.all(seen.map((i) => i.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 3000))]);
  });
  await page.waitForTimeout(700);
  // The front page's title changes its first words by turns: a still shows the first (15-front-page/).
  await page.evaluate(() => {
    for (const a of document.getAnimations()) {
      if (a.animationName !== "front-turn") continue;
      a.pause();
      a.currentTime = 1000;
    }
  });
  return { ctx, page };
}

if (process.argv[1]?.endsWith("shoot.mjs")) {
  const [port, out, ...specs] = process.argv.slice(2);
  const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
  // Three open at a time: more, and a page is photographed before its pictures are in. Each is photographed in its
  // turn: once, with eight open and photographed together, a page's picture came out as another's.
  let last = Promise.resolve();
  const inTurn = (shot) => (last = last.then(shot));
  for (let i = 0; i < specs.length; i += 3) {
    await Promise.all(
      specs.slice(i, i + 3).map(async (spec) => {
        const one = parse(spec);
        const { ctx, page } = await open(browser, port, one);
        await inTurn(() => page.screenshot({ path: `${out}/${one.name}.png` }));
        await ctx.close();
      }),
    );
  }
  await browser.close();
  console.log(`${specs.length} pictures in ${out}`);
}
