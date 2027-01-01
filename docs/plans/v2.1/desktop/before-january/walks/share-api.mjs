// The share route, asked for real on the made-up house: as the website's page, and as each store build asks it (1.9 and 2.0: the same three calls), from the apps' own origins.
//   node share-api.mjs <base>
import { execFileSync } from "node:child_process";
import fs from "node:fs";
const BASE = process.argv[2] ?? "http://localhost:3100", DOOR = "http://127.0.0.1:3199";
const READERS = JSON.parse(fs.readFileSync("/home/user/checker/house/house/readers.json", "utf8"));
const sql = (q) => execFileSync("psql", ["-h", "/var/lib/postgresql/house", "-p", "54332", "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-Atc", q], { encoding: "utf8" }).trim();
const session = async (r) => (await (await fetch(`${DOOR}/auth/v1/token?grant_type=password`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: READERS[r].email, password: "made-up-pass" }) })).json());
const cookieOf = (s) => { const v = `base64-${Buffer.from(JSON.stringify(s)).toString("base64url")}`; const p = v.match(/.{1,3000}/g); return p.map((x, i) => `${p.length > 1 ? `sb-127-auth-token.${i}` : "sb-127-auth-token"}=${x}`).join("; "); };
let bad = 0; const say = (ok, what, more = "") => { if (!ok) bad++; console.log(`${ok ? "ok  " : "NO  "} ${what}${more ? "  ·  " + more : ""}`); };
const UA = { web: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140", android: "Mozilla/5.0 (Linux; Android 14; Pixel 8; wv) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36 PurifyNative", ios: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 PurifyNative" };

/** One call as the site's page makes it (a cookie) or as an app makes it (a bearer and its own origin). */
async function call(as, who, method, path, body) {
  const h = { "user-agent": UA[as] };
  if (body !== undefined) h["content-type"] = "application/json";
  if (who) { if (as === "web") h.cookie = cookieOf(who); else h.authorization = `Bearer ${who.access_token}`; }
  if (as === "android") h.origin = "https://localhost"; if (as === "ios") h.origin = "capacitor://localhost";
  const r = await fetch(`${BASE}/api/journal/share${path}`, { method, headers: h, body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body) });
  const text = await r.text(); let j = null; try { j = JSON.parse(text); } catch {}
  return { s: r.status, j, text: text.slice(0, 200), allow: r.headers.get("access-control-allow-origin") };
}
const open = async (id) => { const r = await fetch(`${BASE}/p/${id}`, { redirect: "manual" }); return { s: r.status, t: await r.text(), h: r.headers }; };
sql("delete from public.shared_pages");
const uuid = (n) => `11111111-1111-4111-8111-${String(n).padStart(12, "0")}`;
const WHOLE = ["# A morning at Sarov", "[[notebook My own notebook]]\n[[tags quiet, winter]]\n[[style font=sans align=center]]\n[[cover seraphim-of-sarov.v2.jpg]]", "I sat with one psalm this morning.\n\nAnd left the rest for tomorrow.", "==yellow== Words in a colour.", "[[verse john 1:5]]", "> Acquire the Spirit of peace.\n> ~ St. Seraphim", "[[library /saints/anthony-the-great/life-of-antony]]\n> Let this especially be the common aim of all.\n> ~ Life of Antony", "## A heading", "- [x] One done\n- [ ] One left", "* * *", "[[callout candle]]\n> Light one for someone else."].join("\n\n");

