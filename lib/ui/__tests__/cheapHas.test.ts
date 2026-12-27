import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Tailwind writes `group-has-[x]:y` as `.y:is(:where(.group):has(x) *)`. Its `*` makes the browser count every element of
 * the page as one the rule may speak of, so each small change of a style restyled the whole of it: on a chapter of the
 * Bible one change went from 1.6 to 13.4 ms, and a reading tapped on Today opened in 1.3 s instead of 0.75 on a slowed
 * phone (the gate's motion walk, December 27, 2026; two classes of the bell's panel, which was not even open). Written
 * `[.group:has(x)_&]:y`, the same rule names its own class, and costs nothing.
 */
const ROOT = join(__dirname, "../../..");
const files = (dir: string): string[] =>
  readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
    const at = `${dir}/${e.name}`;
    if (e.isDirectory()) return e.name === "__tests__" || e.name === "node_modules" ? [] : files(at);
    return /\.(tsx?|css)$/.test(e.name) ? [at] : [];
  });

describe("a rule on what a group holds names its own class", () => {
  it("no group-has-[…] or peer-has-[…] in the app's code", () => {
    const found = ["app", "components", "lib"].flatMap(files).filter((f) => /\b(?:group|peer)-has-/.test(readFileSync(join(ROOT, f), "utf8")));
    expect(found).toEqual([]);
  });
});
