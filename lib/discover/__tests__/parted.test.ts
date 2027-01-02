// The long words of the doors' names, and where each parts (lib/discover/parted.ts).
//
// What a reader would notice if this broke: a name on Discover with one
// letter alone on its second line, in Georgian or in Polish.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { createElement, isValidElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const fresh = { n: 0 };
vi.mock("@/lib/library/newMarks", async (real) => ({ ...(await real<typeof import("@/lib/library/newMarks")>()), useNewMarks: () => ({ door: () => fresh.n, count: () => fresh.n, isNew: () => false, knew: false }) }));

import { DoorName } from "@/components/discover/DoorName";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { discoverEntries, discoverTiles } from "@/components/mobile/DiscoverMobile";
import { PARTED, parted } from "@/lib/discover/parted";

const DIR = join(process.cwd(), "lib", "i18n", "messages");
const CATALOGS = readdirSync(DIR).map((file) => JSON.parse(readFileSync(join(DIR, file), "utf8")) as Record<string, string>);
const keyOf = (node: unknown) => (isValidElement<{ k?: string }>(node) ? (node.props.k ?? "") : "");
const NAMES = discoverEntries().map((entry) => keyOf(entry.label));

describe("the long words of Discover's names", () => {
  it("parts only words that a door wears, each once, between its own letters", () => {
    const worn = new Set(CATALOGS.flatMap((words) => NAMES.map((key) => words[key] ?? "")).flatMap((name) => name.split(/\s+/)));
    for (const word of PARTED) {
      expect(word).toMatch(/^[\p{L}\p{M}]{4,}\|[\p{L}\p{M}]{4,}$/u);
      expect(worn.has(word.replace("|", "")), word).toBe(true);
    }
    expect(new Set(PARTED).size).toBe(PARTED.length);
  });

  it("changes nothing of a name but where its long word may part", () => {
    for (const words of CATALOGS) for (const key of NAMES) expect(parted(words[key] ?? "").replaceAll("\u00ad", "")).toBe((words[key] ?? "").replaceAll("\u00ad", ""));
    expect(parted("Czytanie z przewodnikiem")).toBe("Czytanie z przewod\u00adnikiem");
    expect(parted("Library")).toBe("Library");
  });

  it("has the number of what is new beside its last word, and is the plain name without one", () => {
    const html = (n: number, k: string, section?: "history") => {
      fresh.n = n;
      return renderToStaticMarkup(createElement(MessagesProvider, { locale: "en" } as ComponentProps<typeof MessagesProvider>, createElement(DoorName, { k, section }))).replace(/<span role="img"[^>]*data-new-count="history"[^>]*>(\d+)<\/span>/, "[$1]");
    };
    // "On a name of two lines the red number stands at the picture's far edge, away from the name" (Android 126, find 10).
    expect(html(3, "discover.tile.history", "history")).toBe('Orthodox <span class="door-last">History[3]</span>');
    expect(html(0, "discover.tile.history", "history")).toBe('Orthodox <span class="door-last">History</span>');
    expect(html(3, "discover.tile.history")).toBe("Orthodox History");
  });

  it("is what every door says", () => {
    expect(discoverTiles().map((tile) => keyOf(tile.title))).toEqual(NAMES);
    const source = readFileSync(join(process.cwd(), "components", "mobile", "DiscoverMobile.tsx"), "utf8");
    expect(source).toContain("title: <DoorName k={nameKeyOf(e.label)} section={e.section} />");
  });
});
