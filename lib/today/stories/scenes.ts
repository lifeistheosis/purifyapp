// The shelf of scenes behind the saints' stories (N33): an old photograph of a place, under one word. Whoever writes a story
// gives a card a scene by its word ("scene": "desert"), so a new saint costs his text, and a new photograph only where the
// shelf has none. A scene shows the kind of place the card tells of and never claims to be that place: its line says where
// and when it was taken, as its record says it.
//
// The pictures are the website's, in the covers' folder (lib/media/streamed.ts), and the apps carry none: with no signal a card
// keeps the saint's icon. Until the live website has them, a build for Ven's own phone carries them by itself
// (scripts/lib/not-live.mjs). Each is public domain, so it needs no credit on the card; its whole record, and the pictures that
// were left out, are in docs/licensing/STORY_SCENES.md. How one is cut and toned, and how one is added:
// docs/plans/update-notes/system/today/scenes/.

export type Scene = {
  /** Three wide by four tall, its AVIF beside it. A picture that is replaced gets a new name. */
  file: string;
  /** What is seen, for a reader who cannot see it. */
  alt: string;
  /** The line at the card's foot: the place and the year. */
  line: string;
  /** Who made it and who keeps it. The picture carries it, as History's card does. */
  credit: string;
  /** What a low screen keeps in view, in percent from the top. */
  focus: number;
  /** The record its rights were read on, and what it says. */
  record: string;
  rights: string;
};

const COLONY = "American Colony Photo Department, Jerusalem; Library of Congress";
const COLONY_OR_MATSON = "American Colony Photo Department or Matson Photo Service, Jerusalem; Library of Congress";
const LOC = "No known restrictions on publication";

export const SCENES = {
  nile: {
    file: "/covers/scenes/nile.v1.jpg",
    alt: "A village among palms by still water, a woman and children on the bank.",
    line: "Memphis, Egypt, about 1900 to 1920",
    credit: COLONY,
    focus: 34,
    record: "https://www.loc.gov/pictures/item/2019692996/",
    rights: LOC,
  },
  church: {
    file: "/covers/scenes/church.v1.jpg",
    alt: "The nave of an old church, its columns leading to the icon screen.",
    line: "Church of the Nativity, Bethlehem, 1898 to 1946",
    credit: COLONY_OR_MATSON,
    focus: 50,
    record: "https://www.loc.gov/pictures/item/2019697137/",
    rights: LOC,
  },
  tomb: {
    file: "/covers/scenes/tomb.v1.jpg",
    alt: "A dark chamber cut into the rock, two small openings for the dead in its far wall.",
    line: "A rock tomb outside Jerusalem, about 1920 to 1933",
    credit: COLONY,
    focus: 48,
    record: "https://www.loc.gov/pictures/item/2019696216/",
    rights: LOC,
  },
  cave: {
    file: "/covers/scenes/cave.v1.jpg",
    alt: "From inside a dark cave, daylight on the mountains, and a monastery small in the valley.",
    line: "From a cave on Mount Sinai, 1898 to 1946",
    credit: COLONY_OR_MATSON,
    focus: 40,
    record: "https://www.loc.gov/pictures/item/2019697090/",
    rights: LOC,
  },
  desert: {
    file: "/covers/scenes/desert.v1.jpg",
    alt: "Footprints going up a dune, and nobody in sight.",
    line: "Dunes in Egypt, about 1934",
    credit: COLONY,
    focus: 46,
    record: "https://www.loc.gov/pictures/item/2019707119/",
    rights: LOC,
  },
  constantine: {
    file: "/covers/scenes/constantine.v1.jpg",
    alt: "St. Constantine in gold mosaic, holding his city in his hands.",
    line: "Mosaic, Hagia Sophia, Constantinople, 10th century",
    credit: "Byzantine mosaicists; photograph by Myrabella, 2013",
    focus: 20,
    record: "https://commons.wikimedia.org/wiki/File:Hagia_Sophia_Southwestern_entrance_mosaics_2.jpg",
    rights: "Public domain",
  },
} as const satisfies Record<string, Scene>;

export type SceneWord = keyof typeof SCENES;
