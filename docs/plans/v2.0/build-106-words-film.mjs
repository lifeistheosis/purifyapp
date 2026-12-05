// Films a change of a chant's words in the full player (build 106 note 1): Agni Parthene, the player
// up on Words, a tap on another view. Says, frame by frame, how much the foot of the screen (the
// player's own controls, which the change never touches) differs from how it stood before the tap.
// node film.mjs <out> <strip.png>
import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire("/home/user/purifyapp/package.json");
const { chromium } = require("playwright");
const sharp = require("sharp");
const { serveLikeTheShell, go, NATIVE_UA } = await import("/home/user/purifyapp/scripts/lib/shell-server.mjs");
const { tapAt } = await import("/home/user/purifyapp/scripts/lib/tap.mjs");
const { motionOptions, pinMotion } = await import("/home/user/purifyapp/scripts/lib/motion.mjs");
const [OUT, STRIP] = process.argv.slice(2);

/** Ten seconds of silence, as a WAV, standing in for the recording. */
function silence(seconds = 10, rate = 8000) {
  const n = seconds * rate, b = Buffer.alloc(44 + n);
  b.write("RIFF", 0); b.writeUInt32LE(36 + n, 4); b.write("WAVE", 8); b.write("fmt ", 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate, 28); b.writeUInt16LE(1, 32); b.writeUInt16LE(8, 34); b.write("data", 36); b.writeUInt32LE(n, 40); b.fill(128, 44);
  return b;
}
const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--autoplay-policy=no-user-gesture-required"] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, colorScheme: "dark", isMobile: true, hasTouch: true, userAgent: NATIVE_UA, ...motionOptions("on") });
await ctx.addInitScript(() => { try { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" })); } catch {} });
await pinMotion(ctx, "on");
await serveLikeTheShell(ctx, OUT, {});
const wav = silence();
await ctx.route("https://audio.purifyapp.net/**", (route) => route.fulfill({ status: 200, headers: { ...cors, "content-type": "audio/wav" }, body: wav }));
const live = fs.readFileSync(new URL("./live.json", import.meta.url));
await ctx.route("https://purifyapp.net/audio/chants/live.json*", (route) => route.fulfill({ status: 200, headers: cors, contentType: "application/json", body: live }));
for (const at of ["https://purifyapp.net/api/**", "https://purifyapp.net/audio/read/**", "https://*.supabase.co/**"]) await ctx.route(at, (route) => (route.request().method() === "OPTIONS" ? route.fulfill({ status: 204, headers: cors }) : route.fulfill({ status: 200, headers: cors, contentType: "application/json", body: "[]" })));
const page = await ctx.newPage();
page.on("pageerror", (e) => console.log("pageerror", e.message.slice(0, 160)));
page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") console.log("console", m.type(), m.text().slice(0, 160)); });
page.on("request", (r) => { if (/audio|chant/.test(r.url())) console.log("request", r.url().slice(0, 120)); });
const cdp = await ctx.newCDPSession(page);
const tap = async (loc) => { const b = await loc.boundingBox(); if (!b) throw new Error("not drawn"); await tapAt(cdp, b.x + b.width / 2, b.y + b.height / 2); };
await go(page, "/chants/agni-parthene/", { timeout: 60000 });
await page.waitForTimeout(2500);
const play = page.locator("main").getByRole("button", { name: "Play", exact: true }).first();
await tap(play);
await page.waitForTimeout(2500);
console.log("after play:", await page.evaluate(() => ({ cls: document.documentElement.className.split(" ").filter((c) => /play/.test(c)).join(" "), mini: document.querySelectorAll(".mini-player").length, audio: [...document.querySelectorAll("audio")].map((a) => ({ src: (a.currentSrc || a.src).slice(-50), paused: a.paused, err: a.error && a.error.code })), np: document.querySelectorAll("[data-now-playing]").length, npClosed: document.querySelector("[data-now-playing]")?.className })));
const up = () => page.locator("[data-now-playing]:not(.now-playing-closed)").count();
if (!(await up())) {
  // The chant's own page is its player; the mini player stands on every other page.
  await page.evaluate(() => window.next.router.push("/discover/"));
  await page.waitForFunction(() => location.pathname.startsWith("/discover"), null, { timeout: 20000 });
  await page.waitForTimeout(2000);
  const mini = page.locator(".mini-player").filter({ visible: true }).first();
  await tap(mini);
  await page.waitForTimeout(1500);
}
console.log("player up:", await up());
const wordsTab = page.locator("[data-now-playing]").getByRole("tab", { name: "Words" }).first();
await tap(wordsTab);
await page.waitForTimeout(1500);
const views = page.locator('[data-now-playing] [data-chant-control="words-view"] button').filter({ visible: true });
console.log("views:", await views.count(), await views.allInnerTexts());
// Settle on the transliteration first, then film the change to the Greek.
await tap(views.nth(1));
await page.waitForTimeout(1500);
const frames = [];
cdp.on("Page.screencastFrame", (f) => { frames.push({ t: f.metadata.timestamp * 1000, data: f.data }); cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {}); });
await cdp.send("Page.startScreencast", { format: "jpeg", quality: 80, everyNthFrame: 1, maxWidth: 390, maxHeight: 844 });
await page.waitForTimeout(500);
const t0 = Date.now();
await tap(views.nth(0));
await page.waitForTimeout(1200);
await cdp.send("Page.stopScreencast");
// The foot of the screen: the player's own controls, from y 640 to the bottom.
const foot = async (f) => sharp(Buffer.from(f.data, "base64")).extract({ left: 0, top: 640, width: 390, height: 204 }).greyscale().raw().toBuffer();
const before = await foot(frames.filter((f) => f.t < t0).at(-1) ?? frames[0]);
let worst = 0, worstAt = -1;
const rows = [];
for (const f of frames.filter((x) => x.t >= t0 - 20)) {
  const px = await foot(f);
  let d = 0;
  for (let i = 0; i < px.length; i++) d += Math.abs(px[i] - before[i]);
  d /= px.length;
  rows.push(`${Math.round(f.t - t0)}:${d.toFixed(1)}`);
  if (d > worst) { worst = d; worstAt = frames.indexOf(f); }
}
console.log("foot of the screen against before, by ms after the tap:", rows.join(" "));
console.log("largest change at the foot:", worst.toFixed(1));
if (worstAt >= 0 && STRIP) await sharp(Buffer.from(frames[worstAt].data, "base64")).png().toFile(STRIP);
await browser.close();
