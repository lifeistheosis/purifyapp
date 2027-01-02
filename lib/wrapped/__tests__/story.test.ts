import { describe, expect, it } from "vitest";

import type { BadgeId } from "@/lib/profile/badges";
import { dayOf } from "../floor";
import { MADE_UP, madeUp } from "../madeUp";
import { sayIn } from "../say";
import { domeSlabs, roadSlabs } from "../stones/counted";
import { yearFloor } from "../stones/day";
import { storyOf, waiting, type Beat, type InPurify, type Pictures, type Scene } from "../story";
import { orderOf, wayOf, whoOf, type Who } from "../who";
import { yearOf, type Found } from "../year";
import { t, tn, WORDS } from "./appWords";

const say = sayIn({ t, tn, locale: "en" });
const purify: InPurify = { saints: 361, works: 270, history: 42, languages: 21 };
const icon = { src: "/icon.webp", w: 600, h: 750 };
const all: Pictures = { came: icon, patron: icon, nativity: icon };
const leaves = (file: string) => ({ ...icon, leaves: { src: `/${file}.webp`, w: 600, h: 750 } });
const free: Pictures = { came: leaves("came"), patron: leaves("patron"), nativity: leaves("nativity") };
const tell = (who: Who, year = madeUp.full.year, pictures = all) => storyOf({ year, who, purify, pictures }, say);
const beatsOf = (story: ReturnType<typeof storyOf>): Beat[] => story.flatMap((s) => s.beats);
const wordsOf = (story: ReturnType<typeof storyOf>): string => beatsOf(story).map((b) => `${b.words?.spoken ?? ""} ${b.words?.head} ${b.words?.line ?? ""}`).join("\n");
const filmed = (story: ReturnType<typeof storyOf>): string => beatsOf(story).flatMap((b) => (b.film ? [`${b.film.head} ${b.film.line ?? ""}`] : [])).join("\n");
const ids = (story: ReturnType<typeof storyOf>) => story.map((s) => s.id);

const nothing: Found = {
  name: null,
  joined: null,
  days: [],
  prayed: 0,
  finished: [],
  kept: { verses: 0, marks: 0, notes: 0, saints: 0, verse: null },
  patron: null,
  given: { amens: 0, words: 0, greetings: 0 },
  badges: [],
};
const NEW = { style: "new", pascha: "orthodox" } as const;
const anybody = whoOf({ background: null, level: null, returning: false, aim: null });

