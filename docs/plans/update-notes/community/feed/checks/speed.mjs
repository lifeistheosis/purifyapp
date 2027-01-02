// Is it lighter to the hand? The same things done by a finger in two of the app's exports, turn about: Community opened from Discover with fifty posts, a like,
// Ask a Priest and back to All, a post's replies, the way back, and words typed. The processor six times slower, motion on, each answer of the server 200 ms late.
//   APP_TREE=… node speed.mjs <new export> <old export> [times, 5]     ONLY=open,like  RATE=6  LATE=200  JSON=<file>
// Of each: how long until it is there (from the finger's lift), the longest the screen stood still, and the work in pieces of 50 ms and more. The middle of all the times.
import { spawnSync } from "node:child_process"; import fs from "node:fs";
const RATE = +(process.env.RATE ?? 6), LATE = +(process.env.LATE ?? 200), only = process.env.ONLY?.split(","); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
if (!process.env.ONE) {
  const [next, was, times = "5"] = process.argv.slice(2); const runs = { now: [], before: [] };
  for (let t = 0; t < +times; t++) for (const which of t % 2 ? ["now", "before"] : ["before", "now"]) {
    const r = spawnSync(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, ONE: which, APP_OUT: which === "now" ? next : was }, encoding: "utf8", maxBuffer: 1e8 });
    const line = r.stdout.split("\n").find((l) => l.startsWith("{")); if (!line) { console.log(which, "did not finish:", (r.stderr || r.stdout).split("\n").filter((l) => !/Warning|Reparsing|eliminate|trace-warn/.test(l)).slice(0, 4).join(" | ")); continue; } runs[which].push(JSON.parse(line));
  }
  const mid = (a) => { const x = a.filter((v) => typeof v === "number").sort((p, q) => p - q); return x.length ? Math.round(x[Math.floor(x.length / 2)]) : "-"; }; if (process.env.JSON) fs.writeFileSync(process.env.JSON, JSON.stringify(runs));
  console.log(`the middle of ${runs.before.length} and ${runs.now.length}, in ms, before > now`); const steps = [...new Set([...runs.before, ...runs.now].flatMap((r) => Object.keys(r)))];
  for (const s of steps) { const of = (w, k) => mid(runs[w].map((r) => r[s]?.[k])); console.log(`${s.padEnd(34)} there ${of("before", "came")} > ${of("now", "came")}   stood still ${of("before", "still")} > ${of("now", "still")}   work ${of("before", "work")} > ${of("now", "work")}`); }
  process.exit(0);
}
const { launch, openApp } = await import("../../../system/checks/lib.mjs"); const { community, NOW, DAY, ID } = await import("./sample.mjs"); const old = process.env.ONE === "before";
// Fifty posts: the sample's own, and the readers' among them again under other names of theirs.
const all = community(NOW), ask = (q = "") => ({ searchParams: new URLSearchParams(q) }), base = all["/api/community/posts"](ask()).posts, plain = base.filter((p) => p.category !== "feast" && !p.pinned_at && !p.removed_by_author), fifty = [...base];
for (let n = 0; fifty.length < 50; n++) fifty.push({ ...plain[n % plain.length], id: `70000000-0000-4000-8000-${String(n + 1).padStart(12, "0")}`, created_at: new Date(NOW - (40 + n) * 3600e3).toISOString() });
const late = (v) => async (u, q) => { await sleep(LATE); return typeof v === "function" ? v(u, q) : v; }; const answers = Object.fromEntries(Object.entries(all).map(([k, v]) => [k, /^\/api\/community\//.test(k) ? late(v) : v]));
answers["/api/community/posts"] = late((u, q) => (u.searchParams.get("category") === "question" ? all["/api/community/posts"](u, q) : { posts: fifty, nextCursor: null, hasMore: false }));
const b = await launch(); const { page, cdp } = await openApp(b, "/discover/", { day: DAY, time: "09:20", answers, wait: 3500 }); const out = {};
await page.evaluate(() => { window.__long = []; window.__at = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__long.push([e.startTime, e.duration]); }).observe({ type: "longtask" }); const f = (t) => { window.__at.push(performance.now()); requestAnimationFrame(f); }; requestAnimationFrame(f); });
const clock = () => page.evaluate(() => performance.now());
/** Where a piece stands: the first that is seen and answers `q`, inside the smallest box round the words `by`, when given. */
const spot = (q, by = null) => page.evaluate(([q, by]) => { const seen = (e) => { const r = e.getBoundingClientRect(); return e.getClientRects().length && r.width > 1 && getComputedStyle(e).visibility !== "hidden"; }; let es = [...document.querySelectorAll(q)].filter(seen); if (by) { const box = [...document.querySelectorAll("article")].find((a) => seen(a) && a.textContent.includes(by)); es = es.filter((e) => box?.contains(e)); } const e = es[0]; if (!e) return null; e.scrollIntoView({ block: "center", behavior: "instant" }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, [q, by]);
const lift = async (p) => { await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [p] }); await sleep(60); const t = await clock(); cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }).catch(() => {}); return t; };
const seesWords = (words) => [...document.querySelectorAll("p, h1, h2, h3, span")].some((e) => { if (!e.textContent.includes(words) || e.childElementCount > 2) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(e).visibility !== "hidden"; });
/** One thing done: the tap, until `there`, and until the page has kept its pace for 400 ms. */
const step = async (name, at, there, arg) => {
  if (only && !only.includes(name.split(",")[0])) return; const p = typeof at === "function" ? await at() : at; if (!p) { out[name] = { came: null }; return; } await sleep(700); await cdp.send("Emulation.setCPUThrottlingRate", { rate: RATE }); await sleep(300);
  const from = await lift(p); const came = await page.waitForFunction(there, arg, { polling: "raf", timeout: 15000 }).then(clock, () => null); let to = came ?? (await clock());
  for (let i = 0; i < 20; i++) { await sleep(400); const t = await clock(); const busy = await page.evaluate((t) => window.__long.some(([s, d]) => s + d > t - 400), t); to = t; if (!busy) break; }
  const got = await page.evaluate(([from, to]) => { const at = window.__at.filter((t) => t >= from - 20 && t <= to); let still = 0; for (let i = 1; i < at.length; i++) still = Math.max(still, at[i] - at[i - 1]); const long = window.__long.filter(([s]) => s >= from && s <= to); return { still, work: long.reduce((n, [, d]) => n + d, 0) }; }, [from, to]);
  out[name] = { came: came === null ? null : came - from, ...got }; await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 }); await sleep(500);
};
const VERSE = "I keep coming back to this one", LONG = "For whoever is standing at the back", REPLY = "I was at the back for two years";
/** A post is there: a card with its words stands on the screen. */
const seesPost = () => [...document.querySelectorAll("article")].some((a) => { const r = a.getBoundingClientRect(); return r.height > 60 && r.top < innerHeight - 90 && r.bottom > 0 && a.textContent.length > 60 && !a.closest("[aria-busy=true]"); });
await step("open, from Discover", () => spot('a[href="/community/"], a[href="/community"]'), seesPost);
await sleep(2500); await step("like, on a card", () => spot('button[aria-label="Like"]', VERSE), (w) => [...document.querySelectorAll("article")].some((a) => a.getClientRects().length && a.textContent.includes(w) && a.querySelector('button[aria-pressed="true"]')?.textContent.trim() === "13"), VERSE);
await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); const chip = (name) => page.evaluate((name) => { const e = [...document.querySelectorAll("button")].find((e) => e.getClientRects().length && e.textContent.trim() === name); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, name);
await step("priest, Ask a Priest", () => chip("Ask a Priest"), (w) => ![...document.querySelectorAll("article")].some((a) => a.getClientRects().length && a.textContent.includes(w)), VERSE);
await step("all, back to All", () => chip("All"), (w) => [...document.querySelectorAll("article")].some((a) => a.getClientRects().length && a.textContent.includes(w)), VERSE);
await step("replies, a post and its replies", () => (old ? spot('button[aria-controls$="-replies"]', LONG) : spot('.post-actions > button:last-child', LONG)), seesWords, REPLY);
if (!only || only.includes("type")) { // Words typed into the field: how long each letter waits for its frame.
  const f = await spot('[data-reply-box] textarea'); if (f) { await lift(f); await sleep(900); await page.evaluate(() => { window.__ev = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (/^key|input/.test(e.name)) window.__ev.push(e.duration); }).observe({ type: "event", durationThreshold: 16 }); }); await cdp.send("Emulation.setCPUThrottlingRate", { rate: RATE }); await sleep(300); await page.keyboard.type("Thank you for this", { delay: 130 }); await sleep(500); const ev = (await page.evaluate(() => window.__ev)).sort((p, q) => p - q); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 }); out["type, a letter"] = { came: ev.length ? ev[Math.floor(ev.length / 2)] : null, still: ev.at(-1) ?? null, work: null }; await page.evaluate(() => document.activeElement?.blur()); await sleep(500); } else out["type, a letter"] = { came: null }; }
await step("back, to the feed", () => (old ? spot('button[aria-controls$="-replies"]', LONG) : spot("[data-back-bar] button")), old ? (w) => ![...document.querySelectorAll("p")].some((e) => e.getClientRects().length && e.textContent.includes(w)) : () => !document.querySelector("[data-post-page]"), REPLY);
await b.close(); console.log(JSON.stringify(out));
