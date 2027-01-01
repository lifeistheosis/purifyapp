// The bar over a prayer's icon stood solid, with the name in it, at the very top of the page (the checker of Android 123,
// 2027-01-01): in German, and in Modern English, the prayer's words come a moment late and its title is drawn anew. The
// bar went on watching the title that had left, whose place on the page is nowhere, and took that for "gone up under me".
import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { followIds } from "@/lib/ui/followIds";

const page = new Map<string, object>();
let changed: (() => void) | null = null;

beforeEach(() => {
  page.clear();
  vi.stubGlobal("document", { body: {}, getElementById: (id: string) => page.get(id) ?? null });
  vi.stubGlobal(
    "MutationObserver",
    class {
      constructor(private run: () => void) {}
      observe() {
        changed = this.run;
      }
      disconnect() {
        changed = null;
      }
    },
  );
});
afterEach(() => vi.unstubAllGlobals());

describe("what is watched by its id", () => {
  const follow = (ids: (string | undefined)[]) => {
    const log: string[] = [];
    const say = (found: (object | null)[]) => found.map((el) => (el as { n?: string } | null)?.n ?? "-").join(" ");
    const stop = followIds(ids, (found) => {
      log.push(`on ${say(found)}`);
      return () => log.push(`off ${say(found)}`);
    });
    return { log, stop };
  };

  it("goes on with the title that took its place, and lets the old one go", () => {
    page.set("prayer-title", { n: "fallback" });
    const { log, stop } = follow(["prayer-title", undefined]);
    page.set("prayer-title", { n: "german" });
    changed!();
    expect(log).toEqual(["on fallback -", "off fallback -", "on german -"]);
    stop();
    expect(log.at(-1)).toBe("off german -");
    expect(changed).toBeNull();
  });

  it("finds a title that was not there yet, and first words that come after it", () => {
    const { log } = follow(["name", "first"]);
    page.set("name", { n: "name" });
    changed!();
    page.set("first", { n: "first" });
    changed!();
    expect(log).toEqual(["on - -", "off - -", "on name -", "off name -", "on name first"]);
  });

  it("does nothing while the same ones stand", () => {
    page.set("name", { n: "name" });
    const { log } = follow(["name"]);
    for (let i = 0; i < 50; i++) changed!();
    expect(log).toEqual(["on name"]);
  });
});

describe("the top bar", () => {
  const bar = fs.readFileSync(path.resolve(__dirname, "../../../components/nav/MobileTopBar.tsx"), "utf8");
  it("looks up its page's name and first words in one place, which goes on with the next ones", () => {
    expect(bar).toContain("return followIds([revealTitleOn, solidFrom], ([heading, firstWords]) => {");
    expect(bar).not.toContain("getElementById");
  });
});
