// The server's side of the mend, tried by hand-made requests: who, what, twice, in a race, and long.
//   node trial.mjs            every part;  ONLY=apart,race  some of them;  DOOR=http://127.0.0.1:3298  the newer PostgREST
import { spawn } from "node:child_process"; 
import { reader, token, rest, sql, kept, say, note, done, SERVICE, ANON, PSQL, DOOR } from "./lib.mjs";
const parts = (process.env.ONLY ?? "apart,same,batch,who,service,single,race,long").split(",");
const now = "2026-12-01T10:00:00+00:00"; const UP = "resolution=ignore-duplicates";
const COLS = { bookmarks: "columns=%22user_id%22%2C%22kind%22%2C%22locator%22%2C%22label%22%2C%22added_at%22", annotations: "columns=%22user_id%22%2C%22kind%22%2C%22locator%22%2C%22highlighted%22%2C%22highlighted_words%22%2C%22note%22%2C%22updated_at%22%2C%22color%22%2C%22marks%22" };
const row = (table, user, kind, locator, more = {}) => (table === "bookmarks" ? { user_id: user, kind, locator, label: "a label", added_at: now, ...more } : { user_id: user, kind, locator, highlighted: true, highlighted_words: null, note: "a note", updated_at: now, color: "gold", marks: null, ...more });
const push = (bearer, table, list, prefer = UP) => rest(bearer, "POST", `${table}?${COLS[table]}`, { body: list, prefer });
const KIND = { bookmarks: "bible-verse", annotations: "bible-verse" };
const indexKeys = (table) => [...sql(`select indexdef from pg_indexes where schemaname = 'public' and indexname = '${table}_user_locator_idx'`).matchAll(/locator ->> '(\w+)'/g)].map((m) => m[1]);
console.log(`the door: ${DOOR}`);

