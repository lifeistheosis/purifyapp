/* One version, made ready for its pictures. WORK is a folder outside the repository with a git worktree of each version in it (v20, v21).
     node run.mjs phone $WORK/v20 $WORK/v21      builds the app's export of each, one after the other: the phone's pictures come from these files
     node run.mjs pc $WORK/v20 4020              opens that version's website on this machine, for the computer's pictures (v21 on 4021)
   The site's PUBLIC address and anon key are read from purifyapp.net's own scripts into the command's environment alone. The key's role is
   checked to be anon. Neither is printed or saved. */
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";

const SITE = "https://purifyapp.net";
async function publicEnv() {
  const page = await (await fetch(SITE)).text(); let key = null, address = null;
  for (const src of new Set([...page.matchAll(/\/_next\/static\/[^"'\\ ]+\.js[^"'\\ ]*/g)].map((m) => m[0]))) {
    const js = await (await fetch(SITE + src)).text(); address ??= js.match(/https:\/\/[a-z0-9]{20}\.supabase\.co/)?.[0] ?? null;
    for (const [jwt] of js.matchAll(/eyJ[\w-]+\.eyJ[\w-]+\.[\w-]+/g)) { const role = JSON.parse(Buffer.from(jwt.split(".")[1], "base64url").toString()).role; if (role !== "anon") throw new Error(`a key of role ${role} is in the site's scripts: stop and tell him`); key = jwt; }
    if (key && address) break;
  }
  if (!key || !address) throw new Error("the public address or key was not found"); console.log("public address and anon key read; role checked: anon");
  return { ...process.env, NEXT_PUBLIC_SUPABASE_URL: address, NEXT_PUBLIC_SUPABASE_ANON_KEY: key, NEXT_PUBLIC_SHOP_ENABLED: "1", NEXT_PUBLIC_COMMUNITY_ENABLED: "1", NEXT_PUBLIC_CAMPAIGNS_ENABLED: "1", NEXT_TELEMETRY_DISABLED: "1" };
}

const [what, ...more] = process.argv.slice(2), env = await publicEnv();
if (what === "phone") for (const dir of more) { const at = Date.now(), log = fs.openSync(`${dir}.log`, "w"), run = spawnSync("npm", ["run", "build:android"], { cwd: dir, stdio: ["ignore", log, log], env }); console.log(dir, "exit", run.status, `${Math.round((Date.now() - at) / 1000)}s, its log beside it`); }
else if (what === "pc") { const [dir, port] = more, run = spawn("node_modules/.bin/next", ["dev", "-p", port], { cwd: dir, stdio: "inherit", env }); for (const s of ["SIGTERM", "SIGINT"]) process.on(s, () => run.kill(s)); run.on("exit", (c) => process.exit(c ?? 0)); }
else throw new Error("say phone or pc first");
