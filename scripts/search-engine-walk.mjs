// What a search engine is answered, on a built website or on the live one (his note 39, 2026-12-23; the record is
// docs/plans/v2.1/search-console.md). Nothing is drawn: each address is asked for as Google asks, and its answer read.
//
//   node scripts/search-engine-walk.mjs http://localhost:3100      a build on this machine
//   node scripts/search-engine-walk.mjs https://purifyapp.net      the live website, after a push
//
//   · an address that names nothing answers 404, in every section, the shop's too: a page that only says so with the
//     status of one that exists is what Google calls a soft 404;
//   · every address of the shop that the sitemap names still answers 200, and so does one of every other section;
//   · the front page has one <h1>, and says Purify is an app, with no rating in it (Google forbids other sites' ratings).
//
// It exits 1 if one of these is not so.

const BASE = (process.argv[2] ?? "http://localhost:3100").replace(/\/$/, "");
const GOOGLE = "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";

const ask = (path) => fetch(BASE + path, { redirect: "manual", headers: { "user-agent": GOOGLE } });

const NOTHING = [
  "/zzz-none",
  "/kitchen",
  "/recipes",
  "/shop/icons/zzz-none",
  "/shop/zzz-none",
  "/shop/category/zzz-none",
  "/shop/eikon/zzz-none",
  "/shop/crosses/zzz-none",
  "/saints/zzz-none",
  "/bible/zzz-none/1",
  "/bible/john/99",
  "/councils/zzz-none",
  "/councils/nicaea-i/zzz-none",
  "/prayers/zzz-none",
  "/prayers/akathists/zzz-none",
  "/prayers/hours/zzz-none",
  "/prayers/learning/zzz-none",
  "/history/zzz-none",
  "/chants/zzz-none",
  "/theology/zzz-none",
  "/plans/zzz-none",
  "/topics/zzz-none",
  "/heresies/zzz-none",
  "/apologetics/zzz-none",
];
/** The shop's own pages, which no sitemap names and no made-up address may take with it. */
const SHOPS_OWN = ["/shop", "/shop/eikon", "/shop/cart", "/shop/category/all", "/shop/icons/detail"];

let failed = 0;
const say = (ok, line) => {
  if (!ok) failed += 1;
  console.log(`${ok ? "✓" : "✗"} ${line}`);
};
/** Runs a few at a time, so the live website is never leant on. */
async function statuses(paths) {
  const out = [];
  for (let i = 0; i < paths.length; i += 4) {
    out.push(...(await Promise.all(paths.slice(i, i + 4).map(async (p) => [p, await ask(p).then((r) => r.status, () => 0)]))));
  }
  return out;
}
const told = (rows) => rows.map(([p, s]) => `${p} ${s}`).join(", ");

const soft = (await statuses(NOTHING)).filter(([, s]) => s !== 404);
say(soft.length === 0, soft.length ? `answered as if they stood: ${told(soft)}` : `${NOTHING.length} made-up addresses answer 404`);

const map = await (await ask("/sitemap.xml")).text();
const named = [...map.matchAll(/<loc>https?:\/\/[^/<]+([^<]*)<\/loc>/g)].map((m) => m[1] || "/");
const one = new Map();
for (const p of named) if (!one.has(p.split("/")[1])) one.set(p.split("/")[1], p);
const pieces = named.filter((p) => p.startsWith("/shop/"));
const stand = [...new Set([...SHOPS_OWN, ...pieces, ...one.values()])];
const gone = (await statuses(stand)).filter(([, s]) => s !== 200);
say(gone.length === 0, gone.length ? `lost: ${told(gone)}` : `${stand.length} real addresses answer 200, ${pieces.length} of them the shop's in the sitemap`);
say(pieces.length > 0, pieces.length ? "the sitemap names the shop's pieces" : "the sitemap names no piece of the shop: was the catalog read?");

const front = await (await ask("/")).text();
const headings = front.match(/<h1\b/g)?.length ?? 0;
say(headings === 1, `the front page has ${headings} <h1>`);
const facts = [...front.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const app = facts.filter((f) => f["@type"] === "MobileApplication");
say(app.length === 1, `the front page says it is an app ${app.length} time${app.length === 1 ? "" : "s"}`);
if (app[0]) {
  say(app[0].name === "Purify" && app[0].offers?.price === 0 && app[0].installUrl?.length === 2, `${app[0].name}, ${app[0].applicationCategory}, ${app[0].operatingSystem}, price ${app[0].offers?.price}, ${app[0].installUrl?.length} stores`);
  say(!/"(?:aggregateRating|rating\w*|reviews?)"/i.test(JSON.stringify(app[0])), "and carries no rating");
}

console.log(failed ? `\n${failed} to put right` : "\na search engine is answered truly");
process.exit(failed ? 1 : 0);
