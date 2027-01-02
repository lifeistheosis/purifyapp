import { readFileSync } from "node:fs";
import { join } from "node:path";

import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import en from "@/lib/i18n/messages/en.json";

/**
 * Tonight's prayer (2.1, N46): one short prayer that everyone says at nine, each where they are. What would go wrong if this
 * broke: it stands in readers' hands before a priest has read it; a count that nobody took, or a zero, over a prayer; or a
 * page with no prayer on it.
 */

const state = vi.hoisted(() => ({ testBuild: true }));
vi.mock("@/lib/build/testBuild", () => ({
  get TEST_BUILD() {
    return state.testBuild;
  },
}));

const load = (testBuild = true) => {
  state.testBuild = testBuild;
  return import("../nine");
};
const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

beforeEach(() => vi.resetModules());
afterEach(() => vi.unstubAllGlobals());

it("is in a test build alone, and every place that shows it asks that first", async () => {
  expect((await load(true)).NINE_HERE).toBe(true);
  vi.resetModules();
  expect((await load(false)).NINE_HERE).toBe(false);
  expect(read("components/community/pray/PrayBoard.tsx")).toContain("{NINE_HERE ? <NineHead ");
  expect(read("app/(app)/campaigns/nine/page.tsx")).toMatch(/if \(!NINE_HERE \|\| [^\n]*\) notFound\(\);/);
  // Elsewhere the app looks at it only to take back what a test build laid (lib/push/__tests__/nine.test.ts).
  expect(read("components/native/NativeBridge.tsx")).toMatch(/if \(TEST_BUILD \|\| nineKept\(\)\) void import\("@\/lib\/push\/nine"\)/);
});

it("is a prayer the prayer book has, under an icon that is there, in the pixels it says", async () => {
  const { NINE_ICON, NINE_PRAYER } = await load();
  const rule = JSON.parse(read(`data/prayers/rules/${NINE_PRAYER.rule}.json`)) as { prayers: { id: string; text?: string }[] };
  const found = rule.prayers.filter((p) => p.id === NINE_PRAYER.id);
  expect(found).toHaveLength(1);
  expect(found[0].text).toContain("Holy God, Holy Mighty, Holy Immortal, have mercy on us.");
  const { width, height } = await sharp(join(process.cwd(), "public", NINE_ICON.src)).metadata();
  expect(NINE_ICON).toMatchObject({ width, height });
});

describe("how many prayed", () => {
  it("is taken only where the server says both numbers, whole and not under zero", async () => {
    const { nineCount } = await load();
    expect(nineCount({ tonight: 0, last_night: 12 })).toEqual({ tonight: 0, last_night: 12 });
    // Nothing more than the two goes on to the page.
    expect(nineCount({ tonight: 3, last_night: 12, who: ["Anna"] })).toEqual({ tonight: 3, last_night: 12 });
    for (const not of [undefined, null, "12", 12, [], {}, { tonight: 3 }, { tonight: "3", last_night: 12 }, { tonight: 3, last_night: null }, { tonight: -1, last_night: 12 }, { tonight: 1.5, last_night: 12 }, { tonight: NaN, last_night: 12 }]) {
      expect(nineCount(not), JSON.stringify(not)).toBeUndefined();
    }
  });

  it("is tonight's from nine on and last night's until then, and is never said as a zero", async () => {
    const { nineSays } = await load();
    const count = { tonight: 40, last_night: 86 };
    for (const hour of [0, 12, 20]) expect(nineSays(count, hour), String(hour)).toEqual({ line: "lastNight", many: 86 });
    for (const hour of [21, 23]) expect(nineSays(count, hour), String(hour)).toEqual({ line: "tonight", many: 40 });
    // The first minutes of nine: last night's stands until somebody has prayed.
    expect(nineSays({ tonight: 0, last_night: 86 }, 21)).toEqual({ line: "lastNight", many: 86 });
    expect(nineSays({ tonight: 0, last_night: 0 }, 21)).toBeNull();
    expect(nineSays({ tonight: 40, last_night: 0 }, 12)).toBeNull();
    expect(nineSays(null, 21)).toBeNull();
  });

  it("has its words for one and for many", () => {
    for (const line of ["tonight", "lastNight"]) {
      for (const how of ["one", "other"]) expect((en as Record<string, string>)[`prayNew.${line}.${how}`], `${line}.${how}`).toContain("{count}");
    }
  });
});

it("the wish to be told is kept on the phone alone, and a browser that keeps nothing has none", async () => {
  const { NINE_KEPT, nineKept } = await load();
  const kept = new Map<string, string>();
  vi.stubGlobal("localStorage", { getItem: (key: string) => kept.get(key) ?? null });
  expect(nineKept()).toBe(false);
  kept.set(NINE_KEPT, "1");
  expect(nineKept()).toBe(true);
  vi.stubGlobal("localStorage", {
    getItem: () => {
      throw new Error("no storage here");
    },
  });
  expect(nineKept()).toBe(false);
});