for (const table of ["bookmarks", "annotations"]) {
  const keys = indexKeys(table);
  if (parts.includes("apart")) {
    console.log(`\n── ${table}: places that are not the same are both kept (${keys.length} keys: ${keys.join(" ")})`);
    const r = reader("apart"), t = await token(r); const base = Object.fromEntries(keys.map((k, i) => [k, `v${i}`]));
    let a = await push(t, table, [row(table, r.id, KIND[table], base)]); say(a.status === 201 && kept(r, table).length === 1, "the first place is kept", `${a.status}`);
    let bad = [];
    for (const k of keys) { const before = kept(r, table).length; const x = await push(t, table, [row(table, r.id, KIND[table], { ...base, [k]: "another" })]); if (x.status !== 201 || kept(r, table).length !== before + 1) bad.push(`${k} (${x.status})`); }
    say(!bad.length, "one that differs in one key alone is kept, for every key of the index", bad.join(", ")); bad = [];
    for (const k of keys) { const before = kept(r, table).length; const less = { ...base }; delete less[k]; const x = await push(t, table, [row(table, r.id, KIND[table], less)]); if (x.status !== 201 || kept(r, table).length !== before + 1) bad.push(`${k} (${x.status})`); }
    say(!bad.length, "one that lacks one key is kept", bad.join(", ")); bad = [];
    const kinds = [...sql(`select pg_get_constraintdef(oid) from pg_constraint where conname = '${table}_kind_check'`).matchAll(/'([\w-]+)'::text/g)].map((m) => m[1]);
    for (const kind of kinds.filter((k) => k !== KIND[table])) { const before = kept(r, table).length; const x = await push(t, table, [row(table, r.id, kind, base)]); if (x.status !== 201 || kept(r, table).length !== before + 1) bad.push(`${kind} (${x.status})`); }
    say(!bad.length, `the same locator of another kind is kept (${kinds.length} kinds)`, bad.join(", "));
    const other = reader("other"), ot = await token(other); const x = await push(ot, table, [row(table, other.id, KIND[table], base)]); say(x.status === 201 && kept(other, table).length === 1, "the same place of another reader is kept", `${x.status}`);
    // swapped between keys: "a" in one key and "b" in another is not "b" and "a"
    const s1 = await push(t, table, [row(table, r.id, KIND[table], { book: "john", chapter: 1, verse: 11 }), row(table, r.id, KIND[table], { book: "john", chapter: 11, verse: 1 }), row(table, r.id, KIND[table], { book: "john", chapter: 111 })]);
    say(s1.status === 201 && kept(r, table).filter((k) => k.locator.book === "john").length === 3, "john 1:11, john 11:1 and john 111 are three places", `${s1.status}`);
  }
  if (parts.includes("same")) {
    console.log(`\n── ${table}: one the reader already has is passed over, and the kept row stays as it was`);
    const r = reader("same"), t = await token(r); await push(t, table, [row(table, r.id, "bible-verse", { book: "john", chapter: 1, verse: 5 })]); const was = JSON.stringify(kept(r, table));
    for (const [name, loc] of [["the same", { book: "john", chapter: 1, verse: 5 }], ["its keys in another order", { verse: 5, chapter: 1, book: "john" }], ["numbers written as words", { book: "john", chapter: "1", verse: "5" }], ["one more key the index does not know", { book: "john", chapter: 1, verse: 5, bookName: "John" }], ["a key that is empty", { book: "john", chapter: 1, verse: 5, saintSlug: "" }], ["a key that is null", { book: "john", chapter: 1, verse: 5, saintSlug: null }]]) {
      const x = await push(t, table, [row(table, r.id, "bible-verse", loc, table === "bookmarks" ? { label: "changed", added_at: "2026-12-20T00:00:00Z" } : { note: "changed", updated_at: "2026-12-20T00:00:00Z" })]);
      say(x.status === 201 && JSON.stringify(kept(r, table)) === was, name, `${x.status} ${x.body?.message ?? ""}`);
    }
    for (const [name, prefer] of [["asked to answer with the rows", `${UP},return=representation`], ["asked for a count", `${UP},count=exact,return=headers-only`]]) { const x = await push(t, table, [row(table, r.id, "bible-verse", { book: "john", chapter: 1, verse: 5 }), row(table, r.id, "bible-verse", { book: "mark", chapter: 1, verse: name.length })], prefer); say(x.status === 201, name, `${x.status} ${Array.isArray(x.body) ? `${x.body.length} row back` : x.headers.get("content-range") ?? ""} ${x.body?.message ?? ""}`); }
  }
  if (parts.includes("batch")) {
    console.log(`\n── ${table}: a batch`);
    const r = reader("batch"), t = await token(r); const v = (n, more) => row(table, r.id, "bible-verse", { book: "luke", chapter: 2, verse: n }, more);
    await push(t, table, [v(1), v(2), v(3)]); const was = kept(r, table);
    const x = await push(t, table, [v(1), v(4), v(2), v(5), v(3), v(6)]); say(x.status === 201 && kept(r, table).length === 6, "three it has and three new: the three new arrive", `${x.status} ${x.body?.message ?? ""}, ${kept(r, table).length} kept`);
    say(was.every((w) => kept(r, table).some((k) => JSON.stringify(k) === JSON.stringify(w))), "and the first three are the same rows, untouched");
    const y = await push(t, table, [v(7), v(7), v(8), v(7)]); say(y.status === 201 && kept(r, table).filter((k) => k.locator.verse === 7).length === 1 && kept(r, table).some((k) => k.locator.verse === 8), "one new place twice in the same batch: once in the account, and its neighbour too", `${y.status} ${y.body?.message ?? ""}`);
    const z = await push(t, table, [v(1), v(2)]); say(z.status === 201 && kept(r, table).length === 8, "a batch of nothing new changes nothing", `${z.status}`);
    const q = await push(t, table, [v(9), { ...v(10), kind: "no-such-kind" }]); say(q.status >= 400 && !kept(r, table).some((k) => k.locator.verse === 9), "a kind the table does not know still refuses the batch, as before", `${q.status} ${q.body?.code ?? ""}`);
  }
  if (parts.includes("who")) {
    console.log(`\n── ${table}: another reader`);
    const anna = reader("anna"), at = await token(anna), mal = reader("mallory"), mt = await token(mal); const loc = { book: "job", chapter: 19, verse: 25 }, none = { book: "job", chapter: 1, verse: 1 };
    await push(at, table, [row(table, anna.id, "bible-verse", loc)]);
    const ask = async (bearer, l, prefer = UP, list) => { const x = await push(bearer, table, list ?? [row(table, anna.id, "bible-verse", l)], prefer); return `${x.status} ${x.body?.code ?? ""} ${x.body?.message ?? JSON.stringify(x.body)}`; };
    for (const [name, bearer] of [["another reader", mt], ["nobody signed in", ANON]]) for (const prefer of [UP, `${UP},return=representation`, "return=minimal", "resolution=merge-duplicates"]) {
      const a = await ask(bearer, loc, prefer), b = await ask(bearer, none, prefer);
      say(a === b && /^40[13] /.test(a), `${name}, "${prefer}": the same refusal for a place Anna has and for one she has not`, a === b ? a.slice(0, 110) : `has: ${a.slice(0, 90)} | has not: ${b.slice(0, 90)}`);
    }
    const mix = (l) => [row(table, mal.id, "bible-verse", { book: "ruth", chapter: 1, verse: 1 }), row(table, anna.id, "bible-verse", l)];
    const a = await ask(mt, null, UP, mix(loc)), b = await ask(mt, null, UP, mix(none)); say(a === b && /^403/.test(a) && kept(mal, table).length === 0, "and the same when it is hidden behind one of their own", a.slice(0, 90));
    say(kept(anna, table).length === 1, "Anna's account holds what she put there, and nothing more");
    const own = await push(mt, table, [row(table, mal.id, "bible-verse", loc)]); say(own.status === 201 && kept(mal, table).length === 1, "the same place is Mallory's to keep in an account of their own", `${own.status}`);
    const nul = await rest(mt, "POST", table, { body: [{ kind: "bible-verse", locator: loc, ...(table === "bookmarks" ? { label: "x" } : {}) }], prefer: UP }); say(nul.status >= 400, "a row with no owner is refused", `${nul.status} ${nul.body?.code}`);
    const up = await rest(mt, "PATCH", `${table}?user_id=eq.${anna.id}`, { body: table === "bookmarks" ? { label: "mine now" } : { note: "mine now" }, prefer: "return=representation" }); say(Array.isArray(up.body) && up.body.length === 0, "changing Anna's rows finds none", `${up.status}`);
    const mv = await rest(mt, "PATCH", `${table}?user_id=eq.${mal.id}`, { body: { user_id: anna.id }, prefer: "return=representation" }); say(mv.status === 403, "giving one's own row to Anna is refused", `${mv.status}`);
  }
  if (parts.includes("service")) {
    console.log(`\n── ${table}: the server's own key`);
    const r = reader("service"), t = await token(r); const v = (n) => row(table, r.id, "bible-verse", { book: "acts", chapter: 2, verse: n }); await push(t, table, [v(1)]);
    const x = await push(SERVICE, table, [v(1), v(2)]); say(x.status === 201 && kept(r, table).length === 2, "it passes over in the same way, and the new one arrives", `${x.status} ${x.body?.message ?? ""}`);
    const del = await rest(SERVICE, "DELETE", `${table}?user_id=eq.${r.id}`); say(del.status === 204 && kept(r, table).length === 0, "and removes as before", `${del.status}`);
  }
  if (parts.includes("single")) {
    console.log(`\n── ${table}: the calls that are not a batch (a note's change, a removal)`);
    const r = reader("single"), t = await token(r); const loc = { book: "john", chapter: 1, verse: 5 }; const L = encodeURIComponent(JSON.stringify(loc));
    await push(t, table, [row(table, r.id, "bible-verse", loc)]); const id = kept(r, table)[0].id;
    if (table === "annotations") { const x = await rest(t, "PATCH", `${table}?user_id=eq.${r.id}&kind=eq.bible-verse&locator=cs.${L}&select=id`, { body: { note: "edited", updated_at: "2026-12-05T00:00:00Z" }, prefer: "return=representation" }); say(x.status === 200 && x.body.length === 1 && kept(r, table)[0].note === "edited" && kept(r, table)[0].id === id, "a note is edited in place", `${x.status}`); }
    const ins = await rest(t, "POST", table, { body: row(table, r.id, "bible-verse", { ...loc, verse: 6 }) }); say(ins.status === 201 && kept(r, table).length === 2, "a single new one is put in", `${ins.status}`);
    const mer = await rest(t, "POST", `${table}?on_conflict=id`, { body: [{ ...row(table, r.id, "bible-verse", loc), id }], prefer: "resolution=merge-duplicates" }); note(`written over its own row by id (no version sends this): ${mer.status} ${mer.body?.message ?? ""}`);
    const d = await rest(t, "DELETE", `${table}?user_id=eq.${r.id}&kind=eq.bible-verse&locator=cs.${L}`); say(d.status === 204 && kept(r, table).length === 1, "a removal takes that one alone", `${d.status}`);
    const again = await push(t, table, [row(table, r.id, "bible-verse", loc)]); say(again.status === 201 && kept(r, table).length === 2, "and it may be kept again after", `${again.status}`);
  }
}

