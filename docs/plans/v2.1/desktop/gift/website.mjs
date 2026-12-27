#!/usr/bin/env node
// The gift's box on the BUILT WEBSITE, with a made-up reader and a made-up gift: beside each window that may be due the
// same day, tapped twice, signed out, and held to the design rules at four widths. Nothing is sent, no gift is made and
// no key is used: the accounts answer from a small server here, and every /api call is answered in the browser.
//
//   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy npm run build
//   npx next start -p 3123 &       (the same two values before it)
//   node docs/plans/v2.1/desktop/gift/website.mjs turns|box|check [names, by commas]        OUT=<folder> keeps pictures, SCALE=2 sharp ones
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = process.env.ROOT ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../..");
const { chromium } = createRequire(path.join(ROOT, "package.json"))("playwright");
const { checkMock, printMockCheck, WORN } = await import(pathToFileURL(path.join(ROOT, "scripts/mock-check.mjs")).href);
const SITE = process.env.SITE ?? "http://localhost:3123";
const OUT = process.env.OUT;
const [what = "turns", names] = process.argv.slice(2);

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const EXP = 4102444800;
const user = { id: "11111111-1111-4111-8111-111111111111", email: "anna@example.com", aud: "authenticated", role: "authenticated", user_metadata: { full_name: "Anna Example" }, app_metadata: { provider: "google", providers: ["google"] }, identities: [], factors: [], created_at: "2026-10-14T00:00:00Z" };
const SESSION = { access_token: `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: user.id, exp: EXP, role: "authenticated", email: user.email, aal: "aal1" })}.x`, refresh_token: "x", expires_at: EXP, expires_in: 3600, token_type: "bearer", user };
const HELD = { free: [], comp: [{ is_supporter: false, plus_until: "2027-01-02T04:59:00Z", plus_source: "comp", pro_until: null }] };

const cors = (req) => ({ "access-control-allow-origin": req.headers.origin ?? "*", "access-control-allow-headers": req.headers["access-control-request-headers"] ?? "*", "access-control-allow-methods": "*", "access-control-allow-credentials": "true", "content-type": "application/json" });
const accounts = http.createServer((req, res) => {
  if (req.method === "OPTIONS") return res.writeHead(204, cors(req)).end();
  if (req.url.startsWith("/auth/v1/user")) return res.writeHead(200, cors(req)).end(JSON.stringify(user));
  if (req.url.startsWith("/auth/v1/token")) return res.writeHead(200, cors(req)).end(JSON.stringify(SESSION));
  return res.writeHead(200, cors(req)).end("[]");
});
await new Promise((r) => accounts.listen(54321, "127.0.0.1", r));
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});

const results = [];
const say = (ok, words) => { results.push(Boolean(ok)); console.log(`${ok ? "pass" : "FAIL"}  ${words}`); };
const until = async (f, ms) => { const end = Date.now() + ms; while (Date.now() < end) { if (await f()) return true; await new Promise((r) => setTimeout(r, 120)); } return false; };
const GIFT = { id: "00000000-0000-4000-8000-000000000001", tier: "plus", days: 90, message: "Thank you for your help. God bless you.", from_name: null };

