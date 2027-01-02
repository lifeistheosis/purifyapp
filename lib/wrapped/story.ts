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
);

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
  /** Nothing of it leaves the phone in the video unless the reader asks for it: their prayer is theirs (Matthew 6:5-6). */
  hidden?: boolean;
};

/** One thin track at the top of the screen. */
export type Scene = { id: string; beats: Beat[] };

/** What is in the app today, counted from its own files. */
export type InPurify = { saints: number; works: number; history: number; languages: number };

/** A picture that is there, with how large it is: a wall is laid round it. */
export type Shown = { src: string; w: number; h: number };
/** The pictures the story may show, by what they are for. Whichever could not be had is not there. */
export type Pictures = { came?: Shown; patron?: Shown; nativity?: Shown };

const W = "wrappedNew.";

/** An icon is not drawn past this many points wide for each of its own hundred pixels. */
const SHARP = 62;

const between = " · ";
/** "St." never ends a line, apart from the name it belongs to. */
const whole = (text: string): string => text.replace(/\b(Sts?\.) /g, "$1\u00a0");

export type Telling = {
  year: ReaderYear | null;
  /** There is a year with an account, and this phone could not reach it: Purify's own is told, and where theirs is. */
  away?: boolean;
  who: Who;
  purify: InPurify;
  pictures: Pictures;
};

/** The first stone. It falls at once, and lies there until the year has been put together. */
const stone = (say: Say): Beat => ({ picture: oneStone(), way: "fall", ms: 1500, hold: 1300, tick: "light", words: { head: say.t(`${W}open.stone`) } });
export const waiting = (say: Say): Scene[] => [{ id: "open", beats: [{ ...stone(say), hold: Infinity }] }];

