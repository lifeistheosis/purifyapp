// Part 2 of F-53 in a real browser, over the real routes: what the box says as a gift is opened, and what their plan's page
// says then, after their store's next words, and on the evening their plan is over. Pictures go to SHOTS.
//   GIFT_DAYS=2020-01-01 node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> ../../gift-days/trial/waits[:kinds|slow|look|words|apps|admin] --built
//   GIFT_DAYS=off before it: the mend is off, and everything says what it says today.
// The date before the command is for the house alone: it moves its days back, and the mend counts from its own day on.
import { EVERY, checkMock, measure, open, shut } from "../../gift/check/browser.mjs";
import { call, check, claim, end, faults, gift, laterWords, note, person, plan, say, session, sql, store, wait } from "../../gift/check/lib.mjs";

const OFF = /^(off|0|no|false)$/i.test(process.env.GIFT_DAYS ?? ""); const only = process.argv[2]; const has = (part) => !only || only === part;
const DAY = 864e5, G = { shop: "PLAY_STORE" }, A = { shop: "APP_STORE" }, W = { shop: "RC_BILLING" }, PRO = { ...A, pro: true };
const BOX = "Nothing changes today. The gift waits here for when your plan ends.", LINE = "The gift waits here for when your plan ends.";
const long = (d) => new Date(Date.now() + d * DAY).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "America/New_York" });
const flat = (s) => s.replace(/\s+/g, " ").trim();
const words = (path) => (o) => o.page.locator(path).innerText().then(flat);
/** Every phone has an address of its own: from one address a gift is opened 30 times in ten minutes at the most. */
let phones = 0; const apart = async (q, ctx) => { phones += 1; await ctx.setExtraHTTPHeaders({ "x-forwarded-for": `10.7.${phones >> 8}.${phones & 255}` }); };
/** Their plan's page, once it stands: what it says, above what the plan opens. */
const page = async (p, more = {}, name) => { const o = await open({ p, gifts: [], at: "/plan", scale: 2, routes: apart, ...more }); await o.page.locator("main h1").waitFor({ timeout: 20_000 }); await o.page.waitForTimeout(1200); const said = await words("main")(o); if (name) await o.shot(name); if (more.keep) return [said, o]; await o.done(); return said; };
const all = async (jobs, one, side = 3) => { const rest = [...jobs]; await Promise.all(Array.from({ length: side }, async () => { while (rest.length) { const j = rest.shift(); try { await one(j); } catch (e) { check(false, `${Array.isArray(j) ? j[0] : JSON.stringify(j)}: ${String(e).split("\n")[0].slice(0, 260)}`); } } })); };
const rules = async (q, scope, at, leave = () => false) => { const t = await checkMock(q, scope, { pixels: true, palettes: EVERY }); const bad = [...t.failures.filter((f) => !leave(f)).map((f) => `${f.check} ${f.palette ?? ""} ${f.what} ${f.detail}`), ...t.unmeasured]; check(!bad.length, `${at}: the design rules on all ${EVERY.length} palettes and looks, with pixels${bad.length ? `: ${bad.join("; ").slice(0, 900)}` : ""}`); };
const life = (p) => sql(`select * from public.grant_plus_lifetime('${p.id}', 'cs_${p.id}', 'pi_${p.id}', 100, null, null)`);
const buys = (how, days = 12, more = {}) => (p) => store(p, "INITIAL_PURCHASE", days, { ...how, ...more });

await faults([]);

