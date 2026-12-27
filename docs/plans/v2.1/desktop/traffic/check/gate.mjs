// Who may see the admin at all, and which reader a point of the map opens: the same questions to a tree before Traffic and to one with it.
//   node ../../gift/check/run.mjs <tree> ../../traffic/check/gate[:door|points] --built
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import { call, check, end, note, person, session, wait } from "../../gift/check/lib.mjs";
import { shut } from "../../gift/check/browser.mjs";
import { at, owner } from "./lib.mjs";
import * as seed from "./seed.mjs";
await seed.seed(); await seed.tellLive(); const only = process.argv[2]?.split(",");
const ROUTES = ["/api/admin/stats", "/api/admin/stats?part=live", "/api/admin/traffic?range=120d&latest=now", "/api/admin/traffic?range=all&latest=now", "/api/admin/traffic/map?range=1d", "/api/admin/traffic/map?range=1d&in=US", "/api/admin/sources?range=7d", "/api/admin/audience", "/api/admin/totals", "/api/admin/activity-log", "/api/admin/badges", "/api/admin/overview"];
if (!only || only.includes("door")) {
  const code = { email: "second@example.com", factors: [{ id: randomUUID(), factor_type: "totp", status: "verified", friendly_name: "code app" }] };
  const who = { nobody: async () => null, "a reader": async () => session(await person("Anna Example")), "an admin who is not the owner": async () => session(await person("Second Example", { email: "second@example.com" })), "an admin with a code app, before the code": async () => session(await person("Second Example", code), { aal: "aal1" }), "the same, after it": async () => session(await person("Second Example", code), { aal: "aal2" }), "the owner": async () => session(owner) };
  const first = {}; for (const [k, make] of Object.entries(who)) { const as = await make(); const st = []; for (const r of ROUTES) st.push((await call(r, { method: "GET", as })).status); const page = await call("/admin", { method: "GET", as }); const has = ["adm-canvas", "Who is here", "Where from", "Search the admin"].filter((w) => page.text.includes(w)); first[k] = `the page ${page.status}${has.length ? `, with ${has.join(", ")} in it` : ", nothing of the panel in it"}; its reads ${[...new Set(st)].join(", ")}`; }
  for (const [k, v] of Object.entries(first)) note(`${k}: ${v}`);
  check(/page 404.*nothing of the panel.*reads (403|404|403, 404)$/.test(first.nobody) && /page 404.*nothing of the panel.*reads (403|404|403, 404)$/.test(first["a reader"]), "nobody and a reader get neither the page nor one figure"); check(/page 200/.test(first["the owner"]) && /reads 200$/.test(first["the owner"]), "the owner gets both"); check(/reads (403|403, 404)$/.test(first["an admin with a code app, before the code"]) && /nothing of the panel/.test(first["an admin with a code app, before the code"]) && /reads 200$/.test(first["the same, after it"]), "an admin with a code app gets nothing before the code, and all of it after");
  for (const [k, w] of [["the owner", 390], ["the owner", 1280]]) { const o = await at("traffic", { width: w }); const t = await o.page.evaluate(() => [...new Set([...document.querySelectorAll("a, button")].map((b) => b.innerText.trim()))].filter((x) => /Today|Model|Plan|Investors|Markets/.test(x))); note(`${k} at ${w}: ${t.join(", ").slice(0, 160)}`); await o.done(); }
}
if (!only || only.includes("points")) {
  // With a mouse on Traffic's own live map, each reader's point pressed in its middle.
  for (const width of [1032, 1440, 800]) {
    const o = await at("traffic-live", { width }); await wait(500); const pts = await o.page.evaluate(() => [...document.querySelectorAll('.adm-canvas button[aria-label^="A reader in"]')].map((b) => { b.scrollIntoView({ block: "center" }); const r = b.getBoundingClientRect(); return { label: b.getAttribute("aria-label"), x: r.x + r.width / 2, y: r.y + r.height / 2, top: scrollY }; })); let right = 0; const wrong = [];
    for (const p of pts) { await o.page.evaluate((y) => scrollTo(0, y), p.top); if (o.touch) await o.page.touchscreen.tap(p.x, p.y); else await o.page.mouse.click(p.x, p.y); await wait(420); const got = await o.page.evaluate(() => document.querySelector("[data-live-reader-card]")?.getAttribute("aria-label") ?? null); const card = got ?? (await o.page.evaluate(() => { const d = [...document.querySelectorAll('[role="dialog"]')].find((x) => x.getClientRects().length); return d ? `the card of ${d.innerText.split("\n")[0]}` : null; })); if (got === p.label) right++; else wrong.push(`${p.label.replace("A reader in ", "")} -> ${card?.replace("A reader in ", "") ?? "nothing"}`); for (const n of ["Close", "Close the card"]) { const b = o.page.getByRole("button", { name: n, exact: true }).locator("visible=true").first(); if (await b.count()) await o.tap(b).catch(() => {}); } await wait(420); }
    check(right === pts.length && pts.length > 8, `at ${width}: ${right} of ${pts.length} points open their own reader${wrong.length ? `; not: ${wrong.join("; ")}` : ""}`); await o.done();
  }
}
await shut(); end();
