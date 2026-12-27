// The whole proof of a website's tree on this side, in one command, before its checker's last walk and before its push.
//   node scripts/overseer/round.mjs <round file> --at <folder>     puts the tree in a folder
//   node scripts/overseer/prove.mjs <folder> [--no-build]          runs every check on it, and says yes or NO to each
//
// The folder holds one commit on top of main. Nothing is pushed, and nothing but `.next` and the logs is written.
// The light checks run together, then the tests, then the website's build: at once they would fight for the memory.
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [where, flag] = process.argv.slice(2);
if (!where || (flag && flag !== "--no-build")) {
  console.error("node scripts/overseer/prove.mjs <folder> [--no-build]");
  process.exit(2);
}
const at = path.resolve(where);
const git = (...args) => execFileSync("git", args, { cwd: at, encoding: "utf8", maxBuffer: 1 << 30 }).trim();

const home = path.dirname(execFileSync("git", ["rev-parse", "--path-format=absolute", "--git-common-dir"], { cwd: at, encoding: "utf8" }).trim());
if (at === home) stop("Not in the repository itself: put the tree in a folder of its own with round.mjs --at");
if (git("status", "--porcelain")) stop("The folder holds something that is not in its commit");
const main = git("rev-parse", "origin/main");
if (git("rev-parse", "HEAD^") !== main) stop(`Its commit does not stand on main as it is now (${main.slice(0, 12)})`);
console.log(`tree   ${git("rev-parse", "HEAD^{tree}")}, on main ${main.slice(0, 12)}`);

if (!fs.existsSync(path.join(at, "node_modules"))) execFileSync("cp", ["-al", path.join(home, "node_modules"), path.join(at, "node_modules")]);
const logs = path.join(home, "node_modules/.cache/overseer/prove", path.basename(at));
fs.rmSync(logs, { recursive: true, force: true });
fs.mkdirSync(logs, { recursive: true });

function stop(why) {
  console.error(why);
  process.exit(1);
}

let wrong = 0;
function say(name, ok, seconds, what) {
  if (!ok) wrong++;
  console.log(`${ok ? "yes" : "NO "}  ${name.padEnd(16)} ${String(seconds).padStart(4)}s  ${what}`);
}

/** One check: its words go into a log of its own, and `tell` makes one line of them. */
function check(name, command, args, tell, env = {}) {
  const log = path.join(logs, `${name.replaceAll(" ", "-")}.txt`);
  const began = Date.now();
  return new Promise((done) => {
    const out = fs.openSync(log, "w");
    const child = spawn(command, args, { cwd: at, stdio: ["ignore", out, out], env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1", ...env } });
    child.on("close", (code) => {
      fs.closeSync(out);
      const text = fs.readFileSync(log, "utf8").replace(/\u001b\[[0-9;]*m/g, "");
      say(name, code === 0, Math.round((Date.now() - began) / 1000), `${tell(text) || `exit ${code}`}${code === 0 ? "" : `\n     ${log}`}`);
      done();
    });
  });
}
const first = (text, how) => text.match(how)?.[0].replace(/\s+/g, " ").trim();
const last = (text) => text.trim().split("\n").at(-1)?.slice(0, 200);

async function hidden() {
  const began = Date.now();
  const { privatePlaces } = await import(pathToFileURL(path.join(at, "scripts/private-check.mjs")));
  const found = privatePlaces(git("diff", "--unified=0", main, "HEAD"), git("log", "-1", "--format=%B"));
  say("private", !found.length, Math.round((Date.now() - began) / 1000), found.length ? `${found.length} places: ${JSON.stringify(found[0]).slice(0, 200)}` : "nothing found");
}

const changed = git("diff", "--name-only", "--diff-filter=d", main, "HEAD").split("\n").filter(Boolean);
const code = changed.filter((f) => /\.(ts|tsx|mjs|js)$/.test(f) && !f.startsWith("docs/"));
const sql = changed.filter((f) => f.startsWith("supabase/migrations/"));
if (sql.length) console.log(`SQL RUNS ON PRODUCTION BY ITSELF, and each wants his own typed yes:\n  ${sql.join("\n  ")}`);

await hidden();
await Promise.all([
  // A fresh folder has no `next-env.d.ts`, and without it every picture that is imported is an error.
  check("types", "sh", ["-c", "npx next typegen && npm run -s typecheck"], (t) => (t.includes("error TS") ? `${t.match(/error TS/g).length} errors: ${first(t, /^.*error TS.*$/m)}` : "0 errors")),
  code.length ? check("lint", "npx", ["eslint", ...code], (t) => first(t, /\d+ problems? \(.*\)/) ?? `${code.length} files, nothing`) : null,
  check("apps", "node", ["scripts/apps-compat.mjs", "--web", "HEAD"], last),
  check("page dates", "node", ["scripts/page-dates.mjs", "--check"], (t) => first(t, /^page dates: .*$/m)),
]);
await check("tests", "npx", ["vitest", "run"], (t) => [first(t, /^\s*Tests .*$/m), ...(t.match(/^\s*FAIL .*$/gm) ?? []).slice(0, 5)].join("\n     "));
if (!flag) {
  // The website is built against an address where nobody answers: no key is needed, and nobody's data is asked for.
  const nobody = { NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:3199", NEXT_PUBLIC_SUPABASE_ANON_KEY: "stand-in", NEXT_PUBLIC_SHOP_ENABLED: "true" };
  await check("website's build", "npm", ["run", "-s", "build"], (t) => first(t, /Generating static pages.*\(\d+\/\d+\).*$/m) ?? last(t), nobody);
}
console.log(wrong ? `\nNOT PROVED: ${wrong} of the checks say NO` : "\nEvery check says yes");
process.exit(wrong ? 1 : 0);