const C = await session("catherine"), M = await session("mallory"), P = await session("plus"), N = await session("arabic");
// 1. Each way of asking: what is ready, shared, opened signed out, taken back.
let n = 1;
for (const [as, who, name] of [["web", C, "catherine"], ["android", N, "arabic"], ["ios", M, "mallory"]]) {
  const rec = uuid(n++);
  if (as !== "web") {
    const o = as === "android" ? "https://localhost" : "capacitor://localhost";
    for (const m of ["GET", "POST", "DELETE"]) { const r = await fetch(`${BASE}/api/journal/share`, { method: "OPTIONS", headers: { origin: o, "access-control-request-method": m, "access-control-request-headers": "authorization,content-type" } }); say(r.status === 204 && r.headers.get("access-control-allow-origin") === o && (r.headers.get("access-control-allow-methods") ?? "").includes(m) && /authorization/.test(r.headers.get("access-control-allow-headers") ?? ""), `${as}: may ask ${m} from ${o}`, `${r.status} ${r.headers.get("access-control-allow-origin")}`); }
  }
  const g = await call(as, who, "GET", `?recordId=${rec}`); say(g.s === 200 && g.j?.ready === true && g.j.shared === 0, `${as}: the page asks what it may share`, `${g.s} ${g.text}${g.allow ? " · origin " + g.allow : ""}`);
  const p = await call(as, who, "POST", "", { recordId: rec, body: WHOLE }); say(p.s === 200 && /\/p\/[0-9a-f-]{36}$/.test(p.j?.url ?? ""), `${as}: the page is shared`, `${p.s} ${p.text}`);
  if (!p.j?.id) continue;
  const g2 = await call(as, who, "GET", `?recordId=${rec}`); say(g2.j?.shared === 1, `${as}: one copy of it is out`, g2.text);
  const o = await open(p.j.id); const has = (x) => o.t.includes(x);
  say(o.s === 200 && has("A morning at Sarov") && has("I sat with one psalm this morning.") && has("Acquire the Spirit of peace.") && has("the darkness comprehended it not"), `${as}: a stranger opens it, its words and its verse there`, `${o.s}`);
  say(!has("My own notebook") && !/quiet, winter/.test(o.t), `${as}: its notebook and tags stay with the reader`);
  say(has("seraphim-of-sarov.v3.jpg"), `${as}: its cover, chosen under its old name, is there`);
  say(/<meta name="robots" content="noindex/.test(o.t), `${as}: kept out of search`);
  const row = JSON.parse(sql(`select row_to_json(x) from (select owner_id, record_id, title from public.shared_pages where id='${p.j.id}') x`)); say(row.owner_id === READERS[name].id && row.record_id === rec && row.title === "A morning at Sarov", `${as}: kept under its own reader`);
  const d = await call(as, who, "DELETE", `?recordId=${rec}`); const o2 = await open(p.j.id); say(d.s === 200 && o2.s === 404, `${as}: taken back, and its link answers 404`, `${d.s}, ${o2.s}`);
  const g3 = await call(as, who, "GET", `?recordId=${rec}`); say(g3.j?.shared === 0 && g3.j.ready, `${as}: none is out now`, g3.text);
}
// 2. What was refused is refused.
const mine = await call("web", C, "POST", "", { recordId: uuid(50), body: "# Catherine's own\n\nOnly hers." }); say(mine.s === 200, "Catherine shares another", mine.text);
for (const [as, label] of [["web", "the website"], ["android", "an Android app"], ["ios", "an iPhone app"]]) {
  
  const a = await call(as, M, "DELETE", `?id=${mine.j.id}`), b = await call(as, M, "DELETE", `?recordId=${uuid(50)}`); const still = await open(mine.j.id);
  say(still.s === 200 && sql(`select count(*) from public.shared_pages where id='${mine.j.id}'`) === "1", `${label}: another reader cannot take her page back`, `answers ${a.s}, ${b.s}; her page ${still.s}`);
  const g = await call(as, M, "GET", `?recordId=${uuid(50)}`); say(g.j?.shared === 0, `${label}: nor learn that it is shared`, g.text);
}
// Another's record id under one's own name makes one's own copy, and hers is untouched.
const claim = await call("web", P, "POST", "", { recordId: uuid(50), body: "Mine, under her id." }); const hers = await open(mine.j.id); say(claim.s === 200 && hers.t.includes("Only hers.") && !hers.t.includes("Mine, under her id."), "a page sent under her page's id changes nothing of hers", `${claim.s}`);
await call("web", P, "DELETE", `?recordId=${uuid(50)}`); say((await open(mine.j.id)).s === 200, "and taking that one back leaves hers");
for (const id of [uuid(999), "not-a-page", "00000000-0000-0000-0000-000000000000"]) { const r = await open(id); say(r.s === 404, `a page that is not there: /p/${id}`, `${r.s}`); }

for (const [label, who, method, path, body, want, said] of [
  ["signed out, sharing", null, "POST", "", { body: "x" }, 401, /Sign in/], ["signed out, asking", null, "GET", "", undefined, 401, /Sign in/], ["signed out, taking back", null, "DELETE", `?id=${mine.j.id}`, undefined, 401, /Sign in/],
  ["no body", C, "POST", "", {}, 400, /Invalid page/], ["an empty body", C, "POST", "", { body: "" }, 400, /Invalid page/], ["blank lines alone", C, "POST", "", { body: " \n\n " }, 400, /nothing on this page/], ["a notebook and tags alone", C, "POST", "", { body: "[[notebook Mine]]\n[[tags a, b]]" }, 400, /nothing on this page/],
  ["20,001 letters", C, "POST", "", { body: "a".repeat(20001) }, 400, /Invalid page/], ["a number for a body", C, "POST", "", { body: 7 }, 400, /Invalid page/], ["a record id that is none", C, "POST", "", { recordId: "x", body: "a" }, 400, /Invalid page/], ["no JSON", C, "POST", "", "{", 400, /Invalid JSON/], ["taking back nothing", C, "DELETE", "", undefined, 400, /Invalid share/], ["taking back a made-up id", C, "DELETE", "?id=zzz", undefined, 400, /Invalid share/],
]) { const r = await call("web", who, method, path, body); say(r.s === want && said.test(r.j?.error ?? ""), `refused: ${label}`, `${r.s} ${r.text}`); }
// 3. The longest page goes, and the month's three.
const long = await call("web", P, "POST", "", { recordId: uuid(60), body: "a".repeat(20000) }); say(long.s === 200 && long.j.left === null, "20,000 letters go, and Plus has no limit", `${long.s} ${long.text}`);
const cyr = await call("web", P, "POST", "", { recordId: uuid(61), body: "# Молитва\n\n" + "Господи помилуй. ".repeat(1170) }); say(cyr.s === 200, "a long page in Cyrillic goes", `${cyr.s} ${cyr.text}`);
sql("delete from public.shared_pages"); const lefts = []; for (let i = 0; i < 4; i++) { const r = await call("android", C, "POST", "", { recordId: uuid(70 + i), body: `Page ${i}` }); lefts.push(`${r.s}:${r.j?.left}`); } console.log(`     four in a month without Plus, from the Android app: ${lefts.join(" ")}`);
sql("delete from public.shared_pages"); const lw = []; for (let i = 0; i < 4; i++) { const r = await call("web", C, "POST", "", { recordId: uuid(80 + i), body: `Page ${i}` }); lw.push(`${r.s}:${r.j?.left}`); } console.log(`     and from the website: ${lw.join(" ")}`);
sql("delete from public.shared_pages");
// 4. Who else may ask: another website's page gets no leave.
const evil = await fetch(`${BASE}/api/journal/share`, { method: "OPTIONS", headers: { origin: "https://example.com", "access-control-request-method": "POST" } }); say(!evil.headers.get("access-control-allow-origin"), "another website's page gets no leave to ask", String(evil.headers.get("access-control-allow-origin")));
console.log(bad ? `\n${bad} NO` : "\nall yes"); process.exit(bad ? 1 : 0);
