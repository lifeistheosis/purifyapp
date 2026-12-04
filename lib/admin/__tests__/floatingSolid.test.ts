// Every layer over the admin's page is solid (the owner's word, 2026-12-04, on
// his phone: "the bottom and the notifications is see through fix those 2",
// then of the Calendar's task dialog, "another thing see through").
//
// The SSM board's glass (his word of 2026-12-02) is for what stands over the
// faded light behind the panel: a card, a well, the desktop rail. A layer that
// lies over the page itself (the phone's bottom bar, a sheet, a dialog, a menu,
// a list of results, a hover card, a label over a chart, a sticky footer over a
// form) let the words under it read through. So such a layer stands on
// --adm-bar (the phone's bottom bar) or --adm-sheet (everything that opens),
// opaque in both themes, and never on a glass token. A scrim (--adm-scrim) is
// meant to show the page dimmed, and is not a ground.
//
// Read here: every element tag in the admin's code (components/admin,
// app/admin) that is fixed, sticky or absolute, or is a dialog, menu, listbox
// or tooltip, and the ground its style or its class gives it. A positioned
// wrapper with no ground of its own is held by its first child, the card it
// places. And the stylesheet's own grounds for menus, lists and the select's
// menu. A layer that may stay glass is named in BESIDE with its reason.

import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "..", "..", "..");
const DIRS = ["components/admin", "app/admin"];

/** The glass grounds: translucent by design, for what stands over the faded light. */
const GLASS = ["--adm-panel", "--adm-panel-2", "--adm-rail", "--adm-control", "--adm-rail-foot", "--adm-pop"];

/** The two grounds for a layer over the page. */
const SOLID = ["--adm-bar", "--adm-sheet"];

/** Glass that floats but lies over nothing but the faded light, by name and reason. */
const BESIDE: { file: string; marker: string; why: string }[] = [
  {
    file: "components/admin/AdminShell.tsx",
    marker: "w-[var(--adm-rail-w)]",
    why: "the desktop rail stands beside the page, never over it: under it is only the faded light its glass is for",
  },
  {
    file: "components/admin/TabSearch.tsx",
    marker: "absolute right-2.5 top-1/2 hidden",
    why: "the shortcut's key cap (a computer only) sits inside the search field, over nothing but the field's own ground",
  },
];

/** The element names a JSX tag here can have; anything else after a "<" is a type or a comparison. */
const ELEMENTS = new Set(
  "a article aside button circle dd details dialog div dl dt figcaption figure footer form g h1 h2 h3 h4 header img input label li main nav ol p path rect section select span summary svg table tbody td text textarea th thead tr ul".split(
    " ",
  ),
);

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === "__tests__") continue;
    const file = path.join(dir, name);
    if (statSync(file).isDirectory()) walk(file, out);
    else if (name.endsWith(".tsx")) out.push(file);
  }
  return out;
}

