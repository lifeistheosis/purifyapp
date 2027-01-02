// The long words of the doors' names, and where each parts (lib/discover/parted.ts).
//
// What a reader would notice if this broke: a name on Discover with one
// letter alone on its second line, in Georgian or in Polish.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { isValidElement } from "react";
import { describe, expect, it } from "vitest";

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

  it("is what every door says", () => {
    expect(discoverTiles().map((tile) => keyOf(tile.title))).toEqual(NAMES);
    const source = readFileSync(join(process.cwd(), "components", "mobile", "DiscoverMobile.tsx"), "utf8");
    expect(source).toContain("title: <DoorName k={nameKeyOf(e.label)} />");
  });
});
