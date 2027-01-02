// The story Purify Wrapped tells, scene by scene (N85; docs/plans/update-notes/wrapped/README.md).
//
// Pure: who the reader is, their year, and Purify's own go in, and a list of scenes comes out. What a reader has nothing
// for is not in it: never a zero, never "only". The screen plays it, and the video is made of it.

import type { BadgeId } from "@/lib/profile/badges";
import { FIRST_DAY, NAME_YEAR, TOLD_YEAR } from "./dates";
import { floorDays } from "./floor";
import { arcade, dome, fewDays, months, road, ripples, rope, ROPE_CROSS } from "./stones/counted";
import { yearFloor } from "./stones/day";
import { crossAt, type Rect } from "./stones/figures";
import type { Way } from "./stones/flight";
import { firstYear, number, oneStone, year as yearPicture, type Picture } from "./stones/pictures";
import * as scenery from "./stones/scenery";
import { orderOf, wayOf, type Part, type Who } from "./who";
import type { ReaderYear } from "./year";

/** The app's words, in the reader's language. */
export type Say = {
  t: (key: string, vars?: Record<string, string | number>) => string;
  tn: (key: string, count: number, vars?: Record<string, string | number>) => string;
  locale: string;
  /** Read from the right: then a row of months begins there. */
  rtl: boolean;
  /** A saint's name, as it stands inside a sentence. */
  saint: (name: string) => string;
  /** "October 3", as it stands inside a sentence. */
  day: (day: string) => string;
  /** "October", and "O" for the foot of a row. */
  month: (month: number, short?: boolean) => string;
};

export type Words = {
  /** 28, under the picture. */
  head: string;
  /** 17, under that. */
  line?: string;
  /** What the stones spell out, for who hears the screen and does not see it. */
  spoken?: string;
};

/** What stands over the stones in one piece, in its own place in the picture's box: it is never made of them. */
export type Over = { at: Rect } & (
  | { kind: "icon"; src: string; alt: string }
  | { kind: "cross" }
  | { kind: "verse"; text: string; label: string }
  | { kind: "medal"; id: BadgeId; name: string }
  /** Their film, as it is made and then as it plays (components/wrapped/WrappedFilm.tsx). */
  | { kind: "film" }
);

/** What a picture says in the film. Others see it there, so the reader speaks in it themselves. */
export type Filmed = Pick<Words, "head" | "line"> & {
  /** Left out where the film would be too long: the higher, the sooner (./film/plan.ts). */
  spare?: number;
  /** What stands there instead, where the story's own may not leave the phone, or is too long for a film. */
  picture?: Picture;
  over?: readonly Over[];
  /** And this instead, when the reader lets the film tell their numbers. */
  counted?: Partial<Omit<Filmed, "counted">>;
};

/** One picture, how the stones come to it, and how long it stands. */
export type Beat = {
  picture: Picture;
  way: Way;
  /** The flight, and then how long the picture stands, in thousandths of a second. */
  ms: number;
  hold: number;
  words?: Words;
  over?: readonly Over[];
  /** A band of light goes once over the wall when it is laid. */
  sweep?: boolean;
  /** A tick in the hand when the stones are set. */
  tick?: "light" | "medium";
  /** It stands on a white page: before it the stones pave the whole wall, and a light turns it (./play.ts). */
  day?: boolean;
  /** It is their film in its wall, and takes all the room there is (scenery.FILM_FRAME). */
  framed?: boolean;
  /** Something is done under its words: they begin as high as under the film, and the picture stands so much higher. */
  raised?: boolean;
  /** It is in the film, and says this there. What has none is not in it. */
  film?: Filmed;
  /** And not even then, unless they let the film tell their numbers: how many days they came, how often they prayed and what
   *  they gave is not done to be seen (Matthew 6:1-6). */
  hidden?: boolean;
};

/** One thin track at the top of the screen. */
export type Scene = { id: string; beats: Beat[] };

/** What is in the app today, counted from its own files. */
export type InPurify = { saints: number; works: number; history: number; languages: number };

/** A picture that is there, with how large it is: a wall is laid round it. */
export type Shown = { src: string; w: number; h: number; /** What may leave the phone in its place, in the film (./film/leaves.ts). */ leaves?: Shown };
/** The pictures the story may show, by what they are for. Whichever could not be had is not there. */
export type Pictures = { came?: Shown; patron?: Shown; nativity?: Shown };

const W = "wrappedNew.";
/** What the film ends on: where all of it is. */
const ADDRESS = "purifyapp.net";

