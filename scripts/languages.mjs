#!/usr/bin/env node
// Starts the count of how complete each language is (scripts/language-completion.mjs, where it is explained).
//
//   node scripts/languages.mjs            count, say what moved, write the two files
//   node scripts/languages.mjs --dry      count and say, and write nothing
//
// The count asks the app's own TypeScript, which node reads only with the flags given here. They stand here and not in
// package.json, since a push that changes that file makes the guard run every unit test there is.

import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const flags = ["--no-warnings", "--experimental-strip-types", "--import", "./scripts/lib/register-alias.mjs"];
const run = spawnSync(process.execPath, [...flags, "scripts/language-completion.mjs", ...process.argv.slice(2)], { cwd: root, stdio: "inherit" });
process.exit(run.status ?? 1);
