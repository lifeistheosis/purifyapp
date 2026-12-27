#!/usr/bin/env node
// All 15 pages of the admin, every view of each, opened twice: as the admin is today and with the patch on.
//
//   node docs/plans/v2.1/desktop/traffic/pages.mjs answers      once, with the server below: keeps what each read answers
//   node docs/plans/v2.1/desktop/traffic/pages.mjs shoot        before the patch and again with it (OUT=<folder> for each)
//   node docs/plans/v2.1/desktop/traffic/pages.mjs same A B     two folders of a computer's screens, pixel for pixel
//   node docs/plans/v2.1/desktop/traffic/pages.mjs previews     the admin's own preview pages on a computer, before and with it
//   node docs/plans/v2.1/desktop/traffic/pages.mjs frame        with the patch: the bar and the names on every page, held to the rules
//   node docs/plans/v2.1/desktop/traffic/pages.mjs tap          with the patch: every control of every page, at 360, 390 and 412 (DEEP=1: and every control those open)
//
//   ... tap ONLY=<views> WIDTHS=<widths>, `points`, `wide`, `one <view>`: smaller looks at one thing
//
// The server, from the repository's root. Nothing it reads is real: its accounts and its tables are the small stand-in
// that `answers` runs, where every table is empty, and it can reach nothing outside this machine.
//   env -u NODE_USE_ENV_PROXY HTTPS_PROXY=http://127.0.0.1:9 HTTP_PROXY=http://127.0.0.1:9 ADMIN_EMAILS=anna@example.com \
//     NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy SUPABASE_SERVICE_ROLE_KEY=dummy npx next dev -p 3123
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { answer, NOW } from "../../traffic-phone/sample.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../../..");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const SITE = process.env.SITE ?? "http://localhost:3123";
const KEPT = process.env.ANSWERS ?? path.join(process.env.TMPDIR ?? "/tmp", "admin-answers.json");
const [what, a, b] = process.argv.slice(2);

/** The pages and their views, as lib/admin/pages.ts lists them: page, then the views inside it. */
export const PAGES = {
  Home: ["today", "goals", "calendar"],
  Traffic: ["traffic", "traffic-map", "traffic-live", "sources", "onboarding", "screens", "in-use"],
  Money: ["overview", "revenue", "subscriptions", "costs", "before-llc"],
  Users: ["users"],
  Orders: ["orders", "carts", "abandoned"],
  Messages: ["messages"],
  Shop: ["shop", "stock"],
  Releases: ["drop", "patch-notes", "push"],
  Email: ["email"],
  Content: ["content", "catechism", "ratings", "chant-words", "review"],
  Community: ["community", "ambassadors"],
  "EIKON Box": ["eikon-box"],
  Services: ["health", "content-health"],
  "Your week": ["usage", "audit"],
  Investors: ["owner-investors", "owner-today", "owner-model", "owner-markets", "owner-plan"],
};
const VIEWS = Object.values(PAGES).flat();

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const user = { id: "11111111-1111-4111-8111-111111111111", email: "anna@example.com", aud: "authenticated", role: "authenticated", user_metadata: { full_name: "Anna Example" }, app_metadata: { provider: "google", providers: ["google"] }, identities: [], factors: [], created_at: "2026-10-14T00:00:00Z" };
const SESSION = { access_token: `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: user.id, exp: 4102444800, role: "authenticated", email: user.email, aal: "aal1" })}.x`, refresh_token: "x", expires_at: 4102444800, expires_in: 3600, token_type: "bearer", user };

/** The accounts and the tables: one made-up admin, and nothing in any table. */
async function standIn() {
  const s = http.createServer((req, res) => {
    const h = { "access-control-allow-origin": req.headers.origin ?? "*", "access-control-allow-headers": req.headers["access-control-request-headers"] ?? "*", "access-control-allow-methods": "*", "access-control-allow-credentials": "true", "content-type": "application/json", "content-range": "*/0" };
    const say = (status, body) => res.writeHead(status, h).end(body === undefined ? undefined : JSON.stringify(body));
    if (req.method === "OPTIONS") return say(204);
    if (req.url.startsWith("/auth/v1/user")) return say(200, user);
    if (req.url.startsWith("/auth/v1/token")) return say(200, SESSION);
    if (req.url.startsWith("/auth/v1/admin/users")) return say(200, { users: [], aud: "authenticated" });
    if (/pgrst\.object/.test(req.headers.accept ?? "")) return say(406, { code: "PGRST116", message: "No rows", details: "The result contains 0 rows", hint: null });
    return say(200, []);
  });
  await new Promise((r) => s.listen(54321, "127.0.0.1", r));
  return s;
}

