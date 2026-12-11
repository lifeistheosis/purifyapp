import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { NO_NEED, nextNavFit, rowNeed, type NavFit, type NavNeed } from "@/lib/nav/navFit";

/**
 * The computer's top bar keeps its row on a laptop (2.1; his report of
 * 2026-12-11, "landscape mode on desktop is acting like mobile", on the main
 * web at about 1365px wide).
 *
 * What went wrong: the row went from its own spacing straight to the menu
 * button whenever it did not fit, and with the bell (added the same day) a
 * reader who holds Plus needed 1263px of a bar that is never wider than 1240
 * (measured on the export: the right-hand group 431px beside "Plus Activated",
 * Pro 1258px). So at 1280, 1366, 1440 and 1920 alike a Plus or Pro reader got a
 * phone's menu. Now the row tightens first (snug), and only a row that does not
 * fit even then takes the menu. And a row fits only inside its own side padding:
 * counted by its scrollWidth, a row fitted while it ran into that padding, and
 * between 1024 and about 1150px the Plus pill stood 2 to 6px from the edge.
 *
 * What would go wrong if this broke: a laptop shows a phone's bar to the very
 * readers who pay for Purify; or the bar flickers between two layouts at one
 * width; or it never comes back from the menu when the window widens.
 */

const step = (fit: NavFit, rowNeeds: number, width: number, need: NavNeed = NO_NEED, lg = true) =>
  nextNavFit(fit, { lg, need: rowNeeds, width }, need);

describe("how the top bar's row fits (lib/nav/navFit.ts)", () => {
  it("a row that fits keeps its own spacing", () => {
    expect(step("full", 1240, 1240)).toEqual({ fit: "full", need: NO_NEED });
  });

  it("a row that does not fit tightens first, and does not go to the menu", () => {
    // The Plus reader's row at 1366: 1297 of 1240, its 34px padding on each side included.
    expect(step("full", 1297, 1240)).toEqual({ fit: "snug", need: { full: 1297, snug: 0 } });
  });

  it("goes to the menu only when it does not fit even snug", () => {
    expect(step("snug", 1140, 1078, { full: 1190, snug: 0 })).toEqual({ fit: "menu", need: { full: 1190, snug: 1140 } });
  });

  it("stays where it is at the width that moved it, so it cannot flicker", () => {
    const need = { full: 1297, snug: 0 };
    // Snug at 1240 now fits, and 1240 is short of the 1297 the full row needed: it stays snug.
    expect(step("snug", 1240, 1240, need)).toEqual({ fit: "snug", need });
    const menu = { full: 1190, snug: 1140 };
    expect(step("menu", 1078, 1078, menu)).toEqual({ fit: "menu", need: menu });
  });

  it("comes back a step at a time as the window widens", () => {
    const need = { full: 1190, snug: 1140 };
    expect(step("menu", 1150, 1150, need).fit).toBe("snug");
    expect(step("snug", 1150, 1150, need).fit).toBe("snug");
    expect(step("snug", 1200, 1200, need).fit).toBe("full");
  });

  it("forgets what it measured below lg, where the menu is the layout already", () => {
    expect(step("menu", 900, 900, { full: 1190, snug: 1140 }, false)).toEqual({ fit: "full", need: NO_NEED });
  });
});

describe("what the row needs (rowNeed)", () => {
  const row = { left: 63, right: 1303, width: 1240 };
  const part = (left: number, right: number) => ({ left, right, width: right - left });

  it("is where its last part ends, and its padding after it", () => {
    // Fitting: the right-hand group ends at the padding, so the row needs just its own width.
    expect(rowNeed(row, [part(97, 210), part(300, 900), part(1000, 1269)], 34, 34, false)).toBe(1240);
    // The Plus row before 2.1's snug step: its group ran 57px into the padding.
    expect(rowNeed(row, [part(97, 210), part(236, 870), part(895, 1326)], 34, 34, false)).toBe(1297);
  });

  it("leaves out a part that is not drawn", () => {
    expect(rowNeed(row, [part(97, 210), { left: 0, right: 0, width: 0 }], 34, 34, false)).toBe(210 - 63 + 34);
  });

  it("reads Arabic from the right, where the row runs over on the left", () => {
    // Laid out from the right edge: the logo at the right, the group at the left, 20px past the start padding.
    expect(rowNeed(row, [part(1156, 1269), part(43, 400)], 34, 34, true)).toBe(1303 - 43 + 34);
  });
});

describe("the bar draws each step", () => {
  const nav = fs.readFileSync(path.join(process.cwd(), "components/nav/AppNav.tsx"), "utf8");

  it("measures its parts and its padding, not its scrollWidth", () => {
    const hook = fs.readFileSync(path.join(process.cwd(), "components/nav/useNavCompact.ts"), "utf8");
    expect(hook).toContain("need: measure(), width: row.clientWidth");
    expect(hook).not.toContain("row.scrollWidth");
  });

  it("measures itself with useNavFit, and shows the menu only at the last step", () => {
    expect(nav).toContain("const fit = useNavFit(rowRef);");
    expect(nav).toContain('const compact = fit === "menu";');
    expect(nav).toContain('const snug = fit === "snug";');
  });

  it("keeps its own spacing when it fits, and the 1024 to 1280 spacing, a step tighter below 1280, snug", () => {
    expect(nav).toContain('snug ? "gap-4" : "gap-4 xl:gap-6",');
    expect(nav).toContain('snug ? "gap-3 xl:gap-4" : "gap-4 xl:gap-7"');
    expect(nav).toContain('snug ? "gap-3 xl:gap-4 [&>[data-tour=bell]]:-ms-3 xl:[&>[data-tour=bell]]:-ms-4" : "gap-4 xl:gap-5"');
  });

  it("pairs the bell with the 'i' by the bell's own mark, which the bell still carries", () => {
    expect(fs.readFileSync(path.join(process.cwd(), "components/nav/NotificationsButton.tsx"), "utf8")).toContain('data-tour="bell"');
  });
});