if (parts.includes("race")) {
  console.log("\n── A race");
  const talk = () => { const p = spawn("runuser", [...PSQL]); let out = ""; p.stdout.on("data", (d) => { out += d; }); p.stderr.on("data", (d) => { out += d; }); let n = 0; return { say: async (text, wait = true) => { const m = `mark-${++n}`; const from = out.length; p.stdin.write(`${text}\n\\echo ${m}\n`); if (!wait) return () => new Promise((ok) => { const i = setInterval(() => { if (out.slice(from).includes(m)) { clearInterval(i); ok(out.slice(from).replace(m, "").trim()); } }, 10); }); return new Promise((ok) => { const i = setInterval(() => { if (out.slice(from).includes(m)) { clearInterval(i); ok(out.slice(from).replace(m, "").trim()); } }, 10); }); }, end: () => p.stdin.end() }; };
  const claims = (r) => `set local role authenticated; set local request.jwt.claims = '{"sub":"${r.id}","role":"authenticated"}';`;
  const put = (r, vs) => `insert into public.bookmarks (user_id, kind, locator, label, added_at) select '${r.id}', 'bible-verse', jsonb_build_object('book','joel','chapter',1,'verse',v), 'l', now() from unnest(array[${vs}]) v on conflict (id) do nothing;`;
  for (const [how, end] of [["the first is saved", "commit;"], ["the first is given up", "rollback;"]]) {
    const r = reader("race"), one = talk(), two = talk(); await one.say("\\set ON_ERROR_STOP 0"); await two.say("\\set ON_ERROR_STOP 0");
    await one.say(`begin; ${claims(r)} ${put(r, "1,2")}`); const later = await two.say(`begin; ${claims(r)} ${put(r, "2,3")}`, false); await new Promise((ok) => setTimeout(ok, 400));
    const waits = sql(`select count(*) from pg_stat_activity where wait_event_type = 'Lock' and query like '%joel%'`); await one.say(end); const said = await later(); await two.say("commit;"); one.end(); two.end();
    const has = kept(r).map((k) => k.locator.verse).sort().join(","); const clean = !/ERROR/.test(said);
    note(`two devices at the same moment, ${how}: the second waited (${waits}) and ${clean ? "went in" : `was refused: ${said.split("\n")[0].slice(0, 110)}`}; kept ${has || "nothing"}`);
    const t = await token(r); const x = await push(t, "bookmarks", [2, 3].map((v) => row("bookmarks", r.id, "bible-verse", { book: "joel", chapter: 1, verse: v }))); const at = kept(r).map((k) => k.locator.verse).sort().join(","); say(x.status === 201 && at === (end === "commit;" ? "1,2,3" : "2,3"), "and its next push puts it right", `${x.status}, kept ${at}`);
  }
  for (const table of ["bookmarks", "annotations"]) {
    const many = Number(process.env.RACES ?? 40); let refused = 0, sent = 0, wrong = 0, codes = {};
    for (let i = 0; i < many; i++) {
      const r = reader("many"), t = await token(r); const lists = Array.from({ length: 6 }, () => Array.from({ length: 12 }, () => 1 + Math.floor(Math.random() * 20)));
      const answers = await Promise.all(lists.map((l) => push(t, table, l.map((v) => row(table, r.id, "bible-verse", { book: "amos", chapter: 1, verse: v })))));
      for (const a of answers) { sent++; if (a.status !== 201) { refused++; codes[a.body?.code ?? a.status] = (codes[a.body?.code ?? a.status] ?? 0) + 1; } }
      for (const l of lists) await push(t, table, l.map((v) => row(table, r.id, "bible-verse", { book: "amos", chapter: 1, verse: v })));
      const want = new Set(lists.flat()); const have = kept(r, table).map((k) => k.locator.verse); if (have.length !== want.size || new Set(have).size !== want.size) wrong++;
    }
    say(wrong === 0, `${table}: ${many} readers, six pushes of each at the same moment, then one more of each: every place once, none missing`, `${refused} of ${sent} were refused in the race itself ${JSON.stringify(codes)}`);
  }
}

if (parts.includes("long")) {
  console.log("\n── A long list (a reader's statement may take 8 seconds)");
  for (const n of (process.env.SIZES ?? "1000,5000,10000,20000").split(",").map(Number)) {
    const r = reader("long"), t = await token(r); const list = (m) => Array.from({ length: m }, (_, i) => row("bookmarks", r.id, "bible-verse", { book: `b${i % 77}`, chapter: Math.floor(i / 77) + 1, verse: (i % 31) + 1 }));
    let at = performance.now(); const first = await push(t, "bookmarks", list(n)); const a = Math.round(performance.now() - at); at = performance.now(); const again = await push(t, "bookmarks", list(n + 1)); const b = Math.round(performance.now() - at); const have = Number(sql(`select count(*) from public.bookmarks where user_id = '${r.id}'`));
    say(first.status === 201 && again.status === 201 && have === n + 1, `${n} bookmarks, then the same list with one more`, `${first.status} in ${a} ms, then ${again.status} in ${b} ms, ${have} kept ${again.body?.message ?? ""}`);
  }
  sql(`analyze public.bookmarks`);
}
process.exit(done() ? 1 : 0);
