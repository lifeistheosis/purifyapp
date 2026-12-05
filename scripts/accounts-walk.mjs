// The account switcher, walked in the native export (2.0, ask E; docs/plans/v2.0/asks-2026-12-05.md).
//
//   npm run build:android && node scripts/accounts-walk.mjs [shots-dir]
//
// A phone signed in as Maria, with Anna signed in before, and each with a thing of her own and a
// bookmark, Purify Plus on (so sync runs). It taps Anna in Settings, then Maria, then adds a third
// account, Elena, by password, and checks after each fresh start: whose session is live, whose
// things are on the device and whose are kept aside, the sessions kept for a tap, the list, what
// Settings shows, no page error, and that every write the app sent carried only its own account's
// things. The server is stubbed: nothing leaves the container. Screens go to shots-dir when given.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const WT = process.cwd();
const { NATIVE_UA, serveLikeTheShell, go } = await import(path.join(WT, "scripts/lib/shell-server.mjs"));
const { createRequire } = await import("node:module");
const { chromium } = createRequire(path.join(WT, "package.json"))("playwright");
const SHOTS = process.argv[2] ? path.resolve(process.argv[2]) : fs.mkdtempSync(path.join(os.tmpdir(), "accounts-walk-"));
fs.mkdirSync(SHOTS, { recursive: true });
// The store's name is the auth library's: sb-<project>-auth-token, the project read from the export.
const chunks = path.resolve("out/_next/static/chunks");
const project = fs.readdirSync(chunks, { recursive: true }).filter((f) => String(f).endsWith(".js"))
  .map((f) => (fs.readFileSync(path.join(chunks, String(f)), "utf8").match(/https:\/\/([a-z0-9]+)\.supabase\.co/) || [])[1]).find(Boolean);
if (!project) throw new Error("no Supabase address in out/: build the export with the public key (CLAUDE.md)");
const STORE_NAME = `sb-${project}-auth-token`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MARIA = "11111111-1111-4111-8111-111111111111", ANNA = "22222222-2222-4222-8222-222222222222";
const far = Math.floor(Date.now() / 1000) + 31_536_000;
const user = (id, name, email) => ({ id, aud: "authenticated", role: "authenticated", email, app_metadata: {}, user_metadata: { display_name: name }, created_at: "2026-01-01T00:00:00Z" });
const ELENA = "33333333-3333-4333-8333-333333333333";
const USERS = { "tok-maria": user(MARIA, "Maria", "maria@example.com"), "tok-anna": user(ANNA, "Anna", "anna@example.com"), "tok-elena": user(ELENA, "Elena", "elena@example.com") };
const session = (tok) => ({ access_token: tok, refresh_token: "r-" + tok, token_type: "bearer", expires_in: 31_536_000, expires_at: far, user: USERS[tok] });
const store = (tok) => JSON.stringify([{ name: STORE_NAME, value: JSON.stringify(session(tok)) }]);
const seed = {
  "purify:onboarded": "99", "purify:whatsNewSeen": "99",
  "purify.supabase.auth": store("tok-maria"),
  "purify.accounts.list": JSON.stringify([{ id: MARIA, name: "Maria", email: "maria@example.com" }, { id: ANNA, name: "Anna", email: "anna@example.com" }]),
  "purify.accounts.owner": MARIA,
  "purify.accounts.sessions": JSON.stringify({ [ANNA]: JSON.parse(store("tok-anna")) }),
  "purify:walk.thing": "Maria's",
  "purify:bookmarks": JSON.stringify([{ id: "b-maria", addedAt: 1, label: "John 1:1", kind: "bible-verse", book: "john", bookName: "John", chapter: 1, verse: 1 }]),
  [`purify.accounts.kept:${ANNA}:purify:bookmarks`]: JSON.stringify([{ id: "b-anna", addedAt: 2, label: "Luke 2:2", kind: "bible-verse", book: "luke", bookName: "Luke", chapter: 2, verse: 2 }]),
  [`purify.accounts.kept:${ANNA}:purify:walk.thing`]: "Anna's",
  "purify:language": "en",
};
const browser = await chromium.launch(fs.existsSync("/opt/pw-browsers/chromium") ? { executablePath: "/opt/pw-browsers/chromium" } : {});
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: "dark", isMobile: true, hasTouch: true, userAgent: NATIVE_UA });
await ctx.addInitScript((values) => {
  if (localStorage.getItem("__walk.seeded")) return;
  for (const [k, v] of Object.entries(values)) localStorage.setItem(k, v);
  localStorage.setItem("__walk.seeded", "1");
}, seed);
await serveLikeTheShell(ctx, path.resolve("out"), {});
const asked = [];
await ctx.route(/purifyapp\.net\//, (route) => {
  const req = route.request();
  const cors = { "Access-Control-Allow-Origin": "https://localhost", "Access-Control-Allow-Credentials": "true" };
  if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: { ...cors, "Access-Control-Allow-Methods": "*", "Access-Control-Allow-Headers": "authorization, content-type" } });
  asked.push(`${req.method()} ${new URL(req.url()).pathname} as ${(req.headers()["authorization"] || "-").replace("Bearer ", "")}`);
  return route.fulfill({ status: 404, headers: { ...cors, "content-type": "application/json" }, body: JSON.stringify({ error: "Not found." }) });
});
await ctx.route(/supabase\.co\//, (route) => {
  const req = route.request(); const url = new URL(req.url());
  const headers = { "Access-Control-Allow-Origin": "*", "content-type": "application/json" };
  if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: { ...headers, "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "*" } });
  const tok = (req.headers()["authorization"] || "").replace("Bearer ", "");
  if (url.pathname.startsWith("/auth/v1/token") && url.searchParams.get("grant_type") === "password") return route.fulfill({ status: 200, headers, body: JSON.stringify(session("tok-elena")) });
  if (url.pathname.startsWith("/auth/v1/user")) return USERS[tok] ? route.fulfill({ status: 200, headers, body: JSON.stringify(USERS[tok]) }) : route.fulfill({ status: 401, headers, body: "{}" });
  if (url.pathname === "/rest/v1/entitlements") {
    const row = { is_supporter: false, plus_until: "2099-01-01T00:00:00Z", plus_source: "play", pro_until: null };
    const one = (req.headers()["accept"] || "").includes("vnd.pgrst.object");
    return route.fulfill({ status: 200, headers, body: JSON.stringify(one ? row : [row]) });
  }
  if (url.pathname.startsWith("/rest/v1/")) asked.push(`supabase ${req.method()} ${url.pathname} as ${USERS[tok] ? USERS[tok].user_metadata.display_name : "anon"}${req.method() !== "GET" ? " body:" + (req.postData() || "").slice(0, 160) : ""}`);
  return route.fulfill({ status: 200, headers, body: "[]" });
});
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) process.exitCode = 1; };
const dump = () => page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)])));
const who = (d) => { try {
  const list = JSON.parse(d["purify.supabase.auth"]);
  const parts = list.filter((c) => /^sb-.+-auth-token(\.\d+)?$/.test(c.name)).sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }));
  const names = new Set(parts.map((c) => c.name.replace(/\.\d+$/, "")));
  if (names.size !== 1) return "buckets:" + [...names].join(",");
  let v = parts.map((c) => c.value).join("");
  if (v.startsWith("base64-")) v = Buffer.from(v.slice(7).replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8");
  return JSON.parse(v).user.id;
} catch { return null; } };
const rows = () => page.evaluate(() => [...document.querySelectorAll("#account a, #account button, #account [role=img]")].map((e) => (e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 40)));

