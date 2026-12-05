// Settings, Notifications redrawn in Settings' own lit panels, for his yes (build 105 note 1, his
// word of 2026-12-05: "the notifications section doesn't load in optimally and design could really
// be worked on"; the loading is mended on the branch, this is the design).
//
// Drawn from the app's own export, nothing by hand: the export is built from draft.patch, opened as
// the apps open it (scripts/lib/shell-server.mjs), at 390 by 844, by a stand-in signed-in reader
// whose phone has said yes to notifications and who has reminders on (the phone's plugin stood in
// as scripts/gate/downloads.mjs stands it in), with Community notifications on and three of the five
// email lists. Two stills: the page from its top, and its foot. checkMock runs on the page.
//
//   node docs/plans/v2.0/notifications-redesign/draw.mjs <folder> <export built from draft.patch>
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { checkMock, printMockCheck } from "../../../../scripts/mock-check.mjs";
import { NATIVE_UA, go, serveLikeTheShell } from "../../../../scripts/lib/shell-server.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const OUT = path.resolve(process.argv[2] ?? "notifications-stills");
const EXPORT = path.resolve(process.argv[3] ?? "out");
fs.mkdirSync(OUT, { recursive: true });

/** The export's one Supabase project, and a signed-in phone's session for it (scripts/profile-open-walk.mjs). */
const dir = path.join(EXPORT, "_next", "static", "chunks");
const found = new Set();
for (const f of fs.readdirSync(dir)) if (f.endsWith(".js")) for (const m of fs.readFileSync(path.join(dir, f), "utf8").matchAll(/https:\/\/([a-z0-9-]+)\.supabase\.co/g)) found.add(m[0]);
const server = [...found][0];
const user = { id: "00000000-0000-4000-8000-000000000000", email: "reader@example.com", aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" };
const session = { access_token: "walk", refresh_token: "walk", token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 86_400 * 365, user };
const jar = JSON.stringify([{ name: `sb-${new URL(server).hostname.split(".")[0]}-auth-token`, value: JSON.stringify(session) }]);

const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
let ok = true;
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: "dark", isMobile: true, hasTouch: true, userAgent: NATIVE_UA, reducedMotion: "reduce", timezoneId: "UTC" });
  await ctx.addInitScript(({ jar }) => {
    try {
      localStorage.setItem("purify:onboarded", "99");
      localStorage.setItem("purify:whatsNewSeen", "99");
      localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" }));
      localStorage.setItem("purify.supabase.auth", jar);
      localStorage.setItem("purify:push.native-on", "1");
      localStorage.setItem("purify:push.native-times", JSON.stringify({ morning: "07:00", evening: "21:00" }));
    } catch {}
    // The phone's notification permission, said yes to (scripts/gate/downloads.mjs's stand-in).
    // Capacitor reads the platform from the bridge it finds (an Android shell's androidBridge).
    window.androidBridge = { postMessage: () => {} };
    window.Capacitor = {
      PluginHeaders: [{ name: "PushNotifications", methods: [{ name: "checkPermissions", rtype: "promise" }, { name: "requestPermissions", rtype: "promise" }, { name: "register", rtype: "promise" }, { name: "addListener", rtype: "callback" }] }],
      nativePromise: (plugin, method) => Promise.resolve(plugin === "PushNotifications" && /Permissions$/.test(method) ? { receive: "granted" } : undefined),
      nativeCallback: () => "1",
    };
  }, { jar });
  await serveLikeTheShell(ctx, EXPORT, {});
  const answer = (body) => (route) => (route.request().method() === "OPTIONS" ? route.fulfill({ status: 204, headers: cors }) : route.fulfill({ status: 200, headers: cors, contentType: "application/json", body: JSON.stringify(body) }));
  await ctx.route("https://purifyapp.net/api/**", answer({}));
  await ctx.route("https://purifyapp.net/api/email/preferences**", answer({ productUpdates: true, monthlyNote: true, shopOffers: false, communityDigest: false, releaseNews: true }));
  await ctx.route("https://purifyapp.net/api/profile/me**", answer({ profile: { handle: "reader", displayName: "Reader", settings: { pushCommunity: true } } }));
  await ctx.route(`${server}/**`, answer([]));
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("pageerror", e.message.slice(0, 160)));
  await go(page, "/account/notifications/", { timeout: 60000 });
  await page.waitForFunction(() => document.documentElement.dataset.launch === "ready", null, { timeout: 20000 }).catch(() => {});
  await page.locator("#email").waitFor({ timeout: 20000 });
  await page.waitForFunction(() => !document.querySelector("main .sk") && !document.querySelector("[aria-busy]"), null, { timeout: 20000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(OUT, "top.png") });
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT, "foot.png") });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(400);
  if (!printMockCheck(await checkMock(page, "main", { pixels: true }), "390: Settings, Notifications")) ok = false;
  await ctx.close();
} finally {
  await browser.close();
}
console.log(ok ? "every check passed" : "a check failed");
process.exit(ok ? 0 : 1);