describe("the story of Purify Wrapped", () => {
  it.each(MADE_UP)("tells %s something in every scene, with words under every picture", (who) => {
    const { year, who: reader } = madeUp[who];
    for (const pictures of [all, free, {}]) {
      const story = storyOf({ year, who: reader, purify, pictures, gift: true }, say);
      expect(new Set(ids(story)).size).toBe(story.length);
      for (const s of story) expect(s.beats.length, s.id).toBeGreaterThan(0);
      for (const b of beatsOf(story)) {
        expect(b.words?.head.trim()).toBeTruthy();
        expect(b.ms).toBeGreaterThan(800);
        expect(b.hold).toBeGreaterThan(1000);
      }
      // Never a zero, never "only", and no dash that is not a hyphen. Nor in the film.
      for (const words of [wordsOf(story), filmed(story)]) expect(words).not.toMatch(/(^|[^\d,.])0([^\d]|$)|\bonly\b|\bnone\b|[–—]|undefined|null|NaN/im);
    }
  });

  it("lets every picture stand until its words are read, and never parts a number from what it counts", () => {
    for (const who of MADE_UP)
      for (const b of beatsOf(storyOf({ ...madeUp[who], purify, pictures: all, gift: true }, say))) {
        const { head, line = "" } = b.words!;
        const verse = b.over?.find((o) => o.kind === "verse")?.text ?? "";
        // Twenty-two letters a second. A list of names is looked over, not read.
        expect(b.ms * 0.6 + b.hold, head).toBeGreaterThan(((head.length + Math.min(100, line.length) + verse.length) / 22) * 1000);
        expect(`${head} ${line}`).not.toMatch(/\d \p{L}/u);
      }
  });

  it("keeps what stands over the stones inside its picture", () => {
    for (const who of MADE_UP)
      for (const b of beatsOf(storyOf({ ...madeUp[who], purify, pictures: { ...all, came: { src: "/wide.webp", w: 300, h: 200 } } }, say)))
        for (const { at } of [...(b.over ?? []), ...(b.film?.over ?? [])]) {
          expect(at.x).toBeGreaterThanOrEqual(0);
          expect(at.y).toBeGreaterThanOrEqual(0);
          expect(at.x + at.w).toBeLessThanOrEqual(360);
          expect(at.y + at.h).toBeLessThanOrEqual(440);
        }
  });

  it("gives who has nothing Purify's own year alone, whole", () => {
    const own = ["open", "ours", "months", "now", "next", "last", "film"];
    expect(ids(tell(anybody, null))).toEqual(own);
    expect(ids(tell(anybody, yearOf(nothing, NEW)))).toEqual(own);
    expect(wordsOf(tell(anybody, null))).not.toMatch(/\byour year\b/);
    // Everybody else is told it too, after their own.
    for (const who of MADE_UP) expect(ids(storyOf({ ...madeUp[who], purify, pictures: {} }, say)).slice(-own.length + 1)).toEqual(own.slice(1));
  });

  it("leaves out a part of which there is nothing", () => {
    const one = yearOf({ ...nothing, joined: "2026-12-30", days: ["2026-12-30"] }, NEW);
    expect(ids(tell(anybody, one, {}))).toEqual(["open", "badge", "came", "ours", "months", "now", "next", "last", "film"]);
    // One or two prayers are not counted out to anybody.
    const few = yearOf({ ...nothing, joined: "2026-12-30", days: ["2026-12-30", "2026-12-31"], prayed: 2 }, NEW);
    expect(ids(tell(anybody, few, {}))).not.toContain("prayed");
  });

  it("names four of the books they finished, and counts the rest", () => {
    const line = (n: number) => {
      const finished = Array.from({ length: n }, (_, i) => ({ title: `Book ${i + 1}`, day: "2026-08-01" }));
      return tell(anybody, yearOf({ ...nothing, joined: "2026-07-01", finished }, NEW), {}).find((s) => s.id === "finished")!.beats[0].words!.line!.replaceAll("\u00a0", " ");
    };
    expect(line(1)).toBe("Book 1");
    expect(line(5)).toBe("Book 1 · Book 2 · Book 3 · Book 4 · Book 5");
    expect(line(9)).toBe("Book 1 · Book 2 · Book 3 · Book 4 · 5 more");
  });

  it("shows six of their badges, and counts the rest", () => {
    const earned = ["psalter", "gospels", "lent", "first_share", "streak_100", "streak_40", "streak_7", "early_reader"] as const;
    const beat = (n: number) => tell(anybody, yearOf({ ...nothing, joined: "2026-07-01", badges: earned.slice(0, n) }, NEW), {}).find((s) => s.id === "badges")!.beats[0];
    expect(beat(6).words!.line).not.toContain("more");
    expect(beat(8).words!.line).toMatch(/\u00a0· 2\u00a0more$/);
    for (const n of [1, 6, 8]) expect(beat(n).over).toHaveLength(Math.min(6, n));
  });

  it("tells who cannot reach their own year Purify's, and where theirs is", () => {
    const story = storyOf({ year: null, away: true, who: anybody, purify, pictures: {} }, say);
    // And no film is made of a year that is not theirs, nor anything given for it: theirs is asked for again.
    expect([...ids(story), "film"]).toEqual(ids(tell(anybody, null)));
    for (const words of [story[0].beats[1].words!, story.at(-1)!.beats[0].words!]) expect(words.line).toBe(WORDS["wrappedNew.away"]);
  });

  it("ends on their film, and the look comes once that is saved or shared, or where none can be made", () => {
    const end = (more: { gift?: boolean; filmless?: boolean }) => ids(storyOf({ ...madeUp.full, purify, pictures: {}, ...more }, say)).slice(-2);
    expect(end({})).toEqual(["last", "film"]);
    expect(end({ gift: true })).toEqual(["film", "gift"]);
    expect(end({ gift: true, filmless: true })).toEqual(["last", "gift"]);
    // It stands there until the reader goes on, and says whose year it is.
    const film = (who: Who, year: typeof madeUp.full.year | null) => tell(who, year).at(-1)!.beats[0];
    expect(film(anybody, null)).toMatchObject({ hold: Infinity, framed: true, words: { head: WORDS["wrappedNew.film.ours"] } });
    expect(film(anybody, madeUp.full.year).words!.head).toBe(WORDS["wrappedNew.film.head"]);
  });

  it("speaks in the film as its reader, and shows there what may leave the phone", () => {
    const film = (who: (typeof MADE_UP)[number], pictures: Pictures) => beatsOf(storyOf({ ...madeUp[who], purify, pictures }, say)).filter((b) => b.film);
    for (const who of MADE_UP)
      for (const pictures of [all, free, {}]) {
        // "You" is said by the app to its reader, and a film is not.
        expect(filmed(storyOf({ ...madeUp[who], purify, pictures }, say))).not.toMatch(/\byou(r|rs)?\b/i);
        const icons = film(who, pictures).flatMap((b) => (b.film!.over ?? b.over ?? []).flatMap((o) => (o.kind === "icon" ? [o.src] : [])));
        // The Nativity is the app's own picture, and free: it goes as it is.
        for (const src of icons) expect(["/came.webp", "/patron.webp", pictures.nativity?.src]).toContain(src);
      }
    // A patron whose icon stays is there by name, and by their day.
    const patron = (pictures: Pictures) => film("full", pictures).find((b) => b.film!.head.startsWith("My patron"))!.film!;
    expect(patron(free).over).toHaveLength(1);
    expect(patron(all)).toMatchObject({ head: patron(free).head, line: patron(free).line, over: [] });
    // "St." stands with its name, there as here.
    expect(patron(all).head).toBe("My patron, St.\u00a0Catherine of Alexandria");
  });

  it("gives the look at its end, with a floor of their own days, or of Purify's where theirs are few", () => {
    const gift = (days: string[]) => storyOf({ year: yearOf({ ...nothing, joined: "2026-06-01", days }, NEW), who: anybody, purify, pictures: {}, gift: true }, say).at(-1)!.beats[0];
    const days = Array.from({ length: 40 }, (_, i) => dayOf(170 + i * 3));
    for (const [n, whose] of [[0, "ours"], [29, "ours"], [30, "yours"], [40, "yours"]] as const) {
      const { words, day, picture } = gift(days.slice(0, n));
      expect(words).toEqual({ head: "2026\u00a0Marble is yours", line: WORDS[`wrappedNew.look.${whose}`] });
      expect(day).toBe(true);
      expect(picture.key === yearFloor(null).key, `${n} days`).toBe(whose === "ours");
    }
    // It alone stands on the white page.
    for (const who of MADE_UP) expect(storyOf({ ...madeUp[who], purify, pictures: {}, gift: true }, say).filter((s) => s.beats.some((b) => b.day)).map((s) => s.id)).toEqual(["gift"]);
  });

  it("begins the words higher in the scenes where something is done under them, and in no other", () => {
    const higher = (story: readonly Scene[]) => story.filter((s) => s.beats.some((b) => b.framed || b.raised)).map((s) => s.id);
    for (const who of MADE_UP) expect(higher(storyOf({ ...madeUp[who], purify, pictures: {}, gift: true }, say))).toEqual(["film", "gift"]);
    // Whose year could not be reached asks for it again under the last picture.
    expect(higher(storyOf({ year: null, away: true, who: anybody, purify, pictures: {} }, say))).toEqual(["last"]);
  });

  it("says a saint's title as a sentence does", () => {
    expect(["Holy Apostle Thomas", "The Prophet Amos", "St. Nicholas of Myra", "Saints Cyril and Methodius", "Blessed Maximus of Moscow"].map(say.saint)).toEqual(["the Holy Apostle Thomas", "the Prophet Amos", "St. Nicholas of Myra", "Saints Cyril and Methodius", "Blessed Maximus of Moscow"]);
    const thomas = yearOf({ ...nothing, joined: "2026-10-06", days: ["2026-10-06"] }, NEW);
    expect(wordsOf(tell(anybody, thomas))).toContain("It was the day of the Holy Apostle Thomas.");
    // In another language the name stands as the app writes it.
    expect(sayIn({ t, tn: t as never, locale: "de" }).saint("Holy Apostle Thomas")).toBe("Holy Apostle Thomas");
  });

  it("gives the badge of the first year to an account of that year alone", () => {
    const days = ["2026-11-01", "2026-11-02", "2026-11-03"];
    const [round, badge] = tell(anybody, yearOf({ ...nothing, joined: "2026-11-01", days }, NEW)).find((s) => s.id === "badge")!.beats;
    expect(round.words!.head).toBe(WORDS["wrappedNew.badge.head"]);
    // The badge itself, by the name it has on their profile.
    expect(badge.over).toMatchObject([{ kind: "medal", id: "first_year", name: "First Year" }]);
    expect(badge.words).toMatchObject({ head: "First Year", line: WORDS["wrappedNew.badge.line"] });
    const later = tell(anybody, yearOf({ ...nothing, joined: "2027-01-04", days }, NEW));
    expect(ids(later)).not.toContain("badge");
    expect(ids(later)).toContain("days");
    expect(wordsOf(later)).not.toContain(WORDS["wrappedNew.open.first"]);
  });

  it("keeps their numbers out of what leaves the phone, until they ask for them", () => {
    for (const who of ["full", "week", "other"] as const)
      for (const { id, beats } of storyOf({ ...madeUp[who], purify, pictures: {} }, say)) expect(beats.every((b) => b.hidden), id).toBe(["run", "prayed", "given"].includes(id));
    // Badges of their days alone wait with them.
    const badges = (...own: BadgeId[]) => tell(anybody, yearOf({ ...nothing, joined: "2026-07-01", badges: own }, NEW), {}).find((s) => s.id === "badges")!.beats[0];
    expect(badges("streak_7", "streak_40")).toMatchObject({ hidden: true, film: { line: "Forty Days\u00a0· Seven Days" } });
    expect(badges("psalter", "gospels", "streak_40")).toMatchObject({ hidden: false, film: { line: "Psalter\u00a0· Four Gospels", counted: { line: "Psalter\u00a0· Four Gospels\u00a0· Forty Days" } } });
  });

  it("speaks to each reader as who they are", () => {
    const from = (background: Parameters<typeof whoOf>[0]["background"], level: Parameters<typeof whoOf>[0]["level"] = "inquirer") => whoOf({ background, level, returning: false, aim: null });
    const last = (who: Who) => tell(who).find((s) => s.id === "last")!.beats[0].words!.head;
    expect(last(from("orthodox"))).toBe("Glory to God for all things.");
    expect(last(from("catholic"))).toBe("Glory to God for all things.");
    expect(last(from("protestant"))).toBe("Thanks be to God.");
    expect(last(from("none"))).toBe("Thank you for being here.");
    // Who did not say where they come from is not told that they are new to it, nor where to go on a Sunday.
    for (const who of [anybody, from(null), from("prefer-not", null)]) {
      expect(who.faith).toBe("unsaid");
      const words = wordsOf(tell(who));
      expect(words).toContain("The last words of St.\u00a0John Chrysostom.");
      for (const k of ["last.open", "last.parish", "ours.other", "prayed.yours"]) expect(words).not.toContain(WORDS[`wrappedNew.${k}`].replace(/.*\{day\}, /, ""));
    }
    // Who picked their Church has said it, and is at home in it.
    const ours = whoOf({ background: null, level: null, returning: false, aim: null, church: true });
    expect([ours.faith, ours.goes]).toEqual(["orthodox", true]);
    expect(whoOf({ background: "protestant", level: "inquirer", returning: false, aim: null, church: true }).faith).toBe("protestant");
    // A prayer rope and its knots stand before who knows what it is.
    const rope = (who: Who) => wordsOf(tell(who)).includes("knot");
    expect(rope(from("orthodox"))).toBe(true);
    for (const b of ["catholic", "protestant", "christian", "other-faith", "none", "prefer-not", null] as const) expect(rope(from(b)), String(b)).toBe(false);
    expect(rope(from(null, "learning"))).toBe(true);
    // What they came for is told first, and the stones travel its way.
    const aims = ["saints", "fathers", "gospels", "councils", "history", "beliefs", "liturgy", "feasts", "prayer", "quiet", "study"] as const;
    for (const aim of aims) {
      const who = whoOf({ background: "orthodox", level: "practicing", returning: false, aim });
      const told = ids(tell(who));
      expect(told[told.indexOf("days") + 1]).toBe(orderOf(who)[0]);
      expect(tell(who).find((s) => s.id === "came")!.beats[0].way).toBe(wayOf(who));
    }
    expect(new Set(aims.map((aim) => wayOf(whoOf({ background: null, level: null, returning: false, aim })))).size).toBeGreaterThanOrEqual(6);
  });

  it("says every word it has, and has every word it says", () => {
    const said = new Set<string>();
    const listening = sayIn({
      t: (key, vars) => (said.add(key), t(key, vars)),
      tn: (key, count, vars) => (said.add(`${key}.one`), said.add(`${key}.other`), tn(key, count, vars)),
      locale: "en",
    });
    const backgrounds = ["orthodox", "catholic", "protestant", "christian", "none"] as const;
    const aims = ["saints", "fathers", "gospels", "councils", "history", "beliefs", "liturgy", "feasts", "prayer", "quiet", "study", null] as const;
    const everyFeast = yearOf({ ...nothing, joined: "2026-05-21", days: ["2026-05-21", "2026-05-31", "2026-08-06", "2026-08-15", "2026-09-08", "2026-09-14", "2026-11-21", "2026-12-25"], patron: "catherine-of-alexandria", badges: ["psalter"] }, NEW);
    const named = { ...everyFeast, name: "Anna" };
    const books = Array.from({ length: 7 }, (_, i) => ({ title: `Book ${i}` }));
    for (const year of [null, named, { ...everyFeast, first: false, finished: books }, ...MADE_UP.map((m) => madeUp[m].year)])
      for (const background of backgrounds)
        for (const aim of aims)
          for (const returning of [true, false])
            for (const level of ["practicing", "inquirer"] as const)
              for (const pictures of [free, {}]) storyOf({ year, who: whoOf({ background, level, returning, aim }), purify, pictures, gift: true }, listening);
    storyOf({ year: null, away: true, who: madeUp.none.who, purify, pictures: {} }, listening);
    waiting(listening);
    const page = /^wrappedNew\.(name|close|stop|goOn|door|opens|stays|again|try\..*|look\.(hint|kept)|film\.(numbers|making|made|line|headStill|oursStill))$/;
    const unsaid = Object.keys(WORDS).filter((k) => k.startsWith("wrappedNew.") && !page.test(k) && !said.has(k));
    expect(unsaid).toEqual([]);
  });
});

describe("a picture of a count", () => {
  it("holds exactly as many stones as it tells", () => {
    for (let n = 1; n <= 227; n++) {
      expect(domeSlabs(n).slabs.length, `dome ${n}`).toBe(n);
      expect(roadSlabs(n).slabs.length, `road ${n}`).toBe(n);
    }
  });

  it("keeps every one of them in the box, and none on another", () => {
    for (const n of [1, 3, 7, 16, 40, 100, 227])
      for (const slabs of [domeSlabs(n).slabs, roadSlabs(n).slabs])
        slabs.forEach(([x, y, , w, h], i) => {
          expect(w, `${n}`).toBeGreaterThan(0.5);
          expect(h, `${n}`).toBeGreaterThan(0.5);
          expect(x - w / 2).toBeGreaterThan(-4);
          expect(x + w / 2).toBeLessThan(364);
          expect(y + h / 2).toBeLessThan(440);
          for (const [x2, y2, , w2, h2] of slabs.slice(i + 1)) expect(Math.hypot(x - x2, y - y2), `${n}`).toBeGreaterThan(Math.min(w, h, w2, h2) * 0.8);
        });
  });
});
