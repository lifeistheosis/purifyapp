// The built app with a made-up reader signed in and a made-up gift waiting, for draw.mjs and walk.mjs beside it.
// It is served from out/ as a phone serves it, every other address is refused, and the answers it needs are given here.
// So nothing is sent, no gift is made, and nothing leaves this machine.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

import { NOW, READER } from "../gift-email/sample.mjs";

export { NOW, READER };
export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, "../../../..");
/** The built app: this tree's out/, or another's (APP=<folder>). */
const OUT = path.join(process.env.APP ?? ROOT, "out");
if (!fs.existsSync(path.join(OUT, "index.html"))) throw new Error("no built app: run node scripts/gate/export.mjs --platform android --allow-dirty first");

const need = createRequire(path.join(ROOT, "package.json"));
const from = (file) => import(pathToFileURL(path.join(ROOT, file)).href);
export const sharp = need("sharp");
const { serveLikeTheShell, NATIVE_UA, go } = await from("scripts/lib/shell-server.mjs");
const { motionOptions, pinMotion } = await from("scripts/lib/motion.mjs");
export { go };
const own = "/opt/pw-browsers/chromium";
export const browser = await need("playwright").chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});

const ID = "00000000-0000-4000-8000-000000000001";
export const HIS = "Thank you for your help. God bless you.";
/** As long as a giver may write (lib/gifts/card.ts, app/api/admin/gifts/route.ts). */
export const LONG = "Thank you for everything you have done for our parish this year, for the rides, the bread and the quiet work that nobody saw. May the Lord repay you, and may the words of the Fathers keep you company in the evenings. With love from all of us at the church, and the children too.";
export const GIFTS = {
  ours: { id: ID, tier: "plus", days: 90, message: HIS, from_name: null },
  plain: { id: ID, tier: "plus", days: 30, message: null, from_name: null },
  friend: { id: ID, tier: "plus", days: 365, message: "May it help you to pray, all through the year.", from_name: "Maria" },
  pro: { id: ID, tier: "pro", days: 180, message: null, from_name: "Nicholas" },
  long: { id: ID, tier: "plus", days: 365, message: LONG, from_name: "The Sunday school of Saint Nicholas" },
  de: { id: ID, tier: "plus", days: 90, message: "Danke für deine Hilfe. Gott segne dich.", from_name: null },
  ka: { id: ID, tier: "plus", days: 90, message: "გმადლობთ დახმარებისთვის. ღმერთმა დაგლოცოთ.", from_name: null },
  ar: { id: ID, tier: "plus", days: 90, message: "شكرًا لك على مساعدتك. بارك الله فيك.", from_name: null },
  /** A name with nowhere to part. */
  name: { id: ID, tier: "plus", days: 365, message: null, from_name: "Konstantinopapadimitriou-Alexandropoulos" },
};
export const lastDay = (gift) => new Date(NOW + gift.days * 86_400_000).toISOString();

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const EXP = 4102444800;
const user = { id: "11111111-1111-4111-8111-111111111111", email: "anna@example.com", aud: "authenticated", role: "authenticated", user_metadata: { full_name: READER }, app_metadata: {}, created_at: "2026-10-14T00:00:00Z" };
const SESSION = JSON.stringify({ access_token: `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: user.id, exp: EXP, role: "authenticated", email: user.email })}.x`, refresh_token: "x", expires_at: EXP, expires_in: 3600, token_type: "bearer", user });
// The name the account's client keeps the sign-in under follows the address this build was made with.
const chunks = path.join(OUT, "_next/static/chunks");
const ref = fs.readdirSync(chunks).filter((f) => f.endsWith(".js")).map((f) => fs.readFileSync(path.join(chunks, f), "utf8").match(/https:\/\/([a-z0-9]+)\.supabase\.co/)?.[1]).find(Boolean) ?? "placeholder";
const KEY = `sb-${ref}-auth-token`;
const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * The app on a phone of this size, or in a computer's window (`touch: false`). `claim` is how the claim answers: after
 * how many ms, and `ok: false` for no; it is read afresh at each tap. `waits: false` is a gift still on its printed card.
 * `letters` is the phone's own text size, in percent (lib/ui/phoneTextSize.ts: up to 150 on an iPhone; Android's own
 * goes to 200). Its clock starts at NOW and runs.
 */
