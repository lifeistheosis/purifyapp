// The new card, in the built app's own Today (122), at his phone's size: today's day, a day kept, the week kept.
import { readFileSync, writeFileSync } from "node:fs";
import { launch, phone } from "/home/user/purifyapp/docs/plans/v2.1/sheet-pull/lib.mjs";
import { checkMock, printMockCheck, PALETTES } from "/home/user/purifyapp/scripts/mock-check.mjs";
export const WEB = "/tmp/claude-0/s/087708310585/scratchpad/build-122/web/assets/public";
const LOCAL = { "/art/rule.v2.webp": "/tmp/claude-0/s/087708310585/scratchpad/startcard/rule.v2.webp" };
const data = (p) => `data:image/${p.endsWith("webp") ? "webp" : p.endsWith("avif") ? "avif" : "jpeg"};base64,${readFileSync(LOCAL[p] ?? WEB + p).toString("base64")}`;
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());
export const keys = { "purify:firststeps.eligible": "1", "purify:onboarded.day": today, "purify:background": "orthodox", "purify:level": "practicing", "purify:intent": "saints", "purify:intents": '["saints"]' };
// Every picture is one the app already carries.
const PIC = {
  mary: ["/saints/icons/mary-of-egypt.v3.jpg", "50% 14%", "icon"],
  john: ["/covers/john.v1.jpg", "50% 14%", "icon"],
  david: ["/covers/david.v1.jpg", "50% 14%", "icon"],
  pentecost: ["/today/pentecost.v1.webp", "50% 40%", "icon"],
  chalcedon: ["/history/media/council-of-chalcedon.v1.avif", "50% 30%", "icon"],
  ephesus: ["/covers/councils/ephesus-ferapontov.v1.avif", "50% 30%", "icon"],
  cross: ["/icons/prayer/crucifixion.v2.jpg", "50% 22%", "icon"],
  rule: ["/art/rule.v2.webp", "50% 42%", "art"],
  ruleKept: ["/art/rule.v2.webp", "50% 50%", "art"],
  yearKept: ["/art/calendar.v2.webp", "66% 40%", "icon"],
  parish: ["/art/parish.v2.webp", "50% 50%", "art"],
  start: ["/art/start.v2.webp", "50% 50%", "art"],
  councils: ["/art/councils.v2.webp", "50% 60%", "art"],
  calendar: ["/art/calendar.v2.webp", "66% 50%", "icon"],
  sleep: ["/today/evening.v2.webp", "50% 72%", "art"],
  chants: ["/art/chants.v2.webp", "50% 40%", "art"],
  bible: ["/art/bible.v2.webp", "60% 50%", "art"],
  reading: ["/art/reading.v2.webp", "60% 50%", "art"],
};
export const DAYS = {
  mary: { n: 1, title: "St. Mary of Egypt", pic: "mary" },
  rule: { n: 1, title: "Your rule", pic: "rule" },
  john: { n: 3, title: "The Gospel of John", pic: "john" },
  psalter: { n: 3, title: "The Psalter", pic: "david" },
  pentecost: { n: 2, title: "Pentecost", pic: "pentecost" },
  chalcedon: { n: 4, title: "The Council of Chalcedon", pic: "chalcedon" },
  ephesus: { n: 4, title: "The Council of Ephesus", pic: "ephesus" },
  cross: { n: 5, title: "The Sign of the Cross", pic: "cross" },
  prayer: { n: 1, title: "What is prayer?", pic: "start" },
  year: { n: 4, title: "The Church's year", pic: "calendar" },
  liturgy: { n: 7, title: "Your first Liturgy", pic: "parish" },
  tris: { n: 6, title: "The Trisagion Prayers", pic: "chants" },
  readings: { n: 2, title: "Today's readings", pic: "bible" },
  fathers: { n: 5, title: "Begin with the Fathers", pic: "reading" },
  kept: { n: 3, kept: true, title: "Day 3 of 7, kept", line: "Tomorrow: The Church's year", pic: "yearKept" },
  close: { n: 7, kept: true, close: true, title: "Your first week is kept.", pic: "parish" },
};
const X = `<button type="button" aria-label="Dismiss" class="wkc-x"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
const CH = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>`;
const marks = (n, kept) => `<span class="wkc-marks" aria-hidden="true">${Array.from({ length: 7 }, (_, i) => `<i data-on="${i < n - 1 || (kept && i < n) ? "kept" : i === n - 1 ? "now" : ""}"></i>`).join("")}</span>`;
export const card = (d) => { const [src, at, kind] = PIC[d.pic]; return `<div class="wkc" data-kind="${kind}" ${d.kept && !d.close ? "data-kept" : ""}><img src="${data(src)}" style="object-position:${at}" alt="">
  <div class="wkc-t">${d.kept ? "" : `<p class="wkc-l">Your first week</p>`}<p class="wkc-h">${d.title}</p>${d.line ? `<p class="wkc-b">${d.line}</p>` : ""}${d.kept ? "" : `<p class="wkc-go">Begin ${CH}</p>`}${marks(d.n, d.kept)}</div>${X}</div>`; };
