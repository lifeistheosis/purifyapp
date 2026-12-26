// "Try again" on Security is as tall as a finger needs (2.1).
//
// Where the list of blocked or of muted readers cannot be read, its card says so with one button under it. The button was
// a line of text, 20px tall (seen on the live site, 2026-12-26). It keeps its look and takes 44.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const CARDS = ["BlockedReadersCard", "MutedReadersCard"];

describe("Try again on Security", () => {
  it.each(CARDS)("is 44 to a finger in %s", (card) => {
    const src = readFileSync(join(process.cwd(), `components/account/security/${card}.tsx`), "utf8");
    const buttons = [...src.matchAll(/<button\b(?:(?!<\/button>)[\s\S])*?className="([^"]*)"(?:(?!<\/button>)[\s\S])*?\{t\("community\.tryAgain"\)\}/g)];
    expect(buttons).toHaveLength(1);
    expect(buttons[0][1].split(" ")).toEqual(expect.arrayContaining(["inline-flex", "min-h-[44px]", "items-center"]));
  });
});
