// Every finding in a run's walks, with which earlier runs had the same. digest.mjs <run> <older> <older2> [pattern]
import fs from "node:fs"; import path from "node:path";
const [cur, a, b, pat = "."] = process.argv.slice(2); const R = "/home/user/runs/";
const clean = (s) => s.replace(/\x1b\[[0-9;]*m/g, "");
const norm = (s) => clean(s).replace(/(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\w*, [A-Z][a-z]{2}\w* \d+[^"]*/g, "DAY").replace(/\d+(\.\d+)?/g, "#").replace(/\s+/g, " ").trim();
function finds(run) { const out = []; for (const job of fs.readdirSync(R + run).sort()) { if (job.startsWith(".") || !new RegExp(pat).test(job)) continue;
  for (const f of fs.readdirSync(path.join(R + run, job)).filter((x) => x.endsWith(".log"))) { const lines = clean(fs.readFileSync(path.join(R + run, job, f), "utf8")).split("\n"); let kind = null;
    for (const l of lines) { if (/^\s*(NO|FAIL|✗|×|not ok)\b/.test(l) || /^\s*NO\s/.test(l)) { out.push({ job, kind: "NO", l: l.trim() }); continue; }
      const h = /^([a-z][a-z ,'-]+): (\d+) finding\(s\)/.exec(l); if (h) { kind = +h[2] ? h[1] : null; continue; } if (/^(layers in passing|dips|not measured|words over|allowed|written|screens|\d+ screens)/.test(l) || l === "") { if (l !== "") kind = null; continue; }
      if (kind && /^ {2}\S/.test(l)) out.push({ job, kind, l: l.trim() }); else if (kind && /^ {4}on /.test(l) && out.length) out[out.length - 1].on = l.trim(); } } } return out; }
const old = new Map(); for (const r of [a, b]) for (const x of finds(r)) { const k = x.kind + "|" + norm(x.l); old.set(k, (old.get(k) ?? new Set()).add(r)); }
let n = 0; for (const x of finds(cur)) { n++; const w = old.get(x.kind + "|" + norm(x.l)); console.log(`${w ? "had " + [...w].join("+") : "NEW"}`.padEnd(18), x.job.padEnd(16), x.kind.padEnd(10), x.l.slice(0, 330), (x.on ?? "").slice(0, 120)); } console.log(n, "findings");
