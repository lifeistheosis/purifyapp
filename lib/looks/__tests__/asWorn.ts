import { readFileSync } from "node:fs";

import roles from "../roles.json";

/**
 * app/globals.css as a browser reads it: with each look's colors said in the
 * app's older names (--color-night, --color-paper), so that a test can do its
 * sums on them. The names are set in app/pieces.css and stand on the roles of
 * lib/looks/roles.json; here each is followed to its value.
 */
type Role = keyof (typeof roles)["default"];
const PALETTES = ["black", "candlelight", "monastery", "councils", "cappadocian", "parchment"];
const bare = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");
const pieces = bare(readFileSync("app/pieces.css", "utf8"));

/** Which role each older name stands on, from the one rule that says so. */
const STANDS = [...(/:where\(:root, \.dark-island, \.theme-island, \[data-tile\]\) \{([^}]*)\}/.exec(pieces)?.[1] ?? "").matchAll(/(--[a-z0-9-]+): var\(--([a-z]+)\);/g)].map((m) => [m[1], m[2] as Role] as const);
if (STANDS.length < 20) throw new Error("app/pieces.css no longer says what the older names stand on");

/** One look's colors by the older names. */
export const worn = (look: string): Record<string, string> => {
  const own = roles[look as keyof typeof roles];
  if (!own) throw new Error(`no look ${look} in lib/looks/roles.json`);
  return Object.fromEntries(STANDS.map(([name, role]) => [name, own[role]]));
};

const lines = (look: string) => Object.entries(worn(look)).map(([name, value]) => `\n ${name}: ${value};`).join("");

/** The stylesheet with every look's colors, by the older names, at the head of that look's own block. */
export function asWorn(): string {
  const dark = worn("default");
  let css = readFileSync("app/globals.css", "utf8").replace(/\r\n/g, "\n").replace(/@theme \{[\s\S]*?\n\}/, (theme) => theme.replace(/^( --color-[a-z0-9-]+): [^;]+;/gm, (line, name: string) => (dark[name.trim()] ? `${name}: ${dark[name.trim()]};` : line)));
  const give = (selector: string, look: string) => {
    const at = css.startsWith(`${selector} {`) ? 0 : css.indexOf(`\n${selector} {`);
    if (at < 0) css += `\n${selector} {${lines(look)}\n}\n`;
    else {
      const open = css.indexOf("{", at) + 1;
      css = css.slice(0, open) + lines(look) + css.slice(open);
    }
  };
  for (const id of Object.keys(roles)) if (id !== "default") give(`html[${PALETTES.includes(id) ? "data-reading-mode" : "data-look"}="${id}"]`, id);
  give('html[data-reading-mode="parchment"] .dark-island,\n.theme-island', "default");
  return css;
}

/**
 * The color a word is really drawn in, for a share of the ink its class writes (app/pieces.css, the two voices): 76 and
 * more is the ink, 40 to 75 the quiet. A sum done on the share itself would pass on a color no reader sees.
 */
export function word(look: string, share: number): [number, number, number] {
  const own = roles[look as keyof typeof roles];
  if (!own || share < 40) throw new Error(`${look} at ${share}: no look, or a mark and no word`);
  const hex = share > 75 ? own.ink : own.quiet;
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
}
