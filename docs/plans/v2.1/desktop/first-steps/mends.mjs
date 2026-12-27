// The small mends after the checker's walk (after-check.patch), measured in a browser.
//
//   node docs/plans/v2.1/desktop/first-steps/mends.mjs <port> [<folder for pictures>]
import { launch, openPurify, still, visitor } from "./open.mjs";

const [port, out] = process.argv.slice(2);
const ALL = ["en", "el", "ru", "uk", "bg", "sr", "ro", "ka", "ar", "ur", "fr", "de", "es", "it", "pt", "pl", "hu", "tr", "fil", "id", "ne"];
const b = await launch();
let bad = 0;
const say = (ok, ...what) => { if (!ok) bad++; console.log(ok ? "ok  " : "BAD ", ...what); };

/** Stands on a step with their answers kept, as a page loaded again does. */
async function stand(step, { w, h, l = "en", church = "oca", before = async () => {} }) {
  const v = await visitor(b, { port, w, h, l, phone: w < 900 && h < 1000 });
  await v.ctx.addInitScript(({ step, church }) => {
    const s = (k, x) => localStorage.setItem(k, x);
    if (localStorage.getItem("purify:onboarding.first")) return;
    s("purify:onboarding.first", JSON.stringify({ at: step, from: "welcome", route: "new", seen: [step] }));
    if (step === "prayer") return;
    s("purify:onboarding.stage", "assessment"); s("purify:background", "orthodox"); s("purify:level", "practicing"); s("purify:church", church);
    s("purify:intents", '["gospels"]'); s("purify:intent", "gospels");
  }, { step, church });
  await before(v);
  await v.page.goto(`${v.site}/`, { waitUntil: "load" });
  if (w < 900) await v.page.goto(`${v.site}/signup`, { waitUntil: "load" });
  if (!(await v.page.waitForSelector(`[data-first-steps="${step}"]`, { timeout: w < 900 ? 9000 : 900 }).catch(() => null))) await openPurify(v, step);
  await still(v.page, 1300);
  return v;
}
const shot = (v, name) => (out ? v.page.screenshot({ path: `${out}/${name}.png` }) : null);
const pool = async (jobs) => void (await Promise.all([0, 1, 2, 3].map(async () => { for (let j; (j = jobs.shift()); ) await j().catch((x) => say(false, "ERR", x.message.split("\n")[0])); })));

const jobs = [];
// The prayer: no line holds the end of the names and the start of what is asked, and none breaks a phrase that fits it.
for (const l of ALL) for (const [w, h] of [[360, 640], [390, 844], [820, 1180], [1024, 768], [1440, 900], [2560, 1300]]) jobs.push(async () => {
  const v = await stand("prayer", { w, h, l });
  const m = await v.page.evaluate(() => {
    const [a, c] = document.querySelectorAll('[data-first-screen="prayer"] p > span');
    const lines = (e) => { const r = document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size; };
    const e = document.querySelector("[data-first-steps]");
    const cut = [...document.querySelectorAll('[data-first-screen="prayer"] p > span > span')].filter((p) => lines(p) > 1).map((p) => p.textContent);
    return { cut, apart: c.getBoundingClientRect().top >= a.getBoundingClientRect().bottom - 2, one: c.getBoundingClientRect().top === a.getBoundingClientRect().top, lines: [lines(a), lines(c)], tall: e.scrollHeight - e.clientHeight, room: Math.round(document.querySelector(".fs-room")?.getBoundingClientRect().height ?? 0) };
  });
  say(m.apart && m.tall <= 0, "prayer", l, `${w}x${h}`, "lines", m.lines.join("+"), "scrolls", m.tall, "picture", m.room, m.cut.length ? `wider than the line: ${m.cut.join(" | ")}` : "");
  if (["en", "ka", "ar"].includes(l)) await shot(v, `prayer-${l}-${w}`);
  await v.ctx.close();
});
// The week: nobody scrolls for empty room.
for (const l of ALL) for (const [w, h] of [[1280, 720], [1366, 740], [1280, 800], [1440, 900], [1280, 660], [1024, 600]]) jobs.push(async () => {
  const v = await stand("week", { w, h, l });
  const m = await v.page.evaluate(() => {
    const e = document.querySelector("[data-first-steps]"), q = e.querySelector(".fs-way button").getBoundingClientRect();
    return { tall: e.scrollHeight - e.clientHeight, under: Math.round(e.scrollHeight - e.scrollTop - q.bottom) };
  });
  say(m.tall <= 0 || (h < 700 && m.under <= 33), "week", l, `${w}x${h}`, "scrolls", m.tall, "room under the button", m.under);
  if (l === "en" || l === "fr") await shot(v, `week-${l}-${w}x${h}`);
  await v.ctx.close();
});
// Their Church is in sight for whoever comes back to it, by a load and by the arrow.
for (const [w, h] of [[844, 390], [667, 375], [390, 500], [390, 844], [1440, 900]]) for (const way of ["load", "arrow"]) jobs.push(async () => {
  const v = await stand(way === "load" ? "church" : "intent", { w, h, church: "serbia" });
  if (way === "arrow") { await v.page.click('[data-first-steps] .fs-top button'); await v.page.waitForSelector('[data-first-steps="church"]'); await still(v.page, 1300); }
  const m = await v.page.evaluate(() => {
    const r = document.querySelector('.fs-list [aria-pressed="true"]').getBoundingClientRect(), foot = document.querySelector(".fs-list-foot").getBoundingClientRect(), l = document.querySelector(".fs-list").getBoundingClientRect();
    return { at: [Math.round(r.top), Math.round(r.bottom)], under: Math.min(foot.top, innerHeight), from: Math.max(0, l.top) };
  });
  say(m.at[0] >= m.from && m.at[1] <= m.under + 1, "church", way, `${w}x${h}`, "stands at", m.at, "foot at", Math.round(m.under));
  await shot(v, `church-${way}-${w}x${h}`);
  await v.ctx.close();
});
// "Fast-free" is never cut at its hyphen, and a picture that never comes leaves no mark.
for (const w of [1024, 1100, 1280]) jobs.push(async () => {
  const v = await stand("church", { w, h: 768 });
  const m = await v.page.evaluate(() => { const s = document.querySelector(".fs-side-day p span span"); const r = document.createRange(); r.selectNodeContents(s); return { says: s.textContent, lines: r.getClientRects().length }; });
  say(m.lines === 1, "side", w, m.says, "lines", m.lines);
  await shot(v, `side-${w}`);
  await v.ctx.close();
});
jobs.push(async () => {
  const v = await stand("prayer", { w: 1440, h: 900, before: (v) => v.ctx.route(/prayers\.v4\.jpg/, (r) => r.abort()) });
  const seen = await v.page.evaluate(() => getComputedStyle(document.querySelector(".fs-side-img")).visibility);
  say(seen === "hidden", "a picture that never comes is", seen);
  await shot(v, "side-broken");
  await v.ctx.close();
});
await pool(jobs);
await b.close();
console.log(bad, "bad");
process.exitCode = bad ? 1 : 0;