export function storyOf({ year, away = false, who, purify, pictures }: Telling, say: Say): Scene[] {
  const { t, tn } = say;
  const way = wayOf(who);
  // Who came for quiet is given time.
  const slow = who.aim === "quiet" ? 1.25 : 1;
  const flight = (ms: number) => Math.round(ms * slow);
  const beat = (picture: Picture, head: string, more: Partial<Beat> & { line?: string; spoken?: string } = {}): Beat => {
    const { line, spoken, ...rest } = more;
    return { picture, way, ms: flight(1900), hold: flight(3400), tick: "light", words: { head: whole(head), line: line && whole(line), spoken }, ...rest };
  };
  /** An icon as it is, whole, in a wall laid round it. */
  const icon = ({ src, w, h }: Shown, alt: string): Pick<Beat, "picture" | "over"> => {
    const wide = (w * SHARP) / 100;
    return { picture: scenery.iconWall(w / h, wide), over: [{ kind: "icon", src, alt, at: scenery.iconPlace(w / h, wide) }] };
  };
  /** The first of them by name, and how many more there are. */
  const namesOf = (names: readonly string[], most: number): string => [...names.slice(0, most), ...(names.length > most ? [tn(`${W}more`, names.length - most)] : [])].join(between);
  const told = year?.came ? year : null;
  const scenes: Scene[] = [
    {
      id: "open",
      beats: [
        stone(say),
        beat(yearPicture(NAME_YEAR), told ? (told.name ? t(`${W}open.named`, { name: told.name }) : t(`${W}open.year`)) : t(`${W}open.ours`), {
          way: "gather",
          ms: 3000,
          hold: 3000,
          sweep: true,
          tick: "medium",
          spoken: String(NAME_YEAR),
          line: t(`${W}${told ? (told.first ? "open.first" : "open.since") : away ? "away" : "open.oursLine"}`),
        }),
      ],
    },
  ];
  const scene = (id: string, ...beats: (Beat | null)[]) => {
    const own = beats.filter((b) => b !== null);
    if (own.length) scenes.push({ id, beats: own });
  };

  if (told) {
    if (told.first) scene("badge", beat(firstYear(TOLD_YEAR), t(`${W}badge.head`), { line: t(`${W}badge.line`), way: way === "gather" ? "ring" : way, ms: flight(2200), hold: flight(3900), sweep: true, tick: "medium" }));
    const { day, feast, saint } = told.came!;
    const whose = feast ? t(`${W}came.feast`, { feast: t(`${W}feast.${feast}`) }) : saint ? t(`${W}came.saint`, { saint: say.saint(saint.name) }) : null;
    const seen = feast ? null : pictures.came;
    const aim = who.aim ? t(`${W}came.for.${who.aim}`) : null;
    scene(
      "came",
      beat(scenery.dayLeaf(Number(day.slice(8))), t(`${W}came.head`, { day: say.day(day) }), { line: [aim, seen ? null : whose].filter(Boolean).join(" ") || undefined }),
      seen && whose ? beat(oneStone(), whose, icon(seen, saint!.name)) : null,
    );
    if (told.days.length > 1) {
      const top = told.months.reduce((a, b) => (b.days > a.days ? b : a));
      const row = say.rtl ? told.months.toReversed() : told.months;
      const long = told.days.length >= 20 && told.months.filter((m) => m.days).length > 2;
      scene(
        "days",
        beat(dome(told.days.length), t(`${W}days.head`), { way: "count", ms: flight(Math.min(3600, 1700 + told.days.length * 9)), spoken: String(told.days.length), line: t(`${W}days.${fewDays(told.days.length) ? "large" : "line"}`), sweep: true }),
        long
          ? beat(months(row.map((m) => m.days), row.map((m) => say.month(m.month, true))), t(`${W}months.head`, { month: say.month(top.month) }), { line: tn(`${W}months.line`, top.days), way: "pour", ms: flight(2200) })
          : null,
      );
    }

    const parts: Record<Part, () => void> = {
      prayed: () => {
        if (told.prayed < 3) return;
        scene(
          "prayed",
          beat(number(String(told.prayed)), t(`${W}prayed.head`), { spoken: String(told.prayed), hidden: true }),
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
            }),
          );
        else scene("run", beat(road(days), t(`${W}run.head`), { way: "walk", ms: flight(2400), line: tn(`${W}run.stones`, days, { day: say.day(from) }) }));
      },
      finished: () => {
        const names = told.finished.map((f) => (f.plan ? t(`plans.${f.plan}.name`) : f.title!));
        // Four by name, and the rest as a number: the line stays one that is read at a glance.
        if (names.length) scene("finished", beat(scenery.scroll(), t(`${W}finished.head`), { line: namesOf(names, names.length > 5 ? 4 : 5) }));
      },
      kept: () => {
        const { verses, marks, notes, saints, verse } = told.kept;
        const line = Object.entries({ verses, marks, notes, saints }).flatMap(([what, n]) => (n ? [tn(`${W}kept.${what}`, n)] : [])).join(between);
        if (verse) scene("kept", beat(scenery.verseLeaf(), t(`${W}kept.head`), { line, over: [{ kind: "verse", at: scenery.VERSE_PLACE, ...verse }], hold: flight(4600) }));
        else if (Math.max(verses, marks, notes, saints) > 2) scene("kept", beat(scenery.openBook(), t(`${W}kept.head`), { line }));
      },
      feasts: () => {
        if (!told.feasts.length) return;
        scene(
          "feasts",
          beat(arcade(told.feasts.length), t(`${W}feasts.${told.feasts.length > 1 ? "head" : "single"}`), { line: told.feasts.map((f) => t(`${W}feast.${f}`)).join(between), sweep: true, hold: flight(3900) }),
          told.feasts.includes("nativity-of-christ") && pictures.nativity ? beat(oneStone(), t(`${W}feasts.nativity`), { ...icon(pictures.nativity, t(`${W}feast.nativity-of-christ`)), line: t(`${W}feasts.nativityLine`) }) : null,
        );
      },
      patron: () => {
        if (!told.patron || !pictures.patron) return;
        const { name, day: own, here } = told.patron;
        scene("patron", beat(oneStone(), t(`${W}patron.head`, { saint: say.saint(name) }), { ...icon(pictures.patron, name), line: own ? t(`${W}patron.${here ? "here" : "day"}`, { day: say.day(own) }) : undefined }));
      },
      given: () => {
        const { amens, words, greetings } = told.given;
        const all = amens + words + greetings;
        if (!all) return;
        scene(
          "given",
          beat(ripples(all), t(`${W}given.head`), {
            way: "ring",
            line: [amens && tn(`${W}given.amens`, amens), words && tn(`${W}given.words`, words), greetings && tn(`${W}given.greetings`, greetings)].filter(Boolean).join(between),
          }),
        );
      },
      badges: () => {
        const shown = told.badges.slice(0, 6);
        if (!shown.length) return;
        const names = told.badges.map((id) => t(`profile.badge.${id}`));
        scene("badges", beat(scenery.roundels(shown.length), t(`${W}badges.${shown.length > 1 ? "head" : "single"}`), { line: namesOf(names, 6), over: scenery.roundelPlaces(shown.length).map((at, i) => ({ kind: "medal", at, id: shown[i], name: names[i] })) }));
      },
    };
    for (const part of orderOf(who)) parts[part]();
  }

  // And Purify's own first year: quick, each month in the picture it is remembered by.
  const month = (m: number, picture: Picture, by: Way, more?: Partial<Beat>): Beat => beat(picture, t(`${W}month.${m}`), { way: by, ms: 1500, hold: 2500, line: t(`${W}month.${m}Line`, { month: say.month(m), day: say.day(`${TOLD_YEAR}-08-06`) }), ...more });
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
    }),
  );
  scene(
    "months",
    month(5, scenery.doors(), "walk"),
    month(6, scenery.shelf(), "turn"),
    month(7, scenery.lyre(), "ring"),
    month(8, scenery.grapes(), "gather"),
    month(9, scenery.screens(), "turn"),
    month(10, scenery.bell(), "swing"),
    month(11, scenery.quill(), "pour"),
    month(12, scenery.snow(), "snow", { ms: 2100 }),
  );
  scene("now", beat(number(String(purify.saints)), t(`${W}now.head`), { way: "gather", spoken: String(purify.saints), line: [tn(`${W}now.works`, purify.works), tn(`${W}now.history`, purify.history), tn(`${W}now.languages`, purify.languages)].join(between) }));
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
  scene("last", { ...last, ms: flight(2600), sweep: true, tick: "medium", words: { ...last.words!, line: whole(t(`${W}${line}`)) } });

  // And the look of 2026 is theirs: the same stones by day, and for its floor their own year (./stones/day.ts). Whose year
  // could not be reached is asked for it again instead.
  const own = floorDays(told?.days);
  if (!away)
    scene("gift", {
      picture: yearFloor(own),
      way: "pave",
      ms: 3000,
      hold: 4000,
      day: true,
      tick: "medium",
      words: { head: t("earn.yours", { name: t(`${W}look.name`) }), line: t(`${W}look.${own ? "yours" : "ours"}`) },
    });
  return scenes;
}
