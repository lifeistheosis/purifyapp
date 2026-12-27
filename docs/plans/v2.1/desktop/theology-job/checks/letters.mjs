// Both pages at a phone's larger letters, as the Android app draws them: every size of letters times k, the boxes left alone.
//
//   node docs/plans/v2.1/desktop/theology-job/checks/letters.mjs <port> <path> <name> <width>x<height> <1,1.15,1.3> <en,ka,de>
//
// The state is look.mjs's (WALK, STEPS); SHOT=<folder> takes a picture of each, FULL=1 of the whole page. `bad` names a word that is
// divided, out of its box or off the screen; goEnds is the foot of the way on, bar the top of the tab bar.
import { createRequire } from "node:module"; import { measure } from "./measure.mjs";
const { chromium } = createRequire(new URL("../../../../../../package.json", import.meta.url))("playwright");
const sized = (v, k) => { const imp = /!important\s*$/.test(v), x = v.replace(/!important\s*$/, "").trim(); return /^(inherit|initial|unset|revert|larger|smaller|0(px)?|[\d.]+(em|%))$/.test(x) ? v : `calc((${x}) * ${k})${imp ? "!important" : ""}`; };
const lined = (v, k) => (/(\dpx|\drem|--spacing)/.test(v) && !/^[\d.]+$/.test(v.trim()) ? sized(v, k) : v);
const bigger = (css, k) => css.replace(/(?<![\w-])font-size:([^;}]+)/g, (_, v) => `font-size:${sized(v, k)}`).replace(/(?<![\w-])line-height:([^;}]+)/g, (_, v) => `line-height:${lined(v, k)}`) + "\nhtml{font-size:17px!important}";
const [port, path, name, size, ks, langs = "en"] = process.argv.slice(2);
const css = {}; const [w, h] = size.split("x").map(Number);
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
const jobs = ks.split(",").flatMap((k) => langs.split(",").map((l) => [+k, l]));
await Promise.all(Array.from({ length: 3 }, async () => {
  while (jobs.length) {
    const [k, lang] = jobs.shift();
    const phone = w < 768;
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, colorScheme: "dark", locale: lang === "en" ? "en-US" : lang, timezoneId: "America/New_York", reducedMotion: "reduce", userAgent: `Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0${phone ? " Mobile" : ""} Safari/537.36 PurifyNative` });
    await ctx.addCookies([{ name: "purify_locale", value: lang, url: `http://localhost:${port}` }]);
    await ctx.addInitScript(({ steps, walk, k }) => {
      window.androidBridge = { postMessage() {} }; window.Capacitor = { getPlatform: () => "android", isNativePlatform: () => true };
      for (const [a, v] of [["purify:onboarded", "99"], ["purify:whatsNewSeen", "99"], ["purify:tour", JSON.stringify({ "2.0": "finished", "2.1": "finished" })], ["purify.motion.notice", "1"]]) localStorage.setItem(a, v);
      if (steps) localStorage.setItem("purify:theology:path", steps); if (walk) localStorage.setItem("purify:walk:job", walk);
      if (k > 1) { const put = () => document.documentElement && document.documentElement.style.setProperty("--letters", String(k)); put(); new MutationObserver(put).observe(document, { childList: true, subtree: false }); document.addEventListener("DOMContentLoaded", put); }
    }, { steps: process.env.STEPS, walk: process.env.WALK, k });
    if (k !== 1) await ctx.route(/\.css(\?|$)/, async (r) => { const u = r.request().url(); css[u] ??= fetch(u).then((a) => a.text()); await r.fulfill({ status: 200, contentType: "text/css", body: bigger(await css[u], k) }); });
    const p = await ctx.newPage(); p.on("pageerror", (e) => console.log("  page error", String(e).slice(0, 200)));
    await p.goto(`http://localhost:${port}${path}`, { waitUntil: "load", timeout: 90000 });
    await p.addStyleTag({ content: "nextjs-portal{display:none!important}" });
    await p.waitForFunction(() => document.documentElement.classList.contains("is-native"), null, { timeout: 8000 }).catch(() => console.log("  not native")); await p.waitForTimeout(700);
    const r = await p.evaluate(measure);
    console.log(name, size, k, lang, JSON.stringify(r));
    if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${name}-${w}-${k}-${lang}.png`, fullPage: !!process.env.FULL });
    await ctx.close();
  }
}));
await b.close();
