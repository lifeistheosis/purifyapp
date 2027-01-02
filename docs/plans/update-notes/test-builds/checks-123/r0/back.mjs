// back.mjs <look> <lang> [w h] : the new first steps, each one: a picture, moved by a finger where it can be moved (the ground under the clock), the phone's Back (must be the step before), then on again
import * as L from "../lib.mjs"; const [look = "dark", lang = "en", w = "434", h = "964"] = process.argv.slice(2); const b = await L.launch(); const O = JSON.parse(process.env.O ?? "{}");
const words = (l) => JSON.parse(L.fs.readFileSync(`${L.TREE}/lib/i18n/messages/${l}.json`, "utf8")); const EN = words("en"), MY = words(lang); const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); const T = (k) => MY[k] ?? EN[k]; const R = (k) => `^${esc(T(k)).replace(/['’]/g, "['’]")}$`;
const a = await L.open(b, "/", { seen: false, look: look === "dark" ? null : look, lang, w: +w, h: +h, wait: 4300, store: { "purify:ab.seed": "church", ...(look === "christmas2026" ? { "purify.keepsake.christmas2026": "2026-12-20" } : {}) }, ...O });
const D = `/home/user/chk/pics/back/${look}-${lang}-${w}${O.letters ? "-big" : ""}`; L.fs.rmSync(D, { recursive: true, force: true }); L.fs.mkdirSync(D, { recursive: true }); let n = 0; const shot = (k) => a.page.screenshot({ path: `${D}/${String(++n).padStart(2, "0")}-${k}.png`, scale: "css" }); let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log(ok ? "ok " : "NO ", t); };
const now = () => a.page.evaluate(() => { const s = document.querySelector("[data-first-steps]"); if (!s) return { step: "gone", path: location.pathname }; const c = s.querySelector(".fs-clock"); const r = c?.getBoundingClientRect(); return { step: s.getAttribute("data-first-steps"), st: Math.round(s.scrollTop), room: s.scrollHeight - s.clientHeight, under: Math.round(scrollY), clock: c ? +getComputedStyle(c).opacity : null, top: r ? Math.round(r.top) : null, tall: r ? Math.round(r.height) : null, side: s.scrollWidth - s.clientWidth }; });
const walk = [
  ["today", async () => a.tap(R("onboard.welcome.begin"), { wait: 1300 })],
  ["prayer", async () => { await a.tap(R("community.respond.amen"), { wait: 3300 }); }],
  ["account", async () => a.tap(R("onboard.account.skip"), { wait: 1300 })],
  ["background", async () => { await a.tap(R("onboard.background.orthodox"), { wait: 1000 }); if ((await now()).step === "background") await a.tap(R("onboard.continue"), { wait: 1300 }); }],
  ["church", async () => { await a.tap(R("church.goa").slice(0, -1), { wait: 700, sel: "[data-church-answer]" }); await a.tap(R("onboard.continue"), { wait: 1400 }); }],
  ["intent", async () => { await a.tap(`^(${esc(T("onboard.intent.gospels"))})`, { wait: 500 }); const d = ["1", "١", "۱"].map((x) => esc(T("onboard.intent.continueWith").replace("{count}", x))).join("|"); await a.tap(`^(${d})`, { wait: 2000 }); }],
  ["week", null],
];
let prev = null; for (const [name, on] of walk) { let s = await now(); say(s.step === name, `stands on ${s.step} (wanted ${name}) ${JSON.stringify(s)}`); await shot(name); if (s.clock !== 0) say(false, `${name}: the clock's ground shows at rest`);
  if (s.room > 6) { await a.t.draw(a.w / 2, a.h * 0.7, a.w / 2, a.h * 0.7 - Math.min(190, s.room + 40), 380, 0); await L.sleep(600); const m = await now(); await shot(`${name}-moved`); say(m.st > 0 && m.clock === 1 && m.top === 0, `${name} moved ${m.st}: clock ${m.clock} at ${m.top}, ${m.tall} tall`); await a.page.evaluate(() => { document.querySelector("[data-first-steps]").scrollTop = 0; }); await L.sleep(350); say((await now()).clock === 0, `${name} back at its top: the ground is gone`); }
  const r = await a.back(1000); const q = await now(); const want = prev ?? name; const fine = q.step === want || (want === "prayer" && q.step === "prayer"); say(fine && q.under === 0, `Back on ${name} -> ${q.step} (wanted ${want}), ${r.n} heard, under at ${q.under}`); await shot(`${name}-backed`);
  if (prev && q.step === prev) { const f = walk.find((x) => x[0] === prev); await f[1](); const z = await now(); say(z.step === name, `on again -> ${z.step}`); }
  if (on && (await now()).step === name) await on(); prev = name; }
console.log(bad ? `${bad} NO` : "ALL OK", "said", a.said.filter((x) => !/Failed to load/.test(x)).slice(0, 3)); await b.close();
