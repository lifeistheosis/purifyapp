// Collects an Old calendar Church's daily readings from azbyka.ru's day pages (its robots.txt allows /days/), one page
// every ten seconds, keeping only the "Чтения Священного Писания" line, for proving Purify's own daily course on the
// Old calendar. Resumable. scripts/course-proof/build.mjs keeps only the references, for
// data/calendar/course-proof-russian.json.
// Usage: node scripts/course-proof/collect-azbyka.mjs <out.jsonl> <from YYYY-MM-DD> <to YYYY-MM-DD>
import fs from "node:fs";
const [out, from, to] = process.argv.slice(2);
const done = new Set(fs.existsSync(out) ? fs.readFileSync(out, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l).date) : []);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ")
  .replace(/&nbsp;/g, " ").replace(/&laquo;|&raquo;/g, '"').replace(/&ndash;/g, "–").replace(/&mdash;/g, "—").replace(/&amp;/g, "&").replace(/\s+/g, " ");
for (let d = new Date(from + "T12:00:00Z"); d <= new Date(to + "T12:00:00Z"); d = new Date(d.getTime() + 864e5)) {
  const iso = d.toISOString().slice(0, 10);
  if (done.has(iso)) continue;
  let line = "", status = 0;
  for (let attempt = 0; attempt < 3 && !line; attempt++) {
    try {
      const res = await fetch(`https://azbyka.ru/days/${iso}`, { headers: { "User-Agent": "Mozilla/5.0 (compatible; readings-check)" } });
      status = res.status;
      if (res.ok) {
        const t = text(await res.text());
        const i = t.indexOf("Чтения Священного Писания");
        if (i >= 0) { const j = t.indexOf("Богослужебные", i); line = t.slice(i, j > i ? j : i + 1500).trim(); }
        else line = "-";
      }
    } catch { status = -1; }
    if (!line) await sleep(10000);
  }
  fs.appendFileSync(out, JSON.stringify({ date: iso, status, line }) + "\n");
  await sleep(10000);
}
console.log("collected", out);
