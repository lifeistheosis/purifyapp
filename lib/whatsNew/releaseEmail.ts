// What the release email says, written with each release that sends one.
//
// The email is a short letter and not the note: the release's name, one
// picture, a handful of points that go straight to what is new, and one
// button to /whats-new, where the lines are read (the owner, 2026-10-04, on
// seeing the 1.5 note set out in full: "a little too much", then "multiple
// bullet points that get straight to the point").
//
// THE RULE: every point is something the published note already says. This
// file adds no claim of its own, so nothing here may be dark in production
// (AGENTS.md, release ritual 4). English, like every email Purify sends.
//
// A release that writes nothing here still sends a letter: the note's blurb
// in place of the points (lib/email/templates/contentBodies.ts). So `version`
// may trail the release; it is never borrowed by a later one.

export type ReleaseEmail = {
  version: string;
  /**
   * The picture the letter opens with, under public/. A JPEG, because Outlook
   * draws no WebP, at twice the letter's 480px. The alt text is a sentence in
   * its own right: many readers see only that.
   */
  picture: { src: string; alt: string; width: number; height: number } | null;
  /** One line before the points. */
  intro: string;
  /**
   * What is new, at most ten. `name` without its full stop. A point may carry
   * a screenshot of the thing itself (scripts/release-pictures.mjs takes it
   * from the live site): a JPEG under public/, twice as wide as it is drawn.
   *
   * A PICTURE OF COMMUNITY SHOWS PEOPLE. It may show Purify's own account,
   * and a reader who said yes. Never anyone else's name, picture, prayer
   * request or words: an email goes to every reader who turned the list on.
   */
  points: {
    emoji: string;
    name: string;
    text: string;
    picture?: { src: string; alt: string; width: number; height: number };
    /**
     * This point sells something: a membership, a shop offer. From 1.5 the
     * letter goes to every account as news of the app (the owner, 2026-10-06:
     * "that's just updates to the application"), so a point that sells is
     * left out of it. It stays here for the places that may carry it, which
     * the drop names (docs/plans/v<release>/drop.json).
     */
    sells?: boolean;
  }[];
  /**
   * The news of an earlier release whose own letter never went, in one line
   * after the points (his item 71: 1.8's letter was never sent, so 1.9's
   * carries it). Its words are that release's note's, and it never names a
   * release later than this one.
   */
  earlier?: { version: string; line: string } | null;
  /** One line after them. */
  closing: string;
};

export const RELEASE_EMAIL: ReleaseEmail = {
  version: "2.0",
  // The release's own picture heads the letter (docs/plans/v2.0/update-images.md, his "yes for
  // all" of 2026-12-05: "one file serves every place"): the 2.0 banner of lib/whatsNew/banner.ts,
  // cut from his original at the banner's own 16:9 (a 2:1 cut loses the cross or the door) and
  // drawn at 480. The points are the drop's points marked email, word for word and in order
  // (docs/plans/v2.0/drop.json, DROP.md D2.4). Learn by heart is left out of the letter alone:
  // with it the letter ran past the 260 words a reader hears in about a minute and a half, and it
  // is the one point of Purify Plus alone, in a letter that goes to every account as news of the
  // app. It stays in every other piece. 1.9's own letter went on 2026-11-22, so nothing earlier
  // is carried. The screens of the app behind each point are not taken yet.
  picture: { src: "/whats-new/2.0/email-banner.jpg", alt: "A small Orthodox church in black silhouette in the mist under a full moon, its windows lit.", width: 960, height: 540 },
  intro: "Here is what is new.",
  points: [
    {
      emoji: "🗓️",
      name: "Your first weeks, a day at a time",
      text: "Each day of the guided weeks ends with Done for today. When your first week is kept, it closes with a moment of its own and a next step on the road you chose.",
    },
    {
      emoji: "📜",
      name: "The Fathers, told briefly",
      text: "The Fathers' longer notes on Scripture open with a short summary in plain words, then the Father's own words. More Fathers stand beside the Scriptures, among them St Bede on the whole Apocalypse.",
    },
    {
      emoji: "🔔",
      name: "One bell for everything",
      text: "Your orders, praying together, word from other readers, and news from Purify, all in one place.",
    },
    {
      emoji: "📚",
      name: "Your books",
      text: "Every book you have begun, each where you left it, then the books you have finished. Open it from You, or from Continue reading in Reading.",
    },
    {
      emoji: "🎧",
      name: "Listen, in Purify's own recording",
      text: "Purify's own recorded reading, wherever a text has one. The phone's built-in voices are gone.",
    },
    {
      emoji: "📖",
      name: "Two whole books join the library",
      text: "The Didache, the Teaching of the Twelve Apostles, in the English of 1891, and St John of Damascus's Disputation Between a Saracen and a Christian, in the English of 1935.",
    },
    {
      emoji: "🎶",
      name: "Two new chants",
      text: "Agni Parthene, sung in Greek, and The Terrifying Judgement, a song of the Last Judgment in Serbian, every word timed as it is sung.",
    },
  ],
  earlier: null,
  closing: "The Scriptures, the saints, the prayers and the calendar stay free.",
};
