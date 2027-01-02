import type { WorkKey } from "./entries";

/**
 * The words on the open book at the head of the Library (N24), for a book the reader has not begun: a whole sentence or
 * two of the book itself, so a page is read before a book is chosen. Where the reader has begun it, the page holds the
 * words they stopped at instead (lib/reading/lastWords.ts).
 *
 * One for each book that may stand there (ENTRIES, `featured`), copied letter for letter from the app's own text
 * (data/saints), with its section and paragraph, and held to it by lib/reading/__tests__/openings.test.ts. Whole
 * sentences only, short enough for the page on a phone (pageWords.ts, PAGE_WORDS): nothing is cut and nothing ends in
 * dots.
 *
 * REVIEW. The words are the texts' own. Which words stand for a book is our choice, and waits for a future clergy review
 * as the collections do (lib/reading/feelings.ts, COLLECTIONS_REVIEW).
 */
export type Opening = { n: number; i: number; words: string };

export const OPENINGS: Partial<Record<WorkKey, Opening>> = {
  "athanasius-the-great/life-of-antony": {
    n: 2,
    i: 3,
    words:
      "Antony you must know was by descent an Egyptian: his parents were of good family and possessed considerable wealth, and as they were Christians he also was reared in the same Faith.",
  },
  "athanasius-the-great/on-the-incarnation": {
    n: 1,
    i: 22,
    words:
      "For this purpose, then, the incorporeal and incorruptible and immaterial Word of God comes to our realm, howbeit he was not far from us before.",
  },
  "john-chrysostom/paschal-homily": {
    n: 1,
    i: 0,
    words:
      "If any man be devout and loveth God, let him enjoy this fair and radiant triumphal feast. If any man be a wise servant, let him rejoicing enter into the joy of his Lord.",
  },
  "john-chrysostom/on-the-priesthood": {
    n: 2,
    i: 5,
    words: "Therefore the pastor has need of much discretion, and of a myriad eyes to observe on every side the habit of the soul.",
  },
  "john-chrysostom/homilies-on-john": {
    n: 1,
    i: 7,
    words: "I look for that calm which is of the mind, of the soul, since it is the hearing of the soul which I require.",
  },
  "basil-the-great/on-the-holy-spirit": {
    n: 1,
    i: 1,
    words:
      "Truth is always a quarry hard to hunt, and therefore we must look everywhere for its tracks. The acquisition of true religion is just like that of crafts; both grow bit by bit; apprentices must despise nothing.",
  },
  "gregory-theologian/on-easter-and-his-reluctance": {
    n: 4,
    i: 0,
    words:
      "Yesterday I was crucified with Him; to-day I am glorified with Him; yesterday I died with Him; to-day I am quickened with Him; yesterday I was buried with Him; to-day I rise with Him.",
  },
  "gregory-theologian/on-the-holy-lights": {
    n: 2,
    i: 0,
    words: "Therefore approach ye to Him and be enlightened, and let not your faces be ashamed, being signed with the true Light.",
  },
  "gregory-theologian/on-holy-baptism": {
    n: 3,
    i: 0,
    words: "Illumination is the splendour of souls, the conversion of the life, the question put to the Godward conscience.",
  },
  "gregory-theologian/second-oration-on-easter": {
    n: 2,
    i: 0,
    words: "The Lord’s Passover, the Passover, and again I say the Passover to the honour of the Trinity.",
  },
  "gregory-theologian/oration-on-the-nativity": {
    n: 1,
    i: 0,
    words: "Christ is born, glorify ye Him. Christ from heaven, go ye out to meet Him. Christ on earth; be ye exalted.",
  },
  "john-of-damascus/exact-exposition-of-the-orthodox-faith": {
    n: 1,
    i: 1,
    words:
      "For the knowledge of God's existence has been implanted by Him in all by nature. This creation, too, and its maintenance, and its government, proclaim the majesty of the Divine nature.",
  },
  "ignatius-of-antioch/epistle-to-the-romans": {
    n: 3,
    i: 0,
    words: "It is good to set from the world unto God, that I may rise again to Him.",
  },
  "augustine-of-hippo/confessions": {
    n: 1,
    i: 0,
    words: "Thou awakest us to delight in Thy praise; for Thou madest us for Thyself, and our heart is restless, until it repose in Thee.",
  },
  "mary-of-egypt/life-by-sophronius": {
    n: 1,
    i: 0,
    words: "Three times she pressed forward; three times an unseen force held her back at the door.",
  },
  "gregory-of-nyssa/the-great-catechism": {
    n: 3,
    i: 1,
    words: "Now the world is good, and all its contents are seen to be wisely and skilfully ordered.",
  },
  "john-the-baptist/selected-passages": {
    n: 5,
    i: 0,
    words: "The next day John seeth Jesus coming unto him, and saith, Behold the Lamb of God, which taketh away the sin of the world.",
  },
  "polycarp-of-smyrna/the-martyrdom-of-polycarp": {
    n: 10,
    i: 0,
    words: "Eighty and six years have I served Him, and He never did me any injury: how then can I blaspheme my King and my Saviour?",
  },
  "ephraim-the-syrian/hymns-on-the-nativity": {
    n: 1,
    i: 0,
    words:
      "This is the day that gladdened them, the Prophets, Kings, and Priests, for in it were their words fulfilled, and thus were the whole of them indeed performed!",
  },
  "justin-martyr/first-apology": {
    n: 10,
    i: 0,
    words:
      "But we have received by tradition that God does not need the material offerings which men can give, seeing, indeed, that He Himself is the provider of all things.",
  },
  "isaac-the-syrian/mystic-treatises": {
    n: 1,
    i: 3,
    words:
      "No one is able to come near to God save only he who is far from the world. For I do not call separation the departure from the body, but from the bodily things.",
  },
  "leo-the-great/the-tome-of-leo": {
    n: 5,
    i: 0,
    words:
      "For He who is true God is also true man: and in this union there is no lie, since the humility of manhood and the loftiness of the Godhead both meet there.",
  },
  "leo-the-great/sermons-on-the-nativity": {
    n: 1,
    i: 1,
    words:
      "For there is no proper place for sadness, when we keep the birthday of the Life, which destroys the fear of mortality and brings to us the joy of promised eternity.",
  },
  "john-cassian/institutes": {
    n: 1,
    i: 0,
    words: "A monk, then, as a soldier of Christ ever ready for battle, ought always to walk with his loins girded.",
  },
  "john-cassian/conferences": {
    n: 7,
    i: 0,
    words:
      "For the gain from fasting will not balance the loss from anger, nor is the profit from reading so great as the harm which results from despising a brother.",
  },
  "gregory-the-dialogist/morals-on-the-book-of-job": {
    n: 1,
    i: 7,
    words: "To fear God is never to pass over any good thing, that ought to be done.",
  },
  "jerome-of-stridon/life-of-paulus-the-first-hermit": {
    n: 5,
    i: 0,
    words:
      "He was heir to a rich inheritance, highly skilled in both Greek and Egyptian learning, gifted with a gentle disposition and a deep love for God.",
  },
  "jerome-of-stridon/life-of-malchus-the-captive-monk": {
    n: 4,
    i: 0,
    words: "My son, said he, I used to farm a bit of ground at Nisibis and was an only son.",
  },
  "jerome-of-stridon/the-perpetual-virginity-of-blessed-mary": {
    n: 3,
    i: 0,
    words: "I must call upon the Holy Spirit to express His meaning by my mouth and defend the virginity of the Blessed Mary.",
  },
  "cyprian-of-carthage/on-the-lords-prayer": {
    n: 3,
    i: 0,
    words: "It is a loving and friendly prayer to beseech God with His own word, to come up to His ears in the prayer of Christ.",
  },
  "cyprian-of-carthage/on-the-mortality": {
    n: 26,
    i: 0,
    words:
      "Let us greet the day which assigns each of us to his own home, which snatches us hence, and sets us free from the snares of the world, and restores us to paradise and the kingdom.",
  },
};
