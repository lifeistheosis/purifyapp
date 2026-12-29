// Today in the built app (122) with the first week's card, as his phone draws it.
import { launch, phone } from "/home/user/purifyapp/docs/plans/v2.1/sheet-pull/lib.mjs";
const WEB = "/tmp/claude-0/s/087708310585/scratchpad/build-122/web/assets/public";
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());
const reader = (extra = {}) => ({ "purify:firststeps.eligible": "1", "purify:onboarded.day": today, "purify:background": "orthodox", "purify:level": "practicing", "purify:intent": "saints", "purify:intents": '["saints"]', ...extra });
const S = {
  day1: reader(),
  day2: reader({ "purify:week": JSON.stringify({ at: 1, day: "2026-12-28", passed: 0 }), "purify:onboarded.day": "2026-12-28" }),
  kept: reader({ "purify:week": JSON.stringify({ at: 1, day: today, passed: 0 }) }),
};
const b = await launch();
await Promise.all(Object.entries(S).map(async ([n, keys]) => {
  const { c, page, said } = await phone(b, WEB, { scale: 2, page: "/today/", keys });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `now-${n}.png` });
  const h = await page.evaluate(() => { const e = document.querySelector("[data-first-step],[data-first-step-kept]"); if (!e) return "no card"; const r = e.getBoundingClientRect(); return `card ${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}: ${e.innerText.replace(/\n+/g, " | ")}`; });
  console.log(n, h, said.join(" "));
  await page.evaluate(() => { const m = document.scrollingElement; m.scrollTo(0, 700); }); await page.waitForTimeout(700);
  await page.screenshot({ path: `now-${n}-down.png` });
  await c.close();
}));
await b.close();