if (has("kinds")) {
  console.log("\nWhat they are told, and what is so\n");
  /** make: how they stand; gives: what they open, the last of it in the browser; box: the line on the card; page: what their plan's page has and has not. */
  const waits = (day, what = ["3 months of Purify Plus"], tier = "Plus") => ({ box: BOX, page: [tier, "Renews on", long(day), ...what, LINE], not: ["Until"] });
  const runs = (day, tier = "Plus") => ({ box: `Until ${long(day)}`, page: [tier, "Gift", `Until ${long(day)}`], not: ["Renews on", LINE] });
  const plus = [{ tier: "plus", days: 90 }], pro = [{ tier: "pro", days: 90 }];
  const KINDS = OFF ? [
    ["pays for Plus by Google", buys(G), plus, { box: `Until ${long(102)}`, page: ["Plus", long(102)], not: [LINE] }],
    ["pays for Pro by Apple, given Plus", buys(PRO), plus, { box: `Until ${long(102)}`, page: ["Pro", long(12)], not: [LINE] }],
    ["has nothing", async () => {}, plus, runs(90)],
  ] : [
    ["pays for Plus by Google", buys(G), plus, waits(12)],
    ["pays for Plus by Apple", buys(A), plus, waits(12)],
    ["pays for Plus by the website", buys(W), plus, waits(12)],
    ["is in a free trial of Plus", buys(A, 5, { period: "TRIAL", known: { status: "trialing" } }), plus, waits(5)],
    ["pays for Pro, given Plus", buys(PRO), plus, waits(12, undefined, "Pro")],
    ["pays for Pro, given Pro", buys(PRO), pro, waits(12, ["3 months of Purify Pro"], "Pro")],
    ["pays for Pro, given both", buys(PRO), [{ tier: "plus", days: 365 }, { tier: "pro", days: 30 }], waits(12, ["1 year of Purify Plus", "1 month of Purify Pro"], "Pro")],
    ["pays for Plus, given two of Plus", buys(G), [{ tier: "plus", days: 30 }, { tier: "plus", days: 60 }], waits(12, ["3 months of Purify Plus"])],
    ["pays for Plus, given Pro: it runs at once", buys(A), pro, runs(90, "Pro")],
    ["has turned the renewal off", async (p) => { await buys(G)(p); await store(p, "CANCELLATION", 12, { ...G, more: { cancel_reason: "UNSUBSCRIBE" } }); }, plus, runs(102)],
    ["had a failed card, and the store waits", async (p) => { await buys(A)(p); await store(p, "BILLING_ISSUE", 3, { ...A, known: { status: "in_grace_period" } }); }, plus, runs(93)],
    ["has nothing", async () => {}, plus, runs(90)],
    ["has Plus for life", life, plus, { box: "No expiry", page: ["Plus"], not: [LINE] }],
  ];
  const people = [];
  await all(KINDS, async ([kind, make, gives, want]) => {
    const p = await person("Payer Example"); await make(p); await wait(1300); for (const g of gives.slice(0, -1)) { await claim(p, await gift(p, g)); await wait(1100); }
    const was = await plan(p); const o = await open({ p, gifts: gives.slice(-1), scale: 2, routes: apart }); await o.sealed(); const before = await o.words(); await o.tap(o.one); await o.phase("open"); await o.page.waitForTimeout(600); const box = await o.words(); const m = await measure(o.page); await o.shot(`box-${kind.replace(/\W+/g, "-")}`); await o.done();
    const is = await plan(p); await wait(600); const said = await page(p, {}, `plan-${kind.replace(/\W+/g, "-")}`);
    const stood = want.box !== BOX || JSON.stringify(was) === JSON.stringify(is), short = want.page.filter((w) => !said.includes(w)), over = want.not.filter((w) => said.includes(w));
    check(box.includes(want.box) && !(want.box !== BOX && box.includes(BOX)) && !before.includes(want.box) && !m.length, `${kind}: the box says "${box.slice(0, 170)}"${m.length ? `; ${m.join("; ")}` : ""}`);
    check(stood && !short.length && !over.length, `${kind}: their plan's page says "${said.slice(0, 230)}"${short.length ? `; it lacks "${short.join('", "')}"` : ""}${over.length ? `; it should not say "${over.join('", "')}"` : ""}${stood ? "" : `; the row moved from ${say(was)} to ${say(is)}`}`);
    people.push([kind, p, gives]);
  });
  if (!OFF) {
    console.log("\nAnd on\n"); const of = (kind) => people.find(([k]) => k === kind)?.[1]; const [g, a, w, both] = ["pays for Plus by Google", "pays for Plus by Apple", "pays for Plus by the website", "pays for Pro, given both"].map(of);
    await store(g, "RENEWAL", 42, { ...G, start: Date.now() + 12 * DAY }); await wait(1300);
    { const s = await page(g); check([long(42), "Renews on", "3 months of Purify Plus", LINE].every((x) => s.includes(x)), `the store renews: "${s.slice(0, 200)}"`); }
    await store(g, "CANCELLATION", 42, { ...G, start: Date.now() + 12 * DAY, more: { cancel_reason: "UNSUBSCRIBE" } }); await wait(1300);
    { const s = await page(g, {}, "plan-then-turned-off"); check([`Until ${long(132)}`, "Gift"].every((x) => s.includes(x)) && !s.includes(LINE), `they turn the renewal off: "${s.slice(0, 200)}"`); }
    { const p = of("pays for Pro, given Plus"); await store(p, "CANCELLATION", 12, { ...PRO, more: { cancel_reason: "UNSUBSCRIBE" } }); await wait(1300); const s = await page(p, {}, "plan-then-pro-off"); check([long(12), "Pro", "3 months of Purify Plus", LINE].every((x) => s.includes(x)), `they turn Pro off, and the gift of Plus comes after it: the page names Pro's day and goes on saying that the gift is there: "${s.slice(0, 230)}"`); }
    await laterWords(12); await wait(1200); for (const [p, how] of [[a, A], [w, W], [both, PRO]]) await store(p, "EXPIRATION", -0.001, { ...how, start: Date.now() - 12 * DAY, more: { expiration_reason: "UNSUBSCRIBE" } }); await wait(1500);
    { const s = await page(a, {}, "plan-then-over"); check([`Until ${long(90)}`, "Gift", "Plus"].every((x) => s.includes(x)) && !s.includes(LINE), `the plan is over, by Apple: "${s.slice(0, 200)}"`); }
    { const s = await page(w); check([`Until ${long(90)}`, "Gift", "Plus"].every((x) => s.includes(x)) && !s.includes(LINE), `the plan is over, by the website: "${s.slice(0, 200)}"`); }
    { const s = await page(both, {}, "plan-then-pro-runs-first"); check([`Until ${long(30)}`, "Gift", "Pro", "1 year of Purify Plus", LINE].every((x) => s.includes(x)), `Pro is over, and both gifts are there: the Pro runs, the year of Plus waits behind it: "${s.slice(0, 260)}"`); }
  }
}

