// What the ambience sheet's stage shows, and how one painting makes room for the next (N36, N37):
// lib/ambience/stage.ts, by which components/player/AmbienceStage.tsx moves the pictures. What they
// look like while they move is walked in a browser (scripts/gate/ambience-sheet.mjs).

import { describe, expect, it } from "vitest";

import { AMBIENCE_TRACKS, type AmbienceId } from "@/lib/ambience/ambience";
import { firstSound, movesBetween, placesOf, restingSounds, same, shownSounds, tallestWords } from "@/lib/ambience/stage";

const QUIET = { layers: [], loading: null, coming: null, failed: null };
const moves = (before: AmbienceId[], after: AmbienceId[]) => Object.fromEntries((movesBetween(before, after) ?? []).map((m) => [m.id, [m.from, m.to]]));

describe("where the paintings stand", () => {
  it("one has the whole stage, two stand side by side", () => {
    expect([...placesOf(["rain"])]).toEqual([["rain", 0]]);
    expect([...placesOf(["rain", "sea"])]).toEqual([["rain", -50], ["sea", 50]]);
  });

  it("a second comes in from the end, and the first makes room", () => {
    expect(moves(["rain"], ["rain", "sea"])).toEqual({ rain: [0, -50], sea: [100, 50] });
  });

  it("a third comes in the same way, and the one that began first goes out at the start", () => {
    expect(moves(["rain", "sea"], ["sea", "wind"])).toEqual({ sea: [50, -50], wind: [100, 50], rain: [-50, -100] });
  });

  it("one that stops goes out on its own side, and the other has the whole again", () => {
    expect(moves(["rain", "sea"], ["rain"])).toEqual({ rain: [-50, 0], sea: [50, 100] });
    expect(moves(["rain", "sea"], ["sea"])).toEqual({ sea: [50, 0], rain: [-50, -100] });
  });

  it("with nothing in common there is no sliding: the new one grows out of its small picture", () => {
    expect(movesBetween(["rain"], ["sea"])).toBeNull();
    expect(movesBetween(["rain", "sea"], ["wind"])).toBeNull();
  });

  it("knows the same two in the same order", () => {
    expect(same(["rain", "sea"], ["rain", "sea"])).toBe(true);
    expect(same(["rain", "sea"], ["sea", "rain"])).toBe(false);
    expect(same(["rain"], ["rain", "sea"])).toBe(false);
  });
});

describe("what the stage shows", () => {
  it("what sounds, and beside it what was asked for and is on its way", () => {
    expect(shownSounds({ ...QUIET, layers: ["rain"] }, ["bell"])).toEqual(["rain"]);
    // The third is there from the tap, not from the moment its file has come: nothing folds and opens again.
    expect(shownSounds({ ...QUIET, layers: ["sea"], loading: "wind" }, ["bell"])).toEqual(["sea", "wind"]);
    // Two that Play brings back stand there together from the first.
    expect(shownSounds({ ...QUIET, loading: "rain", coming: "sea" }, ["rain", "sea"])).toEqual(["rain", "sea"]);
  });

  it("the one that could not be played, whose line says so", () => {
    expect(shownSounds({ ...QUIET, failed: "wind" }, ["bell"])).toEqual(["wind"]);
    // Beside one that plays on, the one that failed does not stand: its name is in the line.
    expect(shownSounds({ ...QUIET, layers: ["rain"], failed: "wind" }, ["bell"])).toEqual(["rain"]);
  });

  it("while nothing plays, what the reader last had: the button plays what stands there", () => {
    const there = AMBIENCE_TRACKS.map((t) => t.id);
    expect(restingSounds(["rain", "sea"], 9, there)).toEqual(["rain", "sea"]);
    expect(shownSounds(QUIET, ["rain", "sea"])).toEqual(["rain", "sea"]);
    // A sound this build does not have is not offered.
    expect(restingSounds(["fire", "sea"], 9, there)).toEqual(["sea"]);
  });

  it("before the first time, the hour's own: birds in the morning, rain by day, the night's in the evening", () => {
    const six = AMBIENCE_TRACKS.map((t) => t.id);
    expect([5, 10].map((h) => firstSound(h, six))).toEqual(["birds", "birds"]);
    expect([11, 16].map((h) => firstSound(h, six))).toEqual(["rain", "rain"]);
    expect([17, 23, 0, 3].map((h) => firstSound(h, six))).toEqual(["bell", "bell", "bell", "bell"]);
    expect(firstSound(22, [...six, "night"])).toBe("night");
    expect(restingSounds([], 22, six)).toEqual(["bell"]);
  });
});

describe("what holds the height of the row that says what plays", () => {
  const WORDS = [
    ["Rain", "An oak wood"],
    ["Night with crickets", "Bologna"],
    ["Sea", "The rocks of Chios in a light wind"],
  ] as const;

  it("the longest name with its line, the longest line with its name, and the longest name with the hint", () => {
    expect(tallestWords(WORDS, "Tap another")).toEqual([WORDS[1], WORDS[2], ["Night with crickets", "Tap another"]]);
  });

  it("one sound that has both is there once", () => {
    expect(tallestWords([WORDS[0], ["Night with crickets", "The rocks of Chios in a light wind"]], "Tap another")).toEqual([
      ["Night with crickets", "The rocks of Chios in a light wind"],
      ["Night with crickets", "Tap another"],
    ]);
    expect(tallestWords([], "Tap another")).toEqual([]);
  });

  it("counts the letters that take room, not the marks over and under them", () => {
    // Nepali: eight signs, five of them marks that stand on a letter; "Board" is wider.
    expect(tallestWords([["\u0918\u0923\u094D\u091F\u0940", "a"], ["Board", "b"]], "c")[0][0]).toBe("Board");
  });
});
