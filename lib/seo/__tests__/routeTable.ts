// The website's addresses, read from the app's own folders, for the tests that hold links and the sitemap to them:
// every page.tsx and route.ts under app/, route groups "(x)" and slots "@x" left out of the address, "[x]" one segment,
// "[...x]" one or more, "[[...x]]" none or more; and every file public/ serves.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const ROOT = join(__dirname, "..", "..", "..");

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (name === "node_modules" || name.startsWith("_") || name.startsWith(".")) continue;
      walk(p, out);
    } else out.push(p);
  }
  return out;
}

/** A pattern for each page and route of the app. */
export function routePatterns(): RegExp[] {
  const app = join(ROOT, "app");
  const patterns: RegExp[] = [];
  for (const file of walk(app)) {
    if (!/[\\/](page|route)\.(tsx|ts|js|jsx|mdx)$/.test(file)) continue;
    const parts = relative(app, file).split(sep).slice(0, -1);
    let source = "";
    let optionalRest = false;
    for (const part of parts) {
      if (/^\(.*\)$/.test(part) || part.startsWith("@")) continue;
      if (/^\[\[\.\.\..+\]\]$/.test(part)) { optionalRest = true; continue; }
      if (/^\[\.\.\..+\]$/.test(part)) { source += "/.+"; continue; }
      if (/^\[.+\]$/.test(part)) { source += "/[^/]+"; continue; }
      source += "/" + part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }
    patterns.push(new RegExp(`^${source}${optionalRest ? "(?:/.+)?" : ""}/?$`));
    if (source === "" ) patterns.push(/^\/$/);
  }
  return patterns;
}

/** Every file public/ serves, by its address. */
export function publicFiles(): Set<string> {
  const pub = join(ROOT, "public");
  return new Set(walk(pub).map((f) => "/" + relative(pub, f).split(sep).join("/")));
}

/** The exact addresses next.config.ts redirects (no parameters), with where each goes. */
export function exactRedirects(): Map<string, string> {
  const text = readFileSync(join(ROOT, "next.config.ts"), "utf8");
  const out = new Map<string, string>();
  for (const m of text.matchAll(/source:\s*"([^"]+)",\s*destination:\s*"([^"]+)"/g)) {
    if (!/[:*(]/.test(m[1])) out.set(m[1], m[2]);
  }
  return out;
}

/** Whether an address (no query, no hash) is a page, a route or a file of the website. */
export function isAddress(path: string, patterns = routePatterns(), files = publicFiles()): boolean {
  return files.has(path) || patterns.some((r) => r.test(path));
}