if (has("slow") && !OFF) {
  console.log("\nThe page comes whole, and never waits long\n");
  const p = await person("Payer Example"); await buys(G)(p); await claim(p, await gift(p)); await wait(1200);
  for (const [what, ms, answers, want] of [["in 1.2 seconds", 1200, true, true], ["in 6 seconds", 6000, true, false], ["never", 0, false, false]]) {
    const seen = []; const o = await open({ p, gifts: [], at: "/plan", go: false, routes: (q) => q.route("**/api/gifts/opened", async (r) => { await wait(ms); return answers ? r.continue().catch(() => {}) : r.abort(); }) });
    await o.page.addInitScript(() => { window.__said = []; new MutationObserver(() => { const m = document.querySelector("main")?.innerText ?? ""; const s = m.includes("Renews on") ? (m.includes("The gift waits here") ? "both" : "the plan alone") : "waiting"; if (window.__said.at(-1) !== s) window.__said.push(s); }).observe(document, { childList: true, subtree: true, characterData: true }); });
    await o.page.goto(`${process.env.SITE ?? "http://localhost:3123"}/plan`, { waitUntil: "load" }); const t = Date.now(); await o.page.getByText("Renews on").waitFor({ timeout: 20_000 }); const after = Date.now() - t; await o.page.waitForTimeout(ms > 3000 ? 5000 : 1500); seen.push(...(await o.page.evaluate(() => window.__said)));
    check(seen.at(-1) === (want ? "both" : "the plan alone") && !(seen.includes("both") && seen.includes("the plan alone")) && after < 4500, `the answer about gifts comes ${what}: the page showed ${seen.join(", then ")}, after ${(after / 1000).toFixed(1)} s`); await o.done();
  }
  let asked = 0; const free = await open({ p: await person("Reader Example"), gifts: [], at: "/plan", go: false, routes: (q) => q.on("request", (r) => { if (r.url().endsWith("/api/gifts/opened")) asked += 1; }) }); await free.page.goto(`${process.env.SITE ?? "http://localhost:3123"}/plan`, { waitUntil: "load" }); await free.page.waitForURL(/\/pricing/, { timeout: 20_000 }); check(true, `a reader without a plan goes on to the offer, as before (asked ${asked} time)`); await free.done();
}

