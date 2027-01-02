// The largest letters (Android 200, an iPhone's largest) on the rope and the Midday prayers: every control and the last line can be brought clear of the bar.
import { launch, openApp, go } from "/home/user/checks/app.mjs"; import fs from "node:fs";
const b = await launch(); const shots = `/home/user/shots/big-${process.env.TAG}`; fs.mkdirSync(shots, { recursive: true });
const [what = "rope", langs = "en", sizes = "360x640", letters = "2"] = process.argv.slice(2);
const pages = { rope: "/prayers/prayer-rope/", midday: "/prayers/midday/" };
for (const k of what.split(",")) for (const size of sizes.split(",")) for (const l of letters.split(",")) for (const lang of langs.split(",")) {
  const [w, h] = size.split("x").map(Number); const { ctx, page } = await openApp(b, { w, h, lang, letters: Number(l) }); await go(page, pages[k]); await page.waitForTimeout(2200);
  const name = `${k}-${lang}-${size}-${l}`; await page.screenshot({ path: `${shots}/${name}-top.png` });
  const r = await page.evaluate(async (k) => {
    const bar = [...document.querySelectorAll("nav, [data-tab-bar]")].filter((n) => { const q = n.getBoundingClientRect(); return q.height > 30 && q.height < 200 && q.bottom > innerHeight - 40 && getComputedStyle(n).position === "fixed"; })[0]?.getBoundingClientRect().top ?? innerHeight;
    const rope = document.querySelector(".rope-page"); const scroller = rope && rope.scrollHeight > rope.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(rope).overflowY) ? rope : document.scrollingElement;
    const over = scroller.scrollHeight - scroller.clientHeight; scroller.scrollTop = 1e6; await new Promise((r) => setTimeout(r, 500));
    const items = k === "rope" ? [...document.querySelectorAll("[data-rope-controls] button, [data-rope-controls] a")] : [...document.querySelectorAll("main button, main a, main p")].filter((e) => e.getBoundingClientRect().height > 0);
    const last = items.map((e) => ({ t: e.innerText.trim().slice(0, 30), top: Math.round(e.getBoundingClientRect().top), b: Math.round(e.getBoundingClientRect().bottom) }));
    return { bar: Math.round(bar), over, scroller: scroller.className?.slice?.(0, 20) || scroller.tagName, flag: rope?.hasAttribute("data-rope-over"), moved: Math.round(scroller.scrollTop), under: last.filter((x) => x.b > bar + 1), lows: last.sort((a, c) => c.b - a.b).slice(0, 3) };
  }, k);
  await page.screenshot({ path: `${shots}/${name}-foot.png` }); console.log(name, JSON.stringify(r)); await ctx.close();
}
await b.close();
