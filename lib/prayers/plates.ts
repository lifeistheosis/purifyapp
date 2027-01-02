// The icon each row of the prayer book wears (2.1, N25): its face, or its meaning, cut to a small square.
//
// A prayer stands under the icon its own words call for, so each pairing says why. They are choices about meaning: all of
// them are on the clergy's list (docs/plans/update-notes/prayers/clergy-icons.md). The sources and the rights of each
// picture: docs/licensing/SECTION_MEDIA.md, "The prayer book's rows".

const PLATES: Readonly<Record<string, string>> = {
  "lords-prayer": "Christ with the Gospel open: He gave it to His disciples (Matthew 6:9)",
  creed: "the Three Hierarchs, who confessed the faith of Nicaea",
  "upon-waking": "the Holy Trinity: “Rising from sleep, I thank Thee, O Holy Trinity”",
  "before-meals": "the Prophet Elijah, to whom the ravens brought bread (3 Kings 17:6)",
  "after-meals": "the Mother of God: “It is truly meet to bless thee, O Theotokos”",
  "before-sleep": "the Archangel Gabriel: “send Thy guardian angel to shelter and keep me”",
  repentance: "King David, whose psalm it is",
  protection: "the Archangel Michael: the rule asks the guard of the angels",
  names: "St John the Forerunner as he prays to Christ for the world in the Deesis",
  departed: "the Lord laid in the tomb, who trampled down death",
  "pre-communion": "the Mystical Supper",
  thanksgiving: "St Mary of Egypt at her Communion, who said then: “Now lettest Thou Thy servant depart”",
  "lent-ephrem": "St Ephrem, whose prayer it is",
  akathist: "the Mother of God of Vladimir, as on the hymn's own page",
  pascha: "the Resurrection",
};

export function bookPlate(id: string): string {
  if (!PLATES[id]) throw new Error(`No icon is paired with ${id}`);
  return `/icons/prayer/book/${id}.v1.webp`;
}

/** The pairings themselves, for the tests. */
export const bookPlates = (): [id: string, why: string][] => Object.entries(PLATES);