export const CSS = `
.wkc{position:relative;overflow:hidden;border-radius:20px;background:rgb(255 255 255/.06);font-family:var(--font-sans);color:var(--color-paper);min-height:172px;display:flex;align-items:center}
.wkc[data-kept]{min-height:124px}
.wkc p{margin:0}
.wkc img{position:absolute;inset-block:0;inset-inline-end:0;width:50%;height:100%;object-fit:cover;-webkit-mask-image:linear-gradient(to right,transparent,rgb(0 0 0/.55) 24%,#000 46%)}
.wkc[data-kind="art"] img{width:66%;-webkit-mask-image:linear-gradient(to right,transparent 20%,rgb(0 0 0/.5) 42%,#000 66%)}
.wkc[data-kept] img{opacity:.6;width:41%}
.wkc-t{position:relative;width:56%;padding-block:20px;padding-inline:20px 0}
.wkc-l{font-size:15px;line-height:1.35;color:rgb(255 255 255/.66)}
.wkc-h{font-size:22px;line-height:1.16;font-weight:600;letter-spacing:-.02em;text-wrap:balance}
.wkc-l+.wkc-h{margin-top:5px}
.wkc-b{font-size:15px;line-height:1.38;color:rgb(255 255 255/.66);margin-top:6px!important}
.wkc-go{display:flex;align-items:center;gap:4px;font-size:16px;font-weight:600;margin-top:14px!important}
.wkc-marks{display:flex;gap:5px;margin-top:18px;max-width:172px}
.wkc-marks i{flex:1;height:3px;border-radius:9px;background:rgb(255 255 255/.2)}
.wkc-marks i[data-on="kept"],.wkc-marks i[data-on="now"]{background:var(--color-paper)}
.wkc-x{position:absolute;top:5px;inset-inline-end:5px;width:44px;height:44px;display:grid;place-items:center;color:#fff}
.wkc-x::before{content:"";position:absolute;inset:5px;border-radius:99px;background:rgb(0 0 0/.42)}
.wkc-x svg{position:relative}
[dir="rtl"] .wkc img{-webkit-mask-image:linear-gradient(to left,transparent,rgb(0 0 0/.55) 24%,#000 46%)}
[dir="rtl"] .wkc[data-kind="art"] img{-webkit-mask-image:linear-gradient(to left,transparent 20%,rgb(0 0 0/.5) 42%,#000 66%)}
[dir="rtl"] .wkc-go svg{transform:scaleX(-1)}
`;
export async function place(page, d) {
  await page.addStyleTag({ content: CSS });
  await page.evaluate((html) => {
    const week = document.querySelector(".tf-week"), tf = document.querySelector(".tf"); week?.remove();
    const slot = document.createElement("div"); slot.className = "wslot"; slot.id = "wslot"; slot.innerHTML = html;
    const col = tf.nextElementSibling; col.prepend(slot); col.style.paddingTop = "28px";
  }, card(d));
  await page.waitForTimeout(600);
}
if (process.argv[1].endsWith("card.mjs")) {
  const jobs = (process.env.JOBS || Object.keys(DAYS).join(",")).split(",");
  const b = await launch(); const queue = [...jobs];
  await Promise.all(Array.from({ length: 4 }, async () => { for (let d; (d = queue.shift()); ) {
    const { c, page } = await phone(b, WEB, { scale: 2, page: "/today/", keys });
    await place(page, DAYS[d]);
    if (process.env.OPEN) await page.screenshot({ path: `try/new-${d}-open.png` });
    const r = await page.evaluate(() => { const e = document.querySelector("#wslot"); const y = e.getBoundingClientRect().top; document.scrollingElement.scrollTo(0, y - 330); const q = e.getBoundingClientRect(); return { h: Math.round(q.height), top: Math.round(y) }; });
    await page.waitForTimeout(600);
    await page.screenshot({ path: `try/new-${d}.png` });
    await page.locator("#wslot").screenshot({ path: `try/card-${d}.png` });
    console.log(d, "top as it opens", r.top, "height", r.h);
    await c.close();
  } }));
  await b.close();
}
