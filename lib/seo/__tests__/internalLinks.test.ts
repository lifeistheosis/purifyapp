// Every link the app writes to one of its own pages goes to a page it has, and never through a redirect
// (2026-12-19, his "let's fix these" to Search Console's report on purifyapp.net). A crawl of the website that day
// found one link on every page, the footer's Jesus Prayer, going through a redirect, which Search Console counts among
// its "page with redirect"; and a link to a page that is not there is a "not found" there. This reads every address
// written whole in the code and the data (href="/...", href: "/...", "href": "/...") and holds each to the app's own
// routes and files (./routeTable.ts) and to next.config.ts's redirects. The push guard runs it on every push to main.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

import { describe, expect, it } from "vitest";

import { exactRedirects, isAddress, publicFiles, routePatterns } from "./routeTable";

const ROOT = join(__dirname, "..", "..", "..");

function files(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (name === "node_modules" || name === "__tests__" || name.startsWith(".")) continue;
      files(p, out);
    } else if (/\.(tsx?|json)$/.test(name) && !/\.test\.tsx?$/.test(name)) out.push(p);
  }
  return out;
}

/** Each internal address written whole, with where it is written. */
function writtenLinks(): { path: string; at: string }[] {
  const out: { path: string; at: string }[] = [];
  const shapes = [/\bhref=["'](\/[^"'#?\s]*)[^"']*["']/g, /\bhref=\{\s*["'`](\/[^"'`#?\s$]*)[^"'`$]*["'`]\s*\}/g, /\bhref:\s*["'`](\/[^"'`#?\s$]*)[^"'`$]*["'`]/g, /"href":\s*"(\/[^"#?\s]*)[^"]*"/g];
  for (const top of ["app", "components", "lib", "data"]) {
    for (const file of files(join(ROOT, top))) {
      const text = readFileSync(file, "utf8");
      for (const shape of shapes) {
        for (const m of text.matchAll(shape)) {
          const path = m[1];
          if (!path || path.startsWith("//")) continue;
          const line = text.slice(0, m.index).split("\n").length;
          out.push({ path: path.length > 1 ? path.replace(/\/$/, "") : path, at: `${relative(ROOT, file)}:${line}` });
        }
      }
    }
  }
  return out;
}

describe("the app's links to its own pages", () => {
  const links = writtenLinks();
  const patterns = routePatterns();
  const served = publicFiles();
  const redirects = exactRedirects();

  it("are read from the code and the data", () => {
    expect(links.length).toBeGreaterThan(300);
  });

  it("go to a page, a route or a file the website has", () => {
    const missing = links.filter((l) => !isAddress(l.path, patterns, served) && !redirects.has(l.path));
    expect(missing.map((l) => `${l.path} (${l.at})`)).toEqual([]);
  });

  // An address said in words is a promise too: About sent readers to /contact, in every language, and it answered 404
  // (his note 5 of 2026-12-23, found on 2026-12-26).
  it("and so does an address written in the words, in every language", () => {
    const dir = join(ROOT, "lib", "i18n", "messages");
    const said = new Map<string, string>();
    for (const name of readdirSync(dir).filter((n) => n.endsWith(".json"))) {
      const words = JSON.parse(readFileSync(join(dir, name), "utf8")) as Record<string, string>;
      for (const [key, line] of Object.entries(words)) {
        for (const m of line.matchAll(/(?<![\p{L}\p{N}<./:}_-])(?:\/[a-z]+(?:-[a-z]+)*)+/gu)) said.set(m[0], `${name.replace(".json", "")} ${key}`);
      }
    }
    expect(said.size).toBeGreaterThanOrEqual(4);
    expect([...said].filter(([path]) => !isAddress(path, patterns, served) && !redirects.has(path)).map(([path, at]) => `${path} (${at})`)).toEqual([]);
  });

  it("never go through a redirect: they link where it leads", () => {
    const through = links.filter((l) => redirects.has(l.path));
    expect(through.map((l) => `${l.path} -> ${redirects.get(l.path)} (${l.at})`)).toEqual([]);
  });
});
