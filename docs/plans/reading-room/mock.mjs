#!/usr/bin/env node
// The Reading Room and its one reader (his note 18). README.md beside this file says what each picture is and why.
// Every one is a real page of the app's own export with only what is proposed put in it (kit.mjs).
//
//   node scripts/gate/export.mjs --allow-dirty, then: node docs/plans/reading-room/mock.mjs [--check] [--only reader,cards]
//
// writes img/<name>.jpg. With --check it holds each drawing to checkMock instead, with pixels, on every palette and look.
// --only takes the beginnings of the names.
import path from "node:path";
import { HERE, browser, hold, shoot } from "./kit.mjs";
import * as reader from "./reader.mjs";

const PARTS = [reader];
const all = (what) => PARTS.flatMap((p) => Object.entries(p[what] ?? {}));
const args = process.argv.slice(2);
const only = args.includes("--only") ? args[args.indexOf("--only") + 1].split(",") : null;
const wanted = (what) => all(what).filter(([name]) => !only || only.some((o) => name.startsWith(o)));
const t0 = Date.now();
if (args.includes("--check")) {
  const said = await Promise.all(wanted("CHECKS").map(async ([name, { make, at }]) => hold(await make(), at, name)));
  if (!said.map((say) => say()).every(Boolean)) process.exitCode = 1;
} else {
  await Promise.all([
    ...wanted("SHOTS").map(async ([name, make]) => { const r = await make(); await shoot(r, name); await r.ctx.close(); console.log(name); }),
    ...wanted("JOINED").map(async ([name, make]) => { await make(path.join(HERE, "img", `${name}.jpg`)); console.log(name); }),
  ]);
}
await browser.close();
console.log(`${Math.round((Date.now() - t0) / 1000)} seconds`);