/** `due`: which windows are due beside the gift. `claim` is read at each tap. */
async function open({ width = 390, height = 844, phone = width < 1000, due = [], day = "2027-01-01T15:00:00Z", lang = "en", signedIn = true, gift = GIFT, claim = { status: 200, after: 60 }, scale = Number(process.env.SCALE ?? 1) } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, isMobile: phone, hasTouch: phone, colorScheme: "dark", locale: "en-US", timezoneId: "America/New_York" });
  await ctx.route((u) => !["localhost", "127.0.0.1"].includes(u.hostname), (r) => r.abort());
  const seen = { asked: 0, claims: 0 };
  let saved = due.includes("saved"), opened = false;
  await ctx.route((u) => u.port === "3123" && u.pathname.startsWith("/api/"), async (r) => {
    const at = new URL(r.request().url()).pathname, ok = (b, status = 200) => r.fulfill({ status, contentType: "application/json", body: JSON.stringify(b) }).catch(() => {});
    if (at === "/api/gifts/pending") { seen.asked++; return ok({ gift: opened ? null : gift }); }
    if (at === "/api/gifts/claim") { seen.claims++; await new Promise((d) => setTimeout(d, claim.after)); if (claim.status !== 200) return ok({ error: "No." }, claim.status); opened = true; return ok({ ok: true, tier: "plus", plusUntil: "2027-04-01T15:00:00.000Z", proUntil: null }); }
    if (at === "/api/streak") { if (r.request().method() === "POST") saved = false; return ok({ state: "ok", current: 5, best: 9, keptToday: false, lastKept: "2026-12-30", saved, strip: [], today: "2027-01-01" }); }
    if (at === "/api/community/notifications") return ok({ notifications: [], unread: 0, clergy: due.includes("clergy") ? { rank: "priest", parish: "St. Nicholas Church", jurisdiction: "Antiochian Archdiocese", at: "2026-12-31T20:00:00Z", welcomed: false } : null });
    return ok({ error: "Not in the walk." }, 404);
  });
  await ctx.route(/\/rest\/v1\/entitlements/, (r) => (r.request().method() === "OPTIONS" ? r.fallback() : r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": SITE, "access-control-allow-credentials": "true" }, body: JSON.stringify(due.includes("keep") ? HELD.comp : HELD.free) })));
  await ctx.addInitScript((v) => { for (const [k, x] of Object.entries(v)) if (localStorage.getItem(k) === null) localStorage.setItem(k, x); }, { "purify:onboarded": "99", "purify:whatsNewSeen": due.includes("tour") ? "2.0" : "99", ...(due.includes("keep") ? { "purify:premiumTier": "plus" } : {}) });
  await ctx.addCookies([...(signedIn ? [{ name: "sb-127-auth-token", value: encodeURIComponent(JSON.stringify(SESSION)), url: SITE }] : []), { name: "purify_locale", value: lang, url: SITE }]);
  const page = await ctx.newPage();
  const faults = []; page.on("pageerror", (e) => faults.push(String(e).slice(0, 200)));
  await page.clock.install({ time: new Date(day) });
  /** The windows on the screen now, by name. */
  const up = () => page.evaluate(() => {
    const names = new Set();
    for (const e of document.querySelectorAll('[data-tour-offer], [data-tour-root], [role="dialog"], [role="alertdialog"]')) {
      const s = getComputedStyle(e), b = e.getBoundingClientRect();
      if (s.visibility === "hidden" || s.display === "none" || !b.width || !b.height) continue;
      const words = `${e.getAttribute("aria-label") ?? ""} ${e.innerText}`;
      names.add(e.closest("[data-tour-offer], [data-tour-root]") ? "the tour" : e.classList.contains("giftbox") ? "the gift" : /We got you this time/.test(words) ? "a saved day" : /Welcome, Father/.test(words) ? "a priest's welcome" : /free Plus ends/.test(words) ? "Keep Plus" : words.trim().slice(0, 40));
    }
    return [...names];
  });
  const go = async (to) => { await page.evaluate((h) => window.next.router.push(h), to); await page.waitForURL((u) => u.pathname === to, { timeout: 15000 }); };
  return { ctx, page, seen, faults, up, go, claim, minute: () => page.clock.runFor(61_000), shot: (n) => (OUT ? page.screenshot({ path: `${OUT}/${n}.png` }) : null) };
}
const start = (o, at = "/") => o.page.goto(`${SITE}${at}`, { waitUntil: "load" });
const AWAY = { "the tour": /skip|not now/i, "a priest's welcome": /^close$/i, "a saved day": /keep going/i, "Keep Plus": /not now/i, "the gift": /^close$/i };

/** Every window due, put away one after another: what came, in order, and whether two ever stood together or followed at once. */
async function turns(name, due, wanted, { width, day, at = "/" }) {
  const o = await open({ width, due, day });
  const came = []; let wrong = "";
  const look = (ms) => until(async () => { const now = await o.up(); if (now.length > 1) wrong ||= `together: ${now.join(" + ")}`; return now.length > 0; }, ms);
  await start(o, at);
  // Pages a reader rests on, where Keep Plus may open. On a computer /account goes on to the profile, where it may not.
  const round = ["/discover", width < 1000 ? "/account" : "/prayers/today"];
  for (let i = 0; i <= wanted.length; i++) {
    if (await look(i ? 8000 : 16000)) {
      await o.page.waitForTimeout(1500); // time for a second to come up beside it
      const now = await o.up(); if (now.length !== 1) { wrong ||= `together: ${now.join(" + ")}`; break; }
      came.push(now[0]); if (process.env.LOUD) console.log(`  ${name}: ${now[0]} on ${new URL(o.page.url()).pathname}`); await o.shot(`${name}-${i + 1}`);
      if (now[0] === "the gift") break;
      const button = o.page.getByRole("button", { name: AWAY[now[0]] }).last();
      await button.click({ timeout: 5000 }); await o.page.waitForTimeout(700);
      if (await look(3500)) { wrong ||= `${(await o.up()).join(" + ")} straight after ${now[0]}`; break; }
      await o.go(round[i % 2]);
      if (await look(3500)) { wrong ||= `${(await o.up()).join(" + ")} on the next page within the minute`; break; }
    }
    await o.minute(); await o.go(round[(i + 1) % 2]);
  }
  say(!wrong && came.join(", ") === wanted.join(", "), `${name}: ${came.join(", then ")}${wrong ? `  (${wrong})` : ""}`);
  if (o.faults.length) say(false, `${name}: ${o.faults.join(" ")}`);
  await o.ctx.close();
}
const sizes = { phone: 390, computer: 1280 };
const TURNS = {};
for (const [size, width] of Object.entries(sizes)) {
  const p = (n, due, wanted, how = {}) => (TURNS[`${size}-${n}`] = () => turns(`${size}, ${n}`, due, wanted, { width, day: "2027-01-01T15:00:00Z", ...how }));
  p("keep", ["keep"], ["Keep Plus", "the gift"], { at: "/discover" });
  p("tour", ["tour"], ["the tour", "the gift"]);
  p("priest", ["clergy"], ["a priest's welcome", "the gift"]);
  p("all", ["tour", "clergy", "saved", "keep"], ["the tour", "a priest's welcome", "a saved day", "Keep Plus", "the gift"]);
}

const boxUp = async (o) => { await o.page.locator('.giftbox[data-phase="sealed"]').waitFor({ timeout: 25_000 }); await o.page.waitForTimeout(900); };
const one = (o) => o.page.locator(".giftbox-foot button");
const phase = (o, p, t = 15_000) => o.page.locator(`.giftbox[data-phase="${p}"]`).waitFor({ timeout: t });
const BOX = {
  async twice() {
    for (const width of [390, 1280]) {
      const o = await open({ width }); await start(o, "/discover"); await boxUp(o);
      const b = await one(o).boundingBox(); const x = b.x + b.width / 2, y = b.y + b.height / 2;
      const tap = () => (width < 1000 ? o.page.touchscreen.tap(x, y) : o.page.mouse.click(x, y));
      await tap(); await tap(); await phase(o, "open"); await o.page.waitForTimeout(500); await o.shot(`open-${width}`);
      const words = (await o.page.locator(".giftbox").innerText()).replace(/\s+/g, " ");
      say(o.seen.claims === 1 && words.includes("Until April 1, 2027"), `${width}: tapped twice, asked for once, and the card says the server's own day`);
      await o.page.waitForTimeout(500); await one(o).click(); await o.page.locator(".giftbox").waitFor({ state: "detached" });
      await start(o, "/discover"); await o.page.waitForTimeout(6000);
      say((await o.up()).length === 0 && !o.faults.length, `${width}: opened once, it does not come again ${o.faults.join(" ")}`);
      await o.ctx.close();
    }
  },
  async signedOut() {
    const o = await open({ signedIn: false }); await start(o, "/discover"); await o.page.waitForTimeout(6000);
    say(o.seen.asked === 0 && (await o.up()).length === 0, "signed out: nothing is asked for and no box comes");
    await o.ctx.close();
    const s = await open({ claim: { status: 401, after: 60 } }); await start(s, "/discover"); await boxUp(s);
    await one(s).tap(); await s.page.locator('.giftbox [role="alert"]').waitFor(); await s.page.waitForTimeout(500); await s.shot("signed-out-midway");
    say(true, `signed out elsewhere while the box stood: it is tied again and says "${(await s.page.locator('.giftbox [role="alert"]').innerText()).trim()}"`);
    await s.page.getByRole("button", { name: "Close" }).tap(); await s.page.locator(".giftbox").waitFor({ state: "detached" });
    say(true, "and it can be put away");
    await s.ctx.close();
  },
};

const CHECKS = {};
for (const lang of ["en", "ar"]) for (const width of [390, 800, 1032, 1440]) CHECKS[`${lang}-${width}`] = async () => {
  const gift = lang === "ar" ? { ...GIFT, message: "شكرًا لك على مساعدتك. بارك الله فيك." } : GIFT;
  const o = await open({ width, height: width === 390 ? 844 : 900, lang, gift }); await start(o, "/discover"); await boxUp(o);
  const held = async (n) => { const r = await checkMock(o.page, ".giftbox", { pixels: true, palettes: WORN }); if (n === "tied") r.unmeasured = r.unmeasured.filter((u) => !/a picture is drawn across it/.test(u)); say(printMockCheck(r, `${lang} ${width} ${n}`), `${lang} ${width} ${n}, seven palettes`); };
  await held("tied"); await o.shot(`${lang}-${width}-tied`);
  await one(o).click(); await phase(o, "open"); await o.page.waitForTimeout(600);
  await held("open"); await o.shot(`${lang}-${width}-open`);
  if (lang === "ar") say((await o.page.evaluate(() => document.documentElement.dir)) === "rtl", `Arabic at ${width} runs right to left`);
  await o.ctx.close();
};

const parts = { turns: TURNS, box: BOX, check: CHECKS }[what];
const queue = names ? names.split(",") : Object.keys(parts);
await Promise.all([0, 1, 2].map(async () => { while (queue.length) { const n = queue.shift(); await parts[n]().catch((e) => say(false, `${n}: ${String(e).slice(0, 300)}`)); } }));
await browser.close(); accounts.close(); accounts.closeAllConnections?.();
console.log(`\n${results.filter(Boolean).length} of ${results.length}`);
process.exit(results.every(Boolean) ? 0 : 1);