const mark = (m) => asked.push("---- " + m);
async function switchTo(name, from) {
  mark(`${from} taps ${name}`);
  await go(page, "/settings");
  await page.waitForSelector("#account", { timeout: 30000 });
  await sleep(600);
  console.log("  rows before:", JSON.stringify(await rows()));
  const loaded = page.waitForEvent("load", { timeout: 30000 });
  await page.locator("#account button", { hasText: name }).first().tap();
  const t0 = Date.now();
  await page.screenshot({ path: path.join(SHOTS, `${from}-to-${name}-0-tap.png`) }).catch(() => {});
  await loaded;
  console.log(`  fresh start after ${Date.now() - t0} ms`);
  for (const ms of [150, 600, 1500]) { await sleep(ms === 150 ? 150 : ms - 150); await page.screenshot({ path: path.join(SHOTS, `${from}-to-${name}-${ms}.png`) }); }
  await page.waitForFunction(() => typeof window.next?.router?.push === "function", null, { timeout: 30000 });
  await sleep(1500);
}

await switchTo("Anna", "maria");
let d = await dump();
ok(who(d) === ANNA, "signed in as Anna");
ok(d["purify.accounts.owner"] === ANNA, "the device's things are Anna's");
ok(d["purify:walk.thing"] === "Anna's", "Anna's own thing is back");
ok(d[`purify.accounts.kept:${MARIA}:purify:walk.thing`] === "Maria's", "Maria's thing is kept aside under Maria");
ok(d["purify:language"] === "en", "the device's language stays");
const kept = JSON.parse(d["purify.accounts.sessions"] || "{}");
ok(!!kept[MARIA] && !kept[ANNA], "Maria's session is kept for the way back; Anna's is live");
ok(!("purify.accounts.pending" in d) && !("purify.accounts.switched" in d), "no note left behind");
await go(page, "/settings"); await page.waitForSelector("#account"); await sleep(800);
const after = await rows();
console.log("  rows after:", JSON.stringify(after));
const inUse = await page.evaluate(() => { const m = document.querySelector('#account [role=img][aria-label="In use"]'); let r = m; while (r && r.parentElement && !(r.textContent || "").includes("@")) r = r.parentElement; return r ? r.textContent : ""; });
ok(inUse.includes("Anna") && !inUse.includes("Maria"), "Settings marks Anna in use");
ok((await page.locator("#account button", { hasText: "Maria" }).count()) === 1 && (await page.locator("#account button", { hasText: "Anna" }).count()) === 0, "Maria is a tap away, Anna is not a button");
await page.screenshot({ path: path.join(SHOTS, "anna-settings.png") });

