// The built app: a made-up reader, a made-up gift. Where does the box open, and what does it wait for? And on January 1,
// with every window due that opens by itself: one at a time, in order, a minute apart (lib/ui/windowTurns.ts)?
// Nothing leaves this machine: the app is served from out/, every other address is refused, and the answers it needs
// are given here.
//
//   node scripts/gate/export.mjs --platform android
//   node --no-warnings docs/plans/v2.1/gift-email/walk.mjs [part ...]     about two minutes; OUT=<folder> keeps its pictures
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
const ROOT = process.env.ROOT ?? process.cwd();
process.chdir(ROOT);
const { openPhone } = await import(pathToFileURL(`${ROOT}/scripts/mock-check.mjs`));
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const EXP = 4102444800;
const user = { id: "11111111-1111-4111-8111-111111111111", email: "anna@example.com", aud: "authenticated", role: "authenticated", user_metadata: { full_name: "Anna" }, app_metadata: {}, created_at: "2026-01-01T00:00:00Z" };
const SESSION = JSON.stringify({ access_token: `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: user.id, exp: EXP, role: "authenticated", email: user.email })}.x`, refresh_token: "x", expires_at: EXP, expires_in: 3600, token_type: "bearer", user });
// The name the account's client keeps the sign-in under follows the address this build was made with.
const chunks = path.join(ROOT, "out/_next/static/chunks");
const ref = fs.readdirSync(chunks).filter((f) => f.endsWith(".js")).map((f) => fs.readFileSync(path.join(chunks, f), "utf8").match(/https:\/\/([a-z0-9]+)\.supabase\.co/)?.[1]).find(Boolean) ?? "placeholder";
const KEY = `sb-${ref}-auth-token`;
const signedIn = { "purify.supabase.auth": JSON.stringify([{ name: KEY, value: SESSION }]) };
const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
const GIFT = { id: "00000000-0000-4000-8000-000000000001", tier: "plus", days: 90, message: null, from_name: null };
const json = (r, body) => r.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
/** The day everything is due, some hours after 2.1's news opens. */
const JANUARY_1 = "2027-01-01T15:00:00Z";

const first = await openPhone({ scale: 1, set: {} });
const browser = first.browser;
await first.ctx.close();
const results = [];
const say = (ok, what) => { results.push(ok); console.log(`${ok ? "pass" : "FAIL"}  ${what}`); };
const until = async (f, ms) => { const end = Date.now() + ms; while (Date.now() < end) { if (await f()) return true; await new Promise((r) => setTimeout(r, 150)); } return false; };

async function phone(set, { gift = GIFT, fresh = false, day = null, account = 0, all = false } = {}) {
  const o = await openPhone({ scale: 1, set, browser });
  // Outside a phone's own shell the account's client reads the sign-in from the cookie (lib/supabase/client.ts).
  if (set["purify.supabase.auth"]) await o.ctx.addCookies([{ name: KEY, value: encodeURIComponent(SESSION), url: "https://localhost" }]);
  if (day) await o.ctx.clock.install({ time: new Date(day) });
  if (fresh) await o.ctx.addInitScript(() => { if (!sessionStorage.getItem("kept")) { localStorage.removeItem("purify:onboarded"); localStorage.removeItem("purify:whatsNewSeen"); sessionStorage.setItem("kept", "1"); } });
  const seen = { asked: 0, claims: [], account: 0 };
  let hold = Promise.resolve();
  await o.ctx.route(/\/api\/gifts\/pending/, async (r) => { if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors }); seen.asked++; await hold; return json(r, { gift }); });
  await o.ctx.route(/\/api\/gifts\/claim/, (r) => { if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors }); seen.claims.push(r.request().postData()); return json(r, { ok: true, plusUntil: "2027-03-26T15:00:00.000Z", proUntil: null }); });
  // The account's own answer, which a release's tour waits for.
  await o.ctx.route(/\/auth\/v1\/user/, async (r) => { if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors }); seen.account++; if (account) await new Promise((d) => setTimeout(d, account)); return json(r, user); });
  // What else may be due on January 1: a day a save covered, a priest just accepted, and Plus that was given and ends that night.
  if (all) {
    let saved = true;
    await o.ctx.route(/\/api\/streak/, (r) => { if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors }); if (r.request().method() === "POST") saved = false; return json(r, { state: "ok", current: 5, best: 9, keptToday: false, lastKept: "2026-12-30", saved, strip: [], today: "2027-01-01" }); });
    await o.ctx.route(/\/api\/community\/notifications/, (r) => (r.request().method() === "OPTIONS" ? r.fulfill({ status: 204, headers: cors }) : json(r, { notifications: [], unread: 0, clergy: { rank: "priest", parish: "St. Nicholas Church", jurisdiction: "Antiochian Archdiocese", at: "2026-12-31T20:00:00Z", welcomed: false } })));
    await o.ctx.route(/\/rest\/v1\/entitlements/, (r) => (r.request().method() === "OPTIONS" ? r.fulfill({ status: 204, headers: cors }) : json(r, [{ is_supporter: false, plus_until: "2027-01-02T04:59:00Z", plus_source: "comp", pro_until: null }])));
  }
  const dialogs = () => o.page.locator('[role="dialog"]').count();
  /** The windows on the screen now, by name. */
  const up = () => o.page.evaluate(() => {
    const seen = (e) => { const s = getComputedStyle(e), b = e.getBoundingClientRect(); return s.visibility !== "hidden" && s.display !== "none" && b.width > 0 && b.height > 0; };
    const names = new Set();
    for (const e of document.querySelectorAll('[data-tour-offer], [data-tour-root], [role="dialog"]')) {
      if (!seen(e)) continue;
      const words = `${e.getAttribute("aria-label") ?? ""} ${e.innerText}`;
      names.add(e.closest("[data-tour-offer], [data-tour-root]") ? "the tour" : /We got you this time/.test(words) ? "a saved day" : /Welcome, Father/.test(words) ? "a priest's welcome" : /free Plus ends/.test(words) ? "Keep Plus" : /gift/i.test(words) ? "the gift" : words.trim().slice(0, 30));
    }
    return [...names];
  });
  return {
    up,
    /** A minute goes by, every timer in it run as it would be. Only on a phone that was given its day. */
    minute: () => o.page.clock.runFor(61_000),
    ...o, seen, dialogs,
    box: () => o.page.getByRole("dialog", { name: /^A gift (from |for you)/ }).count(),
    words: async () => ((await dialogs()) ? (await o.page.locator('[role="dialog"]').first().innerText()).replace(/\s+/g, " ").slice(0, 90) : ""),
    holdBack: () => { let open; hold = new Promise((r) => (open = r)); return open; },
    move: async (to) => { await o.page.evaluate((h) => window.next?.router?.push(h), to); await o.page.waitForTimeout(3000); return new URL(o.page.url()).pathname.replace(/(.)\/$/, "$1"); },
  };
}
const go = (page) => page.goto("https://localhost/", { waitUntil: "load" });
const OUT = process.env.OUT;
const shot = (p, name) => (OUT ? p.page.screenshot({ path: `${OUT}/${name}.png` }) : null);

