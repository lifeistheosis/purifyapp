import { describe, expect, it, vi } from "vitest";

import { staysInTheApp } from "@/lib/share/cardFace";
import { ICON_RIGHTS } from "@/lib/saints/iconRights";
import { iconsThatLeave } from "../film/leaves";
import { filmOf } from "../film/plan";
import { linesOf } from "../film/words";
import { MADE_UP, madeUp } from "../madeUp";
import { sayIn } from "../say";
import { storyOf } from "../story";
import { whoOf } from "../who";
import { t, tn } from "./appWords";

vi.mock("server-only", () => ({}));

const say = sayIn({ t, tn, locale: "en" });
const purify = { saints: 361, works: 270, history: 42, languages: 21 };
const icon = (src: string) => ({ src, w: 600, h: 750 });
const pictures = { came: { ...icon("/came.webp"), leaves: icon("/came.webp") }, patron: { ...icon("/patron.webp"), leaves: icon("/patron.webp") }, nativity: icon("/nativity.webp") };
const filmed = (who: (typeof MADE_UP)[number], counted = false) => filmOf(storyOf({ ...madeUp[who], purify, pictures }, say), { counted });

describe("the film of Purify Wrapped", () => {
  it.each(MADE_UP)("is no longer than an app takes, one picture after the other (%s)", (who) => {
    for (const counted of [false, true]) {
      const { shots, ms } = filmed(who, counted);
      expect(ms).toBeGreaterThan(20_000);
      // A little more with their numbers in it, and never as much as a minute.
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

  it("holds how many days they came, how often they prayed and what they gave when they ask for it, and never otherwise", () => {
    for (const who of ["full", "week", "other"] as const) {
      const year = madeUp[who].year!;
      const shots = (counted: boolean) => filmed(who, counted).shots;
      const theirs = ["days", "prayed", ...(year.run!.days > 2 ? ["run"] : []), ...(year.given.amens ? ["given"] : [])].map((k) => t(`wrappedNew.film.${k}`));
      for (const head of theirs) {
        expect(shots(false).map((s) => s.head)).not.toContain(head);
        expect(shots(true).filter((s) => s.head === head)).toHaveLength(1);
      }
      // The dome of their days stands in both, and has its number in one.
      const dome = (counted: boolean) => shots(counted).filter((s) => s.picture.key.startsWith("dome-")).map((s) => [s.picture.key, s.head]);
      expect(dome(false)).toEqual([[`dome-${year.days.length}-plain`, t("wrappedNew.film.stones")]]);
      expect(dome(true)).toEqual([[`dome-${year.days.length}`, t("wrappedNew.film.days")]]);
      // "Forty Days" is the name of a badge, and a number of days.
      expect(shots(false).flatMap((s) => s.over).filter((o) => o.kind === "medal" && o.id.startsWith("streak_"))).toEqual([]);
      if (year.badges.some((b) => b.startsWith("streak_"))) expect(shots(true).flatMap((s) => s.over).filter((o) => o.kind === "medal")).toHaveLength(year.badges.length);
      // Nothing that is said without them holds a count of days or of prayers.
      for (const { head, line = "" } of shots(false)) for (const n of [year.days.length, year.prayed, year.run!.days]) if (n > 9) expect(`${head} ${line}`.match(/\d+/g) ?? [], head).not.toContain(String(n));
      // Which prayer it was is said nowhere.
      expect(shots(true).map((s) => s.head)).not.toContain(t("wrappedNew.prayed.which"));
    }
    expect(madeUp.full.year!.given.amens).toBeGreaterThan(0);
  });

  it("says nothing of the Church a reader is of, or that they are of none", () => {
    const words = (background: Parameters<typeof whoOf>[0]["background"], who: (typeof MADE_UP)[number]) => {
      const { shots } = filmOf(storyOf({ ...madeUp[who], who: whoOf({ background, level: "practicing", returning: false, aim: "prayer" }), purify, pictures }, say), { counted: true });
      // Their longest run is a rope for one and a paved way for another: the same number, the same words over it.
      return { all: shots.flatMap((s) => [s.head, s.line ?? ""]).join(" | "), same: shots.slice(0, -1).map((s) => (s.head === t("wrappedNew.film.run") ? s.head : `${s.head} ${s.line}`)) };
    };
    for (const who of MADE_UP)
      for (const background of ["orthodox", "catholic", "protestant", "christian", "other-faith", "none", "prefer-not", null] as const) {
        const { all, same } = words(background, who);
        expect(all, `${who} ${background}`).not.toMatch(/orthodox|catholic|protestant|church of|very old church|christian/i);
        expect(same, `${who} ${background}`).toEqual(words("orthodox", who).same);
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