await switchTo("Maria", "anna");
d = await dump();
ok(who(d) === MARIA && d["purify.accounts.owner"] === MARIA, "and back: signed in as Maria, the things hers");
ok(d["purify:walk.thing"] === "Maria's" && d[`purify.accounts.kept:${ANNA}:purify:walk.thing`] === "Anna's", "each account's thing where it belongs");
mark("maria adds an account");
// Add account: a new account signs in from Settings, with no sign-out.
await go(page, "/settings"); await page.waitForSelector("#account"); await sleep(600);
await page.locator("#account a", { hasText: "Add account" }).tap();
await page.waitForSelector("#signin-email", { timeout: 30000 });
await sleep(500);
await page.screenshot({ path: path.join(SHOTS, "add-signin.png") });
await page.fill("#signin-email", "elena@example.com");
await page.fill("input[type=password]", "a-password");
const loads = []; page.on("load", () => loads.push(page.url()));
page.on("console", (m) => { if (/account|guard|restart/i.test(m.text())) console.log("  console:", m.text().slice(0, 200)); });
const reloaded = page.waitForEvent("load", { timeout: 30000 });
await page.locator("button[type=submit]").tap();
await reloaded;
console.log("  loads:", JSON.stringify(loads));
await page.waitForFunction(() => typeof window.next?.router?.push === "function", null, { timeout: 30000 });
await sleep(1500);
d = await dump();
console.log("  state:", JSON.stringify({ url: page.url(), who: who(d), owner: d["purify.accounts.owner"], thing: d["purify:walk.thing"], kept: Object.keys(JSON.parse(d["purify.accounts.sessions"] || "{}")), restart: await page.evaluate(() => sessionStorage.getItem("purify.accounts.restart")), keys: Object.keys(d).filter((k) => k.startsWith("purify.accounts") || k.startsWith("purify.supabase")) }));
ok(who(d) === ELENA && d["purify.accounts.owner"] === ELENA, "Add account: signed in as Elena, after one fresh start");
ok(d["purify:walk.thing"] === undefined && d[`purify.accounts.kept:${MARIA}:purify:walk.thing`] === "Maria's", "Elena starts with none of Maria's things; Maria's are kept");
const kept2 = JSON.parse(d["purify.accounts.sessions"] || "{}");
ok(!!kept2[MARIA] && !!kept2[ANNA] && !kept2[ELENA], "Maria's and Anna's sessions are kept for a tap");
const list = JSON.parse(d["purify.accounts.list"] || "[]").map((a) => a.name);
ok(["Maria", "Anna", "Elena"].every((n) => list.includes(n)), "the list holds all three: " + list.join(", "));
await go(page, "/settings"); await page.waitForSelector("#account"); await sleep(800);
await page.screenshot({ path: path.join(SHOTS, "elena-settings.png") });
ok((await page.locator("#account button", { hasText: "Maria" }).count()) === 1 && (await page.locator("#account button", { hasText: "Anna" }).count()) === 1, "Settings: Elena in use, Maria and Anna a tap away");
fs.writeFileSync(path.join(SHOTS, "calls.txt"), asked.join("\n"));
const writes = asked.filter((a) => /^supabase (POST|PATCH|PUT|DELETE)/.test(a));
const IDS = { Maria: MARIA, Anna: ANNA, Elena: ELENA };
const crossed = writes.filter((w) => {
  const as = (w.match(/ as (\w+)/) || [])[1];
  const ids = [...w.matchAll(/"user_id":"([0-9a-f-]+)"/g)].map((m) => m[1]);
  return ids.some((id) => id !== IDS[as]) || (w.includes('"book":"john"') && as !== "Maria") || (w.includes('"book":"luke"') && as !== "Anna");
});
ok(writes.length > 0 && crossed.length === 0, `every write carries only its own account's things (${writes.length} writes, ${crossed.length} crossed)`);
ok(errors.length === 0, "no page errors" + (errors.length ? ": " + errors.slice(0, 3).join(" | ") : ""));
await browser.close();
console.log(process.exitCode ? "\nthe walk failed" : `\nall clean (screens in ${SHOTS})`);
