// named.mjs [--list <letter>] [--dump <file.json>] : every rule of the stylesheets that names a look, in groups by what it was for, with its line as the file stands now. So the builder takes
// each one out knowing what it did, and nothing he asked for in one look is lost. --list prints a group's rules whole, each with the note that stands over it. APP_TREE reads another tree.
// A rule stands in the first group it fits. What fits none is the last group, and is read one by one.
import fs from "node:fs"; import path from "node:path"; const ROOT = process.env.APP_TREE ?? new URL("../../../../../", import.meta.url).pathname;
const FILES = ["app/globals.css", ...fs.globSync("{app,components}/**/*.css", { cwd: ROOT }).filter((f) => f !== "app/globals.css" && !/system-(looks|pieces)|admin-theme|app\/(looks|pieces)\.css/.test(f))];
const NAMES = /data-look(?!="(line|card)")|data-reading-mode|data-palette=|data-swatch=/;
/** The stylesheet as rules: the selector, the body, the line it begins on and the comment that stands before it. */
export function rules(css) { const out = []; let i = 0, line = 1, note = ""; const stack = []; let head = "", at = 1;
  while (i < css.length) { const c = css[i]; if (c === "/" && css[i + 1] === "*") { const e = css.indexOf("*/", i + 2); const t = css.slice(i, e + 2); note = t; line += t.split("\n").length - 1; i = e + 2; continue; }
    if (c === "{") { stack.push({ head: head.trim(), at, note, from: i + 1, leaf: true }); if (stack.length > 1) stack.at(-2).leaf = false; head = ""; note = ""; } else if (c === "}") { const r = stack.pop(); if (r && r.leaf) out.push({ sel: r.head.replace(/\s+/g, " "), body: css.slice(r.from, i).replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ").trim(), line: r.at, note: r.note, in: stack.map((s) => s.head.replace(/\s+/g, " ")) }); head = ""; } else if (c === ";" ) { head = ""; } else { if (!head.trim() && c.trim()) at = line; head += c; }
    if (c === "\n") line++; i++; } return out; }
export function named() { const out = []; for (const f of FILES) for (const r of rules(fs.readFileSync(path.join(ROOT, f), "utf8"))) if (NAMES.test(r.sel) || r.in.some((h) => NAMES.test(h))) out.push({ file: f, ...r }); return out; }
const S = (re) => (r) => re.test(r.sel), B = (re) => (r) => re.test(r.body); const own = /^(html(\[data-(look|reading-mode)="[a-z0-9]+"\])+(, )?)+$/;
/** The groups, in the order they are asked. stays: not taken out with the rest. */
export const GROUPS = [
  ["A", "A look's own values", (r) => (own.test(r.sel) || /-island$/.test(r.sel)) && /--color-night|--color-paper|--surface-/.test(r.body)],
  ["B", "Shares of the ink, put right look by look", (r) => /text-paper\\?\//.test(r.sel) && !/placeholder/.test(r.sel) && !/group|hover/.test(r.body)],
  ["C", "A field's example words", S(/placeholder/)],
  ["D", "The calendar: a day, its feast and its fast (waits for the calendar's own drawing)", (r) => /lit-surface|fast-|menaion|rubric|cal-|calendar/.test(r.sel) || (/--fast-|--lit-|--ink-rubric/.test(r.body) && !/--lit:/.test(r.body))],
  ["E", "A card's ground, edge and shadow", S(/\.lm-|\.theology-tray|\.tile-|\.lm-violet/)],
  ["F", "A look's small page (Settings, Plus, a palette earned)", S(/\.set-mode|\.mp-|data-palette|data-swatch/)],
  ["G", "The mark under a chapter's name, and the Linen's stitch under the top bar", S(/page-open-rule|linen"\] \.tab-topbar/)],
  ["I", "The prayer's own screen", S(/\.tp-|\.prayer-|data-prayer|prayer-screen|\.pray-|\.immersive|\.ip-|\.ps-/)],
  ["H", "The picture at the foot, and the empty room it needs", (r) => /body::(before|after)|safe-pb|data-foot|data-no-room/.test(r.sel) || /--foot-|--room\b/.test(r.body)],
  ["J", "The words that are sung", S(/sung|lyric|\.np-|now-playing|\.words-view|\.chant-/)],
  ["K", "STAYS: a reader's highlights, the color of a member's name, what a field of the phone itself is drawn in", (r) => /--hl-|highlight|ghost|--name|name-c|data-name/.test(r.sel + r.body) || /color-scheme/.test(r.body)],
  ["L", "A glow, a shadow or a halo drawn for paper, or taken away on it", B(/box-shadow|text-shadow|drop-shadow|--tw-shadow|--glow|filter:/)],
  ["M", "A ground of its own", B(/background/)],
  ["N", "A word's or a mark's own color", B(/(^|; ?)(color|fill|stroke|--tw-text|text-decoration)[a-z-]*:/)],
  ["O", "The rest: an edge, a size, an opacity", () => true],
];
export const groupOf = (r) => GROUPS.find(([, , is]) => is(r))[0];
if (process.argv[1]?.endsWith("named.mjs")) {
  const all = named(); const [, , flag, arg] = process.argv; if (flag === "--dump") fs.writeFileSync(arg, JSON.stringify(all.map((r) => ({ group: groupOf(r), ...r })), null, 1));
  const by = Object.groupBy(all, groupOf); const short = (f) => f.replace(/^.*\//, "");
  if (flag === "--list") for (const r of by[arg] ?? []) console.log(`${r.file}:${r.line}  ${r.in.join(" ")} ${r.sel} { ${r.body} }${r.note ? `\n    ${r.note.replace(/\s+/g, " ").slice(0, 400)}` : ""}`);
  else { for (const [k, name] of GROUPS) { const l = by[k] ?? []; const at = {}; for (const r of l) (at[short(r.file)] ??= []).push(r.line); console.log(`${k}  ${String(l.length).padStart(3)}  ${name}\n        ${Object.entries(at).map(([f, n]) => `${f} ${n.length > 14 ? `${n.slice(0, 7).join(" ")} ... ${n.slice(-5).join(" ")}` : n.join(" ")}`).join("; ")}`); } console.log(`${all.length} rules name a look, in ${new Set(all.map((r) => r.file)).size} files`); }
}
