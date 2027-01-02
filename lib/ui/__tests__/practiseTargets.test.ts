// Every button of the practice is 44 px each way, whatever word it holds. In Arabic "Change" is "غيّر", and the button that
// says it was 41.9 px wide (Updates 98v): its height was fixed at 44 and its width was only its word. Drawn anew in 2.1
// (N32), it is a word at the end of a line, and a finger has 44 by 44 around it.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8");
const practice = read("components/learn/Practise.tsx");
const own = read("components/learn/learn.css");
const pieces = read("app/pieces.css");

describe("the practice's buttons", () => {
  const buttons = [...practice.matchAll(/<button\b[\s\S]*?className="([^"]+)"/g)].map((m) => m[1]);

  it("are the house's own: the one lit one, the quiet two, the round one over the picture, and Change", () => {
    expect(buttons.sort()).toEqual(["ui-full tap-press", "ui-full tap-press", "ui-full tap-press", "ui-icon learn-band-close", "ui-line learn-change tap-press hit-44", "ui-quiet tap-press", "ui-quiet tap-press"]);
    expect(pieces).toMatch(/\n \.ui-quiet \{\n  min-height: 44px;\n  padding: 8px 20px;/);
    expect(pieces).toMatch(/\n \.ui-icon \{[^}]*width: 44px;[^}]*height: 44px;/);
  });

  it("at the foot are 52 high and share the row, as wide as their words at least", () => {
    expect(own).toMatch(/\.learn-answers > \* \{\n flex: 1 1 0;\n min-width: max-content;\n min-height: 52px;/);
  });

  it("give a small one a finger's room: .hit-44 is 44 each way around it", () => {
    expect(read("app/globals.css")).toMatch(/\.hit-44::after \{[^}]*min-width: 44px;[^}]*min-height: 44px;/);
  });
});
