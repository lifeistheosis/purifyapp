// The volume on a computer (2.0; his word of 2026-11-29 on Agni Parthene's page: "no volume
// button?"). Fails on the code before it: the dock had no volume, and nothing set the level.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { afterMuteTap, keptLevel, speakerFor } from "@/lib/player/volume";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("the speaker", () => {
  it("mutes, and brings back the level it had, never full volume when a lower one was kept", () => {
    expect(afterMuteTap(0.4, null)).toBe(0);
    expect(afterMuteTap(0, 0.4)).toBe(0.4);
    expect(afterMuteTap(0, null)).toBe(1);
    expect(afterMuteTap(0, 0)).toBe(1);
  });

  it("is drawn for the level: off, low under half, high from half", () => {
    expect(speakerFor(0)).toBe("off");
    expect(speakerFor(0.3)).toBe("low");
    expect(speakerFor(0.5)).toBe("high");
    expect(speakerFor(1)).toBe("high");
  });
});

describe("the level kept on the device", () => {
  afterEach(() => vi.unstubAllGlobals());
  const storage = (value: string | null) => ({ localStorage: { getItem: () => value, setItem: () => undefined } });

  it("is read back, and is full when there is none, when it is not a number, or when storage refuses", () => {
    vi.stubGlobal("window", storage("0.35"));
    expect(keptLevel()).toBe(0.35);
    vi.stubGlobal("window", storage(null));
    expect(keptLevel()).toBe(1);
    vi.stubGlobal("window", storage("loud"));
    expect(keptLevel()).toBe(1);
    vi.stubGlobal("window", storage("7"));
    expect(keptLevel()).toBe(1);
    vi.stubGlobal("window", { localStorage: { getItem: () => { throw new Error("private window"); } } });
    expect(keptLevel()).toBe(1);
  });

  it("is written by the player's own setVolume and read when its element is made and when the page wakes", () => {
    const store = read("lib/prayers/persistentAudioStore.ts");
    expect(store).toContain("  update({ volume: clamped });\n  keepLevel(clamped);\n}");
    expect(store).toContain("  const kept = keptLevel();\n  if (kept < 1) {\n    a.volume = kept;");
    expect(store).toContain('volume: typeof window === "undefined" ? 1 : keptLevel(),');
  });
});

describe("where it is drawn", () => {
  it("only where a mouse points, on a wide screen, and where a page may set the level, in the first frame", () => {
    const css = read("app/globals.css");
    expect(css).toMatch(/\.volume-here \{\n display: none;\n\}/);
    // From 1024px since 2.1: the width at which the player's bar spans the window's foot with an end zone wide enough for it.
    expect(css).toContain("@media (min-width: 1024px) and (hover: hover) and (pointer: fine) {\n @supports not (-webkit-touch-callout: none) {\n  .volume-here {\n   display: flex;");
    const control = read("components/player/VolumeControl.tsx");
    expect(control).toContain('cn("volume-here items-center gap-0.5", className)');
    // No hook decides it after the first frame.
    expect(control).not.toMatch(/matchMedia|useEffect/);
  });

  it("stands in the chant's dock, at the end of the play row", () => {
    // The bar's end zone since 2.1: Repeat, then the volume.
    expect(read("components/chants/ChantPlay.tsx")).toContain('<VolumeControl className="shrink-0" />');
  });

  it("is a 44px speaker that says it mutes and a line that says it is the volume, in the house's words", () => {
    const control = read("components/player/VolumeControl.tsx");
    expect(control).toContain("aria-pressed={muted}");
    expect(control).toContain('aria-label={t("player.mute")}');
    expect(control).toContain("grid size-11 shrink-0");
    expect(control).toContain('label={t("prayers.audio.volume")}');
    expect(control).toContain('import { Volume } from "@/components/ui/icons/Volume";');
  });
});
