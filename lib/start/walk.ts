// Your first Liturgy (2.1, N27: "your first liturgy system full revamp"): its six parts, in the order a visitor meets them.
// Until 2.1 the guide asked three questions before it told anything, and its longest part left out the heart of the service.
// Now it gives first and asks last: ten short answers; what there is at the door, what is noticed, and the service itself,
// each beside a plan of the church that shows where; what comes after; and at the end the kind of church, and the day.
//
// Every line is a line of the catalog, in the order of docs/plans/update-notes/prayers/newcomer-words.md, where each says what
// it rests on. They wait for the priest, so these pages stand in a test build alone (lib/build/testBuild.ts); everybody else
// has the guide of 1.7 (components/start/liturgy/). The kinds of church and their customs are that guide's own, as they are
// (./firstLiturgy.ts), and so is the reader's plan on the device (./liturgyPlan.ts).

/** What the plan of the church draws, and an item can point to (components/start/walk/ChurchPlan.tsx). */
export type Thing = "door" | "candles" | "icon" | "people" | "benches" | "singers" | "screen" | "doors" | "step" | "altar" | "table";

/**
 * Where a thing happens, in the plan's own steps: 400 from the door, in the west, at the left, to the wall behind the altar, in
 * the east, at the right. `way`: the mark goes there by the way the Gospel book and the gifts are carried.
 */
export type Place = { at: readonly [x: number, y: number]; shows?: readonly Thing[]; way?: true };

/** A text quoted as it is printed. A Father's and a council's has its name in the reader's language; the Bible's says where. */
export type WalkQuote = { text: string; of?: string; at?: string; href: string };

export type WalkItem = {
  id: string;
  title: string;
  /** Its answer in one line, where the part is read at a glance. */
  short?: string;
  body: string;
  why?: { line?: string; quotes: readonly WalkQuote[] };
  door?: { label: string; href: string };
  place?: Place;
};

export type WalkPart = { id: string; slug: string; title: string; lead?: string; items: readonly WalkItem[] };

const ours = (key: string) => `newcomer.liturgy.${key}`;
const kept = (key: string) => `start.liturgy.${key}`;

export const GUIDE = "/start/first-liturgy";

const BEFORE: WalkPart = {
  id: "before",
  slug: "before-you-go",
  title: kept("part.before.title"),
  lead: ours("part.before.short"),
  items: [
    { id: "do", title: ours("before.do.title"), short: ours("before.do.short"), body: ours("before.do.body") },
    { id: "communion", title: kept("during.communion.title"), short: ours("before.communion.short"), body: ours("before.communion.body") },
    { id: "time", title: ours("before.time.name"), short: ours("before.time.short"), body: ours("before.time.notice") },
    { id: "arrive", title: kept("before.arrive.title"), short: ours("before.arrive.short"), body: ours("before.arrive.room") },
    { id: "length", title: kept("before.length.title"), short: ours("before.length.short"), body: ours("before.length.long") },
    { id: "wear", title: kept("before.wear.title"), short: ours("before.wear.short"), body: ours("before.wear.usual") },
    {
      id: "language",
      title: ours("before.language.title"),
      short: ours("before.language.short"),
      body: ours("before.language.body"),
      // The last part can be read early, by whoever wants to know before going.
      door: { label: kept("kind.title"), href: `${GUIDE}/which-church` },
    },
    { id: "children", title: kept("before.children.title"), short: ours("before.children.short"), body: ours("before.children.infancy") },
    { id: "cost", title: ours("before.cost.title"), short: ours("before.cost.short"), body: ours("before.cost.body") },
    { id: "priest", title: kept("before.priest.title"), short: ours("before.priest.short"), body: kept("before.priest.body") },
  ],
};

const ARRIVE: WalkPart = {
  id: "arrive",
  slug: "when-you-get-there",
  title: kept("part.arrive.title"),
  lead: kept("part.arrive.lead"),
  items: [
    { id: "narthex", title: kept("arrive.narthex.title"), body: ours("arrive.narthex.in"), place: { at: [58, 100], shows: ["door"] } },
    {
      id: "candles",
      title: kept("arrive.candles.title"),
      body: ours("arrive.candles.light"),
      why: {
        line: ours("why.lights"),
        quotes: [
          {
            text: "I am the light of the world: he that followeth me shall not walk in darkness, but shall have the light of life.",
            at: "John 8:12",
            href: "/bible/john/8#v12",
          },
        ],
      },
      place: { at: [66, 138], shows: ["candles"] },
    },
    {
      id: "cross",
      title: kept("during.cross.title"),
      body: ours("notice.cross"),
      why: { line: ours("why.sign"), quotes: [] },
      door: { label: "start.step.cross.title", href: "/prayers/learning/sign-of-the-cross" },
      place: { at: [114, 100] },
    },
    {
      id: "icons",
      title: ours("arrive.icon.title"),
      body: ours("arrive.icon.body"),
      why: {
        line: ours("why.icons"),
        quotes: [
          {
            text: "For the honour which is paid to the image passes on to that which the image represents, and he who reveres the image reveres in it the subject represented.",
            of: kept("source.nicaea2"),
            href: "/councils/second-nicaea/the-decree-on-the-holy-icons",
          },
        ],
      },
      place: { at: [174, 100], shows: ["icon"] },
    },
    { id: "place", title: kept("arrive.place.title"), body: ours("arrive.place.where"), place: { at: [114, 138], shows: ["people"] } },
  ],
};

