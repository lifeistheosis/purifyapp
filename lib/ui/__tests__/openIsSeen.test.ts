// Whatever opens is seen (his note, 2026-12-23: "on desktop, when you click about, nothing pops up"). The prayers' About
// opened a sheet the website draws on phones alone: on a computer nothing was seen, and the page behind it stopped
// scrolling until Escape. A walk that pressed every button on a computer found the prayer rope's "Your rope" doing the
// same, and two more could (a Plus mark in Community, a chapter's discussions).

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8").replace(/\r\n/g, "\n");
const code = (p: string) => read(p).replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");

describe("a sheet that opens", () => {
  const sheet = code("components/ui/Sheet.tsx");

  it("is drawn on the website at every width, whether or not its caller thought of a computer", () => {
    expect(sheet).toContain("const card = desktop || !isNativeClient();");
    // The one place it is ever hidden above a phone's width is on that word, and it locks the page only once mounted.
    expect(sheet.match(/md:hidden/g)).toHaveLength(1);
    expect(sheet).toContain('(card ? "" : "md:hidden native-md-block ")');
    // The card's own shape goes with being drawn: a bar across a wide screen reads as a mistake.
    expect(sheet).toContain('card && "md:mx-auto md:max-w-[440px]"');
    // Lifted where there is height for it: a phone on its side is as wide as a tablet, and its sheet stands on its foot. Asked
    // without the keys: they leave a tablet on its side as low as a phone, and the sheet changed its shape while they came.
    expect(sheet).toContain('card && !aside && "ui-lifted"');
    expect(read("app/pieces.css")).toMatch(/@media \(min-width: 768px\) \{\s+\.ui-sheet\.ui-lifted \{/);
    expect(read("lib/ui/viewport.ts")).toContain("window.innerWidth >= 640 && screenHeight() < 561");
    expect(sheet).not.toMatch(/\{desktop|\(desktop \?|desktop && /);
  });
});

describe("a prayer's About", () => {
  const head = code("components/prayers/service/ServiceHeader.tsx");

  it("opens its words on every screen", () => {
    expect(head).toMatch(/onClick=\{\(\) => setAbout\(true\)\}\s+aria-haspopup="dialog"\s+className="prayer-action tap-press"/);
    expect(head).toMatch(/<Sheet open=\{about\} .*title=\{t\("prayers\.reader\.aboutThis"\)\} desktop>/);
  });

  it("says them once: behind the button, and not on the page as well", () => {
    expect(head.match(/\{rule\.intro\}/g)).toHaveLength(1);
  });

  it("is not hidden by a class its own look outweighs", () => {
    // .prayer-action sets its display outside any layer (app/globals.css), so md:hidden beside it hid nothing.
    expect(read("app/globals.css")).toMatch(/\n\.prayer-action \{\n {2}display: flex;/);
    for (const line of head.split("\n").filter((l) => l.includes("prayer-action"))) expect(line).not.toMatch(/hidden/);
  });
});
