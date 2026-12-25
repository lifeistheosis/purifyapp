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
  version: "2.1",
  // The release's own picture heads the letter: the mist church of lib/whatsNew/banner.ts (his yes of 2026-12-18), at
  // the banner's 16:9 and drawn at 480. The points are the drop's points marked email, word for word and in order
  // (docs/plans/v2.1/drop.json, DROP.md D2.4). Under each stands a part of one real screen of the 2.1 app, and for the
  // invitation the very file it makes for a friend (docs/plans/v2.1/email-pictures/README.md): taken and cut by
  // shots.mjs there, which is run again on the export the store builds are cut from. No icon in them is held in Greece
  // or Italy (lib/marketing/heritagePictures.ts). 2.0's own letter went on 2026-12-08, so nothing earlier is carried.
  picture: { src: "/whats-new/2.1/email-banner.jpg", alt: "An Orthodox church with onion domes and crosses rising out of a sea of mist, hills behind it under a pale sky.", width: 960, height: 540 },
  intro: "Purify 2.1 knows your Church. Here is what is new.",
  points: [
    {
      emoji: "⛪",
      name: "Your Church",
      text: "Choose your Church in Settings, one of twenty-four, and every day's Epistle and Gospel follow the order it reads, on the New calendar or the Old.",
      picture: { src: "/whats-new/2.1/email-church.jpg", alt: "Your Church, in the settings of Purify: the Orthodox Churches by name, each with the calendar it keeps, and none chosen yet.", width: 720, height: 835 },
    },
    {
      emoji: "✉️",
      name: "Come with me on Sunday",
      text: "Send a friend an invitation to the Liturgy: a picture with Sunday's date, and a guide to what they will see. It is in Discover, under Find a parish.",
      picture: { src: "/whats-new/2.1/email-invitation.jpg", alt: "The invitation a friend receives: a small church under a full moon, the words Come with me on Sunday, and the date, Sunday, January 3.", width: 720, height: 900 },
    },
    {
      emoji: "📿",
      name: "The prayer rope",
      text: "It is back, and free for every reader. Tap anywhere on the screen and the next knot comes to hand, one for every Jesus Prayer, on a rope of thirty-three, fifty or a hundred knots.",
      picture: { src: "/whats-new/2.1/email-rope.jpg", alt: "The prayer rope in Purify: the Jesus Prayer, the count at 12 of 33, and a rope of black wool down the side of the screen.", width: 720, height: 650 },
    },
    {
      emoji: "🙏",
      name: "Prayers in modern English",
      text: "Every prayer, the Hours and the Akathist can now be prayed in modern English. Choose it in Settings, under Prayers, or keep the traditional words.",
      picture: { src: "/whats-new/2.1/email-english.jpg", alt: "O Heavenly King in modern English, from the morning prayers.", width: 720, height: 419 },
    },
    {
      emoji: "☦️",
      name: "Thirty new saints",
      text: "The Evangelists Mark and Luke, the Prophets Moses and Isaiah, the Archangel Gabriel, the Elders of Optina and more join the Lives. Eleven of them were asked for by readers.",
      picture: { src: "/whats-new/2.1/email-saints.jpg", alt: "The new saints in Purify: the Prophets Moses, Isaiah, Jeremiah and Ezekiel, each with an icon and a feast day.", width: 720, height: 650 },
    },
    {
      emoji: "📅",
      name: "The Calendar, redrawn",
      text: "The month, and with it the day you choose: its saints, its fast and its readings. Moving from day to day is quick, and the fast's marks are clearer.",
      picture: { src: "/whats-new/2.1/email-calendar.jpg", alt: "The Calendar in Purify: January 2027, with marks for the major feasts, the days of wine and oil and the days without a fast.", width: 720, height: 874 },
    },
  ],
  earlier: null,
  closing: "The Scriptures, the saints, the prayers and the calendar stay free.",
};
