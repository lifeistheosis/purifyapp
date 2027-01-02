// "Try again" on Security is as tall as a finger needs (2.1).
//
// Where the list of blocked or of muted readers cannot be read, its row says so, and its sheet has one button under the
// words. The button was a line of text, 20px tall (seen on the live site, 2026-12-26). It is the app's own button now.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROWS = ["BlockedRow", "MutedRow"];

describe("Try again on Security", () => {
  it.each(ROWS)("is 44 to a finger in %s", (row) => {
    const src = readFileSync(join(process.cwd(), `components/account/security/${row}.tsx`), "utf8");
    const buttons = [...src.matchAll(/<button\b(?:(?!<\/button>)[\s\S])*?className="([^"]*)"(?:(?!<\/button>)[\s\S])*?\{t\("community\.tryAgain"\)\}/g)];
    expect(buttons).toHaveLength(1);
    expect(buttons[0][1].split(" ")).toContain("ui-quiet");
    const pieces = readFileSync(join(process.cwd(), "app/pieces.css"), "utf8");
    expect(Number(/\n \.ui-quiet \{[^}]*min-height: (\d+)px;/.exec(pieces)?.[1])).toBeGreaterThanOrEqual(44);
  });
});