const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
const kept = what !== "answers" && what !== "same" ? JSON.parse(fs.readFileSync(KEPT, "utf8")) : {};
const strip = (url) => { const u = new URL(url); u.searchParams.delete("t"); u.searchParams.delete("_"); return u.pathname + u.search; };

export async function open(tab, { width = 390, height = 844, scale = 1, theme = "dark" } = {}) {
  const phone = width < 1024;
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, isMobile: phone, hasTouch: phone, colorScheme: "dark", locale: "en-US", timezoneId: "America/New_York", reducedMotion: "reduce", acceptDownloads: true });
  ctx.setDefaultTimeout(4000);
  await ctx.addCookies([{ name: "sb-127-auth-token", value: encodeURIComponent(JSON.stringify(SESSION)), url: SITE }]);
  await ctx.route((u) => !["localhost", "127.0.0.1"].includes(u.hostname), (r) => r.abort());
  const page = await ctx.newPage();
  page.faults = []; page.missing = new Set();
  await ctx.route("**/api/**", async (route) => {
    const q = route.request(), key = strip(q.url());
    // The sample fills Traffic and what it reads; the rest of its answers are the shortest that will do, so those pages ask the server.
    const sample = /^\/api\/admin\/(stats|traffic|totals|sources|audience|onboarding|ab|screens|engagement|in-use|timeline)(\/map)?$/.test(new URL(q.url()).pathname) ? answer(q.url(), {}) : null;
    if (sample) return route.fulfill({ status: sample.status, contentType: "application/json", body: JSON.stringify(sample.body) });
    // Only reads reach the server, and only while the answers are gathered. A write is answered here and goes nowhere.
    if (q.method() !== "GET") return route.fulfill({ status: 503, contentType: "application/json", body: '{"error":"Not in this walk."}' });
    if (what === "answers") {
      const r = await route.fetch({ timeout: 60_000 }).catch(() => null);
      if (!r) return route.abort();
      kept[key] = { status: r.status(), type: r.headers()["content-type"] ?? "application/json", body: await r.text() };
      return route.fulfill({ status: kept[key].status, contentType: kept[key].type, body: kept[key].body });
    }
    const k = kept[key];
    if (!k) page.missing.add(key);
    return k ? route.fulfill({ status: k.status, contentType: k.type, body: k.body }) : route.fulfill({ status: 403, contentType: "application/json", body: '{"error":"Forbidden"}' });
  });
  page.on("pageerror", (e) => page.faults.push(String(e).slice(0, 240)));
  await page.clock.setFixedTime(NOW);
  await page.addInitScript((t) => { try { localStorage.setItem("purify.admin.theme", t); } catch {} }, theme);
  await page.goto(`${SITE}/admin/shell-preview`, { waitUntil: "load", timeout: 90_000 });
  await page.waitForSelector("[data-adm-view]", { timeout: 30_000 });
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; } *, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }" });
  await page.waitForTimeout(300);
  await page.evaluate((t) => { location.hash = `tab=${t}`; }, tab);
  await page.waitForTimeout(300);
  await settle(page);
  return page;
}
/** Waits until the page has stood still for half a second. */
async function settle(page, most = 12_000) {
  await page.waitForLoadState("networkidle", { timeout: most }).catch(() => {});
  let last = "";
  for (let i = 0; i < most / 250; i++) {
    const now = await page.evaluate(() => document.querySelector(".adm-page, .adm")?.innerHTML.length + ":" + document.documentElement.scrollHeight).catch(() => "");
    if (now === last && i > 2) return; last = now; await page.waitForTimeout(250);
  }
}
async function each(list, job, hands = 3) {
  const queue = [...list];
  await Promise.all(Array.from({ length: hands }, async () => { while (queue.length) await job(queue.shift()); }));
}
const pick = process.env.ONLY ? process.env.ONLY.split(",") : VIEWS;

