// Undo on a gathering's page (putItemsBack, lib/florilegium/florilegium.ts). What a reader would notice if this broke: a line
// taken out by mistake gone for good, a line twice after Undo, or a note written in between lost.

import { afterEach, describe, expect, it } from "vitest";

import { listFlorilegia, putItemsBack, type Florilegium } from "@/lib/florilegium/florilegium";

import { father, gathering, verse } from "./made-up";

function device(list: Florilegium[]) {
  const m = new Map<string, string>([["purify:florilegia", JSON.stringify(list)]]);
  const storage = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, String(v)), removeItem: (k: string) => void m.delete(k), clear: () => m.clear(), key: () => null, length: 0 };
  (globalThis as { window?: unknown }).window = { localStorage: storage, sessionStorage: storage, dispatchEvent: () => true, addEventListener: () => {}, removeEventListener: () => {} };
}
afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
});

const was = [father("john-chrysostom", "St John Chrysostom", "words", 1), verse(2), verse(1)];
const ids = () => listFlorilegia()[0].items.map((i) => i.id);

describe("a line put back", () => {
  it("stands where it stood, under its own id, once", () => {
    device([gathering("g", "G", [was[0], was[2]]), gathering("other", "Other", [verse(5)])]);
    putItemsBack("g", was);
    expect(ids()).toEqual(was.map((i) => i.id));
    putItemsBack("g", was);
    expect(ids()).toEqual(was.map((i) => i.id));
    expect(listFlorilegia()[1].items).toEqual([verse(5)]);
  });

  it("leaves what the reader did in between: a line gathered since, and a note written since", () => {
    const since = father("basil-the-great", "St Basil the Great", "others", 0);
    device([gathering("g", "G", [since, { ...was[0], note: "Kept for the fast." }])]);
    putItemsBack("g", was);
    expect(ids()).toEqual([since.id, ...was.map((i) => i.id)]);
    expect(listFlorilegia()[0].items[1].note).toBe("Kept for the fast.");
  });

  it("is nothing for a gathering that is gone", () => {
    device([gathering("g", "G", was)]);
    putItemsBack("gone", was);
    expect(ids()).toEqual(was.map((i) => i.id));
  });
});
