// Community at the same places in one build, photographed with the clock held, for two builds to be laid over each other.   APP_OUT=… W=… H=… node same.mjs <name> <reader>
import { launch, open, go, W } from "../open.mjs"; import fs from "node:fs";
const [name, reader] = process.argv.slice(2); const dir = `/home/user/house/shots/lag/same/${name}`; fs.mkdirSync(dir, { recursive: true });
const b = await launch(); const { page, cdp, ctx } = await open(b, { reader, reduce: true }); page.setDefaultTimeout(8000);
await page.clock.setFixedTime(new Date("2027-01-01T18:00:00Z"));
await go(page, "/discover/"); await page.waitForTimeout(1200);
const touch = (type, p) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: p ? [p] : [] }); const press = async (l) => { const x = await l.boundingBox(); const at = { x: x.x + x.width / 2, y: x.y + x.height / 2 }; await touch("touchStart", at); await touch("touchEnd"); };
const shot = async (k) => { await page.waitForTimeout(700); await page.screenshot({ path: `${dir}/${reader}-${W}-${k}.png`, animations: "disabled", caret: "hide" }); };
const visit = async (n) => { const door = page.locator('a[href="/community/"]').first(); await door.scrollIntoViewIfNeeded(); await page.waitForTimeout(300); await press(door); await page.waitForFunction(() => document.querySelectorAll("article").length > 20); await page.waitForTimeout(2500); await shot(`${n}-head`); for (const y of [1200, 5200, 12000]) { await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(500); if (y > 1200) { const id = await page.evaluate(() => [...document.querySelectorAll("article")].filter((a) => a.offsetParent).find((a) => a.getBoundingClientRect().top > 60)?.id); await page.evaluate((id) => { const a = document.getElementById(id); scrollBy(0, a.getBoundingClientRect().top - 120); }, id); } await shot(`${n}-${y}`); } };
await visit("one"); 
await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(400);
const thread = page.locator("article button[aria-controls$='-replies']").first(); await thread.evaluate((e) => e.scrollIntoView({ block: "center" })); await page.waitForTimeout(300); await press(thread); await page.waitForTimeout(1500); await shot("thread"); await press(thread); await page.waitForTimeout(700);
await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(400);
const tabs = page.locator("[data-feed-tab]"); await press(tabs.nth(1)); await page.waitForTimeout(1500); await shot("ask"); await press(tabs.first()); await page.waitForTimeout(1200); await shot("all-again");
await press(tabs.nth(2)); await page.waitForTimeout(1200); await shot("discussion"); await press(tabs.first()); await page.waitForTimeout(800);
await press(page.locator('[data-tab-bar] a[href="/discover/"]').first()); await page.waitForTimeout(1500); await visit("two");
await ctx.close(); await b.close(); console.log("done", name, reader, W);
