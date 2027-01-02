// Runs the unit tests that a change can reach. The push guard (scripts/push-guard.mjs) starts it in a process of its own:
//
//   node scripts/lib/related-tests.mjs <asked.json>      asked: { root, reach: [files, ...] }
//
// A test reaches a file when it is that file or imports it, however far down (`vitest related`). It runs when it reaches a
// file of EVERY list in `reach`. One list is a first try: what this push changes. Two are a second try: what this push
// changes, and what has changed here since every check passed. A test that reaches only one of them stands as it stood.
//
// Beside `vitest related` it also takes a list as long as it is, in one run: the guard used to cut a long one into several,
// and each of them read every test's imports anew.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

// What vitest's own command says before it begins (its prepareVitest). Without it a tool on the way calls this a developer's
// machine ("development"), and a test that asks where a buyer is sent back to was red here alone.
process.env.TEST = "true";
process.env.VITEST = "true";
process.env.NODE_ENV ??= "test";

const { root, reach } = JSON.parse(readFileSync(process.argv[2], "utf8"));
const { createVitest } = await import(pathToFileURL(createRequire(path.join(root, "package.json")).resolve("vitest/node")).href);
const vitest = await createVitest("test", { root, run: true, watch: false, passWithNoTests: true });

const started = Date.now();
let chosen = null;
for (const files of reach) {
  vitest.config.related = files.map((f) => path.resolve(root, f));
  const specs = files.length ? (await vitest.getRelevantTestSpecifications()).map((s) => s.moduleId) : [];
  const here = new Set(specs);
  chosen = chosen ? chosen.filter((f) => here.has(f)) : specs;
}
vitest.config.related = undefined;
const names = [...new Set(chosen ?? [])].map((f) => path.relative(root, f).replace(/\\/g, "/")).sort();
console.log(`${names.length} test file${names.length === 1 ? "" : "s"} chosen in ${Math.round((Date.now() - started) / 1000)}s`);

if (names.length) {
  const { testModules, unhandledErrors } = await vitest.start(names);
  const ran = new Set(testModules.map((m) => path.relative(root, m.moduleId).replace(/\\/g, "/")));
  const missed = names.filter((n) => !ran.has(n));
  if (missed.length) console.log(`chosen and not run: ${missed.join(", ")}`);
  if (missed.length || unhandledErrors.length || testModules.some((m) => !m.ok())) process.exitCode = 1;
}
await vitest.close();
