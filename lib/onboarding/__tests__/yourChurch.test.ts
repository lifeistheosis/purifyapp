// "Do you go to an Orthodox church?" (2.1): what each answer sets, by the rules of the two questions it stands for.

import { describe, expect, it } from "vitest";

import { CHURCHES } from "@/lib/calendar/churches";
import { LOCALES } from "@/lib/i18n/locales";
import { getMessages } from "@/lib/i18n";

import { BACKGROUNDS, defaultsFor } from "../space";
import { churchAnswerKept, churchSays, firstRow, mayBeClergy } from "../yourChurch";

describe("the answer", () => {
  it("offers the Orthodox a way back, and everyone else 'Not yet'", () => {
    for (const b of [...BACKGROUNDS, null]) expect(firstRow(b), String(b)).toBe(b === "orthodox" ? "back" : "not-yet");
  });

  it("makes an Orthodox reader with a Church practicing, and anyone else one who has started going", () => {
    expect(churchSays("oca", "orthodox")).toEqual({ church: "oca", level: "practicing", returning: false, fasting: defaultsFor("practicing").fasting });
    expect(churchSays("oca", "catholic")).toEqual({ church: "oca", level: "learning", returning: false, fasting: defaultsFor("learning").fasting });
    expect(churchSays("oca", "prefer-not", true).level).toBe("practicing");
  });

  it("names no Church for 'Not yet' and 'Coming back', and only the second is a return", () => {
    expect(churchSays("not-yet", "catholic")).toMatchObject({ church: null, level: "inquirer", returning: false });
    expect(churchSays("back", "orthodox")).toMatchObject({ church: null, level: "practicing", returning: true });
  });

  it("is read back from what the device keeps, and not once the first row is another one", () => {
    for (const b of BACKGROUNDS) {
      for (const answer of [firstRow(b), "oca", "serbian"] as const) {
        if (answer !== "oca" && answer !== firstRow(b)) continue;
        expect(churchAnswerKept(churchSays(answer, b), b)).toBe(answer);
      }
    }
    expect(churchAnswerKept(churchSays("not-yet", "catholic"), "orthodox")).toBeNull();
    expect(churchAnswerKept(churchSays("back", "orthodox"), "catholic")).toBeNull();
    expect(churchAnswerKept({ church: null, level: null, returning: false }, null)).toBeNull();
  });

  it("shows the clergy's line only with a Church, and never to someone of another confession", () => {
    expect(mayBeClergy("oca", "orthodox")).toBe(true);
    expect(mayBeClergy("oca", "prefer-not")).toBe(true);
    expect(mayBeClergy("oca", "catholic")).toBe(false);
    for (const none of [null, "back", "not-yet"] as const) expect(mayBeClergy(none, "orthodox")).toBe(false);
  });
});

describe("its words", () => {
  const KEYS = ["onboard.church.title", "onboard.church.sub", "onboard.church.notYetSub", "onboard.first.icon"];
  it("are in all 21 languages, each its own, and every Church has its name in each", () => {
    for (const { code } of LOCALES) {
      const m = getMessages(code);
      for (const k of KEYS) {
        expect(m[k], `${code} ${k}`).toBeTruthy();
        expect(m[k], `${code} ${k}`).not.toMatch(/\u2014/);
        if (code !== "en") expect(m[k], `${code} ${k}`).not.toBe(getMessages("en")[k]);
      }
      for (const c of CHURCHES) expect(m[`church.${c.id}`], `${code} ${c.id}`).toBeTruthy();
    }
  });
});
