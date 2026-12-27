#!/usr/bin/env node
// Tries a tree of Purify on this machine alone, with made-up people: a throwaway Postgres with every migration of the
// tree, stand-ins for Supabase, RevenueCat and the mail (bench.mjs), and the website, run from the tree's own source.
//
//   node docs/plans/v2.1/desktop/gift/check/run.mjs <the tree> <trial ...> [--built]
//
//   A trial is a file beside this one, such as pro-beside-plus, or a part of one: new-reader:steps. It ends with "n pass, n fail", and with 1 if any failed.
//   --built   serves the tree's finished build instead (made with NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321).
//   A bench already up: BENCH_PORT=55321 SITE_PORT=3223 before the command. The tree needs its node_modules.
//   It wants a cloud chat's machine: root, and Postgres 16. No key of ours is read.
import { spawn, spawnSync } from "node:child_process";
import { createECDH } from "node:crypto";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";

const HERE = import.meta.dirname;
const args = process.argv.slice(2); const built = args.includes("--built"); const [tree, ...trials] = args.filter((a) => !a.startsWith("--"));
if (!tree || !trials.length) { console.log("node run.mjs <the tree> <trial ...> [--built]"); process.exit(2); }
const TREE = path.resolve(tree); const BENCH = Number(process.env.BENCH_PORT ?? 54321); const PORT = Number(process.env.SITE_PORT ?? 3123);
const free = (p) => new Promise((done) => net.connect(p, "127.0.0.1").on("connect", function () { this.destroy(); done(false); }).on("error", () => done(true)));
for (const p of [BENCH, BENCH + 1, BENCH + 78, BENCH + 79, PORT]) if (!(await free(p))) { console.log(`something already listens at ${p}: put BENCH_PORT=55321 SITE_PORT=3223 before the command`); process.exit(2); }

const mine = []; const stop = () => { for (const c of mine.splice(0)) try { process.kill(-c.pid, "SIGTERM"); } catch { /* gone */ } };
process.on("exit", stop); for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => process.exit(1));
const logs = fs.mkdtempSync(path.join(process.env.TMPDIR ?? "/tmp", "gift-check-"));
const start = (name, cmd, argv, env, cwd = TREE) => { const out = fs.openSync(path.join(logs, `${name}.txt`), "a"); const c = spawn(cmd, argv, { cwd, env, stdio: ["ignore", out, out], detached: true }); mine.push(c); return c; };
const { HTTPS_PROXY, HTTP_PROXY, https_proxy, http_proxy, ...clean } = process.env; void [HTTPS_PROXY, HTTP_PROXY, https_proxy, http_proxy];
const env = { ...clean, BENCH_PORT: String(BENCH), NODE_OPTIONS: "", NEXT_TELEMETRY_DISABLED: "1" };
// The website's keys to ring a browser with, made for this run alone, so that the owner's made-up phone can be rung and read (lib.mjs phone()).
const keys = createECDH("prime256v1"); keys.generateKeys(); const VAPID = { VAPID_PUBLIC_KEY: keys.getPublicKey("base64url"), VAPID_PRIVATE_KEY: Buffer.from(keys.getPrivateKey("hex").padStart(64, "0"), "hex").toString("base64url"), VAPID_SUBJECT: "mailto:owner@example.com" };
start("bench", process.execPath, [path.join(HERE, "bench.mjs"), TREE], env);
start("site", process.execPath, ["node_modules/next/dist/bin/next", built ? "start" : "dev", "-p", String(PORT)], {
  ...env, NODE_OPTIONS: `--import ${path.join(HERE, "preload.mjs")}`,
  NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${BENCH}`, NEXT_PUBLIC_SUPABASE_ANON_KEY: "dummy", SUPABASE_SERVICE_ROLE_KEY: "rehearsal", NEXT_PUBLIC_SITE_URL: "https://purifyapp.net",
  ADMIN_EMAILS: "owner@example.com,second@example.com", REVENUECAT_WEBHOOK_SECRET: "rehearsal", REVENUECAT_V1_SECRET_KEY: "dummy", REVENUECAT_V2_SECRET_KEY: "dummy", REVENUECAT_PROJECT_ID: "dummy",
  ...VAPID, RESEND_API_KEY: "re_rehearsal", RESEND_BASE_URL: `http://127.0.0.1:${BENCH + 1}`, EMAIL_FROM: "Purify <hello@purifyapp.net>",
});
const git = (...a) => spawnSync("git", ["-C", TREE, ...a], { encoding: "utf8" }).stdout.trim();
console.log(`tree ${git("rev-parse", "HEAD^{tree}")}${git("status", "--porcelain", "-uno") ? ", with changes not committed" : ""}; ${built ? "its build" : "from its source"}; logs in ${logs}`);
const said = (name) => fs.readFileSync(path.join(logs, `${name}.txt`), "utf8");
for (let i = 0; ; i++) { if (/^up$/m.test(said("bench")) && !(await free(PORT))) break; if (i > 90) { console.log(`not up after 90 s:\n${said("bench")}\n${said("site").slice(-2000)}`); process.exit(2); } await new Promise((r) => setTimeout(r, 1000)); }
console.log(said("bench").split("\n").filter((l) => /^(migrations|  missed)/.test(l)).join("\n"));
let bad = 0;
for (const t of trials) { console.log(`\n== ${t}`); const [name, part] = t.split(":"); const r = spawnSync(process.execPath, [path.join(HERE, `${name.replace(/\.mjs$/, "")}.mjs`), ...(part ? [part] : [])], { stdio: "inherit", env: { ...env, TREE, SITE: `http://localhost:${PORT}`, LOGS: logs } }); if (r.status) bad = 1; }
process.exit(bad);
