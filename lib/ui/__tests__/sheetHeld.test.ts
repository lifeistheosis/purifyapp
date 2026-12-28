import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { letGo } from "@/lib/prayers/screenMove";
import { addMark, liftSpeed, useDraggableSheet, type DraggableSheet, type Finger } from "@/lib/ui/useDraggableSheet";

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
    /** A finger's marks as the sheet hears them, one after another. */
    const speed = (marks: number[][]) => {
      const f: Finger = { samples: [], before: null };
      for (const [t, y] of marks) addMark(f, y, t);
      return liftSpeed(f);
    };
    const flick = [[0, 400], [20, 420], [40, 440], [60, 460]];
    expect(speed(flick)).toBe(1);
    expect(speed([...flick, [75, 458], [90, 456]])).toBe(1);
    expect(speed([...flick, [75, 445], [90, 430]])).toBeCloseTo(30 / 90);
    expect(speed([[0, 460], [60, 400], [90, 404]])).toBe(-1);

    // The app was busy as the thumb landed: of a flick of 80 in 80 ms it heard the end, and the landing had just grown too old.
    expect(speed([[0, 0], [73, 80], [87, 78], [102, 76]])).toBeGreaterThan(1);
    // A thumb that rested and then flicked is read by its flick, and one that was held and rolls by its roll.
    expect(speed([[0, 300], [500, 310], [516, 340], [532, 375]])).toBe(65 / 32);
    expect(speed([[192, 240], [600, 241], [610, 242], [620, 243], [630, 244]])).toBeCloseTo(0.1);
    // Drawn up unheard and turned back a little: it was going up.
    expect(speed([[0, 100], [73, 20], [87, 30], [102, 40]])).toBeLessThan(-0.5);
  });
});

/**
 * The app can be busy just as the thumb lifts, and then hears the last moves all at once. Timed by when they were heard,
 * a roll of 4 px down read as a flick, and a sheet that had just been pulled up closed by itself (the checker's find 15,
 * December 28, 2026). The hook itself is run here, on a finger whose every move has a time it was made and one it was heard.
 */
