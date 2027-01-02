// A reader whose Plus has lapsed still reads what they gathered (1.9, rec 10), and is given nothing that changes it.
//
// What a reader would notice if this broke: their own gatherings hidden behind the card once Plus lapsed, or a button that
// does nothing for them; or a lapsed reader able to keep gathering without Plus.

import fs from "node:fs";
import { createElement, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const kept = vi.hoisted(() => ({ list: [] as unknown[], plus: false as boolean | null }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {} }), useSearchParams: () => new URLSearchParams() }));
vi.mock("@/lib/useMounted", () => ({ useMounted: () => true }));
vi.mock("@/lib/calendar/useToday", () => ({ useToday: () => new Date(2026, 11, 30), useTodayAtOnce: () => new Date(2026, 11, 30) }));
vi.mock("@/lib/entitlements/usePlusFeatures", () => ({ plusFeaturesNow: async () => kept.plus, useExpectedPlusFeatures: () => kept.plus, usePlusFeatures: () => kept.plus }));
vi.mock("@/lib/florilegium/florilegium", async (real) => ({
  ...(await real<typeof import("@/lib/florilegium/florilegium")>()),
  useFlorilegia: () => ({ florilegia: kept.list, create: () => "new", rename: () => {}, remove: () => {}, addItem: () => {}, removeItems: () => {}, putBack: () => {}, setItemNote: () => {} }),
}));

import { FlorilegiumGate } from "@/components/florilegium/FlorilegiumGate";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { getMessages } from "@/lib/i18n";

import { father, gathering, verse } from "./made-up";

type ProviderProps = Parameters<typeof MessagesProvider>[0];
const render = (node: ReactElement) => renderToString(createElement(MessagesProvider, { locale: "en", messages: getMessages("en") } as ProviderProps, node));
const page = (detailId?: string) => render(createElement(FlorilegiumGate, { detailId }));
const LIGHT = gathering("light", "On the light", [father("athanasius-the-great", "St Athanasius the Great", "He became man.", 1), verse(5, 3, "Read at Pascha.")]);

beforeEach(() => {
  kept.list = [LIGHT];
  kept.plus = false;
});

describe("a reader whose Plus has lapsed", () => {
  it("meets the card, and under it their own gatherings to open, and no other button than the card's", () => {
    const out = page();
    expect(out).toContain("data-florilegium-read-only");
    expect(out.indexOf("data-plus-gate")).toBeLessThan(out.indexOf("data-florilegium-yours"));
    expect(out).toContain('data-gathering="light"');
    for (const absent of ["data-florilegium-begin", "data-florilegium-starters", "data-florilegium-deck", "data-florilegium-synced"]) expect(out, absent).not.toContain(absent);
    expect(out.match(/<button/g)).toHaveLength(1);
  });

  it("reads a gathering whole, its lines and its notes, and then the card", () => {
    const out = page("light");
    expect(out).toContain("He became man.");
    expect(out).toContain("Read at Pascha.");
    expect(out.indexOf("data-gathering-lines")).toBeLessThan(out.indexOf("data-plus-gate"));
    // Where each line is from stays open to them.
    expect(out).toContain('href="/bible/john/1#v5"');
    for (const absent of ["data-gathering-tools", "data-line-more", "data-gathering-write", "data-gathering-share"]) expect(out, absent).not.toContain(absent);
    expect(out.match(/<button/g)).toHaveLength(1);
  });

  it("meets the card alone with nothing gathered", () => {
    kept.list = [];
    const out = page();
    expect(out).toContain("data-plus-gate");
    expect(out).not.toContain("data-florilegium-read-only");
    expect(out).not.toContain("data-florilegium-hub");
  });
});

describe("everyone else", () => {
  it("meets their own page at once: with Plus, and while the device has never asked", () => {
    for (const plus of [true, null]) {
      kept.plus = plus;
      const out = page();
      expect(out, String(plus)).not.toContain("data-plus-gate");
      expect(out, String(plus)).toContain("data-florilegium-begin");
      expect(page("light"), String(plus)).toContain("data-gathering-tools");
    }
  });
});

describe("the way back on a wide screen", () => {
  it("points back with the icon, on the reading side, in every language", () => {
    for (const file of ["components/florilegium/FlorilegiumDetail.tsx", "components/florilegium/StarterPage.tsx"]) {
      const src = fs.readFileSync(file, "utf8");
      expect(src, file).toContain('<ChevronLeft size={16} className="shrink-0 rtl:-scale-x-100" />');
      expect(src, file).not.toContain("←");
    }
  });
});
