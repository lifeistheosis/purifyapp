// The bell on a computer, drawn from the app's own component with a made-up reader and made-up notices.
//   node bell.mjs <outDir> <name=WxH[:key,key]> ...     keys: old (the sheet of today), hover, ar, light, few, video, check
import { createRequire } from "node:module";
import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright"); // from outside the repository; inside it: executablePath "/opt/pw-browsers/chromium"
const COPY = new URL("../../../../../../", import.meta.url).pathname.replace(/\/$/, ""); // the repository, or a copy of it with the patch laid on
const { signIn } = await import(`${COPY}/docs/plans/v2.1/suggestions/notes/reader.mjs`);
const { checkMock, printMockCheck } = await import(`${COPY}/scripts/mock-check.mjs`);
const PORT = process.env.PORT || 4711;
const [out, ...specs] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const NOW = Date.parse("2026-12-26T18:20:00-05:00");
const ago = (m) => new Date(NOW - m * 60_000).toISOString();
const n = (id, kind, actor_name, minutes, extra = {}) => ({ id, kind, actor_name, actor_handle: actor_name.toLowerCase(), post_id: "p1", reply_id: null, excerpt: null, read_at: minutes > 400 ? ago(minutes - 5) : null, created_at: ago(minutes), ...extra });
const NOTICES = [
  n("n1", "like", "Maria", 20), n("n3", "like", "John", 70), n("n4", "like", "Anna", 95),
  n("n2", "reply", "Elias", 45, { excerpt: "Thank you, this helped me pray this morning." }),
  n("n6", "prayed", "Anna", 60 * 21, { post_id: null }),
  n("n8", "reply", "Sophia", 60 * 23, { post_id: "p2", excerpt: "We begin with the Psalms too." }),
  n("n7", "follow", "Paul", 60 * 70, { post_id: null }),
  n("n9", "mention", "Nicholas", 60 * 92, { post_id: "p3", excerpt: "You asked about the Creed last week." }),
];
const PIECES = [{ slug: "sample-rope", name: "Wool prayer rope, 100 knots", published: ago(60 * 25) }];
const VIDEOS = [{ id: "sample-1", title: "What the Creed says, line by line", published: ago(60 * 3), picture: "/art/councils.v2.webp" }];
const b = await chromium.launch({ args: ["--hide-scrollbars"] });
let bad = 0;
const one = async (spec) => {
  const [name, rest] = spec.split("=");
  const [size, keys = ""] = rest.split(":");
  const [w, h] = size.split("x").map(Number);
  const k = new Set(keys.split(",").filter(Boolean));
  const loc = k.has("ar") ? "ar" : null;
  const ctx = await b.newContext({ colorScheme: "dark", timezoneId: "America/New_York", locale: "en-US", viewport: { width: w, height: h }, deviceScaleFactor: k.has("check") ? 1 : 2 });
  await ctx.addInitScript(({ loc, old }) => {
    localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "2.0");
    localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished", "2.1": "finished" }));
    localStorage.setItem("purify:notificationsKept", JSON.stringify({ user: "00000000-0000-4000-8000-000000000031", reminders: { kind: "subscribed", times: { morning: "07:00", evening: "21:00" } }, community: true }));
    if (loc) { localStorage.setItem("purify:language", loc); }
    if (old) localStorage.setItem("draw:bell", "old");
  }, { loc, old: k.has("old") });
  if (loc) await ctx.addCookies([{ name: "purify_locale", value: loc, url: `http://localhost:${PORT}` }]);
  await signIn(ctx, PORT, "2026-12-26", "1");
  const json = (r, body) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) });
  const rows = k.has("few") ? NOTICES.slice(0, 1) : NOTICES;
  await ctx.route("**/api/community/notifications*", (r) => json(r, { notifications: rows, unread: rows.filter((x) => !x.read_at).length }));
  await ctx.route("**/api/notifications/videos*", (r) => json(r, { videos: k.has("video") ? VIDEOS : [] }));
  await ctx.route("**/api/shop/new*", (r) => json(r, { pieces: k.has("few") ? [] : PIECES }));
  await ctx.route("**/api/notifications/removed*", (r) => json(r, { keys: [] }));
  const p = await ctx.newPage();
  p.on("pageerror", (e) => console.log(name, "page error:", String(e).slice(0, 200)));
  await p.clock.install({ time: new Date(NOW) });
  await p.goto(`http://localhost:${PORT}${process.env.AT || "/discover"}`, { waitUntil: "load", timeout: 90_000 });
  await p.addStyleTag({ content: "nextjs-portal{display:none!important} html{scrollbar-gutter:auto!important}" });
  await p.clock.runFor(1500); await p.waitForTimeout(900);
  if (k.has("light")) { await p.evaluate(() => document.documentElement.setAttribute("data-reading-mode", "parchment")); await p.clock.runFor(700); }
  const bell = p.locator("[data-tour=bell]").filter({ visible: true }).first();
  await bell.click(); await p.clock.runFor(1600); await p.waitForTimeout(700); await p.clock.runFor(1200);
  await p.evaluate(() => Promise.all([...document.images].filter((i) => i.getBoundingClientRect().width > 0 && i.getBoundingClientRect().top < innerHeight).map((i) => i.decode().catch(() => {}))));
  if (k.has("hover")) { await p.locator("[data-bell-panel] li").nth(1).hover(); await p.clock.runFor(500); }
  else await p.mouse.move(4, h - 4);
  await p.clock.runFor(400); await p.waitForTimeout(250);
  const box = await p.evaluate(() => { const e = document.querySelector("[data-bell-panel]"); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(innerWidth - r.right), side: document.documentElement.scrollWidth - innerWidth }; });
  await p.screenshot({ path: `${out}/${name}.png` });
  console.log(name, JSON.stringify(box));
  if (k.has("check")) {
    for (const mode of ["", "parchment", "black", "candlelight", "monastery", "councils", "cappadocian"]) {
      await p.evaluate((m) => (m ? document.documentElement.setAttribute("data-reading-mode", m) : document.documentElement.removeAttribute("data-reading-mode")), mode); await p.clock.runFor(600); await p.waitForTimeout(150);
      if (!printMockCheck(await checkMock(p, "[data-bell-panel]", { pixels: true }), `${name} ${mode || "app"}`)) bad++;
    }
  }
  await ctx.close();
};
for (const s of specs) await one(s).catch((e) => { bad++; console.log(s, String(e).slice(0, 300)); });
await b.close();
process.exit(bad ? 1 : 0);