const OUT = process.env.OUT;
/** The page as text, with the names React makes up for itself taken out. */
const markup = (page) => page.evaluate(() => (document.querySelector(".adm-page") ?? document.body).innerHTML.replace(/(_r_|:r|«r)[0-9a-z]+(_|:|»)/g, "ID"));
const keep = async (page, name) => { fs.writeFileSync(`${OUT}/${name}.html`, await markup(page)); await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true, timeout: 40_000 }); };

if (what === "shoot") {
  // Every view on a computer, three widths and both themes, and the bar's own controls there. On a phone, for the before and after.
  fs.mkdirSync(OUT, { recursive: true });
  const jobs = [];
  if (a !== "phone") for (const tab of pick) for (const [n, how] of Object.entries({ 1024: { width: 1024, height: 768 }, 1440: { width: 1440, height: 900 }, "1280-light": { width: 1280, height: 800, theme: "light" } })) jobs.push([`${tab}-${n}`, tab, how]);
  if (a === "phone") for (const tab of pick) jobs.push([`phone-${tab}`, tab, { width: 390 }]);
  await each(jobs, async ([name, tab, how]) => {
    const p = await open(tab, how); await keep(p, name);
    if (name === "today-1440") {
      await p.getByRole("button", { name: /^Activity/ }).first().click(); await settle(p); await keep(p, "bell-1440"); await p.keyboard.press("Escape");
      for (const q of ["", "sou", "zzz"]) { await p.keyboard.press("Control+k"); await p.locator('input[aria-label="Search sections"]').first().fill(q); await p.mouse.move(700, 850); await p.waitForTimeout(900); await keep(p, `search-${q || "open"}-1440`); }
      // Traffic's map on a computer: a country opened from its own list, and a reader from the live map.
      const m = await open("traffic-map", how); const land = m.locator("svg.adm-map path[role=button], svg.adm-map [data-country]").first(); if (await land.count()) await land.click({ force: true }).catch(() => {}); await settle(m); await keep(m, "land-1440"); await m.context().close();
      const l = await open("traffic-live", how); await l.locator('button[aria-label^="A reader in"]').first().click().catch(() => {}); await settle(l); await keep(l, "reader-1440"); await l.context().close();
    }
    if (p.faults.length) console.log(name, p.faults); await p.context().close();
  }, 4);
  console.log(`${jobs.length} opened`);
}
if (what === "previews") {
  // The admin's own preview pages, which hold their made-up samples: the same parts, filled.
  fs.mkdirSync(OUT, { recursive: true });
  const list = fs.readdirSync(path.join(ROOT, "app/admin")).filter((d) => /-preview$/.test(d) && !/^(shell|next)-/.test(d));
  await each(list, async (d) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: "dark", locale: "en-US", timezoneId: "America/New_York", reducedMotion: "reduce" });
    await ctx.route((u) => !["localhost", "127.0.0.1"].includes(u.hostname), (r) => r.abort());
    await ctx.route("**/api/**", (r) => r.fulfill({ status: 403, contentType: "application/json", body: '{"error":"Forbidden"}' }));
    const page = await ctx.newPage(); await page.clock.setFixedTime(NOW);
    await page.goto(`${SITE}/admin/${d}`, { waitUntil: "load", timeout: 90_000 });
    await page.addStyleTag({ content: "nextjs-portal { display: none !important; } *, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }" });
    await page.waitForTimeout(800); await settle(page); await keep(page, d); await ctx.close();
  }, 2);
  console.log(`${list.length} opened`);
}
if (what === "same") {
  const sharp = require("sharp"); let off = 0, n = 0;
  // What a computer never draws (the phone's own bar and names, "lg:hidden") is taken out, and one class that says the same height twice.
  const dom = await browser.newPage();
  const bare = (html) => dom.evaluate((h) => { const d = new DOMParser().parseFromString(h, "text/html"); d.querySelectorAll(".lg\\:hidden").forEach((e) => e.remove()); return d.body.innerHTML.replace("px-4 pt-[18px] md:px-7 lg:pt-5", "px-4 pt-5 md:px-7"); }, html);
  const names = fs.readdirSync(a).filter((f) => f.endsWith(".png") && !f.startsWith("phone-") && (!process.env.ONLY || fs.existsSync(`${b}/${f}`))).map((f) => f.slice(0, -4));
  for (const f of names) {
    n++;
    if (!fs.existsSync(`${b}/${f}.png`)) { off++; console.log(`  NO  ${f}: not in the second folder`); continue; }
    const [x, y] = await Promise.all([a, b].map((d) => sharp(`${d}/${f}.png`).removeAlpha().raw().toBuffer({ resolveWithObject: true })));
    const [t, u] = await Promise.all([a, b].map((d) => bare(fs.readFileSync(`${d}/${f}.html`, "utf8")))), words = t === u;
    if (!words && process.env.LOUD) { let i = 0; while (t[i] === u[i]) i++; console.log(`      first: ${t.slice(i - 60, i + 90)}\n      then:  ${u.slice(i - 60, i + 90)}`); }
    let px = 0; if (x.info.width !== y.info.width || x.info.height !== y.info.height) px = -1; else if (!x.data.equals(y.data)) for (let i = 0; i < x.data.length; i += 3) { const d = Math.max(Math.abs(x.data[i] - y.data[i]), Math.abs(x.data[i + 1] - y.data[i + 1]), Math.abs(x.data[i + 2] - y.data[i + 2])); if (d > 2) px++; } // the ground's soft shading may land 1 or 2 of 255 apart between two runs of the same code
    if (px || !words) { off++; console.log(`  ${px ? "NO " : "ok "} ${f}: ${px === -1 ? `size ${x.info.width}x${x.info.height} then ${y.info.width}x${y.info.height}` : `${px} pixels`}${words ? "" : ", the markup differs"}`); }
  }
  console.log(`${n - off} of ${n} the same in every pixel and every tag a computer draws`);
}
const WIDTHS = (process.env.WIDTHS ?? "360,390,412").split(",").map(Number);
const TALL = { 360: 780, 390: 844, 412: 915 };
let bad = 0;
const no = (words) => { bad++; console.log(`  NO  ${words}`); };