if (has("look")) {
  console.log("\nHow it looks\n"); const jobs = []; for (const lang of ["en", "ar", "fil"]) for (const width of [360, 390, 412, 800, 1032, 1440]) jobs.push([`${lang} ${width}`, lang, width]);
  await all(jobs, async ([at, lang, width]) => {
    const p = await person("Anna Example"); await buys(G)(p); await wait(1200); const o = await open({ p, width, lang, scale: 2, routes: apart }); await o.sealed(); await o.tap(o.one); await o.phase("open"); await o.page.waitForTimeout(500); const m = await measure(o.page); await o.shot(`look-box-${lang}-${width}`);
    check(!m.length && !o.faults.length, `${at}, the box: "${(await o.words()).slice(0, 200)}"${[...m, ...o.faults].join("; ")}`); await rules(o.page, ".giftbox", `${at}, the box`); await o.done();
    await wait(300); const [said, q] = await page(p, { width, lang, keep: true }, `look-plan-${lang}-${width}`); const tile = q.page.locator("main .grid + div.reveal-rise").first();
    const fit = await tile.evaluate((e) => { const b = e.getBoundingClientRect(), g = e.previousElementSibling.getBoundingClientRect(); return { same: Math.abs(b.left - g.left) < 0.6 && Math.abs(b.right - g.right) < 0.6, wide: document.documentElement.scrollWidth <= innerWidth, whole: [...e.querySelectorAll("p")].every((x) => x.scrollWidth <= x.clientWidth + 1), gap: b.top - g.bottom, own: parseFloat(getComputedStyle(e.previousElementSibling).columnGap), h: Math.round(b.height) }; });
    check(fit.same && fit.wide && fit.whole && Math.abs(fit.gap - fit.own) < 0.6 && !q.faults.length, `${at}, their plan: the tile is as wide as the row over it, as far under it as the tiles stand apart (${fit.gap.toFixed(1)} px), ${fit.h} px high, whole: "${said.slice(0, 150)}"`);
    await q.page.evaluate(() => { const e = document.querySelector("main .grid + div.reveal-rise"); e.id = "the-gift"; }); await rules(q.page, "#the-gift", `${at}, their plan`); await q.done();
  });
}

if (has("words")) {
  console.log("\nIn every language, on a narrow phone\n"); const { default: fs } = await import("node:fs"); const langs = fs.readdirSync(`${process.env.TREE}/lib/i18n/messages`).map((f) => f.replace(/\.json$/, ""));
  await all(langs.map((l) => [l]), async ([lang]) => {
    const say = JSON.parse(fs.readFileSync(`${process.env.TREE}/lib/i18n/messages/${lang}.json`, "utf8")); const p = await person("Anna Example"); await buys(PRO)(p); await wait(1200); await claim(p, await gift(p, { tier: "pro", days: 365 })); await wait(1100);
    const o = await open({ p, width: 360, lang, scale: 1, gifts: [{ message: null }], routes: apart }); await o.sealed(); await o.tap(o.one); await o.phase("open"); await o.page.waitForTimeout(500); const m = await measure(o.page), box = await o.words(); await o.shot(`words-box-${lang}`); await o.done(); await wait(300);
    const [said, q] = await page(p, { width: 360, lang, scale: 1, keep: true }, `words-plan-${lang}`); const whole = await q.page.evaluate(() => { const e = document.querySelector("main .grid + div.reveal-rise"); return document.documentElement.scrollWidth <= innerWidth && [...e.querySelectorAll("p")].every((x) => x.scrollWidth <= x.clientWidth + 1) && e.querySelectorAll("p").length === 3; }); await q.done();
    check(box.includes(flat(say["orderGift.hasPlusBodyNoDate"])) && said.includes(flat(say["yourPlan.giftWaits"])) && !m.length && whole, `${lang}: "${flat(say["orderGift.hasPlusBodyNoDate"])}"${m.length ? `; the box: ${m.join("; ")}` : ""}${whole ? "" : "; the tile is not whole"}`);
  });
}

