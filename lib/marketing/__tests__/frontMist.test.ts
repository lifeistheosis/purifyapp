// The mist of the front page's picture (2.1; docs/plans/v2.1/suggestions/notes/15-front-page/): the page places its
// layers by numbers of its own (app/globals.css), and the files are cut by others (scripts/art/front-mist.mjs).
import { readFileSync, statSync } from "node:fs";
import path from "node:path";

import sharp from "sharp";
import { describe, expect, it } from "vitest";

import { mistFiles } from "@/components/marketing/front/FrontMist";
import { GUARD, ROWS, STRIP } from "@/scripts/art/front-mist.mjs";

const at = (url: string) => path.join(process.cwd(), "public", url);
const css = readFileSync("app/globals.css", "utf8");
const opening = readFileSync("components/marketing/front/FrontOpening.tsx", "utf8");
const pictures = [...new Set(opening.match(/\/front\/church[a-z0-9-]*\.v\d+\.(?:avif|webp)/g))];

describe("the mist's files", () => {
  it("are there for every picture the browser may choose", () => {
    expect(pictures).toHaveLength(8);
    for (const picture of pictures) {
      const files = mistFiles(`https://purifyapp.net${picture}`)!;
      for (const url of Object.values(files)) expect(statSync(at(new URL(url).pathname)).size, url).toBeGreaterThan(1000);
    }
    expect(mistFiles("/front/other.png")).toBeNull();
  });

  it("are light: under 60 KB together on a phone", () => {
    for (const picture of ["/front/church-2x.v1.avif", "/front/church.v1.webp"]) {
      const { still, strips } = mistFiles(picture)!;
      expect(statSync(at(still)).size + statSync(at(strips)).size, picture).toBeLessThan(60_000);
    }
  });

  it("close on themselves: a strip's last column runs into its first", async () => {
    const { strips } = mistFiles("/front/church.v1.webp")!;
    const { data, info } = await sharp(at(strips)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const alpha = (x: number, y: number) => data[(y * info.width + x) * info.channels + 3];
    const apart = (a: number, b: number) => Math.max(...Array.from({ length: info.height }, (_, y) => Math.abs(alpha(a, y) - alpha(b, y))));
    // As near each other as two columns in the middle of the mist are, and a little for the file's own softness.
    expect(apart(info.width - 1, 0)).toBeLessThanOrEqual(apart(600, 602) + 8);
  });
});

describe("the page's numbers", () => {
  const rule = (name: string) => css.slice(css.indexOf(`.mist-hero-mist > [data-layer="${name}"] {`)).split("}")[0];
  const number = (name: string, what: string) => Number(new RegExp(`--${what}: (\\d+)`).exec(rule(name))?.[1] ?? (what === "row" ? 1322 : NaN));

  it("are the ones the bands were cut by", () => {
    for (const file of [
      [["ridge", ROWS.ridge], ["ground", ROWS.ground], ["hill", ROWS.hill]],
      [["far-a", ROWS.far], ["far-b", ROWS.far], ["near-a", ROWS.near], ["near-b", ROWS.near]],
    ] as [string, [number, number]][][]) {
      let band = 0;
      for (const [name, [from, to]] of file) {
        expect([name, number(name, "row"), number(name, "rows"), number(name, "band")]).toEqual([name, from, to - from, band + GUARD]);
        band += to - from + 2 * GUARD;
      }
      expect(css).toContain(file.length === 3 ? `/ 100% calc(var(--mist) * ${band}) no-repeat` : `/ calc(var(--mist) * ${STRIP.long}) calc(var(--mist) * ${band}) repeat-x`);
    }
    expect(css).toContain(`transform: translateX(calc(var(--mist) * -${STRIP.long}));`);
  });
});
