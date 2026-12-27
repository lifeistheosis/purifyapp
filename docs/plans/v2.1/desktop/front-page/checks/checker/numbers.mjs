// The stars, counts, dates and readers' words with a source missing, both missing, an old one, none, rubbish:
// node numbers.mjs <the built tree> [port] [picture folder]
import { spawn } from "node:child_process"; import { rmSync } from "node:fs"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("/opt/node22/lib/node_modules/playwright");
const [tree, port = "3200", out] = process.argv.slice(2); const base = `http://localhost:${port}`;
const row = (rating, count, asOf) => ({ key: "store_ratings", value: { googlePlay: { rating, count, asOf } }, updated_at: "2026-12-12T10:00:00Z", updated_by_email: null });
const review = (id, stars, quote, shown = true, more = {}) => ({ id, store: "googlePlay", name: "Made-up reader", stars, month: "2026-11", quote, shown, ...more });
const reviews = (list) => ({ key: "store_reviews", value: { reviews: list }, updated_at: "2026-12-12T10:00:00Z", updated_by_email: null });
const TRY = {
  "both answer, the same": { apple: [5, 77], saved: [row(5, 88, "2026-12-12")] },
  "the App Store fails": { apple: "fail", saved: [row(5, 88, "2026-12-12")] },
  "the Admin's row is missing": { apple: [5, 77], saved: [] },
  "the database is down": { apple: [5, 77], saved: "fail" },
  "both down": { apple: "down", saved: "down" },
  "an old reading": { apple: [5, 77], saved: [row(5, 88, "2026-02-01")] },
  "they differ": { apple: [4.86, 77], saved: [row(4.4, 88, "2026-12-12")] },
  "no ratings in one": { apple: [0, 0], saved: [row(5, 88, "2026-12-12")] },
  "no ratings in either": { apple: [0, 0], saved: [row(0, 0, "2026-12-12")] },
  "one each": { apple: [5, 1], saved: [row(5, 1, "2026-12-12")] },
  "rubbish": { apple: ["five", -3], saved: [row(51, 88.5, "yesterday"), reviews("none")] },
  "Apple takes ten seconds": { apple: [5, 77], appleWait: 10000, saved: [row(5, 88, "2026-12-12")] },
  "no review shown": { apple: [5, 77], saved: [row(5, 88, "2026-12-12"), reviews([review("a1", 5, "Hidden.", false)])] },
  "an empty list of reviews": { apple: [5, 77], saved: [row(5, 88, "2026-12-12"), reviews([])] },
  "one review, of three stars": { apple: [5, 77], saved: [row(5, 88, "2026-12-12"), reviews([review("a1", 3, "A made-up word, of three stars.")])] },
};
const said = () => { const text = (e) => e?.innerText.replace(/\s*\n\s*/g, " / ").trim() ?? null; const app = document.querySelector(".path-app"); const r = app?.querySelector(".path-great"); const rv = document.querySelector(".path-reviews");
  return { rating: text(r?.parentElement?.closest("[data-comes]") ?? r?.parentElement), stars: [...(app?.querySelectorAll('[role="img"]') ?? [])].map((s) => s.getAttribute("aria-label")), reviews: rv ? [...rv.querySelectorAll("li")].length : "no section", first: rv ? text(rv.querySelector("figure"))?.slice(0, 70) : null, zero: /(^|[^\d.])0([^\d.,]|$)|0\.0/.test(text(app) ?? "") }; };
const b = await chromium.launch();
for (const [name, mode] of Object.entries(TRY)) {
  rmSync(`${tree}/.next/cache/fetch-cache`, { recursive: true, force: true }); // the App Store's last answer is kept there for an hour
  const child = spawn(process.execPath, ["scripts/gate/website.mjs", "start", "--port", port], { cwd: tree, stdio: "ignore", env: { ...process.env, MADE_UP: JSON.stringify(mode), SUPABASE_SERVICE_ROLE_KEY: "made-up", NODE_OPTIONS: `--import ${fileURLToPath(new URL("./made-up-stores.mjs", import.meta.url))}` } });
  for (let i = 0; i < 60; i++) { if (await fetch(`${base}/robots.txt`).then((r) => r.ok, () => false)) break; await new Promise((r) => setTimeout(r, 250)); }
  const t = Date.now(); await fetch(base + "/").then((r) => r.text()); const first = Date.now() - t;
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" }); await p.goto(base + "/", { waitUntil: "load" }); const s = await p.evaluate(said); console.log(`${name} (first answer in ${first} ms)\n   ${JSON.stringify(s)}`);
  if (out) { await p.locator(".path-app [data-path-thing]").scrollIntoViewIfNeeded(); await p.evaluate(() => { const t = document.querySelector(".path-app [data-path-thing]").getBoundingClientRect(); scrollBy(0, t.top - 90); }); await p.waitForTimeout(700); await p.screenshot({ path: `${out}/n-${name.replace(/\W+/g, "-")}.jpg`, type: "jpeg", quality: 70 }); }
  await p.close(); child.kill("SIGTERM"); await new Promise((r) => child.on("exit", r)); }
await b.close();
