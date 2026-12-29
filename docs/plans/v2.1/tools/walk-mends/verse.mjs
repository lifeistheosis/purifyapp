// The Verse of the Day on Today, live and new, each as the card stands. verse.mjs <w> <h> <theme>
import { createRequire } from "node:module";
const { chromium } = createRequire("/home/user/purifyapp/")("playwright");
const [w, h, theme] = [Number(process.argv[2]), Number(process.argv[3]), process.argv[4]];
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
await Promise.all([["live", "https://purifyapp.net"], ["new", "http://localhost:3188"]].map(async ([name, base]) => {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" });
  await ctx.addInitScript((t) => localStorage.setItem("purify.reader.theme", t), theme);
  const page = await ctx.newPage();
  await page.goto(base + "/prayers/today", { waitUntil: "load" });
  await page.waitForTimeout(1800);
  const card = page.locator("article", { hasText: /Verse of the Day/i }).first();
  await card.scrollIntoViewIfNeeded().catch(() => {});
  await page.waitForTimeout(600);
  const box = await card.boundingBox();
  console.log(name, theme, w, JSON.stringify(box && Object.fromEntries(Object.entries(box).map(([k, v]) => [k, Math.round(v)]))));
  if (box) await page.screenshot({ path: `verse-${w}-${theme}-${name}.png`, clip: { x: Math.max(0, box.x - 160), y: Math.max(0, box.y - 60), width: Math.min(w, box.width + 320), height: Math.min(h, box.height + 120) } });
  await ctx.close();
}));
await b.close();