const parts = {
  async today() {
    const p = await phone(signedIn);
    const t0 = Date.now(); await go(p.page);
    say(await until(p.box, 15000), `Today: the box opens by itself, ${((Date.now() - t0) / 1000).toFixed(1)} s after the app opened, asked ${p.seen.asked} time`);
    say((await p.page.evaluate(() => document.body.dataset.overlayOpen ?? null)) !== null, "Today: the other windows are told that something is up");
    await shot(p, "walk-today");
    await p.page.getByRole("button", { name: /^(Close|Not now)$/ }).click(); await p.page.waitForTimeout(900);
    say(!(await p.box()), "Today: it can be put away");
    const at = await p.move("/bible"); await p.page.waitForTimeout(3500);
    say(!(await p.box()) && p.seen.asked === 1, `then ${at}: not asked again, no box`);
    // The app is closed and opened again: what the tab kept goes with it, the minute after the last window too (lib/ui/windowTurns.ts).
    await p.page.evaluate(() => sessionStorage.clear());
    await go(p.page);
    say(await until(p.box, 15000), "the next time the app opens, it is there again");
    await p.page.getByRole("button", { name: /^(Open your gift|Claim gift)$/ }).click();
    await p.page.getByRole("button", { name: "Continue" }).waitFor({ timeout: 15000 });
    say(p.seen.claims.length === 1 && p.seen.claims[0].includes(GIFT.id), `its button claims it, once: ${p.seen.claims.join(" ")}`);
    await p.page.waitForTimeout(1500); await p.page.getByRole("button", { name: "Continue" }).click(); await p.page.waitForTimeout(900);
    say(!(await p.box()) && (await p.page.evaluate(() => document.body.dataset.overlayOpen ?? null)) === null, "Continue closes it, and the page is free again");
    await p.ctx.close();
  },
  async firstSteps() {
    const p = await phone(signedIn, { fresh: true });
    await go(p.page); await until(async () => (await p.dialogs()) > 0, 12000); await p.page.waitForTimeout(8000);
    say((await p.dialogs()) > 0 && !(await p.box()), `the first steps ("${(await p.words()).slice(0, 40)}"): no box over them`);
    await shot(p, "walk-first-steps");
    await p.ctx.close();
  },
  async afterFirstSteps() {
    const p = await phone(signedIn, { fresh: true, day: "2026-12-27T15:00:00Z" });
    await go(p.page); await until(async () => (await p.dialogs()) > 0, 12000); await p.page.waitForTimeout(1500);
    for (let i = 0; i < 12 && (await p.dialogs()) && !(await p.box()); i++) {
      const out = p.page.locator('[role="dialog"]').first().getByRole("button", { name: /skip|not now|later|close|done|start|continue|next/i });
      const n = await out.count(); if (!n) break;
      const pick = (await p.page.locator('[role="dialog"]').first().getByRole("button", { name: /skip|not now|later|close/i }).count()) ? p.page.locator('[role="dialog"]').first().getByRole("button", { name: /skip|not now|later|close/i }).first() : out.first();
      await pick.click().catch(() => {}); await p.page.waitForTimeout(1100);
    }
    say(!(await until(p.box, 9000)), "once the first steps are put away, nothing follows them");
    await p.minute(); await p.move("/discover");
    say(await until(p.box, 12000), "a minute later, on the next page, the box opens");
    await p.ctx.close();
  },
  async tour() {
    const p = await phone({ ...signedIn, "purify:whatsNewSeen": "2.0" }, { day: "2027-01-02T15:00:00Z" });
    await go(p.page);
    const up = await until(async () => (await p.dialogs()) > 0, 20000); await p.page.waitForTimeout(6000);
    const words = await p.words();
    say(up && !(await p.box()), `2.1's tour (January 2, the account answered ${p.seen.account} time): "${words.slice(0, 60)}" is up, no box over it`);
    await shot(p, "walk-tour");
    const out = p.page.getByRole("button", { name: /not now|later|skip|close/i }).first();
    if (await out.count()) await out.click();
    say(!(await until(p.box, 9000)), "once the tour is put away, nothing follows it");
    await p.minute(); await p.move("/discover");
    say(await until(p.box, 12000), "a minute later, on the next page, the box opens");
    await p.ctx.close();
  },
  async tourSlow() {
    // The account takes four seconds, and the tour waits to hear from it: the box waits for the tour.
    const p = await phone({ ...signedIn, "purify:whatsNewSeen": "2.0" }, { day: "2027-01-02T15:00:00Z", account: 4000 });
    await go(p.page);
    await until(async () => (await p.up()).length > 0, 20000);
    say((await p.up()).join() === "the tour", `a slow account: the tour still comes first ("${(await p.up()).join(" + ")}")`);
    await p.ctx.close();
  },
  async january() {
    // Everything due at once. Filmed before the windows took turns: a priest's welcome and the box came up together, and
    // each came up as the last was put away.
    const p = await phone({ ...signedIn, "purify:whatsNewSeen": "2.0", "purify:premiumTier": "plus" }, { day: JANUARY_1, all: true });
    const came = []; let together = "";
    const look = async (ms) => until(async () => { const now = await p.up(); if (now.length > 1) together = now.join(" + "); return now.length > 0; }, ms);
    const away = { "the tour": /skip|not now/i, "a priest's welcome": /^close$/i, "a saved day": /keep going/i, "Keep Plus": /not now/i, "the gift": /^(not now|close)$/i };
    await go(p.page);
    for (const next of ["/discover", "/account", "/discover", "/account", "/discover", "/account"]) {
      if (await look(came.length ? 9000 : 20000)) {
        await p.page.waitForTimeout(1200);
        const [now] = await p.up(); came.push(now);
        await shot(p, `walk-january-${came.length}`);
        await p.page.getByRole("button", { name: away[now] }).last().click(); await p.page.waitForTimeout(900);
        if (await look(6000)) { came.push(`${(await p.up()).join(" + ")} straight after ${now}`); break; }
      }
      await p.minute(); await p.move(next);
    }
    say(together === "", `January 1, everything due: never two at once${together ? ` (${together})` : ""}`);
    say(came.join(", ") === "the tour, a priest's welcome, a saved day, Keep Plus, the gift", `and in order, a minute apart: ${came.join(", ")}`);
    await p.ctx.close();
  },
  async elsewhere() {
    // Held back until the page stands, so the page itself is what decides.
    for (const [to, wanted] of [["/prayers/morning", false], ["/signin", false], ["/premium", false], ["/saints", true]]) {
      const p = await phone(signedIn); const free = p.holdBack();
      await go(p.page); await p.page.waitForTimeout(2500);
      const at = await p.move(to); free();
      const came = await until(p.box, wanted ? 12000 : 6000);
      say(at === to && came === wanted, `${at}: ${came ? "the box opens" : "no box"}`);
      if (!wanted) { await p.move("/"); say(await until(p.box, 12000), `${to}, then Today: the box opens there`); }
      await p.ctx.close();
    }
  },
  async nobody() {
    const out = await phone({}); await go(out.page); await out.page.waitForTimeout(7000);
    say(out.seen.asked === 0 && !(await out.box()), `signed out: not asked about at all (asked ${out.seen.asked})`); await out.ctx.close();
    const none = await phone(signedIn, { gift: null }); await go(none.page); await none.page.waitForTimeout(7000);
    say(none.seen.asked === 1 && !(await none.box()), "no gift: asked once, nothing shown"); await none.ctx.close();
  },
};
const only = process.argv.slice(2);
await Promise.all(Object.entries(parts).filter(([n]) => !only.length || only.includes(n)).map(([n, f]) => f().catch((e) => say(false, `${n}: ${String(e).split("\n")[0]}`))));
await browser.close();
console.log(results.every(Boolean) ? `\nALL ${results.length} PASS` : `\n${results.filter((r) => !r).length} of ${results.length} FAILED`);