if (what === "frame") {
  // The bar and the row of names on every page: what they say, that they fit, and the design rules on the seven palettes.
  const { checkMock, printMockCheck, WORN } = await import(path.join(ROOT, "scripts/mock-check.mjs"));
  const jobs = pick.flatMap((tab) => WIDTHS.map((width) => [tab, width]));
  const log = console.log;
  await each(jobs, async ([tab, width]) => {
    const p = await open(tab, { width, height: TALL[width] });
    const s = await p.evaluate(() => {
      const box = (e) => e && (({ top, bottom, left, right }) => ({ top, bottom, left, right }))(e.getBoundingClientRect());
      const row = document.querySelector("[data-phone-views]"), on = row?.querySelector('[aria-current="page"]'), first = document.querySelector("[data-adm-view]");
      return { wide: document.documentElement.scrollWidth, title: document.querySelector(".adm-topbar h1")?.textContent, cut: (() => { const h = document.querySelector(".adm-topbar h1"); return h ? h.scrollWidth > h.clientWidth : true; })(), bar: box(document.querySelector(".adm-topbar")), row: box(row), names: row ? [...row.querySelectorAll("button")].map((b) => b.textContent) : [], on: on?.textContent, onBox: box(on), first: box(first), heads: [...document.querySelectorAll("h1")].filter((h) => h.offsetParent).length, buttons: [...document.querySelectorAll(".adm-topbar button")].map((b) => [b.getAttribute("aria-label"), b.offsetWidth, b.offsetHeight]) };
    });
    const at = `${tab} at ${width}`;
    if (s.wide > width) no(`${at}: the page is ${s.wide} wide`);
    if (!s.title || s.cut) no(`${at}: the bar says "${s.title}"${s.cut ? ", cut" : ""}`);
    if (s.heads !== 1) no(`${at}: ${s.heads} first headings`);
    if (s.buttons.length !== 3 || s.buttons.some((b) => b[1] < 44 || b[2] < 44)) no(`${at}: the bar's buttons ${JSON.stringify(s.buttons)}`);
    if (s.names.length === 1 || (s.names.length && !s.on)) no(`${at}: the row says ${s.names.join(", ")}, open: ${s.on}`);
    if (s.onBox && (s.onBox.left < 0 || s.onBox.right > width)) no(`${at}: the open name is off the screen`);
    if (s.first && s.first.top < (s.row ?? s.bar).bottom - 1) no(`${at}: the page begins under the bar`);
    if (p.faults.length) no(`${at}: ${p.faults.join(" ")}`);
    // The admin wears dark or light by an attribute of its own: Light is light, every other palette is dark, as its own preview does it.
    await p.evaluate(() => { const h = document.documentElement; const wear = () => h.setAttribute("data-adm-theme", h.getAttribute("data-reading-mode") === "parchment" ? "light" : "dark"); new MutationObserver(wear).observe(h, { attributes: true, attributeFilter: ["data-reading-mode"] }); });
    const lines = []; console.log = (...x) => lines.push(x.join(" "));
    let held = true;
    try { for (const part of s.row ? [".adm-topbar", "[data-phone-views]"] : [".adm-topbar"]) { const r = await checkMock(p, part, { pixels: true, palettes: WORN }); held = printMockCheck(r, at) && held; } } finally { console.log = log; }
    if (!held) { bad++; log(lines.filter((l) => /NO|FAIL|fail/.test(l)).slice(0, 6).join("\n")); }
    log(`${held ? "ok " : "NO "} ${at.padEnd(26)} ${s.title}${s.names.length ? `: ${s.names.map((n) => (n === s.on ? `[${n}]` : n)).join(", ")}` : ""}`);
    if (OUT) { fs.mkdirSync(OUT, { recursive: true }); await p.screenshot({ path: `${OUT}/${tab}-${width}.png` }); }
    await p.context().close();
  }, 1); // one at a time: the printed lines are caught by page
  console.log(bad ? `${bad} wrong` : `every page's frame holds (${jobs.length})`);
}

