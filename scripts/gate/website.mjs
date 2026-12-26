// The gate's website: built and served on this machine with what the live one is built with, for the walks that open a
// built website (reader-errors-walk, page-names-walk, search-engine-walk and space-walk, in scripts/). The main web's
// public address and anon key are read into this one command, as the export's are (scripts/lib/main-web-key.mjs), and the
// shop and Community are on.
//
//   node scripts/gate/website.mjs build [--cwd <checkout>]
//   node scripts/gate/website.mjs start [--cwd <checkout>] [--port 3100] [--day 2027-01-01T06:00:00Z]
//
// --day sets the server's clock, so the day an update opens can be walked before it comes. A walk's own reader, who is
// nobody, can open the account's pages (scripts/lib/signed-in-stand-in.mjs).

import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { mainWebKey, REF } from "../lib/main-web-key.mjs";

const argv = process.argv.slice(2);
const flag = (name) => {
  const at = argv.indexOf(name);
  return at >= 0 ? argv.splice(at, 2)[1] : null;
};
const CWD = path.resolve(flag("--cwd") ?? process.cwd());
const PORT = flag("--port") ?? "3100";
const DAY = flag("--day");
const [what] = argv;
if (what !== "build" && what !== "start") throw new Error("say build or start");

const { url, key } = await mainWebKey();
console.log(`The key: the anon role of the main web's project (${REF}), read from its own scripts; not printed, not saved.`);
const env = { ...process.env, NEXT_PUBLIC_SUPABASE_URL: url, NEXT_PUBLIC_SUPABASE_ANON_KEY: key, NEXT_PUBLIC_SHOP_ENABLED: "1", NEXT_PUBLIC_COMMUNITY_ENABLED: "1" };
if (what === "start") {
  env.NODE_OPTIONS = `${env.NODE_OPTIONS ?? ""} --import ${fileURLToPath(new URL("../lib/signed-in-stand-in.mjs", import.meta.url))}`.trim();
  if (DAY) env.WALK_NOW = DAY;
}
const [cmd, args] = what === "build" ? ["npm", ["run", "build"]] : [process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", PORT]];
const child = spawn(cmd, args, { cwd: CWD, env, stdio: "inherit" });
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => child.kill(signal));
child.on("exit", (code) => process.exit(code ?? 1));