/** An icon is not drawn past this many points wide for each of its own hundred pixels. */
const SHARP = 62;

/** Between one fact and the next. It binds to what is before it: no line begins with the dot. */
const between = "\u00a0· ";
/** A verse longer than this is not read in the time a picture of the film stands. */
const FILM_VERSE = 125;
/** What belongs together stands on one line: "St." and the name, a number and what it counts, on whichever side of it, and a
 *  name and the ending that some languages set to it with a hyphen ("Purify-ის"). */
const whole = (text: string): string => text.replace(/\b(Sts?\.) |(\d) (?=\p{L})|(:) (?=\d)/gu, "$1$2$3\u00a0").replace(/(\p{L}-)(?=\p{L})/gu, "$1\u2060");
const joined = <T extends Partial<Words>>(words: T): T => ({ ...words, ...(words.head && { head: whole(words.head) }), ...(words.line && { line: whole(words.line) }) });
/** So all the words of a picture, on the screen and in the film. */
const bound = ({ words, film, ...beat }: Beat): Beat => ({
  ...beat,
  words: words && joined(words),
  film: film && { ...joined(film), counted: film.counted && joined(film.counted) },
});
/** How long words are on the screen before they have been read, with a look at the picture. A list of names is not read to
 *  its end, a verse is. */
const readIn = (head: string, line = "", verse = ""): number => 900 + 45 * (head.length + Math.min(line.length, 100)) + 42 * verse.length;

export type Telling = {
  year: ReaderYear | null;
  /** There is a year with an account, and this phone could not reach it: Purify's own is told, and where theirs is. */
  away?: boolean;
  who: Who;
  purify: InPurify;
  pictures: Pictures;
  /** The look of 2026 is theirs: from before, or since they saved or shared their film a moment ago. */
  gift?: boolean;
  /** This phone can make neither a film nor a picture of it. */
  filmless?: boolean;
  /** It could make a picture of it, and no film. */
  picture?: boolean;
};

/** The first stone. It falls at once, and lies there until the year has been put together. */
const stone = (say: Say): Beat => ({ picture: oneStone(), way: "fall", ms: 1500, hold: 1600, tick: "light", words: { head: say.t(`${W}open.stone`) } });
export const waiting = (say: Say): Scene[] => [{ id: "open", beats: [bound({ ...stone(say), hold: Infinity })] }];

