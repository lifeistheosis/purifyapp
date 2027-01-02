// A sheet's title beside its close. With the phone's letters at 1.5 on a screen of 360 "Benachrichtigungen", one word, ran on
// under the close (the builds' checker on Android 130).
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { longestWord } from "@/lib/onboarding/longestWord";

const source = readFileSync("components/ui/Sheet.tsx", "utf8");
const written = /fontSize: `(min\(22px, [^`]*)`/.exec(source)?.[1] ?? "";

/** The size the phone draws it in, on a screen so wide and with letters so large. */
function drawn(title: string, screen: number, letters: number): number {
  const css = written
    .replace("${titleExtra ? 148 : 88}", "88")
    .replace("${longestWord(title) || 1}", String(longestWord(title) || 1))
    .replaceAll("var(--letters, 1)", String(letters))
    .replaceAll("100vw", String(screen))
    .replace(/(\d)px/g, "$1")
    .replaceAll("min(", "Math.min(");
  return letters * Number(Function(`return ${css}`)());
}

describe("a sheet's title", () => {
  it("is as the design draws it wherever its longest word has room", () => {
    for (const title of ["Notifications", "Benachrichtigungen", "Your rope", "Ειδοποιήσεις"]) expect(drawn(title, 360, 1), title).toBe(22);
    expect(drawn("Your rope", 360, 1.5)).toBe(33);
  });

  it("is smaller only so far that the word ends before the close", () => {
    for (const title of ["Benachrichtigungen", "Уведомления", "შეტყობინებები"])
      for (const screen of [320, 360, 434])
        for (const letters of [1.3, 1.5, 2]) expect(drawn(title, screen, letters) * longestWord(title), `${title} ${screen} ${letters}`).toBeLessThanOrEqual(screen - 88 + 0.01);
    expect(drawn("Benachrichtigungen", 360, 1.5)).toBeGreaterThan(24);
  });
});
