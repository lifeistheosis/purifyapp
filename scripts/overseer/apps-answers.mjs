// How the live website answers the apps, before a push to main and after it.
//   node scripts/overseer/apps-answers.mjs before      saves what it says now
//   node scripts/overseer/apps-answers.mjs after       asks again and names each difference
// It asks every fixed GET address under app/api that wants no sign-in and does no work, as each app asks (its own
// origin), and keeps the code, the CORS answer and the shape of the JSON: its field names, never what is in them.
// A field gone or renamed, a code that turned bad, an origin refused: that breaks an app already in readers' hands.
// It adds to scripts/apps-compat.mjs, which reads the code; this one asks the website itself.
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const ROOT = new URL("../../", import.meta.url).pathname;
const SAVED = `${ROOT}node_modules/.cache/overseer/apps-answers.json`;
const SITE = "https://purifyapp.net";
const APPS = ["https://localhost", "capacitor://localhost"];
const LEFT_OUT = /^\/api\/(cron|admin|owner|webhooks?|stripe|track|email|auth|push|unsubscribe)(\/|$)/;

const git = (...a) => execFileSync("git", ["-C", ROOT, ...a], { maxBuffer: 1e8 }).toString();
const shape = (v, deep = 0) => {
  if (v === null) return "null";
  if (Array.isArray(v)) return v.length && deep < 3 ? [shape(v[0], deep + 1)] : [];
  if (typeof v !== "object") return typeof v;
  return deep < 3 ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, shape(v[k], deep + 1)])) : "object";
};

async function ask(path, origin) {
  try {
    const r = await fetch(SITE + path, { redirect: "manual", headers: { origin }, signal: AbortSignal.timeout(20000) });
    const text = await r.text();
    let what;
    try {
      what = shape(JSON.parse(text));
    } catch {
      what = (r.headers.get("content-type") ?? "").split(";")[0];
    }
    return { code: r.status, cors: r.headers.get("access-control-allow-origin"), what };
  } catch (e) {
    return { code: 0, cors: null, what: String(e.message).slice(0, 60) };
  }
}

async function askAll() {
  const has = git("grep", "-l", "-E", "export (async function|const) GET", "HEAD", "--", "app/api");
  const paths = has.split("\n").filter((f) => f.endsWith("/route.ts") && !f.includes("[")).map((f) => f.replace(/^HEAD:app/, "").replace(/\/route\.ts$/, "")).filter((p) => !LEFT_OUT.test(p)).sort();
  const got = {};
  const left = [...paths];
  await Promise.all(Array.from({ length: 6 }, async () => {
    for (let p = left.shift(); p; p = left.shift()) got[p] = await Promise.all(APPS.map((o) => ask(p, o)));
  }));
  return got;
}

const got = await askAll();
if (process.argv[2] !== "after") {
  fs.mkdirSync(`${ROOT}node_modules/.cache/overseer`, { recursive: true });
  fs.writeFileSync(SAVED, JSON.stringify(got));
  console.log(`${Object.keys(got).length} addresses saved. After the push: node scripts/overseer/apps-answers.mjs after`);
} else {
  const was = JSON.parse(fs.readFileSync(SAVED, "utf8"));
  let differ = 0;
  for (const p of Object.keys(was)) {
    APPS.forEach((app, i) => {
      const [a, b] = [was[p][i], got[p]?.[i]];
      if (JSON.stringify(a) === JSON.stringify(b)) return;
      differ += 1;
      console.log(`DIFFERS  ${p}  as ${app}\n  before ${JSON.stringify(a).slice(0, 300)}\n  after  ${JSON.stringify(b)?.slice(0, 300) ?? "the address is not in the code any more"}`);
    });
  }
  console.log(`${Object.keys(was).length} addresses, ${differ} answers differ${differ ? ": read each against the apps' own code" : ""}`);
}