export function storyOf({ year, away = false, who, purify, pictures, gift, filmless, picture }: Telling, say: Say): Scene[] {
  const { t, tn } = say;
  const way = wayOf(who);
  // Who came for quiet is given time.
  const slow = who.aim === "quiet" ? 1.25 : 1;
  const flight = (ms: number) => Math.round(ms * slow);
  const beat = (picture: Picture, head: string, more: Partial<Beat> & { line?: string; spoken?: string } = {}): Beat => {
    const { line, spoken, ms = flight(1900), hold = flight(3400), ...rest } = more;
    const verse = rest.over?.find((o) => o.kind === "verse");
    // The words come when the stones begin to lie, well before the last of them does.
    return { picture, way, ms, hold: Math.max(hold, Math.round(readIn(head, line, verse?.text) * slow - ms * 0.4)), tick: "light", words: { head, line, spoken }, ...rest };
  };
  /** An icon as it is, whole, in a wall laid round it. */
  const icon = ({ src, w, h }: Shown, alt: string): Pick<Beat, "picture" | "over"> => {
    const wide = (w * SHARP) / 100;
    return { picture: scenery.iconWall(w / h, wide), over: [{ kind: "icon", src, alt, at: scenery.iconPlace(w / h, wide) }] };
  };
  /** The first of them by name, and how many more there are. */
  const namesOf = (names: readonly string[], most: number): string => [...names.slice(0, most), ...(names.length > most ? [tn(`${W}more`, names.length - most)] : [])].join(between);
  const told = year?.came ? year : null;
  const scenes: Scene[] = [];
  const scene = (id: string, ...beats: (Beat | null)[]) => {
    const own = beats.filter((b) => b !== null).map(bound);
    if (own.length) scenes.push({ id, beats: own });
  };
  scene(
    "open",
    stone(say),
    beat(yearPicture(NAME_YEAR), told ? (told.name ? t(`${W}open.named`, { name: told.name }) : t(`${W}open.year`)) : t(`${W}open.ours`), {
      way: "gather",
      ms: 3000,
      hold: 3000,
      sweep: true,
      tick: "medium",
      spoken: String(NAME_YEAR),
      line: t(`${W}${told ? (told.first ? "open.first" : "open.since") : away ? "away" : "open.oursLine"}`),
      film: told ? { head: t(`${W}film.mine`) } : { head: t(`${W}open.ours`), line: t(`${W}open.oursLine`) },
    }),
  );

  if (told) {
    if (told.first) {
      const name = t("profile.badge.first_year");
      scene(
        "badge",
        beat(firstYear(TOLD_YEAR), t(`${W}badge.head`), { way: way === "gather" ? "ring" : way, ms: flight(2200), hold: flight(2400), sweep: true, film: { head: t(`${W}film.first`) } }),
        // And it is theirs: the badge itself, as it stands on their profile.
        beat(scenery.badgeRing(), name, { way: "ring", line: t(`${W}badge.line`), over: [{ kind: "medal", at: scenery.BADGE_PLACE, id: "first_year", name }], tick: "medium" }),
      );
    }
    const { day, feast, saint } = told.came!;
    const whose = feast ? t(`${W}came.feast`, { feast: t(`${W}feast.${feast}`) }) : saint ? t(`${W}came.saint`, { saint: say.saint(saint.name) }) : null;
    const seen = feast ? null : pictures.came;
    const aim = who.aim ? t(`${W}came.for.${who.aim}`) : null;
    scene(
      "came",
      beat(scenery.dayLeaf(Number(day.slice(8))), t(`${W}came.head`, { day: say.day(day) }), {
        line: [aim, seen ? null : whose].filter(Boolean).join(" ") || undefined,
        film: { head: t(`${W}film.came`, { day: say.day(day) }), line: (!seen?.leaves && whose) || undefined },
      }),
      seen && whose ? beat(oneStone(), whose, { ...icon(seen, saint!.name), film: seen.leaves && { head: whose, ...icon(seen.leaves, saint!.name) } }) : null,
    );
    if (told.days.length > 1) {
      const top = told.months.reduce((a, b) => (b.days > a.days ? b : a));
      const row = say.rtl ? told.months.toReversed() : told.months;
      const long = told.days.length >= 20 && told.months.filter((m) => m.days).length > 2;
      scene(
        "days",
        beat(dome(told.days.length), t(`${W}days.head`), { way: "count", ms: flight(Math.min(3600, 1700 + told.days.length * 9)), spoken: String(told.days.length), line: t(`${W}days.${fewDays(told.days.length) ? "large" : "line"}`), sweep: true, film: { head: t(`${W}film.stones`), picture: dome(told.days.length, false), counted: { head: t(`${W}film.days`), picture: dome(told.days.length) } } }),
        long
          ? beat(months(row.map((m) => m.days), row.map((m) => say.month(m.month, true))), t(`${W}months.head`, { month: say.month(top.month) }), { line: tn(`${W}months.line`, top.days), way: "pour", ms: flight(2200), film: { head: t(`${W}film.month`, { month: say.month(top.month) }), spare: 3 } })
          : null,
      );
    }

    const parts: Record<Part, () => void> = {
      prayed: () => {
        if (told.prayed < 3) return;
        scene(
          "prayed",
          beat(number(String(told.prayed)), t(`${W}prayed.head`), { spoken: String(told.prayed), hidden: true, film: { head: t(`${W}film.prayed`) } }),
          beat(scenery.candle(), t(`${W}prayed.which`), { line: t(`${W}prayed.${who.faith === "other" ? "yours" : "god"}`), way: "rise", hidden: true }),
        );
      },
      run: () => {
        if (!told.run || told.run.days < 3) return;
        const { from, days } = told.run;
        if (who.faith === "orthodox")
          scene(
            "run",
            beat(rope(days), t(`${W}run.head`), {
              way: "count",
              ms: flight(Math.min(3400, 1600 + days * 30)),
              spoken: String(days),
              line: t(`${W}run.knots`, { day: say.day(from) }),
              over: [{ kind: "cross", at: crossAt(ROPE_CROSS.cx, ROPE_CROSS.top, ROPE_CROSS.high) }],
              hidden: true,
              film: { head: t(`${W}film.run`), line: t(`${W}run.knots`, { day: say.day(from) }) },
            }),
          );
        else {
          const line = tn(`${W}run.stones`, days, { day: say.day(from) });
          scene("run", beat(road(days), t(`${W}run.head`), { way: "walk", ms: flight(2400), line, hidden: true, film: { head: t(`${W}film.run`), line } }));
        }
      },
      finished: () => {
        const names = told.finished.map((f) => (f.plan ? t(`plans.${f.plan}.name`) : f.title!));
        // Four by name, and the rest as a number: the line stays one that is read at a glance.
        const head = t(`${W}finished.head`);
        if (names.length) scene("finished", beat(scenery.scroll(), head, { line: namesOf(names, names.length > 5 ? 4 : 5), film: { head, line: namesOf(names, 3) } }));
      },
      kept: () => {
        const { verses, marks, notes, saints, verse } = told.kept;
        const line = Object.entries({ verses, marks, notes, saints }).flatMap(([what, n]) => (n ? [tn(`${W}kept.${what}`, n)] : [])).join(between);
        const film: Filmed = { head: t(`${W}film.kept`), line, ...(verse && verse.text.length > FILM_VERSE ? { picture: scenery.openBook(), over: [] } : {}) };
        if (verse) scene("kept", beat(scenery.verseLeaf(), t(`${W}kept.head`), { line, over: [{ kind: "verse", at: scenery.VERSE_PLACE, ...verse }], film }));
        else if (Math.max(verses, marks, notes, saints) > 2) scene("kept", beat(scenery.openBook(), t(`${W}kept.head`), { line, film }));
      },
      feasts: () => {
        if (!told.feasts.length) return;
        const names = told.feasts.map((f) => t(`${W}feast.${f}`));
        const first = t(`${W}feasts.nativityLine`);
        scene(
          "feasts",
          beat(arcade(names.length), t(`${W}feasts.${names.length > 1 ? "head" : "single"}`), { line: names.join(between), sweep: true, hold: flight(3900), film: { head: t(`${W}film.feasts`), line: namesOf(names, names.length > 4 ? 3 : 4) } }),
          told.feasts.includes("nativity-of-christ") && pictures.nativity
            ? beat(oneStone(), t(`${W}feasts.nativity`), {
                ...icon(pictures.nativity, t(`${W}feast.nativity-of-christ`)),
                line: first,
                film: { head: t(`${W}film.nativity`), line: first },
              })
            : null,
        );
      },
      patron: () => {
        if (!told.patron || !pictures.patron) return;
        const { name, day: own, here } = told.patron;
        // Where the icon may not leave the phone, the film shows the leaf of the saint's day.
        const mine = { head: t(`${W}film.patron`, { saint: say.saint(name) }), line: own ? t(`${W}patron.day`, { day: say.day(own) }) : undefined };
        const film = pictures.patron.leaves ? { ...mine, ...icon(pictures.patron.leaves, name) } : own ? { ...mine, picture: scenery.dayLeaf(Number(own.slice(8))), over: [] } : undefined;
        scene("patron", beat(oneStone(), t(`${W}patron.head`, { saint: say.saint(name) }), { ...icon(pictures.patron, name), line: own ? t(`${W}patron.${here ? "here" : "day"}`, { day: say.day(own) }) : undefined, film }));
      },
      given: () => {
        const { amens, words, greetings } = told.given;
        const all = amens + words + greetings;
        if (!all) return;
        const line = [amens && tn(`${W}given.amens`, amens), words && tn(`${W}given.words`, words), greetings && tn(`${W}given.greetings`, greetings)].filter(Boolean).join(between);
        scene("given", beat(ripples(all), t(`${W}given.head`), { way: "ring", line, hidden: true, film: { head: t(`${W}film.given`), line } }));
      },
      badges: () => {
        if (!told.badges.length) return;
        const name = (id: BadgeId) => t(`profile.badge.${id}`);
        const laid = (ids: readonly BadgeId[]) => {
          const shown = ids.slice(0, 6);
          return { picture: scenery.roundels(shown.length), over: scenery.roundelPlaces(shown.length).map((at, i) => ({ kind: "medal" as const, at, id: shown[i], name: name(shown[i]) })) };
        };
        const filmed = (ids: readonly BadgeId[]) => ({ ...laid(ids), line: namesOf(ids.map(name), ids.length > 4 ? 3 : 4) });
        // "Forty Days" is a number of days. And one badge alone is told in the app: "badges" is said of several.
        const uncounted = told.badges.filter((id) => !id.startsWith("streak_"));
        const { picture, over } = laid(told.badges);
        scene(
          "badges",
          beat(picture, t(`${W}badges.${told.badges.length > 1 ? "head" : "single"}`), {
            line: namesOf(told.badges.map(name), 6),
            over,
            hidden: uncounted.length < 2,
            film: told.badges.length > 1 ? { head: t(`${W}film.badges`), ...filmed(uncounted.length > 1 ? uncounted : told.badges), counted: filmed(told.badges) } : undefined,
          }),
        );
      },
    };
    for (const part of orderOf(who)) parts[part]();
  }

  // And Purify's own first year: quick, each month in the picture it is remembered by. In a reader's own film as many of
  // them as there is time for.
  const month = (m: number, picture: Picture, by: Way, spare: number, more?: Partial<Beat>): Beat => {
    const head = t(`${W}month.${m}`);
    return beat(picture, head, { way: by, ms: 1500, hold: 2400, line: t(`${W}month.${m}Line`, { month: say.month(m), day: say.day(`${TOLD_YEAR}-08-06`) }), film: { head, line: say.month(m), spare }, ...more });
  };
  scene(
    "ours",
    beat(scenery.mark(), t(`${W}ours.${told ? "head" : "mark"}`), {
      way: "through",
      ms: 2200,
      hold: 3600,
      sweep: true,
      tick: "medium",
      line: t(`${W}ours.${who.faith === "unsaid" ? "orthodox" : who.faith}`, { day: say.day(FIRST_DAY) }),
      over: [{ kind: "cross", at: scenery.MARK_CROSS }],
      film: { head: t(`${W}ours.${told ? "head" : "mark"}`), line: t(`${W}ours.orthodox`, { day: say.day(FIRST_DAY) }) },
    }),
  );
  scene(
    "months",
    month(5, scenery.doors(), "walk", 5),
    month(6, scenery.shelf(), "turn", 7),
    month(7, scenery.lyre(), "ring", 8),
    month(8, scenery.grapes(), "gather", 6),
    month(9, scenery.screens(), "turn", 11),
    month(10, scenery.bell(), "swing", 9),
    month(11, scenery.quill(), "pour", 10),
    month(12, scenery.snow(), "snow", 4, { ms: 2100 }),
  );
  const now = { head: t(`${W}now.head`), line: [tn(`${W}now.works`, purify.works), tn(`${W}now.history`, purify.history), tn(`${W}now.languages`, purify.languages)].join(between) };
  scene("now", beat(number(String(purify.saints)), now.head, { way: "gather", spoken: String(purify.saints), line: now.line, film: now }));
  scene("next", beat(scenery.ship(), t(`${W}next.head`), { way: "ring", ms: 2200, line: t(`${W}next.line`) }));

  // The last picture is theirs: what somebody from where they come from knows at a glance.
  const last = {
    orthodox: () => beat(scenery.church(), t(`${W}last.glory`), { over: [{ kind: "cross", at: scenery.CHURCH_CROSS }] }),
    catholic: () => beat(scenery.loaves(), t(`${W}last.glory`)),
    protestant: () => beat(scenery.openBook(), t(`${W}last.thanks`)),
    christian: () => beat(scenery.fish(), t(`${W}last.thanks`)),
    other: () => beat(scenery.lamp(), t(`${W}last.you`)),
    unsaid: () => beat(scenery.lamp(), t(`${W}last.glory`)),
  }[who.faith]();
  const line = away ? "away" : `last.${who.returning ? "back" : (who.faith === "orthodox" && who.goes) || who.faith === "unsaid" ? "chrysostom" : who.faith === "other" ? "open" : "parish"}`;
  scene("last", {
    ...last,
    raised: away,
    ms: flight(2600),
    sweep: true,
    tick: "medium",
    words: { ...last.words!, line: t(`${W}${line}`) },
    // "Thank you for being here" is ours to say, not theirs.
    film: { head: who.faith === "other" ? t(`${W}${told ? "film.mine" : "open.ours"}`) : last.words!.head, line: ADDRESS },
  });
  // Whose year could not be reached is asked for it again instead.
  if (away) return scenes;

  // All of it as a film of their own, to keep and to send. Saved or shared, either one, and the look of 2026 is theirs. It
  // stands there until the reader goes on (components/wrapped/WrappedFilm.tsx).
  if (!filmless) scene("film", beat(scenery.filmWall(), t(`${W}film.${told ? "head" : "ours"}${picture ? "Still" : ""}`), { hold: Infinity, framed: true, over: [{ kind: "film", at: scenery.FILM_PLACE }] }));
  // The same stones by day, and for the look's floor their own year (./stones/day.ts).
  const own = floorDays(told?.days);
  if (gift)
    scene("gift", {
      picture: yearFloor(own),
      way: "pave",
      ms: 3000,
      hold: 4000,
      day: true,
      raised: true,
      tick: "medium",
      words: { head: t("earn.yours", { name: t(`${W}look.name`) }), line: t(`${W}look.${own ? "yours" : "ours"}`) },
    });
  return scenes;
}
