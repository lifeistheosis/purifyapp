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
  // is carried. His word of 2026-12-07, "make the text simplified and add images to explain each card":
  // the points in plainer words (the drop's too), and under each a part of one real screen of the
  // 2.0 app (build 111's export), taken and cut by docs/plans/v2.0/email-pictures/shots.mjs.
  picture: { src: "/whats-new/2.0/email-banner.jpg", alt: "A small Orthodox church in black silhouette in the mist under a full moon, its windows lit.", width: 960, height: 540 },
  intro: "Here is what is new.",
  points: [
    // His word, 2026-12-08: "replace the 'Your first week, day by day' part on the email with something
    // else". The letter goes to readers who have Purify already, past their first week; the drop's point
    // stays everywhere else (docs/plans/v2.0/drop.json, first-weeks, email false). In its place the 40 new
    // in Theology, in the note's own line, on the Theology page's four parts with their red tens.
    {
      emoji: "☦️",
      name: "40 new in Theology",
      text: "Doctrine, Foundations, Heresies and Apologetics each hold ten more.",
      picture: { src: "/whats-new/2.0/email-theology.jpg", alt: "Theology in Purify: Doctrine, Foundations, Heresies and Apologetics, each marked with ten new studies.", width: 720, height: 500 },
    },
    // His word, 2026-12-08: "also add the apostolic lineage of Bartholomew". Its note line went into the
    // 2.0 note the same day; the picture is two parts of the line's own page in build 111's export, today's
    // Patriarch and, at its start, St Andrew called by Christ, with the house's down chevron between.
    {
      emoji: "⛪",
      name: "From Bartholomew back to Christ",
      text: "Each bishop of Constantinople in turn, back to the Apostle Andrew, whom Christ called.",
      picture: { src: "/whats-new/2.0/email-lineage.jpg", alt: "The line of the bishops of Constantinople in Purify: Patriarch Bartholomew today at the top, and at its start St Andrew the Apostle, called by Jesus Christ.", width: 720, height: 821 },
    },
    {
      emoji: "📜",
      name: "The Fathers, made simple",
      text: "Long notes from the Fathers now start with a short summary in plain words, then their own words. More Fathers too, like St Bede on all of Revelation.",
      picture: { src: "/whats-new/2.0/email-fathers.jpg", alt: "A note by St Gregory the Theologian on John 1:1, told in a short summary in plain words.", width: 720, height: 930 },
    },
    {
      emoji: "🔔",
      name: "One bell for everything",
      text: "Your orders, news from Purify, and replies and prayers from other readers, all in one place.",
      picture: { src: "/whats-new/2.0/email-bell.jpg", alt: "The bell in Purify: the 2.0 update pinned at the top, and below it replies, mentions and prayers from other readers.", width: 720, height: 828 },
    },
    {
      emoji: "📚",
      name: "Your books",
      text: "Every book you started, right where you left off, then the ones you finished. Find it in You, or in Reading under Continue reading.",
      picture: { src: "/whats-new/2.0/email-books.jpg", alt: "Your books in Purify: the Disputation and the Didache, each with how far it has been read.", width: 720, height: 748 },
    },
    {
      emoji: "🎧",
      name: "Listen to Purify's own recordings",
      text: "Hear a text read aloud in Purify's own recording, wherever it has one. The phone's built-in voices are gone.",
      picture: { src: "/whats-new/2.0/email-listen.jpg", alt: "The first verses of John 1, with the Listen player at the foot of the page.", width: 720, height: 615 },
    },
    {
      emoji: "📖",
      name: "Two new books",
      text: "The Didache, the Teaching of the Twelve Apostles, and St John of Damascus's Disputation Between a Saracen and a Christian.",
      picture: { src: "/whats-new/2.0/email-library.jpg", alt: "New in 2.0 in the reading room: the Disputation Between a Saracen and a Christian, and the Didache.", width: 720, height: 493 },
    },
    {
      emoji: "🎶",
      name: "Two new chants",
      text: "Agni Parthene in Greek and The Terrifying Judgement in Serbian, with every word timed as it is sung.",
      picture: { src: "/whats-new/2.0/email-chant.jpg", alt: "Agni Parthene in Purify: its words in Greek with the English under each line, and the player.", width: 720, height: 1049 },
    },
  ],
  earlier: null,
  closing: "The Bible, the saints, the prayers and the calendar are still free.",
};
