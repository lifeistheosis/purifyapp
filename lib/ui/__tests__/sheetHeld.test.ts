import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Edgar, December 28, 2026, on build 121, of the bell's sheet: "pulling this up and down is buggy can you fix this".
 * Three things, in every sheet of the app: the page was restyled at each move of the finger (cheapHas.test.ts), a sheet
 * caught while it moved jumped some 50px to where it was going, and one pulled past its top came off the screen's foot
 * with the page showing under it. The walk under a real finger is scripts/export-walk.mjs, section 88; here is what it
 * stands on.
 */
const read = (file: string) => readFileSync(join(__dirname, "../../..", file), "utf8");
const hook = read("lib/ui/useDraggableSheet.ts");
const begin = hook.slice(hook.indexOf("const begin = useCallback("), hook.indexOf("const move = useCallback("));
const end = hook.slice(hook.indexOf("const end = useCallback("), hook.indexOf("const grab = {"));

describe("a sheet under the finger", () => {
  it("is held where it is drawn, not where it was going", () => {
    // Read before the motion is stopped, or it is already where it was going.
    expect(begin.indexOf("getBoundingClientRect().top")).toBeGreaterThan(0);
    expect(begin.indexOf("getBoundingClientRect().top")).toBeLessThan(begin.indexOf('transitions("none")'));
    expect(begin).toContain("drawn - topAt.current");
    expect(begin).toContain("if (caught) paint(from);");
    // Past its top it goes a share of the finger's way, so what it starts from is counted back by the same share.
    expect(begin).toContain("startOffset: from < 0 ? from / TUG : from");
  });

  it("leaves a slider to the thumb that draws it, however far the thumb sinks on the way", () => {
    // Past 6 px down the sheet took the finger: drawn to the 14th century, the slider in the eras' sheet stopped at the 8th.
    expect(hook).toContain(`export const OWN_PULL = '[data-sheet-nodrag], input[type="range"], [role="slider"]';`);
    const start = hook.slice(hook.indexOf("const onStart = (e: TouchEvent)"), hook.indexOf("const onMove = (e: TouchEvent)"));
    expect(start.indexOf("closest?.(OWN_PULL)) return;")).toBeGreaterThan(0);
    expect(start.indexOf("closest?.(OWN_PULL)) return;")).toBeLessThan(start.indexOf("tracking = true;"));
  });

  it("goes on when it is let go where it was caught, and is never sent away by a pull up", () => {
    expect(end).toMatch(/if \(d\.goal !== null && Math\.abs\(went\) < SLOP_PX\) \{\s*settle\(/);
    expect(end).toContain("const stays = lockedRef.current || (d.goal !== null && went < 0);");
    expect(end).toContain("if (!stays && (projected > closeLine");
  });

  it("has its own ground under it when it is pulled past its top, on every sheet that stands on the foot", () => {
    expect(hook).toContain('panel.toggleAttribute("data-sheet-grounded", below.current < 2 || rect.width >= window.innerWidth - 2);');
    const css = read("app/globals.css");
    const ground = /\[data-sheet-grounded\]:not\(\[data-profile-card\]\)::after \{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(ground).toContain("background-color: var(--sheet-ground, inherit);");
    // Longer than the farthest tug: a finger from the foot of the screen to its top.
    const tug = Number(/const TUG = ([\d.]+);/.exec(hook)?.[1]);
    expect(Number(/height: (\d+)vh;/.exec(ground)?.[1])).toBeGreaterThan(tug * 100);
    expect(Number(/data-profile-card\]\[data-sheet-grounded\] \{\s*--tw-ring-shadow: 0 (\d+)vh 0 0/.exec(css)?.[1])).toBeGreaterThan(tug * 100);
    // The profile's card cuts what leaves it, so it has the shadow; the day it does not, it can have what the others have.
    expect(read("components/community/profile/ProfileViewer.tsx")).toMatch(/data-profile-card\s+className=\{cn\(\s*"[^"]*overflow-hidden/);
  });

  it("leaves at the speed the finger had before a thumb's roll, and stays for one that truly turned back", () => {
    // The very lines of the hook, run on a finger's last marks.
    const lines = end.slice(end.indexOf("const first ="), end.indexOf("// px per ms"));
    const roll = Number(/const ROLL_PX = (\d+);/.exec(hook)?.[1]);
    const speed = (marks: number[][]) =>
      new Function("d", "ROLL_PX", `${lines.replace(/\/\/.*$/gm, "")}\n;return v;`)({ samples: marks.map(([t, y]) => ({ t, y })) }, roll) as number;
    const flick = [[0, 400], [20, 420], [40, 440], [60, 460]];
    expect(speed(flick)).toBe(1);
    expect(speed([...flick, [75, 458], [90, 456]])).toBe(1);
    expect(speed([...flick, [75, 445], [90, 430]])).toBeCloseTo(30 / 90);
    expect(speed([[0, 460], [60, 400], [90, 404]])).toBe(-1);
  });
});
