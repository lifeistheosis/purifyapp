import { describe, expect, it, vi } from "vitest";

import { staysInTheApp } from "@/lib/share/cardFace";
import { ICON_RIGHTS } from "@/lib/saints/iconRights";
import { iconsThatLeave } from "../film/leaves";
import { filmOf } from "../film/plan";
import { linesOf } from "../film/words";
import { MADE_UP, madeUp } from "../madeUp";
import { sayIn } from "../say";
import { storyOf } from "../story";
import { t, tn } from "./appWords";

vi.mock("server-only", () => ({}));

const say = sayIn({ t, tn, locale: "en" });
const purify = { saints: 361, works: 270, history: 42, languages: 21 };
const icon = (src: string) => ({ src, w: 600, h: 750 });
const pictures = { came: { ...icon("/came.webp"), leaves: icon("/came.webp") }, patron: { ...icon("/patron.webp"), leaves: icon("/patron.webp") }, nativity: icon("/nativity.webp") };
const filmed = (who: (typeof MADE_UP)[number], prayers = false) => filmOf(storyOf({ ...madeUp[who], purify, pictures }, say), { prayers });

describe("the film of Purify Wrapped", () => {
  it.each(MADE_UP)("is no longer than an app takes, one picture after the other (%s)", (who) => {
    for (const prayers of [false, true]) {
      const { shots, ms } = filmed(who, prayers);
      expect(ms).toBeGreaterThan(20_000);
      // A little more where the reader asked for their number, and never as much as a minute.
      expect(ms).toBeLessThanOrEqual(56_000);
      // The first is laid when the film begins: a chat shows it before anybody plays it.
      expect(shots[0].from + shots[0].ms).toBe(0);
      shots.slice(1).forEach((s, i) => expect(s.from).toBe(shots[i].to));
      expect(shots.at(-1)!.to).toBe(ms);
      for (const s of shots) expect(s.to - s.from - s.ms, s.head).toBeGreaterThanOrEqual(1350);
    }
  });

  it("ends where all of it is, and tells all eight months to who has no year of their own", () => {
    for (const who of MADE_UP) expect(filmed(who).shots.at(-1)!.line).toBe("purifyapp.net");
    const months = ["May", "June", "July", "August", "September", "October", "November", "December"];
    expect(filmed("none").shots.map((s) => s.line).filter((l) => months.includes(l ?? ""))).toEqual(months);
  });

  it("holds how often they prayed when they ask for it, and never otherwise", () => {
    const head = t("wrappedNew.film.prayed");
    for (const who of ["full", "week", "other"] as const) {
      expect(filmed(who).shots.map((s) => s.head)).not.toContain(head);
      expect(filmed(who, true).shots.filter((s) => s.head === head)).toHaveLength(1);
      // Which prayer it was is said nowhere.
      expect(filmed(who, true).shots.map((s) => s.head)).not.toContain(t("wrappedNew.prayed.which"));
    }
  });

  it("takes only icons that are on record as free, and none that stays in the app", () => {
    const files = iconsThatLeave();
    expect(files.length).toBeGreaterThan(200);
    for (const file of files) {
      const row = ICON_RIGHTS[file as keyof typeof ICON_RIGHTS];
      expect(row.status, file).toBe("verified");
      expect(["Public domain", "CC0"], file).toContain(row.license);
      expect(row.waits, file).toBeFalsy();
      expect(staysInTheApp(file), file).toBe(false);
    }
  });
});

describe("its lines", () => {
  /** Every letter as wide as the next. */
  const wide = (text: string) => text.length;

  it("are as few as they need to be, and as even as they can be", () => {
    expect(linesOf("My year", 20, wide)).toEqual(["My year"]);
    const verse = "And the light shineth in darkness; and the darkness comprehended it not.";
    // Filled one after the other they would be "And the light shineth in", "darkness; and the", "darkness comprehended it" and "not."
    expect(linesOf(verse, 24, wide)).toEqual(["And the light", "shineth in darkness;", "and the darkness", "comprehended it not."]);
  });

  it("keep a fact whole, and never begin or end with the dot", () => {
    expect(linesOf("24 verses\u00a0· 31 passages\u00a0· 6 notes\u00a0· 9 saints", 24, wide)).toEqual(["24 verses · 31 passages", "6 notes · 9 saints"]);
    // One that is longer than a line is parted at its own spaces.
    expect(linesOf("The Ladder of Divine Ascent\u00a0· On the Incarnation", 18, wide)).toEqual(["The Ladder of", "Divine Ascent", "On the Incarnation"]);
  });

  it("hold a name together with its \"St.\", and give a long word a line of its own", () => {
    expect(linesOf("My patron, St.\u00a0Nicholas", 14, wide)).toEqual(["My patron,", "St.\u00a0Nicholas"]);
    expect(linesOf("Heortologion of the year", 8, wide)[0]).toBe("Heortologion");
    expect(linesOf("", 8, wide)).toEqual([]);
  });
});
