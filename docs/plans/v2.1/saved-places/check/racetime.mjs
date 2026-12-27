// How long a push may wait, and how often it is refused, when several devices of one reader send at the same instant. SAME=1: every list in the same order, as devices keep them.
import { reader, token, rest, kept, DOOR } from "./lib.mjs";
const N = Number(process.env.RACES ?? 40), D = Number(process.env.DEVICES ?? 6), L = Number(process.env.LIST ?? 12), POOL = Number(process.env.POOL ?? 20);
for (const table of ["bookmarks", "annotations"]) {
  const codes = {}, waits = []; let missing = 0;
  for (let i = 0; i < N; i++) {
    const r = reader("rt"), t = await token(r);
    const lists = Array.from({ length: D }, () => { const s = new Set(); while (s.size < L) s.add(1 + Math.floor(Math.random() * POOL)); const a = [...s]; return process.env.SAME ? a.sort((x, y) => x - y) : a; });
    const send = async (l) => { const at = performance.now(); const x = await rest(t, "POST", table, { body: l.map((v) => ({ user_id: r.id, kind: "bible-verse", locator: { book: "amos", chapter: 1, verse: v }, ...(table === "bookmarks" ? { label: "l" } : { note: "n" }) })), prefer: "resolution=ignore-duplicates" }); waits.push(performance.now() - at); const c = x.status === 201 || x.status === 200 ? "in" : (x.body?.code ?? x.status); codes[c] = (codes[c] ?? 0) + 1; };
    await Promise.all(lists.map(send)); const want = new Set(lists.flat()); if (kept(r, table).length !== want.size) missing++;
  }
  waits.sort((a, b) => a - b); console.log(`${DOOR} ${table} ${process.env.SAME ? "same order" : "any order"} ${D} at once: ${JSON.stringify(codes)}; half within ${Math.round(waits[waits.length >> 1])} ms, the longest ${Math.round(waits.at(-1))} ms; ${missing} of ${N} accounts lack something before the next push`);
}