if (has("apps")) {
  console.log("\nThe apps in readers' hands\n");
  for (const origin of ["https://localhost", "capacitor://localhost"]) {
    const p = await person("Payer Example"); await buys(origin.startsWith("https") ? G : A)(p); await wait(1200); const id = await gift(p); const s = await session(p);
    const ask = await call("/api/gifts/pending", { method: "GET", bearer: s, origin }); const got = await call("/api/gifts/claim", { body: { giftId: id }, bearer: s, origin }); const twice = await call("/api/gifts/claim", { body: { giftId: id }, bearer: s, origin });
    const far = (r) => Math.round((Date.parse(r.json?.plusUntil) - Date.now()) / DAY);
    check(ask.json?.gift?.id === id && got.status === 200 && got.json?.ok === true && got.json.tier === "plus" && far(got) === 102 && got.headers.get("access-control-allow-origin") === origin, `${origin}: the gift is listed, and opened with ${got.status}, ok ${got.json?.ok}, a day ${far(got)} days from now, as they were told before${OFF ? "" : `; besides it, that it waits: ${got.json?.waits}`}`);
    check(twice.status === 200 && twice.json?.alreadyClaimed === true && far(twice) === 102, `${origin}: a second tap is answered ${twice.status}, opened already, the same day (${far(twice)})`);
    const opened = await call("/api/gifts/opened", { method: "GET", bearer: s, origin }); const pre = await call("/api/gifts/opened", { method: "OPTIONS", origin, headers: { "access-control-request-method": "GET" } }); const nobody = await call("/api/gifts/opened", { method: "GET", origin });
    check(opened.status === 200 && (OFF ? !opened.json.waiting.length : opened.json.waiting[0]?.days === 90) && opened.headers.get("cache-control") === "no-store" && opened.headers.get("access-control-allow-origin") === origin && pre.status < 300 && nobody.status === 200 && !nobody.json.waiting.length, `${origin}: the new question is answered ${JSON.stringify(opened.json)}, never kept; to nobody signed in, ${JSON.stringify(nobody.json)}`);
  }
}

