// Made-up lives: a reader with two or three devices, each running one version's own sync code, over weeks. What reaches the account, what reaches the other
// devices, what was refused, and what comes back that was taken away.   LIVES=40 STEPS=60 SEED=1 node lives.mjs
import { device, reader, kept, verse, chapter, section, say, note, done } from "./lib.mjs";
const LIVES = Number(process.env.LIVES ?? 40), STEPS = Number(process.env.STEPS ?? 60), SEED = Number(process.env.SEED ?? 1), SHOW = Number(process.env.SHOW ?? 0), DAY = 86_400_000;
const VERSIONS = (process.env.VERSIONS ?? "6700c2e65,39cdaf15c,b52827f4b,711110531").split(",");
const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const totals = { lives: 0, heldNotKept: 0, keptNotHeld: 0, refused: {}, addedLost: 0, back: 0, removed: 0, notesOld: 0, notesApart: 0, noteRemoved: 0, noteBack: 0, bad: 0, requests: 0, backFrom: 0 };
const PLACES = [...Array.from({ length: 14 }, (_, i) => verse("john", 1 + (i % 4), i + 1)), ...Array.from({ length: 5 }, (_, i) => chapter("psalms", 20 + i)), ...Array.from({ length: 6 }, (_, i) => section("john-chrysostom", "homilies", i + 1))];
const locOf = (b) => { const loc = { ...b }; for (const k of ["bookName", "label", "saintName", "workTitle", "sectionTitle"]) delete loc[k]; return loc; };
const keyOf = (b) => { const { kind, ...loc } = locOf(b); return `${kind}|${Object.keys(loc).sort().map((k) => `${k}:${loc[k]}`).join("|")}`; };
for (let life = 0; life < LIVES; life++) {
  const r = rng(SEED * 1000 + life), pick = (a) => a[Math.floor(r() * a.length)]; const who = reader("life"); const devs = []; const log = [];
  const count = 2 + (r() < 0.35 ? 1 : 0); for (let i = 0; i < count; i++) devs.push(await device(who, { commit: pick(VERSIONS), name: ["phone", "computer", "tablet"][i] }));
  const last = new Map(), lastNote = new Map(); let undo = null;
  const tick = (ms) => { for (const d of devs) d.clock.ahead += ms; };
  const change = async (d, what, f) => { f(); log.push(`${d.name}: ${what}${d.offline ? " (offline)" : ""}`); await d.settle(); };
  for (let s = 0; s < STEPS; s++) {
    tick(Math.floor(r() * 5000) + 1000); const d = pick(devs), x = r();
    if (x < 0.30) { const p = pick(PLACES), k = keyOf(p), had = d.keys().includes(k); await change(d, `${had ? "takes away" : "keeps"} ${k}`, () => d.toggle(p)); last.set(k, { op: had ? "remove" : "add", d: d.name }); undo = null; }
    else if (x < 0.36 && d.list().length) { const b = pick(d.list()); await change(d, `swipes away ${keyOf(b)}`, () => { undo = [d, d.remove(b.id)]; }); last.set(keyOfList(b), { op: "remove", d: d.name }); }
    else if (x < 0.39 && undo?.[1]) { const [dd, b] = undo; undo = null; await change(dd, `undoes it`, () => dd.restore(b)); last.set(keyOfList(b), { op: "add", d: dd.name }); }
    else if (x < 0.55) { const v = 1 + Math.floor(r() * 8), k = `purify:bible:luke:2:${v}`; const y = r(); const val = y < 0.25 ? {} : { ...(y < 0.75 ? { highlighted: true, color: pick(["gold", "blue", "rose"]) } : {}), ...(y > 0.5 ? { note: `note ${s}` } : {}) }; await change(d, `${Object.keys(val).length ? "marks" : "clears"} ${k}`, () => d.verse("luke", 2, v, val)); lastNote.set(k, { op: Object.keys(val).length ? "add" : "remove", d: d.name, s }); }
    else if (x < 0.60) { const n = Math.floor(r() * 4), k = `purify:saint:basil:letters:1:${n}`; const val = r() < 0.3 ? {} : { highlighted: true, note: `p ${s}` }; await change(d, `${Object.keys(val).length ? "marks" : "clears"} ${k}`, () => d.para("basil", "letters", 1, n, val)); lastNote.set(k, { op: Object.keys(val).length ? "add" : "remove", d: d.name, s }); }
    else if (x < 0.80) { if (!d.offline) { await d.open(); log.push(`${d.name}: opens`); } }
    else if (x < 0.88) { d.offline = !d.offline; log.push(`${d.name}: ${d.offline ? "loses its signal" : "has its signal again"}`); if (!d.offline) await d.open(); }
    else { const days = Math.floor(r() * 6); tick(days * DAY); log.push(`${days} days pass`); }
  }
  const forgetful = process.env.AFTER ? Number(process.env.AFTER) : 0; if (forgetful) tick(forgetful * DAY);
  for (const d of devs) d.offline = false; for (let i = 0; i < 3; i++) for (const d of devs) { tick(2000); await d.open(); }
  // What stands at the end.
  const rows = kept(who), have = new Set(rows.map((x) => x.key)), faults = [];
  for (const d of devs) for (const k of d.keys()) if (!have.has(k)) { totals.heldNotKept++; faults.push(`${d.name} (${d.commit}) keeps ${k}, the account does not`); }
  for (const d of devs) { const mine = new Set(d.keys()), gone = new Map(JSON.parse(d.store.get("purify:sync:removed") ?? "[]").filter((t) => t.table === "bookmarks").map((t) => [`${t.kind}|${Object.keys(t.locator).sort().map((k) => `${k}:${t.locator[k]}`).join("|")}`, t.at])); for (const x of rows) if (!mine.has(x.key) && !(gone.get(x.key) && Date.parse(gone.get(x.key)) >= Date.parse(x.added_at))) { totals.keptNotHeld++; faults.push(`the account keeps ${x.key}, ${d.name} does not`); } }
  for (const [k, l] of last) { if (l.op === "add" && !have.has(k)) { totals.addedLost++; faults.push(`last kept on ${l.d}, and not in the account: ${k}`); } if (l.op === "remove") { totals.removed++; if (have.has(k)) totals.back++; if (devs.find((d) => d.name === l.d).keys().includes(k)) totals.backFrom++; } }
  const notes = kept(who, "annotations"), byKey = new Map(notes.map((n) => [n.kind === "bible-verse" ? `purify:bible:${n.locator.book}:${n.locator.chapter}:${n.locator.verse}` : `purify:saint:${n.locator.saintSlug}:${n.locator.workSlug}:${n.locator.sectionN}:${n.locator.paragraphIdx}`, n]));
  const all = new Map(); for (const d of devs) for (const [k, v] of Object.entries(d.notes())) if (!all.has(k) || Date.parse(v.at ?? 0) > Date.parse(all.get(k).at ?? 0)) all.set(k, { ...v, d: d.name });
  for (const [k, v] of all) { const s = byKey.get(k); if (!s || (s.note ?? null) !== (v.note ?? null) || !!s.highlighted !== !!v.highlighted || Date.parse(s.updated_at) !== Date.parse(v.at)) { totals.notesOld++; faults.push(`the newest ${k} (${v.d}) is not in the account`); } }
  for (const d of devs) { const mine = d.notes(), gone = new Map(JSON.parse(d.store.get("purify:sync:removed") ?? "[]").filter((t) => t.table === "annotations").map((t) => [t.kind === "bible-verse" ? `purify:bible:${t.locator.book}:${t.locator.chapter}:${t.locator.verse}` : `purify:saint:${t.locator.saintSlug}:${t.locator.workSlug}:${t.locator.sectionN}:${t.locator.paragraphIdx}`, t.at])); for (const [k, s] of byKey) if (!(gone.get(k) && Date.parse(gone.get(k)) >= Date.parse(s.updated_at)) && (mine[k]?.note ?? null) !== (s.note ?? null)) { totals.notesApart++; faults.push(`${d.name} does not show the account's ${k}`); } }
  for (const [k, l] of lastNote) if (l.op === "remove") { totals.noteRemoved++; if (byKey.has(k)) totals.noteBack++; }
  for (const d of devs) for (const c of d.calls) { totals.requests++; if (c.status >= 400) { const w = `${c.method} ${c.status} ${/"code":"(\w+)"/.exec(c.said)?.[1] ?? ""}`; totals.refused[w] = (totals.refused[w] ?? 0) + 1; } }
  totals.lives++; if (faults.length) { totals.bad++; if (totals.bad <= SHOW) { note(`life ${life} (${devs.map((d) => `${d.name} ${d.commit}`).join(", ")}):`); for (const f of faults.slice(0, 6)) note(`  ${f}`); if (process.env.LOG) for (const l of log) note(`    ${l}`); } }
}
function keyOfList(b) { const loc = b.kind === "bible-verse" ? { book: b.book, chapter: b.chapter, verse: b.verse } : b.kind === "bible-chapter" ? { book: b.book, chapter: b.chapter } : { saintSlug: b.saintSlug, workSlug: b.workSlug, sectionN: b.sectionN }; return `${b.kind}|${Object.keys(loc).sort().map((k) => `${k}:${loc[k]}`).join("|")}`; }
console.log(`${totals.lives} lives of ${STEPS} steps, ${totals.requests} requests`);
say(totals.heldNotKept === 0, "every bookmark a device keeps is in the account", `${totals.heldNotKept} are not`);
say(totals.keptNotHeld === 0, "every bookmark in the account is on every device that did not take it away itself", `${totals.keptNotHeld} are not`);
say(totals.addedLost === 0, "whatever was last KEPT is in the account", `${totals.addedLost} are not`);
say(totals.notesOld === 0, "the newest highlight or note is what the account keeps", `${totals.notesOld} are not`);
say(totals.notesApart === 0, "every device shows the account's notes, but those it took away itself", `${totals.notesApart} do not`);
say(!Object.keys(totals.refused).length, "no request was refused", JSON.stringify(totals.refused));
note(`taken away last, and in the account again since another device still had it: ${totals.back} of ${totals.removed} bookmarks (back on the very device that took it away: ${totals.backFrom}), ${totals.noteBack} of ${totals.noteRemoved} highlights and notes`);
done();
