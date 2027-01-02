// What a file still colors by hand: a share of a color ("text-paper/60", a color-mix of one) and a color of its own (a
// hex, an rgb). The one design has eleven names for every look (docs/plans/update-notes/system/system.md), and a page
// says one of them. What was there before the design is counted in lib/looks/by-hand.json, file by file, and a count only
// falls: lib/looks/__tests__/byHand.test.ts.
//
//   node scripts/by-hand.mjs            what is left, the most first
//   node scripts/by-hand.mjs --write    writes the list again, where a count has fallen
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const NAMES = "paper|night-soft|night-deep|night|gold-soft|gold-pale|gold|crimson-soft|crimson|premium(?:-ink|-soft|-bright)?|emerald-\\d+|rose-\\d+|red-\\d+|white|black|ink|quiet|page|card|fill|line|accent|on|red|green";
/** A share of a color in a class: bg-paper/10, hover:text-ink/[0.6]. */
const SHARE_CLASS = new RegExp(`(?<![\\w/.-])(?:bg|text|border|ring|from|via|to|fill|stroke|divide|outline|decoration|placeholder|shadow|accent|caret)(?:-[trblsexy])?-(?:${NAMES})/(?:\\d|\\[)`, "g");
/** And in a rule: color-mix(in srgb, var(--color-paper) 12%, transparent). */
const SHARE_RULE = /color-mix\(in srgb, var\(--[\w-]+\) [\d.]+%/g;
const COLOR = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b(?![\w-])|\brgba?\(\s*\d/gi;

/** Places with colors of their own, by name: the owner's panel, the looks themselves, the emails, pictures drawn to be sent. */
const APART = [/^components\/admin\//, /^app\/\(admin\)\//, /^app\/admin\//, /^app\/looks\.css$/, /^components\/email\//, /opengraph-image|twitter-image|icon\.tsx$/];

function walk(root, dir, out) {
  for (const name of readdirSync(path.join(root, dir))) {
    if (name === "node_modules" || name === "__tests__" || name.startsWith(".")) continue;
    const file = `${dir}/${name}`;
    if (statSync(path.join(root, file)).isDirectory()) walk(root, file, out);
    else if (/\.(tsx|css)$/.test(name) && !APART.some((a) => a.test(file))) out.push(file);
  }
  return out;
}

/** A comment is not a color, and neither is black in a mask or a shadow: it says how much of a picture is seen, in every look. */
const bare = (src) =>
  src
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/(^|[^:"'])\/\/[^\n]*/g, "$1")
    .replace(/\brgba?\(\s*0[\s,]+0[\s,]+0\b[^)]*\)|#000(?:000)?\b/gi, " ");

/** Every file that colors by hand: how many shares, and how many colors of its own. */
export function byHand(root = process.cwd()) {
  const out = {};
  for (const file of [...walk(root, "app", []), ...walk(root, "components", [])].sort()) {
    const src = bare(readFileSync(path.join(root, file), "utf8"));
    const shares = (src.match(SHARE_CLASS)?.length ?? 0) + (src.match(SHARE_RULE)?.length ?? 0);
    const colors = src.match(COLOR)?.length ?? 0;
    if (shares || colors) out[file] = [shares, colors];
  }
  return out;
}
