// The file goes in, again and again, and is taken back, while readers are sending. Nothing of theirs may be lost or refused for it.
import { execFile } from "node:child_process"; import path from "node:path"; import { promisify } from "node:util"; import { reader, token, rest, kept, say, note, done, HERE } from "./lib.mjs";
const run = promisify(execFile); let going = true; const codes = {}, slow = []; const people = [];
for (let i = 0; i < 8; i++) { const r = reader("busy"); people.push({ r, t: await token(r), sent: { bookmarks: new Set(), annotations: new Set() } }); }
const busy = people.map(async (p) => { let v = 0; while (going) { const table = v % 2 ? "bookmarks" : "annotations"; v++; const l = [v]; const at = performance.now(); const x = await rest(p.t, "POST", table, { body: l.map((n) => ({ user_id: p.r.id, kind: "bible-verse", locator: { book: "ezra", chapter: 1, verse: n }, ...(table === "bookmarks" ? { label: "l" } : { note: "n" }) })), prefer: "resolution=ignore-duplicates" }); slow.push(performance.now() - at); const c = x.status < 300 ? "in" : `${x.status} ${x.body?.code} ${x.body?.message}`; codes[c] = (codes[c] ?? 0) + 1; if (x.status < 300) for (const n of l) p.sent[table].add(n); } });
for (let i = 0; i < 25; i++) { await run("bash", [path.join(HERE, "mend.sh"), i % 3 === 2 ? "off" : "on"]); await new Promise((ok) => setTimeout(ok, 60)); }
await run("bash", [path.join(HERE, "mend.sh"), "on"]); going = false; await Promise.all(busy); slow.sort((a, b) => a - b);
note(`${slow.length} sendings while the file went in 17 times and out 8 times: ${JSON.stringify(codes)}; the longest took ${Math.round(slow.at(-1))} ms`);
say(Object.keys(codes).length === 1, "none was refused"); let short = 0; for (const p of people) for (const table of ["bookmarks", "annotations"]) if (kept(p.r, table).length !== p.sent[table].size) short++; say(short === 0, "and each place answered as in is there, once");
done();