describe("a sheet pulled while the app is busy", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  /** A sheet 600 tall on the foot of a phone 800 tall, resting open. */
  function sheet() {
    const closed = vi.fn();
    let held = null as DraggableSheet | null;
    function Probe() {
      held = useDraggableSheet({ open: true, onClose: closed, reduced: false, half: 1 });
      return null;
    }
    renderToStaticMarkup(createElement(Probe));
    const style: Record<string, string> = { transform: "none", height: "" };
    const down = () => Number(/translate3d\(0, (-?[\d.]+)px/.exec(style.transform)?.[1] ?? 0);
    held!.panelRef.current = {
      style,
      offsetHeight: 600,
      toggleAttribute: () => true,
      getBoundingClientRect: () => ({ top: 200 + down(), bottom: 800 + down(), width: 390, height: 600 }),
    } as unknown as HTMLDivElement;
    vi.stubGlobal("window", { innerHeight: 800, innerWidth: 390 });

    let clock = 0;
    vi.spyOn(performance, "now").mockImplementation(() => clock);
    const event = (y: number, made: number) =>
      ({ clientY: y, timeStamp: made, pointerType: "touch", pointerId: 1, target: { closest: () => null }, currentTarget: {} }) as unknown as React.PointerEvent;
    /** The finger's marks: where it was, when it was there, and when the app heard of it. */
    const drag = (marks: { y: number; made: number; heard: number }[]) => {
      marks.forEach((m, i) => {
        clock = m.heard;
        if (i === 0) held!.grab.onPointerDown(event(m.y, m.made));
        else held!.grab.onPointerMove(event(m.y, m.made));
      });
      held!.grab.onPointerUp(event(marks[marks.length - 1].y, clock));
    };
    return { closed, drag, down };
  }

  const pulledUp = Array.from({ length: 13 }, (_, i) => ({ y: 300 - i * 5, made: i * 16, heard: i * 16 }));

  it("stays open when it was pulled up, held, and let go with a thumb's roll heard all at once", () => {
    const s = sheet();
    const roll = [1, 2, 3, 4].map((px, i) => ({ y: 240 + px, made: 600 + i * 10, heard: 700 + i * 0.5 }));
    s.drag([...pulledUp, ...roll]);
    expect(s.closed).not.toHaveBeenCalled();
    expect(s.down()).toBe(0);
  });

  it("still closes at a quick flick down, however late it was heard", () => {
    const flick = Array.from({ length: 6 }, (_, i) => ({ y: 300 + i * 24, made: i * 16 }));
    for (const heard of [(i: number) => i * 16, (i: number) => 200 + i * 0.5, (i: number) => i * 90]) {
      const s = sheet();
      s.drag(flick.map((m, i) => ({ ...m, heard: heard(i) })));
      expect(s.closed).toHaveBeenCalledTimes(1);
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    }
  });

  /** Where a finger truly was, each 8 ms: its way, a rest, and the roll of a thumb as it lifts. */
  type Way = { to: number; ms: number; rest: number; roll: number };
  const truly = ({ to, ms, rest, roll }: Way) => {
    const step = 8;
    const marks = [{ y: 300, made: 0 }];
    for (let t = step; t <= ms; t += step) marks.push({ y: 300 + (to * t) / ms, made: t });
    for (let i = 1; i <= 3; i++) if (roll) marks.push({ y: 300 + to - (Math.sign(to) * roll * i) / 3, made: ms + rest + i * step });
    return marks;
  };
  /**
   * What the app hears of it when it is busy from `from` for `ms`: the moves of that time come after it, all of them at once
   * or as one, the last (a browser does either). The landing itself is heard: the work begins with it.
   */
  const heardOf = (marks: { y: number; made: number }[], from: number, ms: number, asOne: boolean) => {
    const until = from + ms;
    const during = marks.filter((m) => m.made > from && m.made <= until);
    return marks
      .filter((m, i) => i === 0 || !asOne || !during.includes(m) || m === during[during.length - 1])
      .map((m, i) => ({ ...m, heard: during.includes(m) ? until + i * 0.5 : m.made }));
  };
  const pulledUpAndHeld = { to: -60, ms: 240, rest: 100 };
  const flickedDown = { to: 80, ms: 80, rest: 0 };
  /** Every busy moment there is to ask about: as the thumb lands, in the middle, as it lifts. */
  function everyBusy(way: Omit<Way, "roll">, ask: (marks: { y: number; made: number; heard: number }[], what: string) => void) {
    for (let roll = 0; roll <= 8; roll++) {
      const marks = truly({ ...way, roll });
      const end = marks[marks.length - 1].made;
      for (const ms of [40, 80, 120]) {
        const moments = { landing: 0, middle: Math.max(0, end / 2 - ms / 2), lift: Math.max(0, end - ms / 2) };
        for (const [moment, from] of Object.entries(moments)) {
          for (const asOne of [true, false]) ask(heardOf(marks, from, ms, asOne), `rolled ${roll}, busy ${ms} ms at the ${moment}, heard ${asOne ? "as one" : "all at once"}`);
        }
      }
    }
  }

  it("stays open when it was pulled up, whenever the app is busy and however the thumb rolls", () => {
    everyBusy(pulledUpAndHeld, (marks, what) => {
      const s = sheet();
      s.drag(marks);
      expect(s.closed, what).not.toHaveBeenCalled();
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    });
  });

  it("closes at a quick flick down, whenever the app is busy and however the thumb rolls", () => {
    everyBusy(flickedDown, (marks, what) => {
      const s = sheet();
      s.drag(marks);
      expect(s.closed, what).toHaveBeenCalledTimes(1);
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    });
  });

  it("reads the same flick on what the sheet holds, where it has the finger only from its first move past a tremble", () => {
    const stayed: string[] = [];
    everyBusy(flickedDown, (marks, what) => {
      const [landing, ...moves] = marks.map((m) => ({ t: m.made, y: m.y }));
      const first = moves.findIndex((m) => Math.abs(m.y - landing.y) >= 6);
      const f: Finger = { samples: [landing, moves[first]], before: null };
      for (const m of moves.slice(first)) addMark(f, m.y, m.t);
      const down = f.samples[f.samples.length - 1].y - moves[first].y;
      if (letGo({ y: down < 0 ? down * 0.3 : down, went: down, v: liftSpeed(f), travel: 600, goal: null }) !== 0) stayed.push(what);
    });
    // Busy for longer than the whole flick, the app hears one place and nothing of how the finger came there: that alone may stay.
    expect(stayed.filter((what) => !/busy 120 ms at the (landing|middle), heard as one/.test(what))).toEqual([]);
  });

  it("stays at a slow pull down of the same length, and at one drawn up", () => {
    for (const way of [1, -1]) {
      const s = sheet();
      s.drag(Array.from({ length: 21 }, (_, i) => ({ y: 300 + way * i * 4, made: i * 40, heard: i * 40 })));
      expect(s.closed).not.toHaveBeenCalled();
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    }
  });

  it("times a pull on what it holds by the finger as well", () => {
    // The body's touches run only in a browser: here, that they hand on the same time, and that no other clock is asked.
    expect(hook).toContain("begin(y, e.timeStamp, { t: landedAt, y: startY });");
    expect(hook).toContain("landedAt = e.timeStamp;");
    expect(hook).toContain("move(y, e.timeStamp);");
    expect(hook.slice(hook.indexOf("const begin = useCallback("), hook.indexOf("return { mounted, panelRef"))).not.toContain("performance.now()");
  });
});
