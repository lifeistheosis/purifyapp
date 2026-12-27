// The mends after round 1's check, walked. Run in a copy that holds profile.patch and after-check.patch, with the website
// built and started as reader.mjs says.
//   node docs/plans/v2.1/desktop/profile/kept/after-check.mjs <port> <folder for the pictures>
import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire(new URL("../../../../../../package.json", import.meta.url));
const { chromium } = require("playwright");
const { KINDS } = await import("../../../suggestions/notes/shoot.mjs");
const { signIn, PROFILE } = await import("../../../suggestions/notes/reader.mjs");
const [port, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const day = "2027-01-29";
let bad = 0;
const must = (ok, what) => { if (!ok) bad += 1; console.log(`  ${ok ? "ok  " : "NO  "} ${what}`); };
const NAMES = { 24: "konstantinospapadopoulos", 34: "konstantinospapadopoulosthegreater", 44: "konstantinospapadopoulosthegreaterofkavala12", 60: "Wolfeschlegelsteinhausenbergerdorffwelchevoralternwarengewis", plain: "Catherine of the Mountain" };
/** `answer`: "now", a number of milliseconds, or "never", for what the website says of the card. */
async function page({ w = 390, path = "/account/profile", name = PROFILE.name, first = false, answer = "now", locale, color = null, plain = false, light = false }) {
  const ctx = await b.newContext({ colorScheme: "dark", timezoneId: "America/New_York", ...(w < 700 ? KINDS.phone : {}), viewport: { width: w, height: w < 700 ? 844 : 900 }, deviceScaleFactor: 2 });
  await ctx.addInitScript(([l, li]) => {
    localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished", "2.1": "finished" }));
    if (l) { localStorage.setItem("purify:locale", l); document.cookie = `purify_locale=${l};path=/`; }
    if (li) localStorage.setItem("purify:readingMode", "parchment");
  }, [locale, light]);
  await signIn(ctx, port, day);
  const profile = { ...PROFILE, name, ...(plain ? { status: null, badges: [], allBadges: [] } : {}), cosmetics: { ...PROFILE.cosmetics, nameColor: color }, saved: { ...PROFILE.saved, nameColor: color } };
  await ctx.addInitScript(([card, gone]) => { if (gone) for (const k of ["purify.myCard", "purify.myBadges", "purify.myPicture"]) localStorage.removeItem(k); else { const k = JSON.parse(localStorage.getItem("purify.myCard")); localStorage.setItem("purify.myCard", JSON.stringify({ ...k, card: { ...k.card, ...card } })); } }, [{ name, cosmetics: profile.cosmetics }, first]);
  await ctx.route("**/api/profile/me*", async (r) => { if (answer === "never") return; if (answer !== "now") await new Promise((x) => setTimeout(x, answer)); await r.fulfill({ json: { profile } }).catch(() => {}); });
  const p = await ctx.newPage(); await p.clock.setFixedTime(new Date(`${day}T09:20:00-05:00`));
  await p.goto(`http://localhost:${port}${path}`, { waitUntil: "load" });
  return { ctx, p };
}
const nameBox = (p) => p.evaluate(() => {
  const face = [...document.querySelectorAll("[data-sans-headings] [role=heading], [data-sans-headings] h2")].find((e) => e.getClientRects().length); if (!face) return null;
  const span = face.querySelector("span"), card = face.closest("a, [class*=rounded]") ?? face.parentElement; const range = document.createRange(); range.selectNodeContents(span);
  const r = [...range.getClientRects()], c = card.getBoundingClientRect();
  return { lines: r.length, cut: Math.max(0, ...r.map((x) => Math.max(c.left - x.left, x.right - c.right))), wide: document.documentElement.scrollWidth - innerWidth };
});
console.log("\nA long name on the reader's own card");
for (const w of [360, 390, 800, 1024, 1440]) for (const n of [24, 34, 60, "plain"]) {
  const { ctx, p } = await page({ w, name: NAMES[n] }); await p.waitForTimeout(1200); const m = await nameBox(p);
  must(m && m.cut < 0.5 && m.wide <= 0, `${w}, ${n === "plain" ? "three plain words" : `${n} letters in one word`}: whole, on ${m?.lines} line(s), cut ${m?.cut.toFixed(1)}, page past the screen ${m?.wide}`);
  if ((w === 390 || w === 1440) && n === 34) await p.screenshot({ path: `${out}/name-${w}.png` }); await ctx.close();
}
console.log("\nThe editor with such a name");
for (const w of [360, 390, 1440]) for (const n of [38, 44, 60]) {
  const { ctx, p } = await page({ w, path: "/account/profile/edit" }); await p.waitForTimeout(1500);
  const field = p.locator('input:not([type=file]):visible').first(); await field.fill(NAMES[60].slice(0, n)); await p.waitForTimeout(400);
  const m = await p.evaluate(() => { const s = [...document.querySelectorAll("button")].filter((e) => /^Save/.test(e.innerText) && e.getClientRects().length).map((e) => e.getBoundingClientRect()); return { wide: document.documentElement.scrollWidth - innerWidth, save: s.length > 0 && s.every((r) => r.left >= 0 && r.right <= innerWidth) }; });
  must(m.save && m.wide <= 0, `${w}, ${n} letters: Save is on the screen, page past it ${m.wide}`);
  if (w === 390 && n === 60) await p.screenshot({ path: `${out}/editor-390.png` }); await ctx.close();
}
console.log("\nA first visit from a device");
const seen = (p) => p.evaluate(() => { const vis = (s) => [...document.querySelectorAll(s)].some((e) => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden"); return { outline: vis("[data-profile-outline=card]"), days: vis("[data-life-kept], [data-streak-row], [data-you-life]"), way: vis("[data-profile-account], [data-account-dashboard] nav, [data-account-dashboard] [role=tablist]"), words: (document.querySelector("main") ?? document.body).innerText.replace(/\s+/g, " ").slice(0, 160) }; });
for (const w of [390, 1440]) {
  const { ctx, p } = await page({ w, first: true, answer: "never" }); await p.waitForTimeout(1500); const a = await seen(p); await p.screenshot({ path: `${out}/first-${w}-waiting.png` });
  await p.waitForTimeout(4500); const z = await seen(p); await p.screenshot({ path: `${out}/first-${w}-no-answer.png` });
  must(a.outline && (w > 700 || a.way), `${w}, no answer yet: the card's outline, ${w > 700 ? "" : "the row to the account under it, "}and "${a.words}"`);
  must(!z.outline && z.way && /Catherine/.test(z.words + (await p.innerText("body"))), `${w}, no answer ever: after a few seconds the reader's name stands, with every way on`); await ctx.close();
}
for (const w of [390, 1440]) for (const plain of [false, true]) for (const answer of [400, 6000]) {
  const { ctx, p } = await page({ w, first: true, answer, plain });
  const at = () => p.evaluate(() => { const e = [...document.querySelectorAll("[data-profile-account], [data-account-dashboard] [aria-current=page]")].find((x) => x.getClientRects().length && getComputedStyle(x).visibility !== "hidden"); return e ? Math.round(e.getBoundingClientRect().top + scrollY) : null; });
  await p.waitForTimeout(answer === 400 ? 150 : 5000); const was = await at(); await p.waitForTimeout(answer === 400 ? 2500 : 3500); const now = await at(); const s = await seen(p);
  must(!s.outline && now !== null, `${w}, ${plain ? "no status, no badges" : "a full card"}, an answer after ${answer} ms: the card stands. The row under it was at ${was}, is at ${now}`); await ctx.close();
}
await b.close(); console.log(bad ? `\n${bad} NOT well` : "\nall well"); process.exit(bad ? 1 : 0);
