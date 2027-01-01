// node turn.mjs <tag> <from card> <how many> : the turn of a card, slowed ten times, with the movements on as a reader has them.
import { launch, openApp, PICS, sleep } from "./lib.mjs";
const [tag, from, n = "8"] = process.argv.slice(2); const b = await launch();
const { page, ctx } = await openApp(b, "/", { look: "dark", day: "2027-01-17", time: "09:20", reduce: false, wait: 3200, scale: 1 });
const cdp = await ctx.newCDPSession(page); await cdp.send("Animation.enable");
await page.locator(".tf-saint[data-story]").first().scrollIntoViewIfNeeded(); await sleep(500);
if (from === "0") { await cdp.send("Animation.setPlaybackRate", { playbackRate: .1 }); await page.locator(".tf-saint[data-story]").first().click(); }
else { await page.locator(".tf-saint[data-story]").first().click(); await page.waitForSelector(".story"); await sleep(1800); for (let i = 1; i < +from; i++) { await page.keyboard.press("ArrowRight"); await sleep(900); } await cdp.send("Animation.setPlaybackRate", { playbackRate: .1 }); await page.keyboard.press("ArrowRight"); }
const t0 = Date.now(); const at = [];
for (let i = 0; i < +n; i++) { const want = i * 500 + 60; const left = want - (Date.now() - t0); if (left > 0) await sleep(left); at.push(Math.round((Date.now() - t0) / 10)); await page.screenshot({ path: `${PICS}/${tag}-${i}.png` }); }
console.log("moments in ms, as a reader has them:", at.join(" "), await page.evaluate(() => document.documentElement.dataset.motion));
// The slow move: where the picture stands a while later, at its own speed.
await cdp.send("Animation.setPlaybackRate", { playbackRate: 1 }); const size = () => page.evaluate(() => { const i = document.querySelector(".story-scenes picture[data-on] img"); return i ? new DOMMatrix(getComputedStyle(i).transform).a.toFixed(4) : null; });
const a = await size(); await sleep(3000); const c = await size(); const runs = await page.evaluate(() => document.getAnimations().filter((x) => x.playState === "running").map((x) => `${x.transitionProperty ?? x.animationName} ${x.effect.target.tagName}.${x.effect.target.className || x.effect.target.parentElement.className}`)); console.log("scale", a, "and 3 s later", c, "| running:", runs.join("; "));
await page.keyboard.press("ArrowRight"); await sleep(900); console.log("after the next card, running:", await page.evaluate(() => document.getAnimations().filter((x) => x.playState === "running").map((x) => `${x.transitionProperty ?? x.animationName} ${x.effect.target.tagName}`).join("; ")), "| unseen ones stand at", await page.evaluate(() => [...document.querySelectorAll(".story-scenes picture:not([data-on]) img")].map((i) => getComputedStyle(i).transform).join(" ")));
await ctx.close(); await b.close();
