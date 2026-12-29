// the same page of the round's build and of the live website, at one size, for my own eyes
import { createRequire } from "node:module";
const { chromium } = createRequire("/home/user/purifyapp/")("playwright");
const [w, h, theme, out, ...pages] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const bases = { new: "http://localhost:3188", live: "https://purifyapp.net" };
for (const [who, base] of Object.entries(bases)) {
  const c = await b.newContext({ viewport: { width: +w, height: +h }, timezoneId: "America/New_York" });
  await c.addInitScript((t) => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); localStorage.setItem("purify:consent", "essential"); if (t !== "default") localStorage.setItem("purify.reader.theme", t); }, theme);
  const p = await c.newPage();
  for (const at of pages) {
    const errs = [], gone = [];
    const onE = (e) => errs.push(String(e).slice(0, 120)); const onR = (r) => { if (r.status() >= 400) gone.push(r.status() + " " + r.url().slice(0, 110)); };
    p.on("pageerror", onE); p.on("response", onR);
    const t0 = Date.now();
    await p.goto(base + at, { waitUntil: "load", timeout: 45000 }).catch((e) => errs.push("goto " + e.message.slice(0, 80)));
    await p.waitForTimeout(1500);
    const broken = await p.evaluate(() => [...document.images].filter((i) => i.complete && !i.naturalWidth && i.getBoundingClientRect().width).map((i) => i.currentSrc.slice(0, 120)));
    await p.screenshot({ path: `${out}-${at.replace(/\W+/g, "_")}-${who}.png` });
    console.log(who, at, Date.now() - t0 + "ms", "errors", errs.length, errs[0] ?? "", "gone", gone.length, gone.slice(0, 2).join(" | "), "broken", broken.length, broken[0] ?? "");
    p.off("pageerror", onE); p.off("response", onR);
  }
  await c.close();
}
await b.close();