const NOTICE: WalkPart = {
  id: "notice",
  slug: "what-you-will-notice",
  title: ours("part.notice.title"),
  items: [
    { id: "screen", title: kept("during.screen.title"), body: ours("notice.screen"), place: { at: [232, 100], shows: ["screen", "altar"] } },
    {
      id: "priest",
      title: ours("notice.priest.title"),
      body: ours("notice.priest.body"),
      why: {
        line: ours("why.east"),
        quotes: [
          {
            text: "Thus we all look to the East at our prayers, but few of us know that we are seeking our own old country, Paradise, which God planted in Eden in the East.",
            of: kept("source.basil"),
            at: "Chapter 27, section 66",
            href: "/saints/basil-the-great/on-the-holy-spirit#s27",
          },
        ],
      },
      place: { at: [285, 100], shows: ["altar"] },
    },
    { id: "singing", title: ours("notice.singing.title"), body: ours("notice.singing.body"), place: { at: [198, 160], shows: ["singers"] } },
    {
      id: "incense",
      title: kept("during.incense.title"),
      body: ours("notice.incense"),
      why: {
        quotes: [
          {
            text: "Let my prayer be set forth before thee as incense; the lifting up of my hands as an evening sacrifice.",
            at: "Psalm 140:2 (141:2 in most Bibles)",
            href: "/bible/psalms/140#v2",
          },
        ],
      },
      place: { at: [232, 78] },
    },
    { id: "standing", title: kept("during.standing.title"), body: ours("notice.standing"), place: { at: [114, 100], shows: ["people", "benches"] } },
  ],
};

const DURING: WalkPart = {
  id: "during",
  slug: "during-the-liturgy",
  title: kept("part.during.title"),
  lead: ours("part.during.halves"),
  items: [
    { id: "opening", title: ours("during.opening.title"), body: ours("during.opening.body"), place: { at: [285, 100], shows: ["altar"] } },
    { id: "little", title: ours("during.gospel.title"), body: ours("during.gospel.body"), place: { at: [285, 100], shows: ["doors"], way: true } },
    {
      id: "readings",
      title: kept("during.readings.title"),
      body: ours("during.readings.two"),
      why: {
        line: ours("why.readings"),
        quotes: [
          {
            text: "And on the day called Sunday, all who live in cities or in the country gather together to one place, and the memoirs of the apostles or the writings of the prophets are read, as long as time permits",
            of: kept("source.justin"),
            at: "Chapter 67",
            href: "/saints/justin-martyr/first-apology#s67",
          },
        ],
      },
      place: { at: [244, 100], shows: ["step"] },
    },
    { id: "great", title: ours("during.gifts.title"), body: ours("during.gifts.body"), place: { at: [285, 100], shows: ["table", "doors", "altar"], way: true } },
    {
      id: "creed",
      title: kept("during.creed.title"),
      body: ours("during.creed.all"),
      door: { label: kept("link.creed"), href: "/prayers/creed" },
      place: { at: [114, 100], shows: ["people"] },
    },
    {
      id: "heart",
      title: ours("during.heart.title"),
      body: ours("during.heart.body"),
      why: {
        line: ours("why.heart"),
        quotes: [
          { text: "Take, eat; this is my body.", at: "Matthew 26:26", href: "/bible/matthew/26#v26" },
          {
            text: "Drink ye all of it; For this is my blood of the new testament, which is shed for many for the remission of sins.",
            at: "Matthew 26:27-28",
            href: "/bible/matthew/26#v26",
          },
        ],
      },
      place: { at: [285, 100], shows: ["altar"] },
    },
    { id: "father", title: ours("during.father.title"), body: ours("during.father.body"), place: { at: [114, 100], shows: ["people"] } },
    {
      id: "communion",
      title: kept("during.communion.title"),
      body: ours("during.communion.see"),
      why: {
        line: ours("why.cup"),
        quotes: [
          {
            text: "For we being many are one bread, and one body: for we are all partakers of that one bread.",
            at: "1 Corinthians 10:17",
            href: "/bible/1-corinthians/10#v17",
          },
        ],
      },
      place: { at: [248, 100], shows: ["doors", "step"] },
    },
    { id: "bread", title: kept("during.bread.title"), body: ours("during.bread.take"), place: { at: [222, 100], shows: ["step"] } },
  ],
};

const AFTER: WalkPart = {
  id: "after",
  slug: "after-the-liturgy",
  title: kept("part.after.title"),
  items: [
    { id: "coffee", title: kept("after.coffee.title"), body: ours("after.coffee.stay") },
    { id: "priest", title: kept("after.priest.title"), body: ours("after.priest.greet") },
    { id: "again", title: kept("after.again.title"), body: ours("after.again.welcome") },
  ],
};

/** The kinds of church and their customs: what is asked comes last, and its words are the guide of 1.7's (./firstLiturgy.ts). */
const CUSTOMS: WalkPart = { id: "customs", slug: "which-church", title: kept("kind.title"), lead: ours("kind.choose"), items: [] };

export const WALK: readonly WalkPart[] = [BEFORE, ARRIVE, NOTICE, DURING, AFTER, CUSTOMS];

/** The page after the last part: the day, the checklist, and where to go on. */
export const READY = { slug: "you-are-ready", title: kept("ready.title") } as const;

/** How far a reader is at the end: one past the last part (LiturgyPlan.reached). */
export const AT_END = WALK.length + 1;

export const WALK_SLUGS: readonly string[] = [...WALK.map((p) => p.slug), READY.slug];

/** The address of the page a number stands for: a part's, or the end's. */
export const walkHref = (n: number): string => `${GUIDE}/${WALK[n - 1]?.slug ?? READY.slug}`;

/** A page of the guide by the last word of its address: its number, and its part, or none at the end. */
export function walkAt(slug: string): { n: number; part: WalkPart | null } | null {
  const i = WALK_SLUGS.indexOf(slug);
  return i < 0 ? null : { n: i + 1, part: WALK[i] ?? null };
}
