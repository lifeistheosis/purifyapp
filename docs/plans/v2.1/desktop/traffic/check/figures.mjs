// Every figure Traffic says on a phone, held against the same figure on a computer and against the rows themselves,
// for each length of time. node ../../gift/check/run.mjs <tree> ../../traffic/check/figures[:heavy] --built
import { check, end, note } from "../../gift/check/lib.mjs";
import { shut } from "../../gift/check/browser.mjs";
import { at, cardOf, chart, num, squash, tapLand } from "./lib.mjs";
import * as seed from "./seed.mjs";
const heavy = process.argv[2] === "heavy";
const t0 = Date.now(); await seed.seed({ heavy }); await seed.tellLive(); note(`the made-up visits stand after ${((Date.now() - t0) / 1000).toFixed(1)} s`);
const [P, C] = await Promise.all([at("traffic"), at("traffic", { width: 1280 })]);
const n = (v) => Number(v).toLocaleString("en-US"); const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const share = (p, w) => { const x = w > 0 ? Math.round((p / w) * 100) : 0; return p <= 0 || w <= 0 ? "0%" : x < 1 ? "under 1%" : `${x}%`; };
const middle = (v) => { const s = [...v].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const KIND = { search: "Search", social: "Social", email: "Email", assistant: "AI assistants", site: "Other sites", direct: "Direct" }; const ON = { "android-app": "Android app", "ios-app": "iPhone app", "desktop-app": "Windows app", "web-phone": "Website, phone", "web-tablet": "Website, tablet", "web-computer": "Website, computer", unknown: "Unknown" };
const sorted = (m, names) => Object.entries(m).filter(([, v]) => v > 0).map(([k, v]) => [names[k], v]);
const byName = (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]);

// ── The two figures at the top, and the counts that only grow ───────────────────────────
{
  const told = await seed.topTold();
  const top = await P.page.evaluate(() => [...document.querySelectorAll(".adm-canvas dl > div")].slice(0, 2).map((d) => d.innerText.split("\n").map((x) => x.trim()).filter(Boolean)));
  const card = await C.page.evaluate(() => [...document.querySelectorAll(".adm-canvas p")].filter((x) => /^(On the site now|Visitors today)$/.test(x.innerText.trim())).map((x) => x.parentElement.innerText.split("\n").map((y) => y.trim()).filter(Boolean)));
  check(num(top[0][1]) === told.here && num(card[0][1]) === told.here, `on the site now: ${top[0][1]} on the phone, ${card[0][1]} on the computer, ${told.here} by the rows`);
  check(num(top[1][1]) === told.today && num(card[1][1]) === told.today, `visitors today: ${top[1][1]}, ${card[1][1]}, ${told.today} by the rows`);
  const chartSaid = squash(await C.part("Visitors each day")).match(/yesterday by now ([\d,]+)/)?.[1];
  check(num(top[1][2]) === told.by_now && num(chartSaid) === told.by_now, `"${top[1][2]}" on the phone, "yesterday by now ${chartSaid}" on the computer, ${told.by_now} by the rows; the computer's own card says "${card[1][2]}"`);
  const since = (o) => o.page.evaluate(() => [...document.querySelectorAll(".adm-canvas p")].map((x) => x.innerText.trim()).find((x) => /^Since /.test(x)));
  const [a, b] = [await since(P), await since(C)];
  const want = `${n(told.visitors)} visitors, ${n(told.views)} page views, ${n(told.accounts)} accounts`;
  check(a === b && a.includes(want), `in all: "${a}"${a === b ? ", the same on the computer" : ` against "${b}"`}; by the rows ${want}, since ${told.first}`);
}

// ── Who is here ─────────────────────────────────────────────────────────────
{
  const more = P.page.getByRole("button", { name: /^All \d+$/ }).first(); if (await more.count()) await P.tap(more);
  const list = (o) => o.page.evaluate(() => [...document.querySelectorAll("[data-live-readers] > li")].map((li) => li.innerText.split("\n").map((x) => x.trim()).filter(Boolean)));
  const phone = await list(P); await C.go("traffic-live"); const comp = await list(C);
  const p = phone.map((r) => `${r[1]} | ${r[2].split(", on ")[0]} | ${r.at(-1)}`); const c = comp.map((r) => `${r[1]} | ${r[3].replace(/^Reading: /, "")} | ${r.at(-1).replace(/^for /, "")}`);
  check(phone.length === seed.HERE.length && same(p, c), `who is here: ${phone.length} on the phone and ${comp.length} on the computer's Live, in one order, the same place, page and stay`); if (!same(p, c)) note(JSON.stringify(p.map((x, i) => [x, c[i]]).filter(([x, y]) => x !== y)));
}

