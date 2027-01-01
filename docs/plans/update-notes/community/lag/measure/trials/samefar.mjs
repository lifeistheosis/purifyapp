// The far posts of Community in one build, each laid out at its real height, for two builds to be laid over each other.   APP_OUT=… node samefar.mjs <name> <reader>
import { launch, open, go, W } from "../open.mjs"; import fs from "node:fs";
const [name, reader] = process.argv.slice(2); const dir = `/home/user/house/shots/lag/far/${name}`; fs.mkdirSync(dir, { recursive: true });
const b = await launch(); const { page, cdp, ctx } = await open(b, { reader, reduce: true }); page.setDefaultTimeout(8000); await page.clock.setFixedTime(new Date("2027-01-01T18:00:00Z"));
await go(page, "/discover/"); await page.waitForTimeout(1200); const touch = (type, p) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: p ? [p] : [] }); const press = async (l) => { const x = await l.boundingBox(); await touch("touchStart", { x: x.x + x.width / 2, y: x.y + x.height / 2 }); await touch("touchEnd"); };
const door = page.locator('a[href="/community/"]').first(); await door.scrollIntoViewIfNeeded(); await page.waitForTimeout(300); await press(door); await page.waitForFunction(() => document.querySelectorAll("article").length > 20); await page.addStyleTag({ content: "article{content-visibility:visible!important}" }); await page.waitForTimeout(2500);
console.log(name, reader, W, "tall", await page.evaluate(() => document.documentElement.scrollHeight));
for (const n of [6, 9, 15, 22, 30, 38, 46]) { await page.evaluate((n) => { const a = document.querySelectorAll("article")[n]; scrollTo(0, Math.round(a.getBoundingClientRect().top + scrollY - 120)); }, n); await page.waitForTimeout(700); await page.screenshot({ path: `${dir}/${reader}-${W}-${String(n).padStart(2, "0")}.png`, animations: "disabled", caret: "hide" }); }
await ctx.close(); await b.close();
