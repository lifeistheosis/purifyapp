// The keyboard: Enter on the bell puts the focus in the panel; Tab stays reachable; Escape closes it and the bell has the focus again.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"); // from outside the repository; inside it: executablePath "/opt/pw-browsers/chromium"
const COPY = new URL("../../../../../../", import.meta.url).pathname.replace(/\/$/, ""); // the repository, or a copy of it with the patch laid on
const { signIn } = await import(`${COPY}/docs/plans/v2.1/suggestions/notes/reader.mjs`);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: "America/New_York" });
await ctx.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "2.0"); localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished", "2.1": "finished" })); });
await signIn(ctx, 4711, "2026-12-26", "1");
const json = (r, body) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) });
const at = new Date().toISOString();
await ctx.route("**/api/community/notifications*", (r) => json(r, { notifications: [{ id: "n1", kind: "like", actor_name: "Maria", actor_handle: "maria", post_id: "p1", reply_id: null, excerpt: null, read_at: null, created_at: at }], unread: 1 }));
await ctx.route("**/api/notifications/videos*", (r) => json(r, { videos: [] })); await ctx.route("**/api/shop/new*", (r) => json(r, { pieces: [] })); await ctx.route("**/api/notifications/removed*", (r) => json(r, { keys: [] }));
const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
await p.goto("http://localhost:4711/discover", { waitUntil: "load", timeout: 60_000 }); await p.waitForTimeout(1500);
const who = () => p.evaluate(() => { const a = document.activeElement; return { panel: !!a?.closest("[data-bell-panel]"), bell: !!a?.closest("[data-tour=bell]"), tag: a?.tagName, text: (a?.getAttribute("aria-label") || a?.textContent || "").trim().slice(0, 40) }; });
const bell = p.locator("[data-tour=bell]").filter({ visible: true }).first();
await bell.evaluate((e) => (e.matches("button,a") ? e : e.querySelector("button,a")).focus());
console.log("before", await who()); await p.keyboard.press("Enter"); await p.waitForTimeout(900);
console.log("opened", await who(), "panel:", await p.locator("[data-bell-panel]").count());
for (let i = 0; i < 3; i++) { await p.keyboard.press("Tab"); console.log("tab", i + 1, await who()); }
await p.keyboard.press("Escape"); await p.waitForTimeout(900);
console.log("closed", await who(), "panel left:", await p.locator("[data-bell-panel]").count(), "errors:", errs.length, errs[0] ?? "");
await b.close();