export async function app({ gift = GIFTS.ours, lang = "en", width = 390, height = 844, scale = 2, motion = "on", touch = true, letters = 100, waits = true, claim = { after: 60, ok: true }, set = {} } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, colorScheme: "dark", isMobile: touch, hasTouch: touch, locale: "en-US", timezoneId: "America/New_York", ...(touch ? { userAgent: NATIVE_UA } : {}), ...motionOptions(motion) });
  await pinMotion(ctx, motion);
  await ctx.addInitScript(
    (values) => {
      for (const [k, v] of Object.entries(values)) localStorage.setItem(k, v);
    },
    { "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify.supabase.auth": JSON.stringify([{ name: KEY, value: SESSION }]), ...(lang === "en" ? {} : { "CapacitorStorage.purify_locale": lang }), ...set },
  );
  if (letters !== 100) await ctx.addInitScript((p) => addEventListener("DOMContentLoaded", () => document.documentElement.style.setProperty("-webkit-text-size-adjust", `${p}%`)), letters);
  await ctx.addCookies([{ name: KEY, value: encodeURIComponent(SESSION), url: "https://localhost" }, ...(lang === "en" ? [] : [{ name: "purify_locale", value: lang, url: "https://localhost" }])]);
  await serveLikeTheShell(ctx, OUT, {});
  const seen = { asked: 0, claims: [], redeemed: 0 };
  const on = (what, answer) =>
    ctx.route(what, async (r) => {
      if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
      const [status, body] = await answer(r.request());
      await r.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) }).catch(() => {});
    });
  await on(/\/auth\/v1\/user/, () => [200, user]);
  await on(/\/api\/gifts\/pending/, () => {
    seen.asked++;
    return [200, { gift: waits && !seen.claims.some((c) => c.ok) ? gift : null }];
  });
  await on(/\/api\/gifts\/claim/, async (req) => {
    const { ok = true, after = 60 } = claim;
    seen.claims.push({ id: JSON.parse(req.postData()).giftId, ok });
    await wait(after);
    return ok ? [200, { ok: true, tier: gift.tier, plusUntil: lastDay(gift), proUntil: gift.tier === "pro" ? lastDay(gift) : null }] : [500, { error: "Claim failed." }];
  });
  // The printed card's page (components/gifts/CardGiftClient.tsx).
  await on(/\/api\/gifts\/card\?/, () => [200, { card: { fromName: gift.from_name, toName: "Anna", message: gift.message, days: gift.days, opened: false } }]);
  await on(/\/api\/gifts\/card\/redeem/, () => {
    seen.redeemed++;
    return [200, { result: "ok", gift }];
  });
  const page = await ctx.newPage();
  page.faults = [];
  page.on("pageerror", (e) => page.faults.push(String(e).slice(0, 300)));
  await page.clock.install({ time: NOW });
  return { ctx, page, seen };
}

export const phase = (page, p, timeout = 15_000) => page.locator(`.giftbox[data-phase="${p}"]`).waitFor({ timeout });
/** The app opened as a reader opens it, and the box come over Today by itself. */
export async function waiting(how) {
  const o = await app(how);
  await o.page.goto("https://localhost/", { waitUntil: "load" });
  await phase(o.page, "sealed", 25_000);
  await o.page.locator(".giftbox-side").first().waitFor({ state: "attached" });
  return o;
}
/** The printed card's page, its card read and its button there. */
export async function printed(how) {
  const o = await app({ gift: GIFTS.friend, waits: false, ...how });
  await go(o.page, "/gift/card/?code=ABCDEFGHJKLMNPQRSTUVWXYZ");
  await o.page.locator(".gift-after button").waitFor({ timeout: 15_000 });
  return o;
}
/** The one button. */
export const button = (page) => page.locator(".giftbox-foot button");
/** Asked for, and not opened: the box says so. `claim` can be turned, to let the next tap open it. */
export async function failed({ claim = { after: 60, ok: false }, ...how } = {}) {
  const o = await waiting({ claim, ...how });
  await o.page.waitForTimeout(700);
  await button(o.page).click();
  await o.page.locator('.giftbox [role="alert"]').waitFor();
  await o.page.waitForTimeout(500);
  return { ...o, claim };
}
/** Opened and come to rest. */
export async function opened(how) {
  const o = await waiting(how);
  await o.page.waitForTimeout(700);
  await button(o.page).click();
  await phase(o.page, "open");
  await o.page.waitForTimeout(500);
  return o;
}