const CONTROLS = 'button, a[href], summary, select, input:not([type="hidden"]), textarea, [role="button"], [role="checkbox"], [role="switch"], [role="option"], [role="tab"]';
if (what === "tap") {
  // Every control that can be seen, tapped with a finger on a page just opened, and judged by what it did.
  const total = { taps: 0, did: 0, on: 0, none: [], deep: 0, gone: 0, opened: new Set() };
  await each(pick.flatMap((tab) => WIDTHS.map((width) => [tab, width])), async ([tab, width]) => {
    const at = `${tab} at ${width}`;
    let p = await open(tab, { width, height: TALL[width] });
    const list = () => p.evaluate((sel) => {
      document.querySelectorAll("[data-adm-view] details:not([open])").forEach((d) => { d.open = true; }); // a fold's own controls count too
      const seen = [...document.querySelectorAll(sel)].filter((e) => { const b = e.getBoundingClientRect(), s = getComputedStyle(e); return b.width > 1 && b.height > 1 && e.checkVisibility() && s.visibility !== "hidden" && s.pointerEvents !== "none" && !e.disabled && e.getAttribute("aria-disabled") !== "true" && !e.closest("[inert], [aria-hidden=true]") && !e.closest("nextjs-portal"); });
      document.querySelectorAll("[data-walk]").forEach((e) => e.removeAttribute("data-walk"));
      return seen.map((e, i) => { e.setAttribute("data-walk", String(i)); return `${e.tagName.toLowerCase()}${e.type && e.tagName === "INPUT" ? `[${e.type}]` : ""} ${(e.getAttribute("aria-label") ?? e.innerText ?? e.placeholder ?? "").trim().replace(/\s+/g, " ").slice(0, 60)}`; });
    }, CONTROLS);
    const look = () => p.evaluate(() => { const c = document.body.cloneNode(true); c.querySelectorAll("[data-walk]").forEach((e) => e.removeAttribute("data-walk")); return c.innerHTML + JSON.stringify([...document.querySelectorAll("input, select, textarea")].map((e) => [e.value, e.checked])) + location.href + Math.round(scrollY) + document.documentElement.outerHTML.slice(0, 600); }).catch(() => "gone");
    const store = await p.evaluate(() => JSON.stringify(localStorage));
    const names = await list();
    for (let i = 0; i < names.length; i++) {
      let now = await list();
      if (now[i] !== names[i]) { await p.context().close(); p = await open(tab, { width, height: TALL[width] }); now = await list(); }
      if (now[i] !== names[i]) { no(`${at}: "${names[i]}" is not there on a second opening`); continue; }
      const el = p.locator(`[data-walk="${i}"]`);
      const was = await el.evaluate((e) => ["aria-current", "aria-pressed", "aria-selected", "aria-checked"].some((k) => ["true", "page"].includes(e.getAttribute(k))) || (e.tagName === "INPUT" && e.type === "radio" && e.checked)).catch(() => false);
      // To the middle of the screen, as a reader has it before they tap. A list that was drawn again meanwhile has lost its marks.
      for (let k = 0; k < 4; k++) { const there = await p.evaluate((n) => { const e = document.querySelector(`[data-walk="${n}"]`); if (!e) return false; if (getComputedStyle(e).position !== "fixed" && !e.closest("nav.fixed")) e.scrollIntoView({ block: "center", behavior: "instant" }); return true; }, i).catch(() => false); await p.waitForTimeout(120); if (there && (await el.count())) break; await list(); }
      const before = await look(); let sent = "";
      const heard = (what) => (x) => { sent ||= what; if (what === "a question") x.dismiss().catch(() => {}); };
      const hs = { request: (q) => { if (/\/api\//.test(q.url()) && q.method() !== "GET") sent ||= `asks ${q.method()}`; }, dialog: heard("a question"), download: heard("a file"), popup: heard("a new window"), filechooser: heard("the file chooser") };
      for (const [k, f] of Object.entries(hs)) p.on(k, f);
      total.taps++;
      const touch = (ms) => el.tap({ timeout: ms, force: /A reader in/.test(names[i]) });
      const err = await touch(8000).catch(async (e) => { if (await el.count()) throw e; await list(); return touch(8000); }).then(() => "", (e) => String(e).split("\n").find((l) => /intercepts|outside|not stable|detached/.test(l))?.trim().slice(0, 220) ?? String(e).slice(0, 120));
      let did = "";
      for (let k = 0; k < 12 && !did; k++) { await p.waitForTimeout(80); did = sent || ((await look()) !== before ? "changed" : "") || (await el.evaluate((e) => (document.activeElement === e && /INPUT|TEXTAREA|SELECT/.test(e.tagName) ? "the caret" : "")).catch(() => "")); }
      for (const [k, f] of Object.entries(hs)) p.off(k, f);
      if (err) no(`${at}: "${names[i]}" could not be tapped: ${err}`);
      else if (did) total.did++; else if (was) total.on++; else total.none.push(`${at}: ${names[i]}`);
      const ill = await p.evaluate((w) => (document.documentElement.scrollWidth > w ? `the page is ${document.documentElement.scrollWidth} wide` : /This panel (hit|could)|Something went wrong|Application error/.test(document.body.innerText) ? "a panel broke" : ""), width).catch(() => "");
      if (ill) no(`${at}: after "${names[i]}" ${ill}`);
      if (p.faults.length) { no(`${at}: after "${names[i]}" ${p.faults.join(" ")}`); p.faults.length = 0; }
      // What it opened: each new control is tapped once as well, the page opened again for each.
      if (process.env.DEEP && did === "changed" && !names[i].startsWith("a ") && await p.evaluate(() => !!document.querySelector("[data-adm-view]")).catch(() => false)) {
        await settle(p, 3000);
        const fresh = (await list()).map((n, j) => [n, j]).filter(([n]) => !names.includes(n)).slice(0, 14);
        const key = fresh.map((f) => f[0]).join("|");
        if (fresh.length && !total.opened.has(`${tab}${key}`)) {
          total.opened.add(`${tab}${key}`);
          for (const [n2] of fresh) {
            await p.context().close(); p = await open(tab, { width, height: TALL[width] });
            const again = await list(), j = again.indexOf(names[i]); if (j < 0) continue;
            await p.locator(`[data-walk="${j}"]`).tap({ timeout: 2500 }).catch(() => {}); await p.waitForTimeout(500);
            const k2 = (await list()).indexOf(n2); if (k2 < 0) { total.gone++; continue; }
            total.deep++; const e2 = await p.locator(`[data-walk="${k2}"]`).tap({ timeout: 2500 }).then(() => "", (e) => String(e).split("\n").find((l) => /intercepts/.test(l)) ?? "it could not be reached"); await p.waitForTimeout(350);
            if (e2) no(`${at}: in what "${names[i]}" opens, "${n2}": ${e2.trim().slice(0, 160)}`);
            const w2 = await p.evaluate(() => document.documentElement.scrollWidth).catch(() => 0); if (w2 > width) no(`${at}: after "${names[i]}" then "${n2}" the page is ${w2} wide`);
            if (p.faults.length) { no(`${at}: after "${names[i]}" then "${n2}" ${p.faults.join(" ")}`); p.faults.length = 0; }
          }
          await p.context().close(); p = await open(tab, { width, height: TALL[width] }); continue;
        }
      }
      if (OUT && process.env.SHOTS) await p.screenshot({ path: `${OUT}/${tab}-${width}-${i}.png` });
      // Back to the page as it opens: a panel left and entered again is a new one.
      if (did && did !== "the caret") {
        const same = await p.evaluate((x) => !!document.querySelector("[data-adm-view]") && JSON.stringify(localStorage) === x, store).catch(() => false);
        if (!same || /dialog/.test(await p.evaluate(() => document.querySelector('[role="dialog"], [role="listbox"]')?.getAttribute("role") ?? "").catch(() => "dialog"))) { await p.context().close(); p = await open(tab, { width, height: TALL[width] }); }
        else { await p.keyboard.press("Escape"); await p.evaluate((t) => { location.hash = `tab=${t === "health" ? "audit" : "health"}`; }, tab); await p.waitForTimeout(160); await p.evaluate((t) => { location.hash = `tab=${t}`; scrollTo(0, 0); }, tab); await p.waitForTimeout(160); await settle(p, 4000); }
      }
    }
    await p.context().close(); console.log(`${at}: ${names.length} controls`);
  }, 2);
  if (total.none.length) console.log(`Nothing seen to happen:\n  ${total.none.join("\n  ")}`);
  console.log(`${total.taps} taps: ${total.did} did something, ${total.on} were on already, ${total.none.length} did nothing seen${total.deep ? `; ${total.deep} more in what they open` : ""}; ${bad} wrong`);
}
if (what === "points") {
  // On a computer: each green point of Live's map, clicked. Who opens?
  const p = await open("traffic-live", { width: Number(a ?? 1440), height: 900 }); let right = 0; const said = [];
  const all = await p.evaluate(() => [...document.querySelectorAll('button[aria-label^="A reader in"]')].map((e) => { const r = e.getBoundingClientRect(); return [e.getAttribute("aria-label"), r.x + r.width / 2, r.y + r.height / 2]; }));
  for (const [name, x, y] of all) {
    await p.mouse.click(x, y); await p.waitForTimeout(300);
    const who = await p.locator('[role="dialog"]').first().innerText().catch(() => "nobody"); const town = name.match(/in ([^,]+)/)?.[1];
    if (who.includes(town)) right++; else said.push(`${town}: ${who.split("\n")[0]}`);
    await p.keyboard.press("Escape"); await p.waitForTimeout(250);
  }
  console.log(`${right} of ${all.length} open their own reader${said.length ? `; ${said.join("; ")}` : ""}`); await p.context().close();
}
if (what === "wide") {
  // Every fold of every page opened at 360, 390 and 412: is any page wider than the screen, and what makes it so?
  await each(pick.flatMap((tab) => WIDTHS.map((w) => [tab, w])), async ([tab, width]) => {
    const p = await open(tab, { width, height: TALL[width] });
    await p.evaluate(() => document.querySelectorAll("details:not([open])").forEach((d) => { d.open = true; })); await settle(p, 3000);
    const r = await p.evaluate((w) => ({ wide: document.documentElement.scrollWidth, by: [...document.querySelectorAll("[data-adm-view] *")].filter((e) => e.getBoundingClientRect().right > w + 1 && ![...e.children].some((c) => c.getBoundingClientRect().right > w + 1)).slice(0, 3).map((e) => `${e.tagName.toLowerCase()} "${e.textContent.trim().slice(0, 40)}"`) }), width);
    if (r.wide > width) no(`${tab} at ${width}: ${r.wide} wide with its folds open, by ${r.by.join(", ")}`);
    await p.context().close();
  });
  console.log(`${bad} too wide`);
}
if (what === "one") { const p = await open(a, { width: Number(b ?? 390) }); console.log(p.faults, [...p.missing]); await p.screenshot({ path: `${process.env.OUT ?? "/tmp"}/one.png` }); }
if (what === "answers") {
  const s = await standIn().catch(() => null); // another part of this run has it already
  await each(pick, async (tab) => { for (const width of [390, 1440]) { const p = await open(tab, { width }); await p.context().close(); } console.log(tab); }, 2);
  fs.writeFileSync(KEPT, JSON.stringify(kept, null, 1));
  const n = {}; for (const [k, v] of Object.entries(kept)) (n[v.status] ??= []).push(k);
  for (const [k, v] of Object.entries(n)) console.log(k, v.length, k === "200" ? "" : v.join("  "));
  s?.close(); s?.closeAllConnections?.();
}
await browser?.close();
