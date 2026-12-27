// The shop's home holds Shop by saint's place while New in's bones stand
// below it, so the two go together (Updates 38). The catalogue answered
// before the home, with no saint among its pieces: the row's place went at
// once while the bones stood, and they rose 153px in one frame (the gate's
// walk from Today to the shop, Updates 37).
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const home = fs.readFileSync(path.join(process.cwd(), "components/shop/ShopHomeClient.tsx"), "utf8");

/** A condition as the page writes it, read as a function of the page's three states. */
function condition(source: string): (settled: boolean, loading: boolean, error: boolean) => boolean {
  return new Function("settled", "loading", "error", `return Boolean(${source});`) as (a: boolean, b: boolean, c: boolean) => boolean;
}

describe("the shop's home", () => {
  // The front page as it was drawn again (docs/plans/shop/front-page.md, "Every state") keeps the promise another way:
  // the row is never held, and nothing under New in is drawn before the pieces are, so there is no row to give up and
  // nothing under it to rise.
  const bones = /const waiting = ([^;]+);/.exec(home)?.[1];
  const grid = home.slice(home.indexOf("<ShopLead "), home.indexOf("\n  );\n}\n"));

  it("holds no row of saints under New in's bones, and draws none before the catalogue has answered", () => {
    expect(grid).toMatch(/<ShopBySaint saints=\{saints\} waiting=\{false\}/);
    expect(home).toContain("const saints = useMemo(() => (catalogue ? shopSaints(catalogue) : []), [catalogue]);");
    expect(home).toContain("const settled = catalogue !== null;");
    // New in's bones stand over it whenever it could come before the pieces do.
    expect(bones, "when New in's bones stand").toBeTruthy();
    expect(condition(bones!)(false, false, false)).toBe(true);
  });

  it("draws nothing else under New in while its bones stand", () => {
    const standing = condition(bones!);
    const under = grid.slice(grid.indexOf("<ShopBySaint "));
    // Each block's own condition, as the page writes it.
    const blocks: [name: string, when: string | undefined][] = [
      ["the set", /\{(settled) \? \(\s*<PrayerCornerSet/.exec(under)?.[1]],
      ["the feast", /\{(settled) && feast \? <FeastBand/.exec(under)?.[1]],
      ["the kinds", /\{(settled)\s+\? kinds\.map/.exec(under)?.[1]],
    ];
    for (const [name, when] of blocks) {
      expect(when, `${name}'s condition`).toBeTruthy();
      expect(condition(when!)(false, true, false), `${name}, before the catalogue`).toBe(false);
    }
    // The catalogue first, the home's lists after it: they are made of those lists, so they are empty until then.
    expect(home).toContain("if (!data) return [];");
    expect(home).toMatch(/const kinds = useMemo\(\(\) => frontKinds\(collection,/);
    expect(home).toMatch(/const feast = useMemo\(\(\) => feastCard\(now, collection,/);
    expect(under).toMatch(/<PrayerCornerSet\s+products=\{collection\}/);
    // What a buyer asks last and the ways on wait for both.
    expect(under).toContain("{waiting || !data ? null : (");
    expect(under).toContain("{data && !waiting ? <ShopWays");
    expect(standing(true, true, false), "the bones, with the home still asked").toBe(true);
  });
});