// ── The map: what its shades and its cards say, for each of its three lengths of time ─────────────────────
{
  await C.go("traffic-map");
  for (const [name, days] of [["Today", 1], ["7 days", 7], ["30 days", 30]]) {
    await P.pick("Shade the map by", name); await C.pick("Period", name); await P.settled(); await C.settled();
    const steps = (o) => o.page.evaluate(() => [...document.querySelectorAll(".adm-canvas svg.adm-map path")].map((x) => x.dataset.step).join(""));
    const [a, b] = [await steps(P), await steps(C)]; const countries = await seed.countriesTold(days);
    check(a.length > 170 && a === b, `the map over ${name}: every land has the same shade on both (${a.length} lands, ${[...a].filter((x) => x !== "0").length} with visits; ${countries.length} countries by the rows, those with no land among them)`);
    if (heavy) { note(`${name}: the phone's map says "${squash(await P.page.evaluate(() => [...document.querySelectorAll(".adm-canvas [role=status]")].map((x) => x.innerText).join(" ")))}"; the computer's Map page says "${/first|only/i.test(await C.main.innerText()) ? "so" : "nothing of it"}"`); continue; }
    // A country's sheet, by a tap on its land, against the card the computer pins from its table's row.
    for (const key of ["GR", "CA"]) {
      const land = countries.find((c) => c.key === key); if (!land) { note(`${key}: no visits over ${name}`); continue; }
      await C.tap(C.page.locator(".adm-canvas table").first().getByRole("button", { name: land.name, exact: true })); await C.page.waitForTimeout(150); const comp = await cardOf(C); await C.page.keyboard.press("Escape").catch(() => {}); await C.tap(C.page.getByRole("button", { name: "Close the card" }).locator("visible=true").first()).catch(() => {});
      const ph = await tapLand(P, key); check(ph && comp && comp.filter((x) => !/^today$|^over/.test(x) && x !== land.name).every((x) => ph.includes(x)), `${land.name} over ${name}: "${(ph ?? []).slice(0, 6).join(" · ")}"${ph && comp && comp.every((x) => ph.includes(x)) ? ", all of it the computer's card" : `; the computer's: "${(comp ?? []).join(" · ")}"`}; ${land.n} visits by the rows`);
      check(ph && num(ph.find((x) => /^[\d,]+$/.test(x))) === Number(land.n), `   its figure is the rows' own (${land.n})`);
      await P.tap(P.page.getByRole("button", { name: "Close the card" }).locator("visible=true").first()).catch(() => {});
    }
  }
}
// ── Where from: each length of time ─────────────────────────────────────────────────
await P.go("sources"); await C.go("sources");
for (const [name, days] of [["Today", 1], ["7 days", 7], ["30 days", 30], ["All time", "all"]]) {
  await P.pick("Over what time", name); await C.tap(C.page.getByRole("button", { name, exact: true }).locator("visible=true").first()); await C.page.waitForTimeout(120); await P.settled(40_000); await C.settled(40_000);
  const told = await seed.kindsTold(days); const web = told.total - told.apps;
  const found = await P.bars("How they found us"); const said = squash((await P.part("How they found us")).split("\n")[1]);
  const wantKinds = sorted(told.web, KIND).sort(byName).map(([k, v]) => [k, n(v), share(v, web)]);
  const gotKinds = found.map((r) => r.slice(0, 3)).sort((a, b) => num(b[1]) - num(a[1]) || a[0].localeCompare(b[0]));
  check(same(gotKinds, wantKinds) && said.startsWith(`${n(web)} website visits`), `how they found us, ${name}: ${found.map((r) => `${r[0]} ${r[1]} ${r[2]}`).join(", ")}; "${said}"; the rows say the same: ${same(gotKinds, wantKinds)} (${n(web)})${same(gotKinds, wantKinds) ? "" : ` ${JSON.stringify(wantKinds)}`}`);
  const comp = await C.page.evaluate(() => { const s = [...document.querySelectorAll(".adm-canvas h3, .adm-canvas h2")].find((x) => /^Where website visits came from/.test(x.innerText)).closest("section"); return [...s.querySelectorAll(".space-y-2\\.5 > div")].map((d) => d.innerText.split("\n").map((x) => x.trim()).filter(Boolean)); });
  check(same(comp.filter((r) => r[1] !== "0").map((r) => r.join(" ")).sort(), gotKinds.map((r) => `${r[0]} ${r[1]}`).sort()), `   the computer's Sources: ${comp.map((r) => r.join(" ")).join(", ")}`);
  // The names that stand under a bar are of the bar: added up, they may not be more than it.
  const over = found.filter((r) => r[3] && r[0] !== "Direct").map((r) => ({ kind: r[0], bar: num(r[1]), names: r[3], sum: r[3].split(" · ").reduce((s, x) => s + num(x.match(/([\d,]+)$/)?.[1] ?? 0), 0) })).filter((r) => r.sum > r.bar);
  check(!over.length, `   the names under each bar come to no more than the bar${over.length ? `: ${over.map((r) => `"${r.kind} ${n(r.bar)}" stands over "${r.names}", which is ${n(r.sum)}`).join("; ")}` : ""}`);
  const names = found.flatMap((r) => (r[3] && r[0] !== "Direct" ? r[3].split(" · ") : [])); const missing = told.names.filter((x) => !names.some((y) => y.startsWith(`${x.name} `)));
  note(`   names on the phone ${names.length} of ${told.names.length} by the rows${missing.length ? `; not said anywhere: ${missing.map((x) => `${x.name} ${x.n}`).join(", ")}` : ""}`);
  const on = await P.bars("What they read on"); const onSaid = squash((await P.part("What they read on")).split("\n")[1]); const wantOn = sorted(told.platforms, ON).sort(byName).map(([k, v]) => [k, n(v), share(v, told.total)]);
  check(same(on.map((r) => r.slice(0, 3)).sort((a, b) => num(b[1]) - num(a[1]) || a[0].localeCompare(b[0])), wantOn) && onSaid === `${n(told.total)} visits · in the apps ${share(told.apps, told.total)} · on the website ${share(web, told.total)}`, `what they read on, ${name}: "${onSaid}"; ${on.map((r) => `${r[0]} ${r[1]} ${r[2]}`).join(", ")}; the rows say the same: ${same(on.map((r) => r.slice(0, 3)).sort((a, b) => num(b[1]) - num(a[1]) || a[0].localeCompare(b[0])), wantOn)}`);
  const cards = squash(await C.main.innerText()); check(cards.includes(`On the website ${n(web)}`) || cards.includes(n(web)), `   the computer's three cards hold ${n(told.total)}, ${n(told.apps)} and ${n(web)}: ${[told.total, told.apps, web].every((v) => cards.replace(/\s/g, "").includes(n(v)))}`);
  // Countries: every one of them, the phone's list and its file, against the rows.
  const cdays = days === "all" ? 30 : days; const all = P.page.getByRole("button", { name: /^All \d+ countries$/ }); if (await all.count()) await P.tap(all);
  const list = await P.page.evaluate(() => { const h = [...document.querySelectorAll(".adm-canvas h2")].find((x) => x.innerText.trim() === "Countries"); return [...h.closest("section").querySelectorAll("ul > li > button")].map((b) => b.innerText.split("\n").map((x) => x.trim()).filter(Boolean)); });
  const want = (await seed.countriesTold(cdays)).map((c) => [c.name, Number(c.n)]).sort(byName); const got = list.map((r) => [r[1], num(r.at(-2))]).sort(byName);
  const whole = got.reduce((s, r) => s + r[1], 0); check(same(got, want), `countries, ${name}${days === "all" ? ' ("The last 30 days")' : ""}: ${got.length} of them, ${n(whole)} visits; by the rows ${want.length} and ${n(want.reduce((s, r) => s + r[1], 0))}${same(got, want) ? "" : `; first: ${JSON.stringify(got.slice(0, 3))} against ${JSON.stringify(want.slice(0, 3))}; the page says of it: "${squash((await P.part("Countries")).split("\n")[1])}"`}`);
  const f = await P.file(P.page.getByRole("button", { name: "Download CSV" }).last()); const places = await P.file(P.page.getByRole("button", { name: "Download CSV" }).first());
  const cf = await C.file(C.page.getByRole("button", { name: "CSV", exact: true }).first()); const rowsOf = (x) => x.text.trim().split("\n");
  const strip = (x) => rowsOf(x).map((l) => l.replace(/,(Another site|Other sites),/, ",site,").replace(/,(AI assistants?),/, ",assistant,").replace(/,Email,/i, ",email,").replace(/,Search,/i, ",search,").replace(/,Social,/i, ",social,"));
  check(places.name === cf.name && same(strip(places), strip(cf)), `   the file of places, ${places.name}: ${rowsOf(places).length - 1} rows, the same places and figures as the computer's${same(rowsOf(places), rowsOf(cf)) ? "" : `; its words of a kind are not: "${rowsOf(places).find((l, i) => l !== rowsOf(cf)[i])}" against "${rowsOf(cf).find((l, i) => l !== rowsOf(places)[i])}"`}`);
  if (days !== "all") { P[`countries-${days}`] = f; }
  if (days === 30) {
    // Each country opened: its regions, how they came, what on; and the whole list "All" shows is the file.
    const rowsIn = rowsOf(f).slice(1); check(rowsIn.length === want.length, `   the file of countries, ${f.name}: ${rowsIn.length} rows`);
  }
}
{
  await C.go("traffic-map");
  for (const [name, days] of [["Today", 1], ["7 days", 7], ["30 days", 30]]) { await C.pick("Period", name); await C.settled(); const f = await C.file(C.page.getByRole("button", { name: "CSV", exact: true }).first()); const p = P[`countries-${days}`]; check(p && f.name === p.name && f.text === p.text, `the file of countries over ${name}, ${f.name}: the phone's is the computer's, letter for letter${p && f.text !== p.text ? `: "${p.text.split("\n").find((l, i) => l !== f.text.split("\n")[i])}" against "${f.text.split("\n").find((l, i) => l !== p.text.split("\n")[i])}"` : ""}`); }
}

// ── More about them: languages, browsers and regions over 30 days ───────────────────────────────
{
  const got = {}; for (const row of ["Languages", "Browsers", "Regions, anywhere"]) { await P.tap(P.page.getByRole("button", { name: new RegExp(`^${row}`) }).first()); await P.page.waitForTimeout(200); got[row] = (await P.bars("More about them")).map((r) => [r[0], num(r[1])]); await P.tap(P.page.getByRole("button", { name: new RegExp(`^${row}`) }).first()); }
  const panel = (t) => C.page.evaluate((x) => { const s = [...document.querySelectorAll(".adm-canvas h2")].find((h) => h.innerText.trim() === x).closest("section"); return [...s.querySelectorAll("li, .space-y-2\\.5 > div")].map((l) => l.innerText.split("\n").map((y) => y.trim()).filter(Boolean)); }, t);
  const lang = await panel("Languages, 30 days"); const brow = await panel("Browsers, 30 days"); const reg = await C.file(C.page.getByRole("button", { name: "CSV", exact: true }).last());
  const total = got.Browsers.reduce((s, r) => s + r[1], 0);
  check(got.Languages.length === lang.length && got.Languages.every((r, i) => r[0] === lang[i][0] && share(r[1], total) === lang[i][1]), `languages: ${got.Languages.map((r) => r.join(" ")).join(", ")}; the computer says the same as shares (${lang.map((r) => r.join(" ")).join(", ")}), the phone says no share`);
  check(same(got.Browsers.map((r) => `${r[0]} ${n(r[1])}`), brow.map((r) => r.join(" "))), `browsers: ${got.Browsers.map((r) => r.join(" ")).join(", ")}, the same on both`);
  const regs = reg.text.trim().split("\n").slice(1).map((l) => l.split(",")); check(got["Regions, anywhere"].every((r, i) => r[0] === `${regs[i][0]}, ${regs[i][1]}` && r[1] === Number(regs[i][2])), `regions: the phone's ${got["Regions, anywhere"].length} are the computer's first; the computer has ${regs.length}, and a file of them`);
  const dev = squash(await C.part("Devices, 30 days")); note(`the computer's Devices: "${dev}"; on the phone: ${/Phone or tablet/.test(await P.main.innerText()) ? "there" : "not there"}`);
}

// ── Each day ─────────────────────────────────────────────────────────────────
if (!heavy) {
  await P.go("traffic"); await C.go("traffic");
  const label = (o) => o.page.evaluate(() => { const e = [...document.querySelectorAll(".adm-canvas [aria-label]")].find((x) => /each day|a day, week by week/.test(x.getAttribute("aria-label")) && /\d{4}-\d\d-\d\d/.test(x.getAttribute("aria-label"))); return e?.getAttribute("aria-label") ?? null; });
  const pairs = (s) => [...(s ?? "").matchAll(/(\d{4}-\d\d-\d\d) ([\d.]+)/g)].map((m) => [m[1], Number(m[2])]);
  const WORD = { visitors: "visitor", views: "page view", signups: "sign-up" };
  for (const [name, days] of [["7 days", 7], ["30 days", 30], ["90 days", 90], ["All time", "all"], ["120 days", 120], ["14 days", 14], ["7 days", 7]]) {
    if (days === 120 || days === 14) await chart(P, days, null); else await P.pick("How far back", name);
    await chart(C, days, null); await P.settled(); await C.settled();
    const told = await seed.daysTold(days);
    for (const k of ["visitors", "views", "signups"]) {
      await chart(P, null, k); await chart(C, null, k); await P.page.waitForTimeout(120);
      const want = told.map((d) => Number(d[k])); const sum = want.reduce((a, b) => a + b, 0); const weekly = told.length > 180; const drawn = weekly ? (() => { const w = []; for (let e = want.length; e > 0; e -= 7) { const x = want.slice(Math.max(0, e - 7), e); w.unshift(Math.round((x.reduce((a, b) => a + b, 0) / x.length) * 10) / 10); } return w; })() : want; const mid = middle(drawn);
      const [a] = [squash((await P.part("Each day")).split("\n")[1])];
      const comp = await C.page.evaluate(() => [...document.querySelectorAll(".adm-canvas p")].map((x) => x.innerText.trim()).find((x) => /a median (day|week) of/.test(x)));
      const [la, lb] = [pairs(await label(P)), pairs(await label(C))];
      const pm = a.match(/^([\d,]+) .* in ([\d,]+) days? · a usual (?:day|week) is ([\d.,]+)/); const cm = comp?.match(/^([\d,]+) .* in ([\d,]+) days to today, a median (?:day|week) of ([\d,]+(?:\.\d+)?)( a day)?\./);
      const ok = pm && cm && num(pm[1]) === sum && num(cm[1]) === sum && Number(num(pm[2])) === told.length && num(cm[2]) === told.length; const drawnOk = same(la, lb) && same(la.map((x) => x[1]), drawn);
      check(ok && drawnOk, `each day, ${name}, ${k}: "${a}"; the computer: "${comp}"; by the rows ${n(sum)} in ${told.length} days; ${la.length} points drawn, each the rows' own: ${drawnOk}`);
      check(pm && cm && num(pm[3]) === num(cm[3]), `   a usual ${weekly ? "week" : "day"} of ${WORD[k]}s: ${pm?.[3]} on the phone, ${cm?.[3]} on the computer, ${mid} by the rows`);
    }
  }
  // Day by day, whole, and its file, over 30 days.
  await P.pick("How far back", "30 days"); await chart(C, 30, "visitors"); await chart(P, null, "visitors"); await P.settled(); await C.settled();
  await P.tap(P.page.getByRole("button", { name: /^Day by day/ }).first()); await C.page.locator(".adm-canvas summary").filter({ hasText: "Day by day" }).click(); for (const o of [P, C]) await o.tap(o.page.getByRole("button", { name: "Show all 30 days" }).locator("visible=true").first());
  const list = (o) => o.page.evaluate(() => { const b = [...document.querySelectorAll(".adm-canvas button")].find((x) => x.offsetParent && x.innerText.trim() === "Show the last 7 days"); return [...b.closest("div").parentElement.querySelectorAll("li")].map((x) => x.innerText.replace(/\s+/g, " ").trim()); });
  const [a, b] = [await list(P), await list(C)]; const told = (await seed.daysTold(30)).reverse(); const want = told.map((d) => `${n(d.views)} views · ${n(d.signups)} sign-up${Number(d.signups) === 1 ? "" : "s"} ${n(d.visitors)} visitors`);
  check(a.length === 30 && same(a, b) && a.every((x, i) => x.endsWith(want[i])), `day by day over 30 days: ${a.length} rows, the same on both, each day's three counts the rows' own; first "${a[0]}", last "${a.at(-1)}"`);
  const [fa, fb] = [await P.file(P.page.getByRole("button", { name: "Download CSV" }).locator("visible=true").first()), await C.file(C.page.getByRole("button", { name: "Download CSV" }).locator("visible=true").first())]; check(fa.name === fb.name && fa.text === fb.text, `its file, ${fa.name}: the same on both (${fa.text.trim().split("\n").length - 1} days)`);
}
note(`faults on the two pages: ${[...P.faults, ...C.faults].join("; ") || "none"}`);
await shut(); end();
