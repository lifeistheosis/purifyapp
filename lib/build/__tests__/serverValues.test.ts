// A route that takes a value from a "use client" file gets a stand-in for it and not the value: a length of 20,000 was no
// number on the server, so the check that read it refused every journal page a reader tried to share (January 1, 2027).
// Types are safe: they are gone before the server runs.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const root = process.cwd();
const routes = readdirSync(join(root, "app/api"), { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith("route.ts"));

/** The values (never the types) a file takes from this repository, by the file they come from. */
function valuesFrom(source: string): { from: string; names: string[] }[] {
  return [...source.matchAll(/^import\s+(?!type\b)\{([^}]+)\}\s+from\s+"@\/([^"]+)";/gm)]
    .map(([, names, from]) => ({ from, names: names.split(",").map((n) => n.trim()).filter((n) => n && !n.startsWith("type ")) }))
    .filter((i) => i.names.length > 0);
}

const isBrowserOnly = (from: string) =>
  [`${from}.ts`, `${from}.tsx`, `${from}/index.ts`].some((f) => existsSync(join(root, f)) && /^\s*["']use client["']/.test(readFileSync(join(root, f), "utf8")));

describe("a route takes its values from files the server can read", () => {
  it("finds the routes", () => expect(routes.length).toBeGreaterThan(100));

  it("takes no value from a file that is the browser's alone", () => {
    const wrong = routes.flatMap((r) =>
      valuesFrom(readFileSync(join(root, "app/api", r), "utf8"))
        .filter((i) => isBrowserOnly(i.from))
        .map((i) => `app/api/${r}: ${i.names.join(", ")} from ${i.from}`),
    );
    expect(wrong).toEqual([]);
  });
});
