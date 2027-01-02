// The doors of every saint who has a wide picture (lib/saints/heroes.ts), asked down their whole middle every 3 px.  SLUGS=a,b doors.mjs
import { launch, his } from "./lib.mjs"; const b = await launch(); const sizes = [[434, 964], [390, 844], [360, 640]];
const slugs = process.env.SLUGS.split(","); console.log(slugs.length, "saints with a wide picture");
const jobs = []; for (const [w, h] of sizes) for (const s of slugs) jobs.push([w, h, s]); const dead = new Map(); let n = 0;
await Promise.all([...Array(6)].map(async () => { while (jobs.length) { const [w, h, s] = jobs.shift(); let a; try { a = await his(b, `/saints/${s}/`, { w, h, wait: 1300 });
  const r = await a.page.evaluate(() => { const g = document.querySelector('[role="group"].ui-choice'); if (!g) return null; g.scrollIntoView({ block: "center", behavior: "instant" }); const out = {}; for (const e of g.children) { const q = e.getBoundingClientRect(); let bad = 0, all = 0; for (let y = q.top + 1; y < q.bottom - 1; y += 3) { all++; const t = document.elementFromPoint(q.left + q.width / 2, y); if (!e.contains(t)) bad++; } out[e.textContent] = [bad, all]; } return out; });
  if (r) { n++; if (Object.values(r).some(([x]) => x)) dead.set(`${s} ${w}`, JSON.stringify(r)); } } catch (e) { console.log(s, w, "ERR", String(e.message).slice(0, 80)); } await a?.ctx.close(); } }));
console.log(process.env.TAG, n, "pages with doors;", dead.size, "with a dead part"); for (const [k, v] of [...dead].slice(0, +(process.env.SHOW ?? 12))) console.log("  ", k, v); await b.close();
