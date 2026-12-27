// The greeting's words and lines, by name, language and width, before the page wakes and after; and a feast's name as it was.
import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire("/home/user/today-three/package.json")("playwright");
const reader = await import("/home/user/purifyapp/docs/plans/v2.1/suggestions/notes/reader.mjs");
const S = "/tmp/claude-0/s/086583320301/scratchpad", port = 3331, at = new Date("2027-01-27T14:00:00Z");
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
const lines = () => { const e = document.querySelector("#today-dateline"); const r = document.createRange(); const out = []; let last = null; const w = document.createTreeWalker(e, 4); let n; while ((n = w.nextNode())) for (let i = 0; i < n.length; i++) { r.setStart(n, i); r.setEnd(n, i + 1); const c = r.getClientRects()[0]; if (!c) continue; if (last === null || Math.abs(c.top - last) > 8) { out.push(""); last = c.top; } out[out.length - 1] += n.data[i]; } const box = e.getBoundingClientRect(); return { lines: out.map((l) => l.trim()).join(" / "), over: Math.max(document.documentElement.scrollWidth - innerWidth, e.scrollWidth - Math.ceil(box.width)) }; };
const CALLED = { Nina: "Nina", Ven: "Ven", "Fr. John": "Fr. John", "Archim. Chrysostomos": "Archim. Chrysostomos", "Fr.": "Fr", "": "" };
let bad = 0; fs.writeFileSync(`${S}/clock`, at.toISOString());
const jobs = []; for (const lang of ["en", "ar"]) for (const w of [320, 390, 1280, 1440]) for (const name of Object.keys(CALLED)) jobs.push({ lang, w, name });
async function one({ lang, w, name }) {
  const c = await b.newContext({ viewport: { width: w, height: w < 768 ? 844 : 900 }, isMobile: w < 768, timezoneId: "America/New_York", locale: "en-US" });
  await reader.signIn(c, port, "2027-01-27", "1");
  await c.addInitScript(() => { for (const [a, v] of Object.entries({ "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify:secondchance.done": "1", "purify:tour": '{"2.0":"finished"}' })) localStorage.setItem(a, v); });
  const session = { access_token: "drawing", refresh_token: "drawing", token_type: "bearer", expires_in: 3600, expires_at: 1_900_000_000, user: { id: "00000000-0000-4000-8000-000000000031", aud: "authenticated", role: "authenticated", app_metadata: {}, identities: [], user_metadata: name ? { display_name: name } : {} } };
  await c.addCookies([{ name: "purify_locale", value: lang, url: `http://localhost:${port}` }, { name: "sb-127-auth-token", value: encodeURIComponent(JSON.stringify(session)), url: `http://localhost:${port}` }]);
  const see = async (awake) => {
    const p = await c.newPage(); await p.clock.setFixedTime(at);
    if (!awake) await p.route((u) => /\/_next\/static\/.*\.js/.test(u.pathname), (r) => r.abort());
    await p.goto(`http://localhost:${port}/prayers/today`, { waitUntil: "load" }); await p.waitForFunction(() => document.querySelector("#today-dateline")?.getClientRects().length, null, { timeout: 15000 }); await p.evaluate(() => document.fonts.ready);
    if (awake) { await p.waitForFunction(() => !document.querySelector("#today-first").hasAttribute("data-at"), null, { timeout: 20000 }); await p.waitForTimeout(1200); }
    const r = await p.evaluate(lines); if (awake && process.env.SHOTS && name) await p.screenshot({ path: `${S}/g/${lang}-${w}-${name.replace(/\W/g, "")}.png` }); await p.close(); return r;
  };
  const asleep = await see(false), awake = await see(true), flat = awake.lines.replaceAll(" / ", " ");
  const yes = asleep.lines === awake.lines && awake.over <= 0 && !/\.\.$/.test(flat) && (lang !== "en" || (flat === `Good morning${CALLED[name] ? `, ${CALLED[name]}` : ""}.` && !awake.lines.startsWith("Good /") && !awake.lines.includes("Fr. /")));
  if (!yes) bad++; await c.close(); return `${yes ? "ok" : "NO"} ${lang} ${w} "${name}": ${awake.lines}${asleep.lines === awake.lines ? "" : `   (asleep: ${asleep.lines})`}${awake.over > 0 ? ` over ${awake.over}` : ""}`;
}
for (let i = 0; i < jobs.length; i += 4) for (const l of await Promise.all(jobs.slice(i, i + 4).map(one))) console.log(l);
// A feast's day: the title is as high as its lines and no higher, before the page wakes and after, for a guest and for a reader.
const feast = new Date("2027-01-06T14:00:00Z"); fs.writeFileSync(`${S}/clock`, feast.toISOString()); await new Promise((r) => setTimeout(r, 300));
for (const w of [320, 390, 768, 1024, 1440]) for (const guest of [true, false]) {
  const c = await b.newContext({ viewport: { width: w, height: 900 }, timezoneId: "America/New_York" });
  if (!guest) await reader.signIn(c, port, "2027-01-06", "1");
  await c.addInitScript(() => { for (const [a, v] of Object.entries({ "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify:tour": '{"2.0":"finished"}' })) localStorage.setItem(a, v); });
  for (const awake of [false, true]) {
    const p = await c.newPage(); await p.clock.setFixedTime(feast);
    if (!awake) await p.route((u) => /\/_next\/static\/.*\.js/.test(u.pathname), (r) => r.abort());
    await p.goto(`http://localhost:${port}/prayers/today`, { waitUntil: "load" }); await p.waitForFunction(() => document.querySelector("#today-dateline")?.getClientRects().length); await p.evaluate(() => document.fonts.ready);
    if (awake) await p.waitForFunction(() => !document.querySelector("#today-first").hasAttribute("data-at"), null, { timeout: 20000 });
    if (process.env.OLD) await p.evaluate(() => { document.querySelector("[data-f=who]").style.display = "inline-block"; }); // the fault, to see the check turn red
    const l = await p.evaluate(lines), h = await p.evaluate(() => { const e = document.querySelector("#today-dateline"); return [e.getBoundingClientRect().height, parseFloat(getComputedStyle(e).lineHeight)]; });
    const yes = Math.abs(h[0] - h[1] * l.lines.split(" / ").length) < 1.5; if (!yes) bad++;
    console.log(yes ? "ok" : "NO", "feast", w, guest ? "guest" : "reader", awake ? "awake" : "asleep", l.lines, h.map(Math.round).join(" of "));
    await p.close();
  }
  await c.close();
}
fs.writeFileSync(`${S}/clock`, ""); await b.close(); console.log(bad ? `${bad} NO` : "all ok");
