// Traffic by finger, on a phone and on a tablet: the readers' points, a country's sheet, the reader's card, his old links, the search,
// the eye, and the odd moments. node ../../gift/check/run.mjs <tree> ../../traffic/check/hands[:part] --built
import { call, check, end, fault, faults, note, rows, session, sql, wait } from "../../gift/check/lib.mjs";
import { OUT, shut } from "../../gift/check/browser.mjs";
import { at, cardOf, num, owner, squash, tapLand } from "./lib.mjs";
import * as seed from "./seed.mjs";
await seed.seed(); await seed.tellLive(); const only = process.argv[2]?.split(",");
const words = (o) => o.main.innerText().then(squash); const lit = (o) => o.page.evaluate(() => [document.querySelector("[data-phone-views] [aria-current]")?.innerText.trim(), document.querySelectorAll("[data-phone-views] button").length, document.querySelector('[aria-label="What is in use"] [aria-pressed="true"]')?.innerText.trim() ?? null]);
const reader = (o) => o.page.evaluate(() => document.querySelector("[data-live-reader-card]")?.getAttribute("aria-label") ?? null);
const close = async (o) => { for (const name of ["Close", "Close the card"]) { const b = o.page.getByRole("button", { name, exact: true }).locator("visible=true").first(); if (await b.count()) await o.tap(b).catch(() => {}); } await wait(420); };
const WAYS = {
  // An address he has kept, or one a page of the admin leads to: which name it opens, and is that name lit.
  async links() {
    const o = await at("traffic"); const got = {}; for (const t of ["traffic", "traffic-map", "traffic-live", "sources", "onboarding", "screens", "engagement", "in-use", "growth", "live", "audience"]) { await o.go(t); await wait(250); const [name, k, use] = await lit(o); got[t] = `${name ?? "?"}${use ? ` (${use})` : ""} of ${k}`; }
    check(/^Now of 4/.test(got.traffic) && /^Now/.test(got["traffic-map"]) && /^Now/.test(got["traffic-live"]) && /^Where from/.test(got.sources) && /^New readers/.test(got.onboarding) && /^In use \(Screens\)/.test(got.screens) && /^In use \(Features\)/.test(got["in-use"]), `every link opens a lit name: ${Object.entries(got).map(([k, v]) => `${k}: ${v}`).join("; ")}`); await o.done();
  },
  // The search on a phone finds the seven old names, and lists the four.
  async search() {
    const o = await at("traffic"); const out = {}; for (const q of ["map", "live", "sources", "onboarding", "screens", "in use", "overview", "where from"]) { await o.tap(o.page.getByRole("button", { name: "Search the admin" })); const f = o.page.locator('input:visible').first(); await f.fill(q); await wait(200); const list = await o.page.evaluate(() => [...document.querySelectorAll('[role="option"], [role="listbox"] button')].filter((x) => x.getClientRects().length).map((x) => x.innerText.split("\n")[0].trim())); out[q] = list.slice(0, 3); await o.tap(o.page.getByRole("button", { name: "Close the search" })); await wait(100); }
    check(["map", "live"].every((q) => out[q].some((x) => /Traffic: Now/.test(x))) && out.sources.some((x) => /Where from/.test(x)) && out.onboarding.some((x) => /New readers/.test(x)) && ["screens", "in use"].every((q) => out[q].some((x) => /In use/.test(x))), `the search by the rail's old names: ${Object.entries(out).map(([k, v]) => `"${k}" ${v.join(", ") || "nothing"}`).join("; ")}`); await o.done();
  },
  // A finger on every reader's point: does the reader's own card come within reach?
  async points() {
    for (const width of [390, 800]) {
      const o = await at("traffic", { width }); const reached = [], lost = [], more = [];
      const spots = await o.page.evaluate(() => [...document.querySelectorAll('.adm-canvas button[aria-label^="A reader in"]')].map((b) => { const r = b.getBoundingClientRect(); return { label: b.getAttribute("aria-label"), x: r.x + r.width / 2, y: r.y + r.height / 2 }; }));
      for (const s of spots) {
        await o.page.evaluate(() => scrollTo(0, 0)); const back = o.page.getByRole("button", { name: /whole/i }).locator("visible=true").first(); if (await back.count()) { await o.tap(back); await wait(420); } if (s.x < 0 || s.x > width) { lost.push(`${s.label} stands past the edge`); continue; }
        await o.page.touchscreen.tap(Math.min(width - 2, Math.max(2, s.x)), s.y); await wait(330); let who = await reader(o); const card = await cardOf(o); let way = "at once";
        if (!who && card) { const row = o.page.locator('[role="dialog"]:visible ul button'); const names = await row.allInnerTexts(); way = `${card[0]}'s ${width < 768 ? "sheet" : "card"}`; const city = s.label.replace("A reader in ", "").split(",")[0]; const i = names.findIndex((t) => t.startsWith(city)); if (i >= 0) { await o.tap(row.nth(i)); await wait(250); who = await reader(o); } else { way += names.length ? `, which names ${names.map((t) => t.split("\n")[0]).join(", ")}` : ", which names no one"; if (names.length && /more under Who is here/.test(await o.page.locator('[role="dialog"]:visible').innerText())) { more.push(city); await close(o); continue; } } }
        (who === s.label ? reached : lost).push(who === s.label ? `${s.label.replace("A reader in ", "")} (${way})` : `${s.label.replace("A reader in ", "")}: ${card ? way : "nothing opened"}`); await close(o);
      }
      check(!lost.length && spots.length > 8, `at ${width}: from their points ${reached.length} of ${spots.length} readers open: ${reached.join(", ") || "none"}${more.length ? `; the sheet leaves ${more.join(", ")} to the list under it, as it says` : ""}${lost.length ? `; not: ${lost.join("; ")}` : ""}`); await o.done();
    }
  },
  // The United States opened: its regions, and one region's card with who is there.
  async regions() {
    const o = await at("traffic"); const card = await tapLand(o, "US"); const btn = o.page.locator('[role="dialog"]:visible').getByRole("button", { name: /regions/i }); check(card?.[0] === "United States" && await btn.count() === 1, `the United States by finger: "${(card ?? []).slice(0, 7).join(" · ")}"; its sheet names ${(await o.page.locator('[role="dialog"]:visible ul button').allInnerTexts()).map((t) => t.replace(/\n+/g, ", ")).join(" | ")}; "${squash(await o.page.locator('[role="dialog"]:visible').innerText()).match(/and \d+ more[^.]*?here/)?.[0] ?? "no more"}"`);
    if (await btn.count()) await o.tap(btn); await o.settled(); await wait(500); const all = o.page.getByRole("button", { name: /^All \d+ regions$/ }); if (await all.count()) await o.tap(all);
    const list = await o.page.evaluate(() => [...document.querySelectorAll('[aria-label="Where they are"] ul > li > button')].map((b) => b.innerText.split("\n").map((x) => x.trim()).filter(Boolean))); const want = (await seed.countriesTold(1, "US")).map((r) => [r.name, Number(r.n)]);
    check(list.length === want.length && list.every((r) => want.some(([k, v]) => k === r[0] && v === num(r.at(-2)))), `its regions today: ${list.map((r) => `${r[0]} ${r.at(-2)}`).join(", ")}; by the rows ${want.length} of them, the same figures`);
    await o.tap(o.page.locator('[aria-label="Where they are"] ul > li > button').first()); await wait(300); const c = await cardOf(o); check(Boolean(c), `a region's sheet: "${(c ?? []).join(" · ")}"`); await o.shot("region-390"); await o.done();
  },
  // The eye: with it on, no figure and no place may be read on the two new pages, whatever is open.
  async eye() {
    for (const width of [390, 800]) for (const tab of ["traffic", "sources"]) {
      const o = await at(tab, { width, store: { "purify:admin:streamer": "1" } }); const sharp = new Set();
      const read = async (when) => { for (const t of await o.page.evaluate(() => { const out = []; const w = document.createTreeWalker(document.querySelector("[data-adm-view]") ?? document.querySelector(".adm-canvas"), NodeFilter.SHOW_TEXT); while (w.nextNode()) { const t = w.currentNode; const s = t.data.replace(/\s+/g, " ").trim(); const e = t.parentElement; if (!s || !e.getClientRects().length || getComputedStyle(e).visibility === "hidden") continue; const told = /\d/.test(s) || /California|Los Angeles|Greece|Athens|Attica|Romania|United States|Singapore|Malta|England|London|Texas|Houston/.test(s); if (!told) continue; let hidden = false; for (let n = e; n; n = n.parentElement) if (/blur/.test(getComputedStyle(n).filter)) { hidden = true; break; } if (!hidden) out.push(s); } return out; })) sharp.add(`${when}: "${t.slice(0, 60)}"`); };
      await o.page.mouse.move(1, 1); await read("the page");
      if (tab === "traffic") { await tapLand(o, "US"); await o.page.waitForTimeout(200); await read("a country's sheet"); await close(o); const row = o.page.locator("[data-live-readers] button").first(); await o.tap(row); await wait(250); await o.page.evaluate(() => document.activeElement?.blur()); await read("the reader's card"); await close(o); const chart = o.page.locator('.adm-canvas svg').last(); await chart.scrollIntoViewIfNeeded(); const b = await o.page.evaluate(() => { const e = [...document.querySelectorAll(".adm-canvas [aria-label]")].find((x) => /\d{4}-\d\d-\d\d \d/.test(x.getAttribute("aria-label"))); const r = e.getBoundingClientRect(); return { x: r.x + r.width * 0.4, y: r.y + r.height / 2 }; }); await o.page.touchscreen.tap(b.x, b.y); await wait(250); await read("a picked day"); await o.tap(o.page.getByRole("button", { name: /^Day by day/ }).first()); await wait(250); await read("day by day"); }
      else { const c = o.page.getByRole("button", { name: /United States/ }).first(); await o.tap(c); await wait(200); await read("a country opened"); for (const r of ["Languages", "Browsers", "Regions, anywhere"]) { await o.tap(o.page.getByRole("button", { name: new RegExp(`^${r}`) }).first()); await wait(150); await read(`${r} opened`); } }
      const figures = [...sharp].filter((s) => !/"((Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d+|7 days|30 days|90 days|Show all \d+ days|Show the last 7 days|the first 6|The first \d|Here now)"/i.test(s)); check(!figures.length, `the eye on ${tab === "traffic" ? "Now" : "Where from"} at ${width}: ${figures.length ? `still to be read: ${figures.slice(0, 12).join("; ")}` : "no figure and no place to be read, on the page or in what opens"}`); await o.shot(`eye-${tab}-${width}`); await o.done();
    }
  },
  // A length of time he chose on a computer or on the old page (14, 21, 60 or 120 days) stands as a fifth button.
  async fifth() {
    for (const width of [360, 390, 412]) { const o = await at("traffic", { width, store: { "purify:admin:traffic-chart-days": "120" } }); const m = await o.page.evaluate(() => { const g = document.querySelector('[aria-label="How far back"]'); const r = g.getBoundingClientRect(); const b = [...g.querySelectorAll("button")].map((x) => { const q = x.getBoundingClientRect(); return [x.innerText.trim(), Math.round(q.width), Math.round(q.height), Math.round(q.right), x.scrollWidth > x.clientWidth + 1]; }); return { right: Math.round(r.right), page: document.documentElement.scrollWidth, b, lines: new Set([...g.querySelectorAll("button")].map((x) => Math.round(x.getBoundingClientRect().top))).size }; });
      check(m.right <= width && m.page <= width && m.b.every((x) => !x[4] && x[2] >= 44), `120 days kept from before, at ${width}: ${m.b.map((x) => `${x[0]} ${x[1]} by ${x[2]}`).join(", ")}; the row ends at ${m.right} of ${width}, in ${m.lines} line; the page is ${m.page} wide`); await o.page.getByRole("group", { name: "How far back" }).scrollIntoViewIfNeeded(); await o.shot(`fifth-${width}`); await o.done(); }
  },
  // The database does not answer for who is here, while it does for the counts: an empty list is not an empty site.
  async unread() {
    await fault({ method: "GET", path: "/rest/v1/analytics_sessions", about: "last_seen=gt", when: "before", how: "500" }); const o = await at("traffic"); const t = await words(o); const here = t.match(/On the site now (.{0,40})/)?.[1]; const who = squash(await o.part("Who is here")); const land = t.includes("No one is on the site"); check(/Not read/.test(here) && !land, `who is here cannot be read: "On the site now ${here}"; "${who.slice(0, 130)}"`); await o.done();
    const c = await at("traffic-live", { width: 1280 }); note(`the computer's Live in the same moment: "${squash(await c.main.innerText()).match(/on the site now.{0,400}/)?.[0]}"`); await c.done(); await faults([]);
  },
  // An email's link that opens the app (2.1: /go/ keeps the tag, ShortcutListener.tsx): the visit is an app's, and the name is the email's.
  async tag() {
    const as = await session(owner); const before = (await call("/api/admin/sources?range=1d", { method: "GET", as })).json; const ua = "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36 PurifyNative";
    for (let i = 0; i < 3; i++) await call("/api/track", { origin: "https://localhost", headers: { "user-agent": ua, "accept-language": "en-US,en;q=0.9" }, body: { sessionId: `tagged-${i}-0000-4000-8000-000000000000`, path: "/whats-new", referrer: null, tag: "email-release-2.1" } });
    const kept = await rows("select referrer, position('PurifyNative' in user_agent) > 0 as app from public.analytics_sessions where session_id like 'tagged-%'"); const after = (await call("/api/admin/sources?range=1d", { method: "GET", as })).json; const f = (d) => [d.websiteSources.find((s) => s.key === "email").count, d.places.find((p) => p.label === "Our email: release-2.1")?.count ?? 0];
    check(!(kept.length === 3 && f(after)[1] > f(before)[1] && f(after)[0] === f(before)[0]), `three readers open the app from our email (through /api/track itself; kept as ${JSON.stringify(kept[0])}): the bar "Email" of website visits stays ${f(before)[0]} -> ${f(after)[0]}, the name under it goes ${f(before)[1]} -> ${f(after)[1]}`); await sql("delete from public.analytics_sessions where session_id like 'tagged-%'");
  },
};
for (const k of Object.keys(WAYS).filter((x) => !only || only.includes(x))) try { await WAYS[k](); } catch (e) { check(false, `${k}: ${String(e).split("\n")[0].slice(0, 300)}`); }
note(`pictures in ${OUT}`); await shut(); end();