/** Where a JSX tag that opens at `from` ends: its ">" outside any string, brace or comment. */
function tagEnd(s: string, from: number): number {
  let depth = 0;
  let quote: string | null = null;
  for (let k = from; k < s.length; k += 1) {
    const c = s[k];
    if (quote) {
      if (c === "\\") k += 1;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === "/" && s[k + 1] === "/") {
      k = s.indexOf("\n", k);
      if (k < 0) return -1;
      continue;
    }
    if (c === "/" && s[k + 1] === "*") {
      k = s.indexOf("*/", k + 2) + 1;
      if (k < 1) return -1;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") quote = c;
    else if (c === "{") depth += 1;
    else if (c === "}") depth -= 1;
    else if (c === ">" && depth === 0) return k;
  }
  return -1;
}

type Tag = { name: string; text: string; at: number; end: number; line: number };

function tags(s: string): Tag[] {
  const out: Tag[] = [];
  for (const m of s.matchAll(/<([a-z][a-zA-Z0-9]*)\b/g)) {
    if (!ELEMENTS.has(m[1])) continue;
    const at = m.index ?? 0;
    const end = tagEnd(s, at + 1);
    if (end < 0) continue;
    out.push({ name: m[1], text: s.slice(at, end + 1), at, end, line: s.slice(0, at).split("\n").length });
  }
  return out;
}

/** The tag with its comments taken out, so a comment's words are not read as a class. */
const bare = (t: string) => t.replace(/\{?\/\*[\s\S]*?\*\/\}?/g, " ").replace(/\/\/[^\n]*/g, " ");

const POSITIONED = /(?:^|[\s"'`:])(?:absolute|fixed|sticky)(?=[\s"'`]|$)|position:\s*["'](?:absolute|fixed|sticky)["']/;
const ROLE = /role="(dialog|menu|listbox|tooltip)"/;

/** The grounds a tag's style or class gives it. */
function grounds(t: string): string[] {
  const out = new Set<string>();
  for (const m of t.matchAll(/background(?:Color)?:\s*["'`][^"'`]*?var\((--[a-z0-9-]+)\)/g)) out.add(m[1]);
  for (const m of t.matchAll(/bg-\[var\((--[a-z0-9-]+)\)\]/g)) out.add(m[1]);
  return [...out];
}

type Layer = { where: string; ground: string; how: string };

function layers(): Layer[] {
  const out: Layer[] = [];
  for (const dir of DIRS) {
    for (const file of walk(path.join(ROOT, dir))) {
      const rel = path.relative(ROOT, file);
      const src = readFileSync(file, "utf8");
      const all = tags(src);
      all.forEach((tag, i) => {
        const t = bare(tag.text);
        const role = ROLE.exec(t)?.[1];
        if (!POSITIONED.test(t) && !role) return;
        if (BESIDE.some((b) => b.file === rel && t.includes(b.marker))) return;
        const own = grounds(t);
        const how = role ? `a ${role}` : "a positioned layer";
        if (own.length) {
          for (const g of own) out.push({ where: `${rel}:${tag.line} <${tag.name}>`, ground: g, how });
          return;
        }
        // No ground of its own: a click-away (self-closing) paints nothing; a
        // wrapper is held by the card it places, its first child.
        if (tag.text.endsWith("/>")) return;
        const child = all[i + 1];
        if (!child || src.slice(tag.end + 1, child.at).includes("</")) return;
        for (const g of grounds(bare(child.text))) {
          out.push({ where: `${rel}:${child.line} <${child.name}>`, ground: g, how: `the card inside ${how} (line ${tag.line})` });
        }
      });
    }
  }
  return out;
}

const CSS = readFileSync(path.join(ROOT, "app", "admin", "admin-theme.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

function rule(selector: string): string {
  const at = CSS.indexOf(selector);
  if (at === -1) throw new Error(`selector not found in admin-theme.css: ${selector}`);
  const open = CSS.indexOf("{", at);
  return CSS.slice(open + 1, CSS.indexOf("}", open));
}

describe("layers over the admin's page are solid (his word, 2026-12-04)", () => {
  it("finds the layers it is about", () => {
    // The reader is only worth trusting if it sees what he saw: the phone's
    // bottom bar, the bell's Activity panel and the shared dialog.
    const found = layers().map((l) => l.where);
    const seen = (file: string, name: string) => found.some((w) => w.startsWith(file) && w.endsWith(`<${name}>`));
    expect(seen("components/admin/AdminMobileNav.tsx", "nav"), "the phone's bottom bar").toBe(true);
    expect(seen("components/admin/ActivityFeed.tsx", "div"), "the bell's Activity panel").toBe(true);
    expect(seen("components/admin/primitives.tsx", "div"), "the Modal's panel").toBe(true);
  });

  it("puts no layer over the page on glass", () => {
    const glass = layers()
      .filter((l) => GLASS.includes(l.ground))
      .map((l) => `${l.where}: ${l.how} on ${l.ground}`);
    expect(glass, "stand it on --adm-sheet (or the phone's bottom bar on --adm-bar)").toEqual([]);
  });

  it("gives the two grounds an opaque colour in both themes", () => {
    const dark = rule(".adm {");
    const light = rule(':root[data-adm-theme="light"] .adm {');
    for (const [theme, body] of [
      ["dark", dark],
      ["light", light],
    ] as const) {
      for (const token of SOLID) {
        const raw = new RegExp(`${token}:\\s*([^;]+);`).exec(body)?.[1]?.trim();
        expect(raw, `${theme}: ${token} is not set`).toBeTruthy();
        expect(raw, `${theme}: ${token} is ${raw}, which is not an opaque #rrggbb`).toMatch(/^#[0-9a-f]{6}$/i);
      }
    }
  });

  it("opens a menu, a list of results and the select's menu on the sheet, with no blur", () => {
    const pop = rule('.adm :is([role="menu"], [role="listbox"]),');
    expect(pop).toMatch(/background:\s*var\(--adm-sheet\)\s*!important;/);
    expect(pop).not.toMatch(/backdrop-filter/);
    expect(rule(".adm-select-menu {")).toMatch(/background:\s*var\(--adm-sheet\);/);
  });
});
