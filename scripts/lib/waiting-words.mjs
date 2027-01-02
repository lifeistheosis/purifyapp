// The parts of lib/i18n/messages/en.json that may be missing in the other languages for now: the files' names in
// lib/i18n/waiting/ (its README.md says what it is for).
import fs from "node:fs";
import path from "node:path";

export function waitingParts(root = process.cwd()) {
  const dir = path.join(root, "lib", "i18n", "waiting");
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((name) => name !== "README.md").sort();
}

/**
 * Whether words read on a page are a line of the app's own that waits for its other languages. Such a line is English on
 * every page that shows it, in a test build alone, and it is on its way: no slip of the page's. `words` may be the first
 * sixty letters of the line, as the walks read them (scripts/rtl-walk.mjs, englishOutOfPlace).
 */
export function waitingLine(root = process.cwd()) {
  const parts = waitingParts(root);
  const en = parts.length ? JSON.parse(fs.readFileSync(path.join(root, "lib", "i18n", "messages", "en.json"), "utf8")) : {};
  const lines = Object.entries(en)
    .filter(([key]) => parts.some((part) => key.startsWith(`${part}.`)))
    .map(([, line]) => line.replace(/\s+/g, " ").trim());
  return (words) =>
    lines.some((line) => {
      // The app fills {gaps}: such a line is known by what stands before its first.
      const gap = line.indexOf("{");
      if (gap >= 0) return gap >= 12 && words.startsWith(line.slice(0, Math.min(gap, words.length)).trim());
      return words.length >= 60 ? line.startsWith(words.trim()) : words === line;
    });
}
