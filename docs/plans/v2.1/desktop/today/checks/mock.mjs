// The house's own check, with its pixels, on the first screen: node mock.mjs <jobs.json>
import fs from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire("/home/user/today-round/package.json")("playwright");
const { checkMock, printMockCheck } = await import("/home/user/today-round/scripts/mock-check.mjs");
const S = "/tmp/claude-0/s/086583320301/scratchpad", port = process.env.PORT ?? 3331;
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
let bad = 0;
for (const [at, list] of Object.entries(Object.groupBy(JSON.parse(fs.readFileSync(process.argv[2], "utf8")), (j) => j.at))) {
  fs.writeFileSync(`${S}/clock`, new Date(at).toISOString());
  await Promise.all(list.map(async ({ name, w, lang }) => {
    const phone = w < 768;
    const ctx = await browser.newContext({ viewport: { width: w, height: phone ? 844 : 900 }, isMobile: phone, hasTouch: phone, timezoneId: "America/New_York", locale: "en-US", colorScheme: "dark" });
    if (lang) await ctx.addCookies([{ name: "purify_locale", value: lang, url: `http://localhost:${port}` }]);
    await ctx.addInitScript(() => { for (const [a, b] of Object.entries({ "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify:secondchance.done": "1", "purify:tour": '{"2.0":"finished"}' })) localStorage.setItem(a, b); });
    const page = await ctx.newPage(); await page.clock.setFixedTime(new Date(at));
    await page.goto(`http://localhost:${port}/prayers/today`, { waitUntil: "load" }); await page.waitForTimeout(2500);
    const r = await checkMock(page, "#today-first", { pixels: true });
    console.log(`── ${name}`); if (!printMockCheck(r, name)) bad++;
    await ctx.close();
  }));
}
console.log(bad ? `${bad} fail` : "all pass"); await browser.close();
