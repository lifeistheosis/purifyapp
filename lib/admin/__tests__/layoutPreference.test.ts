import { readFileSync, existsSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { LAYOUT, useLayout } from "../layoutPreference";

const ROOT = path.resolve(__dirname, "..", "..", "..");
const read = (p: string) => readFileSync(path.join(ROOT, p), "utf8");

/**
 * His A and B left Settings at his word of 2026-12-04 ("remove this"): each
 * look stands as his panel had it (lib/admin/layoutPreference.ts).
 */
describe("the A and B looks, without the switch", () => {
  it("keeps money leading Home, and today still counting on the chart", () => {
    expect(LAYOUT).toEqual({ home: "b", today: "a" });
    expect(useLayout("home")).toBe("b");
    expect(useLayout("today")).toBe("a");
  });

  it("shows no A and B switch in Settings", () => {
    expect(existsSync(path.join(ROOT, "components/admin/AdminLayoutSwitch.tsx"))).toBe(false);
    const shell = read("components/admin/AdminShell.tsx");
    expect(shell).not.toMatch(/AdminLayoutSwitch/);
    expect(shell).not.toMatch(/"A, numbers"|"B, money"|"A, counting"|"B, apart"/);
  });

  it("reads no choice a browser remembered, so no phone keeps a look Settings cannot change", () => {
    const store = read("lib/admin/layoutPreference.ts");
    expect(store).not.toMatch(/localStorage|useSyncExternalStore/);
  });
});
