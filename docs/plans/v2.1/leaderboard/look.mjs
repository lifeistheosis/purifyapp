// Our place on the App Store among the apps of our niche, now: Apple's own free
// search feed, asked slowly (it allows about 20 questions a minute and drops
// quicker ones). It prints and keeps nothing. The plan is README.md beside it.
//
//   node docs/plans/v2.1/leaderboard/look.mjs                    "orthodox" in ten countries
//   node docs/plans/v2.1/leaderboard/look.mjs "orthodox bible" us gb
import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import { promisify } from "node:util";

const run = promisify(execFile);
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const ours = readFileSync(new URL("../../../../lib/appUpdate/release.ts", import.meta.url), "utf8").match(/id(\d{9,11})/)[1];
const [term = "orthodox", ...asked] = process.argv.slice(2);
const countries = asked.length ? asked : ["us", "gb", "ca", "au", "gr", "ro", "rs", "bg", "ge", "cy"];

/** The apps Apple lists, in its order; null when it did not answer, which is never "not found". */
async function ask(country) {
  const url = `https://itunes.apple.com/search?entity=software&limit=100&country=${country}&term=${encodeURIComponent(term)}`;
  try {
    return JSON.parse((await run("curl", ["-s", "-m", "12", url], { maxBuffer: 3e7 })).stdout).results;
  } catch {
    return null;
  }
}

const lists = new Map();
for (let round = 0; round < 3 && lists.size < countries.length; round += 1) {
  for (const country of countries.filter((c) => !lists.has(c))) {
    const list = await ask(country);
    if (list) lists.set(country, list);
    await wait(3600);
  }
}
for (const country of countries) {
  const list = lists.get(country);
  const at = list?.findIndex((app) => String(app.trackId) === ours) ?? -1;
  console.log(country, !list ? "no answer" : at < 0 ? `not in ${list.length}` : `${at + 1} of ${list.length}, ${list[at].userRatingCount} ratings`);
}
const places = new Map();
for (const list of lists.values()) list.forEach((app, i) => places.set(app.trackId, { name: app.trackName, all: [...(places.get(app.trackId)?.all ?? []), i + 1] }));
const mean = ({ all }) => (all.reduce((sum, n) => sum + n, 0) + (lists.size - all.length) * 101) / lists.size;
const board = [...places].sort((a, b) => mean(a[1]) - mean(b[1]));
console.log(`\nAll ${lists.size} together, by mean place:`);
board.forEach(([id, app], i) => {
  if (i < 10 || String(id) === ours) console.log(`${i + 1}. ${app.name} (${mean(app).toFixed(1)})${String(id) === ours ? "  <- ours" : ""}`);
});