if (has("admin")) {
  console.log("\nWhat he reads\n"); const owner = await person("Owner Example", { email: "owner@example.com" }); const as = await session(owner);
  const pays = await person("Payer Example"); await buys(G)(pays); await wait(1200); await claim(pays, await gift(pays)); await wait(1100); const runs = await person("Reader Example"); await claim(runs, await gift(runs, { days: 30 })); await wait(1100);
  const said = async (p) => (await call(`/api/admin/readers?id=${p.id}`, { method: "GET", as })).json?.giftsOpened; const a = await said(pays), b = await said(runs);
  check(OFF ? !a.length && !b.length : a.length === 1 && a[0].days === 90 && a[0].waits === true && b.length === 1 && b[0].days === 30 && b[0].waits === false, `a reader's card: one who pays ${JSON.stringify(a)}, one who does not ${JSON.stringify(b)}`);
  const comp = async (p, tier, days) => { const was = await plan(p); const r = await call("/api/admin/subscriptions/comp", { body: { email: p.email, tier, days }, as }); return [r, was, await plan(p)]; };
  const near = (iso, d) => Math.abs((Date.parse(iso) - Date.now()) / DAY - d) < 0.02; const year = await person("Payer Example"); await buys(W, 300)(year); await wait(1200);
  { const [r, was, is] = await comp(year, "plus", 30); check(r.status === 409 && JSON.stringify(was) === JSON.stringify(is), `a comp of 30 days for one with 300 paid for: ${r.status} "${r.json?.error}", and the row stands (${say(is)})`); }
  { const p = await person("Payer Example"); await buys(PRO, 300)(p); await wait(1200); const [r, , is] = await comp(p, "plus", 30); check(r.status === 409 && near(is.pro_until, 300) && near(is.plus_until, 300), `the same for one who pays for Pro: ${r.status}, ${say(is)}`); const [r2, , is2] = await comp(p, "plus", 400); check(r2.status === 200 && near(is2.pro_until, 300) && near(is2.plus_until, 400), `  400 days of Plus: ${r2.status}, and their Pro stands (${say(is2)})`); }
  { const p = await person("Reader Example"); const [r, , is] = await comp(p, "pro", 30); check(r.status === 200 && near(is.pro_until, 30) && near(is.plus_until, 30) && is.plus_source === "comp", `one with nothing, 30 days of Pro: ${r.status}, ${say(is)}`); const [r2, , is2] = await comp(p, "pro", 60); check(r2.status === 200 && near(is2.pro_until, 60), `  and 60 more days later on: ${say(is2)}`); }
  { const p = await person("Reader Example"); await life(p); const [r, was, is] = await comp(p, "plus", 30); check(r.status === 409 && JSON.stringify(was) === JSON.stringify(is), `Plus for life, a comp of Plus: ${r.status} "${r.json?.error}"`); const [r2, , is2] = await comp(p, "pro", 30); check(r2.status === 200 && near(is2.pro_until, 30) && new Date(is2.plus_until).getUTCFullYear() > 2900, `  a comp of Pro: ${r2.status}, and Plus is for life still (${say(is2)})`); }
  for (const width of [1440, 390]) {
    const o = await open({ width, p: owner, gifts: [], at: "/admin", scale: 2 }); const q = o.page; await q.waitForSelector("[data-adm-view]"); await wait(1500); await q.evaluate(() => { location.hash = "tab=users"; });
    const find = q.getByPlaceholder("Find by email, @handle or name").locator("visible=true").first(); await find.waitFor({ timeout: 30_000 }); await find.fill(pays.email); await q.getByText(pays.email).locator("visible=true").first().click({ timeout: 30_000 });
    const row = q.getByText("Gift opened", { exact: true }).locator("visible=true").first(); if (OFF) { await wait(2500); check(!(await row.count()), `the card at ${width}: nothing of it, as today`); await o.done(); continue; }
    await row.waitFor({ timeout: 20_000 }); await row.scrollIntoViewIfNeeded(); const box = row.locator("xpath=.."); const s = flat(await box.innerText()); check(/90 days of Plus, kept for when their plan ends/.test(s) && /delete it from the gifts table first/.test(s), `the card at ${width}: "${s}"`);
    await q.getByRole("button", { name: /comp/i }).locator("visible=true").first().click({ timeout: 20_000 }).catch(() => note("the comp's button was not found by its name")); await wait(500); const t = flat(await q.locator("body").innerText()); check(t.includes("They pay for a plan, and its next renewal can end a comp. A gift keeps all its days."), `the comp's panel at ${width} says so to one who pays`); await o.shot(`admin-card-${width}`);
    await box.evaluate((e) => { e.id = "opened-row"; }); await rules(q, "#opened-row", `the card's row at ${width}`, (f) => f.check === "palette" || (f.check === "target" && width === 1440)); check(await q.evaluate((w) => document.documentElement.scrollWidth <= w, width) && !o.faults.length, `the card at ${width}: nothing slides sideways, nothing threw ${o.faults.join("; ")}`); await o.done();
  }
}
await shut(); end();
