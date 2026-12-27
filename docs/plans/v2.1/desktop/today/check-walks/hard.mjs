/* eslint-disable -- a walk kept as it ran */
// The hard cases of the first paint. node hard.mjs
import { frames } from "./frames.mjs";
const { launch, open, cookiesFor } = await import("/home/user/house/walk/lib.mjs");
const base = "http://localhost:3100";
const only = process.argv[2]?.split(",") ?? null;
const enc = (s) => { const v = `base64-${Buffer.from(JSON.stringify(s)).toString("base64url")}`; const p = v.match(/.{1,3000}/g); return p.map((value, i) => ({ name: p.length > 1 ? `sb-127-auth-token.${i}` : "sb-127-auth-token", value, url: base })); };
const sess = JSON.parse(Buffer.from((await cookiesFor("catherine", base)).map((c) => c.value).join("").slice(7), "base64url").toString());
const named = (n, more = {}) => enc({ ...sess, ...more, user: { ...sess.user, user_metadata: { ...sess.user.user_metadata, display_name: n } } });
const NY = (t) => t; // times below are UTC; New York is 5 hours behind
const ymd = "2027-01-01";
const jobs = {
  // the clock turns between the script and React
  "turn 03:59 to 04:00": { day: `${ymd}T08:59:59Z`, turn: 3000 },
  "turn 11:59 to 12:00": { day: `${ymd}T16:59:59Z`, turn: 3000 },
  "turn 16:59 to 17:00, morning prayed": { day: `${ymd}T21:59:59Z`, turn: 3000, store: { "purify.prayers.morning.dates": JSON.stringify([ymd]) } },
  "no turn, morning prayed": { day: `${ymd}T15:00:00Z`, store: { "purify.prayers.morning.dates": JSON.stringify([ymd]) } },
  "midnight, Jan 1 to Jan 2": { day: `2027-01-02T04:59:59Z`, turn: 3000, store: { "purify.prayers.evening.dates": JSON.stringify([ymd]) } },
  // sessions
  "a session a year old": { cookies: named("Catherine", { expires_at: 1767000000, expires_in: 3600, refresh_token: "gone", access_token: sess.access_token.split(".").map((p, i) => (i === 1 ? Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(p, "base64url").toString()), exp: 1767000000 })).toString("base64url") : p)).join(".") }), wait: 5000 },
  "a broken cookie": { cookies: [{ name: "sb-127-auth-token", value: "base64-%%%garbage", url: base }] },
  "a name of code": { cookies: named("<img/src=x/onerror=alert(1)> Cat") },
  "a long name, 320": { kind: "p320", cookies: named("Wolfeschlegelsteinhausenbergerdorff the Elder") },
  "a long name, 1440": { kind: "d1440", cookies: named("Wolfeschlegelsteinhausenbergerdorff the Elder") },
  "an Arabic name": { cookies: named("مريم المصرية") },
  "a name of quotes": { cookies: named("O'Brien\\u003c/script>\"x") },
  "a name empty": { cookies: named("   ") },
};
const browser = null; const names = Object.keys(jobs).filter((n) => !only || only.some((o) => n.includes(o)));
const left = names.slice(), out = {};
await Promise.all(Array.from({ length: 4 }, async () => { for (let n = left.shift(); n; n = left.shift()) {
  const r = await frames({ site: "round", day: `${ymd}T13:30:00Z`, ...jobs[n] });
  const there = await r.o.page.evaluate(() => [location.pathname, !!document.getElementById("today-first"), !!document.querySelector('#today-first [data-f="title"]'), document.body.innerText.slice(0, 160).replace(/\s+/g, " ")]);
  if (!there[2]) { out[n] = `== ${n} NOT THERE ${JSON.stringify(there)}\n    ${r.f.map((f) => f.join(" ").slice(0, 260)).join("\n    ")}\n    said: ${[...new Set(r.o.said)].join(" ; ").slice(0, 600)}`; await r.o.ctx.close(); continue; }
  const end = await r.o.page.evaluate(() => { const q = (k) => document.querySelector(`#today-first [data-f="${k}"]`); const vis = (k) => { const e = q(k); return !!e && !e.closest("[hidden]"); }; const h = q("title"); const b = h.getBoundingClientRect(); return { words: document.getElementById("today-first").innerText.replace(/\s*\n+\s*/g, " | ").slice(0, 330), prayed: vis("prayed"), begin: q("begin").getAttribute("href"), pic: q("picture").getAttribute("src"), part: document.getElementById("today-first").dataset.part, title: [Math.round(b.left), Math.round(b.right), h.scrollWidth, h.clientWidth], wide: document.documentElement.scrollWidth - innerWidth, imgs: document.querySelectorAll("#today-first h1 img").length }; });
  await r.o.page.screenshot({ path: `/home/user/check/mine/out/hard-${n.replace(/[^a-z0-9]+/gi, "-")}.png` });
  out[n] = `== ${n}${r.turned ? " (turned)" : ""}\n${r.f.filter((f) => f[1].startsWith("date")).map((f) => `    ${f[0]} ${f[1].slice(0, 260)}`).join("\n")}\n    END ${JSON.stringify(end)}\n    said: ${[...new Set(r.o.said)].filter((x) => !/interest-cohort|preload|40[14] /.test(x)).join(" ; ").slice(0, 300) || "nothing"} | bad: ${[...new Set(r.o.bad)].filter((x) => !/campaigns/.test(x)).join(" ; ").slice(0, 200) || "-"}`;
  await r.o.ctx.close();
} }));
for (const n of names) console.log(out[n]);
process.exit(0);
