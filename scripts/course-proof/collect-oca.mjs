// Collects the OCA's daily readings, references only, one day page every ten seconds as its robots.txt asks
// (Crawl-delay: 10), for proving Purify's own daily course against more years. Resumable: a date already in the
// file is skipped. Run one collector at a time, so the pace holds. scripts/course-proof/build.mjs turns the result
// into data/calendar/course-proof-oca.json.
// Usage: node scripts/course-proof/collect-oca.mjs <out.jsonl> <from YYYY-MM-DD> <to YYYY-MM-DD> [...more ranges]
import fs from "node:fs";
const [out, ...ranges] = process.argv.slice(2);
const done = new Set(fs.existsSync(out) ? fs.readFileSync(out, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l).date) : []);
const pairs = [];
for (let i = 0; i < ranges.length; i += 2) pairs.push([ranges[i], ranges[i + 1]]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&#0?39;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ").trim();
for (const [from, to] of pairs) {
  for (let d = new Date(from + "T12:00:00Z"); d <= new Date(to + "T12:00:00Z"); d = new Date(d.getTime() + 864e5)) {
    const iso = d.toISOString().slice(0, 10);
    if (done.has(iso)) continue;
    const [y, m, dd] = iso.split("-");
    const url = `https://www.oca.org/readings/daily/${y}/${m}/${dd}`;
    let refs = null, status = 0;
    for (let attempt = 0; attempt < 3 && refs === null; attempt++) {
      try {
        const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; readings-check)" } });
        status = res.status;
        if (res.ok) {
          const html = await res.text();
          const re = new RegExp(`<a href="/readings/daily/${y}/${m}/${dd}/(\\d+)">([^<]+)</a>`, "g");
          refs = [...html.matchAll(re)].map((x) => decode(x[2]));
        }
      } catch { status = -1; }
      if (refs === null) await sleep(10000);
    }
    fs.appendFileSync(out, JSON.stringify({ date: iso, status, refs: refs ?? [] }) + "\n");
    await sleep(10000);
  }
}
console.log("collected", out);
