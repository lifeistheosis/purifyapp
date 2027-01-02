// The shelf of scenes behind the saints' stories (N33): an old photograph of a place, under one word. Whoever writes a story
// gives a card a scene by its word ("scene": "desert"), so a new saint costs his text, and a new photograph only where the
// shelf has none. A scene shows the kind of place the card tells of and never claims to be that place: its line says where
// and when it was taken, as its record says it. `shore`, `storm` and `waves` name no place, because their records name none.
//
// The pictures are the website's, in the covers' folder (lib/media/streamed.ts), and the apps carry none: with no signal a card
// keeps the saint's icon. Until the live website has them, a build for Ven's own phone carries them by itself
// (scripts/lib/not-live.mjs). Each is public domain, so it needs no credit on the card; its whole record, and the pictures that
// were left out, are in docs/licensing/STORY_SCENES.md. How one is cut and toned, and how one is added:
// docs/plans/update-notes/system/today/scenes/ and, for those from `jordan` on, docs/plans/update-notes/saints/story/scenes/.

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
  jordan: {
    file: "/covers/scenes/jordan.v1.jpg",
    alt: "A still river between leafy trees, seen from its bare bank.",
    line: "The river Jordan, 1898 to 1914",
    credit: COLONY,
    focus: 45,
    record: "https://www.loc.gov/pictures/item/2019698185/",
    rights: LOC,
  },
  judea: {
    file: "/covers/scenes/judea.v1.jpg",
    alt: "Bare, folded hills with a dark ravine running down between them.",
    line: "The Wilderness of Judea, 1934 to 1939",
    credit: COLONY,
    focus: 35,
    record: "https://www.loc.gov/pictures/item/2019708591/",
    rights: LOC,
  },
  choziba: {
    file: "/covers/scenes/choziba.v1.jpg",
    alt: "A monastery of pale stone built against a high cliff, above a dark cypress.",
    line: "St. George’s convent, 1898 to 1946",
    credit: COLONY_OR_MATSON,
    focus: 36,
    record: "https://www.loc.gov/pictures/item/2019697395/",
    rights: LOC,
  },
  jerusalem: {
    file: "/covers/scenes/jerusalem.v1.jpg",
    alt: "A narrow stone lane under arches, with a laden donkey and a few people far down it.",
    line: "Via Dolorosa, Jerusalem, 1898 to 1914",
    credit: COLONY,
    focus: 55,
    record: "https://www.loc.gov/pictures/item/2019698303/",
    rights: LOC,
  },
  prison: {
    file: "/covers/scenes/prison.v1.jpg",
    alt: "A cell cut in the rock, with one candle burning on a stone ledge.",
    line: "The Prison of the Antonia, about 1920 to 1933",
    credit: COLONY,
    focus: 36,
    record: "https://www.loc.gov/pictures/item/2019696185/",
    rights: LOC,
  },
  flock: {
    file: "/covers/scenes/flock.v1.jpg",
    alt: "A flock of sheep grazing close together on a bare hillside under a cloudy sky.",
    line: "A shepherd’s flock, 1898 to 1919",
    credit: COLONY,
    focus: 42,
    record: "https://www.loc.gov/pictures/item/2019697084/",
    rights: LOC,
  },
  ship: {
    file: "/covers/scenes/ship.v1.jpg",
    alt: "Two old sailing ships lie dark on still water, the low sun behind them.",
    line: "Ships on the Dead Sea, 1898 to 1946",
    credit: COLONY_OR_MATSON,
    focus: 38,
    record: "https://www.loc.gov/pictures/item/2019697032/",
    rights: LOC,
  },
  dawn: {
    file: "/covers/scenes/dawn.v1.jpg",
    alt: "The sun comes up over low hills across the water, with reeds on the near bank.",
    line: "Sunrise from Tabgha, 1934 to 1939",
    credit: COLONY,
    focus: 24,
    record: "https://www.loc.gov/pictures/item/2019709725/",
    rights: LOC,
  },
  gate: {
    file: "/covers/scenes/gate.v1.jpg",
    alt: "An iron gate stands open before a dark opening cut in the rock.",
    line: "Gate, Prison of the Antonia, about 1920 to 1933",
    credit: COLONY,
    focus: 42,
    record: "https://www.loc.gov/pictures/item/2019696182/",
    rights: LOC,
  },
  vault: {
    file: "/covers/scenes/vault.v1.jpg",
    alt: "A long vaulted hall, its row of stone arches going back into the dark.",
    line: "A vaulted hall under Jerusalem, 1898 to 1914",
    credit: COLONY,
    focus: 45,
    record: "https://www.loc.gov/pictures/item/2019698480/",
    rights: LOC,
  },
  bread: {
    file: "/covers/scenes/bread.v1.jpg",
    alt: "Flat loaves piled on a stall in the dark, and a hand that holds one.",
    line: "Bread vendor, about 1900 to 1920",
    credit: COLONY,
    focus: 38,
    record: "https://www.loc.gov/pictures/item/2019692746/",
    rights: LOC,
  },
  danube: {
    file: "/covers/scenes/danube.v1.jpg",
    alt: "A broad river bends round a low wooded island between dark hills.",
    line: "The Iron Gate of the Danube, about 1890 to 1900",
    credit: "Photochrom Print Collection; Library of Congress",
    focus: 45,
    record: "https://www.loc.gov/pictures/item/2002710906/",
    rights: LOC,
  },
  palms: {
    file: "/covers/scenes/palms.v1.jpg",
    alt: "Date palms rise over reeds and bushes, with bare mountains behind.",
    line: "Oasis in Wady Feiran, Sinai, 1898 to 1914",
    credit: COLONY,
    focus: 40,
    record: "https://www.loc.gov/pictures/item/2019698599/",
    rights: LOC,
  },
  columns: {
    file: "/covers/scenes/columns.v1.jpg",
    alt: "A tall carved column stands beside an old paved street, with more columns and ruins beyond.",
    line: "The main street of Jerash, July 1946",
    credit: "Matson Photo Service, Jerusalem; Library of Congress",
    focus: 45,
    record: "https://www.loc.gov/pictures/item/2019704362/",
    rights: LOC,
  },
  forest: {
    file: "/covers/scenes/forest.v1.jpg",
    alt: "An empty dirt road runs between tall trees in first leaf.",
    line: "A forest road, 1905 to 1915",
    credit: "Sergei Prokudin-Gorskii; Library of Congress",
    focus: 46,
    record: "https://www.loc.gov/pictures/item/2018679107/",
    rights: LOC,
  },
  constantinople: {
    file: "/covers/scenes/constantinople.v1.jpg",
    alt: "An old wall of stone and brick with a dark doorway, and a ruined tower above it.",
    line: "Ramparts, Constantinople, about 1900 to 1920",
    credit: COLONY,
    focus: 40,
    record: "https://www.loc.gov/pictures/item/2019705921/",
    rights: LOC,
  },
  urfa: {
    file: "/covers/scenes/urfa.v1.jpg",
    alt: "An old town lies below a ruined castle with two tall columns, seen from a stony hill.",
    line: "Urfa (Edessa), between 1881 and 1920",
    credit: "Underwood and Underwood; Library of Congress",
    focus: 24,
    record: "https://www.loc.gov/pictures/item/2022644949/",
    rights: LOC,
  },
  shore: {
    file: "/covers/scenes/shore.v1.jpg",
    alt: "Low waves run up an empty beach, with small crabs on the wet sand.",
    line: "Crabs on the beach, about 1920 to 1933",
    credit: COLONY,
    focus: 48,
    record: "https://www.loc.gov/pictures/item/2019706316/",
    rights: LOC,
  },
  sail: {
    file: "/covers/scenes/sail.v1.jpg",
    alt: "Sailing boats with tall pointed sails come down a wide river, with palms on the far bank.",
    line: "Boats on the Nile, 1898 to 1946",
    credit: COLONY_OR_MATSON,
    focus: 52,
    record: "https://www.loc.gov/pictures/item/2019700095/",
    rights: LOC,
  },
  camel: {
    file: "/covers/scenes/camel.v1.jpg",
    alt: "A camel with water jars on its back stands on a ridge above trees and fields.",
    line: "A loaded camel, Cairo, 1934 to 1939",
    credit: COLONY,
    focus: 30,
    record: "https://www.loc.gov/pictures/item/2019708715/",
    rights: LOC,
  },
  storm: {
    file: "/covers/scenes/storm.v1.jpg",
    alt: "A great wave breaks white on a dark open sea.",
    line: "A breaking wave, 1900 to 1910",
    credit: "Detroit Publishing Company; Library of Congress",
    focus: 52,
    record: "https://www.loc.gov/pictures/item/2016811665/",
    rights: LOC,
  },
  ephesus: {
    file: "/covers/scenes/ephesus.v1.jpg",
    alt: "The ruins of an old theater and a long street beyond it, with a carved stone lying in front.",
    line: "The theater at Ephesus, 1911",
    credit: "Underwood and Underwood; Library of Congress",
    focus: 52,
    record: "https://www.loc.gov/pictures/item/2009632273/",
    rights: LOC,
  },
  waves: {
    file: "/covers/scenes/waves.v1.jpg",
    alt: "A wave breaks high and white over dark rocks.",
    line: "Surf on the rocks, 1895 to 1910",
    credit: "Detroit Publishing Company; Library of Congress",
    focus: 42,
    record: "https://www.loc.gov/pictures/item/2016807318/",
    rights: LOC,
  },
  ancyra: {
    file: "/covers/scenes/ancyra.v1.jpg",
    alt: "An old walled town climbs a steep rock, with dark poplars below it.",
    line: "Ankara, the old Ancyra, 1861",
    credit: "Jules Delbet; Library of Congress",
    focus: 30,
    record: "https://www.loc.gov/pictures/item/2009631562/",
    rights: "Public domain",
  },
  antioch: {
    file: "/covers/scenes/antioch.v1.jpg",
    alt: "A broken city wall runs along a stony mountain, with a tower behind it.",
    line: "The old wall above Antioch, about 1900 to 1920",
    credit: "American Colony Photo Department, Jerusalem; Library of Congress",
    focus: 36,
    record: "https://www.loc.gov/pictures/item/2019695871/",
    rights: LOC,
  },
} as const satisfies Record<string, Scene>;

export type SceneWord = keyof typeof SCENES;
