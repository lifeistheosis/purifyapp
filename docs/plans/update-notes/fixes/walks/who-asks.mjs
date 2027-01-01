// How often the app asks who the reader is as it opens, and when it knows what they have.
import { open, launch } from "../../community/lag/measure/open.mjs";
const b = await launch(); const wait = +(process.env.WAIT ?? 150), N = +(process.env.N ?? 3); const rows = [];
for (let i = 0; i < N; i++) {
  const R = process.env.READER ?? "catherine"; const id = JSON.parse((await import("node:fs")).readFileSync("/home/user/house/house/readers.json", "utf8"))[R].id;
  const { page, ctx, net } = await open(b, { reader: R, store: process.env.FRESH ? {} : { "purify.accounts.owner": id, "purify:psalms113.moved": "1" }, hold: (w) => (w === "door" ? wait : 0) });
  const seen = []; page.on("request", (q) => { if (q.method() !== "OPTIONS") seen.push([Date.now(), new URL(q.url()).pathname, "out"]); }); page.on("response", (r) => { if (r.request().method() !== "OPTIONS") seen.push([Date.now(), new URL(r.url()).pathname, "in"]); });
  const t0 = Date.now(); await page.goto("https://localhost/", { waitUntil: "load" }); await page.waitForTimeout(+(process.env.SECS ?? 14) * 1000);
  const n = (re) => seen.filter((s) => s[2] === "out" && re.test(s[1])).length; const at = (re, last) => { const l = seen.filter((s) => s[2] === "in" && re.test(s[1])); return l.length ? (last ? l.at(-1) : l[0])[0] - t0 : null; };
  const door = seen.filter((s) => s[2] === "out" && /^\/(auth|rest)\//.test(s[1])); const by = {}; for (const s of door) by[s[1]] = (by[s[1]] ?? 0) + 1;
  rows.push({ who: n(/\/auth\/v1\/user$/), plus: n(/\/rest\/v1\/entitlements$/), all: door.length, whoFirst: at(/\/auth\/v1\/user$/), whoLast: at(/\/auth\/v1\/user$/, true), plusFirst: at(/entitlements$/), plusLast: at(/entitlements$/, true), lastAnswer: at(/^\/(auth|rest)\//, true) }); if (i === 0 && process.env.BY) console.log(by); if (process.env.NET) console.log(net); await ctx.close(); }
for (const r of rows) console.log(process.env.TAG, JSON.stringify(r)); await b.close();
