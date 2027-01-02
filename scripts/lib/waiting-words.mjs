// The parts of lib/i18n/messages/en.json that may be missing in the other languages for now: the files' names in
// lib/i18n/waiting/ (its README.md says what it is for).
import fs from "node:fs";
import path from "node:path";

export function waitingParts(root = process.cwd()) {
  const dir = path.join(root, "lib", "i18n", "waiting");
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((name) => name !== "README.md").sort();
}
