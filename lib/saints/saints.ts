import type { Cite } from "../citations/cite";
import type { Pronoun } from "./pronoun";

// Eastern Orthodox saints, metadata + works index.
// Biographical facts are widely attested in standard hagiographic sources
// (Lives of the Saints, NPNF prefatory volumes, Synaxaria).
// Writings ship with public-domain English translations from NPNF (1885-1900)
// and other PD sources; full corpora can be extended via data/saints/{slug}/{work}.json.

export type Work = {
 slug: string;
 title: string;
 subtitle?: string;
 year?: string;
 blurb: string;
 /**
 * Subject topics for the filter UI on each saint profile.
 * Examples: "Love", "Trinity", "Prayer", "Incarnation",
 * "Essence and Energies", "Pride", "Repentance".
 */
 topics: string[];
};

export type Saint = {
 slug: string;
 name: string;
 epithet: string;
 /**
 * Short popular byname. Shown prominently on the saints index card and
 * the profile hero. Examples: "The Theologian", "Golden-Mouth",
 * "Pillar of Orthodoxy", "The Forerunner".
 */
 byname?: string;
 born?: string;
 reposed?: string;
 feastDays: string[];
 /**
  * A bishop's see: the city of his throne ("Myra in Lycia"). Set only for a
  * bishop (the Apostle Peter's Antioch and Rome by tradition), never a role,
  * a monastery or a mission: the facts list draws it under "See" (build 93,
  * the fresh-eyes walk; lib/saints/__tests__/see.test.ts).
  */
 see?: string;
 shortBio: string;
 /**
  * Where the short bio's facts are read from, named under it on his page
  * ("Source: Sozomen, Ecclesiastical History II.13 (1890)"). From November
  * 2026 a new saint's page carries no life of ours (the owner's "public-domain
  * lives only"): its Life is a witness's own words, as a work, and the page
  * holds only the plain facts and this line saying where they come from
  * (docs/1.9-build/notes/november-saints.md). Older pages leave it unset.
  */
 entrySource?: string;
 life: string[];
 works: Work[];
 /**
 * Notable quotations, drawn verbatim from the saint's own works (or, where
 * noted, his recorded words). Shown in a "In his own words" section on the
 * profile. `href` deep-links to the work the line is taken from.
 */
 quotes?: Quote[];
 /**
 * When `true`, the saint has a verbatim, public-domain account of his or her
 * proclaimed miracles at `data/saints/{slug}/miracles.json` (shaped as the
 * `WritingContent`/`Section` types in `lib/saints/load.ts`). Gates the
 * Miracles section on the profile. Leave unset when no public-domain official
 * account exists; the section is then simply absent. The verbatim text is
 * never paraphrased or model-written, exactly like the saint's `works`.
 */
 hasMiracles?: boolean;
 /**
 * Optional path to a real icon image, e.g. "/saints/icons/john-chrysostom.png".
 * If absent, the SaintIcon component renders a styled placeholder
 * (halo + initials on a wood-and-gold panel).
 */
 iconUrl?: string;
 /**
 * Featured saint (the Theotokos): sorts first on the index and renders a
 * distinguished card + hero. Other saints leave this unset.
 */
 featured?: boolean;
 /**
 * Venerated titles, shown in a "Titles" section. Used by the Theotokos
 * (Mother of God, Ever-Virgin, Panagia, ...).
 */
 titles?: string[];
 /**
 * Named feasts (beyond the plain `feastDays` dates), each optionally linking
 * to the calendar. Used by the Theotokos for her Great Feasts.
 */
 greatFeasts?: { name: string; date: string; href?: string }[];
 /**
 * Possessive pronoun for UI copy like "Read {his/her} works". Defaults to
 * "his"; set "her" for female saints (and the Theotokos), and "their" for a
 * page of two or more, a pair or a company (1.9, lib/saints/pronoun.ts).
 */
 pronoun?: Pronoun;
 /**
 * Named direct disciples or successors. Shown in a "Disciples and
 * successors" section on the profile, with a short explanation of the
 * relationship. Each `slug` deep-links to the disciple's own profile,
 * if present in the registry.
 */
 disciples?: Disciple[];
 /**
 * Editorial flag. When `true`, every known work for this saint has
 * been translated and shipped: the bump/upvote button on the profile
 * is replaced by a non-interactive "Fully published" badge so users
 * stop being asked to signal demand we've already met.
 *
 * Defaults to `false` (undefined === false). Set per-saint as new
 * corpora ship. The badge has its own help popover explaining what
 * the marker means and how to read the bump history that preceded it.
 */
 complete?: boolean;
};

export type Disciple = {
 slug: string;
 /** Short relation label, e.g. "Successor as bishop", "Hearer at Ephesus". */
 relation: string;
 /** One- or two-sentence explanation of the relationship. */
 blurb: string;
};

export type Quote = {
 text: string;
 /** How the line was first credited. Kept for the record and the desktop app's status; the page shows `cite`. */
 source: string;
 href?: string;
 /**
  * Where the words stand, exactly (1.8, lib/citations/cite.ts): the verses
  * of the app's Bible, the paragraph of a work in the library, or the mark
  * that they are not word for word, or not yet traced to a public-domain
  * text. The line under the quotation is read from it.
  * lib/saints/__tests__/quotes.test.ts holds every one to its text.
  */
 cite: Cite;
};

/**
 * A picture that nobody who knows icons has looked at yet. It stands in a build for Ven's own phone alone, so that he can
 * show it to his priest (lib/build/testBuild.ts; docs/plans/update-notes/saints/patches.md). Until then readers see
 * `until`, the picture they have today, or the plain plate where they have none. This file loads nothing at run time, so
 * the switch is read here and not taken in from there.
 */
const waits = (icon: string, until?: string): string | undefined => (process.env.NEXT_PUBLIC_TEST_BUILD === "1" ? icon : until);

/** A work that waits for a priest's word, in the same build alone (./waitingWorks.ts has the list, and what to do on his Yes). */
const waitsForAWord = (work: Work): Work[] => (process.env.NEXT_PUBLIC_TEST_BUILD === "1" ? [work] : []);

export const SAINTS: Saint[] = [
 {
 slug: "theotokos",
 featured: true,
 pronoun: "her",
 iconUrl: "/saints/icons/theotokos.v2.jpg",
 name: "The Most Holy Theotokos",
 byname: "Ever-Virgin Mary",
 epithet: "Mother of God · Panagia",
 born: "Tradition: Jerusalem, to Ss. Joachim and Anna",
 reposed: "The Dormition, c. 41 (Jerusalem)",
 feastDays: [
 "August 15",
 "September 8",
 "November 21",
 "March 25",
 "October 1",
 "December 26",
 ],
 shortBio:
 "The Mother of God, more honorable than the Cherubim and beyond compare more glorious than the Seraphim: the Virgin who bore the uncontainable Word, and who stands first among all the saints.",
 titles: [
 "Theotokos (the God-bearer)",
 "Ever-Virgin",
 "Mother of God",
 "Panagia (the All-Holy)",
 "More Honorable than the Cherubim",
 "Queen of Heaven",
 "The New Eve",
 "Joy of All Who Sorrow",
 ],
 greatFeasts: [
 { name: "The Nativity of the Theotokos", date: "September 8", href: "/calendar" },
 { name: "The Entrance into the Temple", date: "November 21", href: "/calendar" },
 { name: "The Annunciation", date: "March 25", href: "/calendar" },
 { name: "The Dormition", date: "August 15", href: "/calendar" },
 { name: "The Synaxis of the Theotokos", date: "December 26", href: "/calendar" },
 { name: "The Protection of the Theotokos", date: "October 1", href: "/calendar" },
 ],
 life: [
 "The Most Holy Theotokos stands at the heart of the Church's love and wonder: a daughter of the fallen race of Adam who became the Mother of its Maker. The Orthodox Church does not worship her, for worship belongs to God alone; but it honors her above every other creature, as the one who gave her own flesh to the eternal Son and so opened the way of our salvation.",
 "The Church holds that she was born to the aged and childless Joachim and Anna, who had prayed long for a child and vowed to dedicate her to God. Her birth is kept as the first of the year's great feasts, on the eighth of September. While still a small child she was brought to the Temple in Jerusalem and, the tradition relates, received to be raised within its precincts, a feast the Church keeps on the twenty-first of November as the Entrance of the Theotokos.",
 "Betrothed in her youth to the righteous Joseph, a guardian of her virginity, she was living quietly at Nazareth when the Archangel Gabriel was sent to her. He greeted her as 'full of grace' and told her she would bear the Son of the Most High. To the angel's word she gave the answer on which, the Fathers say, the whole world waited: 'Behold the handmaid of the Lord; be it unto me according to thy word.' In that free consent the Word was made flesh.",
 "Carrying the Lord within her, she went into the hill country to her kinswoman Elizabeth, and there poured out the song the Church has never ceased to sing, the Magnificat: 'My soul doth magnify the Lord.' In Bethlehem she brought forth her firstborn and laid him in a manger; she kept the words of the shepherds and the magi and pondered them in her heart; and she fled with the child into Egypt from the sword of Herod.",
 "She appears again at the beginning of his ministry, at the wedding in Cana of Galilee, where her quiet command to the servants remains her counsel to every Christian: 'Whatsoever he saith unto you, do it.' Through the years of his preaching she followed at a distance, a sword piercing her own soul, as the elder Symeon had foretold over the infant in the Temple.",
 "She did not turn away at the end. While the disciples fled, she stood at the foot of the Cross; and from there her dying Son gave her to the beloved disciple, and the disciple to her: 'Behold thy mother.' In her the Church sees the mother of all who are born anew in Christ.",
 "After the Resurrection and the Ascension she remained with the apostles, and was among them in the upper room when the Holy Spirit descended at Pentecost. She lived out her remaining years under the care of the Apostle John, honored by the young Church as its mother.",
 "The Church holds that when she fell asleep, the apostles were gathered miraculously to her side; that her Son received her soul; and that on the third day he raised her body and took her to himself, the first to share fully in the resurrection he had won. This is the Dormition, kept on the fifteenth of August after a fast, the last of the year's great feasts and the seal of her life. The Church sings of her as 'more honorable than the Cherubim and beyond compare more glorious than the Seraphim,' and runs to her protection in every need.",
 ],
 quotes: [
 {
 text: "Behold the handmaid of the Lord; be it unto me according to thy word.",
 source: "At the Annunciation (Luke 1:38)",
 cite: { kind: "scripture", book: "luke", chapter: 1, from: 38 },
 },
 {
 text: "My soul doth magnify the Lord, and my spirit hath rejoiced in God my Saviour.",
 source: "The Magnificat (Luke 1:46-47)",
 href: "/saints/theotokos/the-magnificat",
 cite: { kind: "scripture", book: "luke", chapter: 1, from: 46, to: 47 },
 },
 {
 text: "Whatsoever he saith unto you, do it.",
 source: "At the wedding in Cana (John 2:5)",
 cite: { kind: "scripture", book: "john", chapter: 2, from: 5 },
 },
 ],
 works: [
 {
 slug: "the-magnificat",
 title: "The Magnificat",
 subtitle: "The Song of the Theotokos",
 year: "Luke 1:46-55",
 blurb:
 "Her song at the Visitation, chanted at Orthros every morning: the soul's magnifying of the Lord who has regarded the lowliness of his handmaiden and exalted the humble.",
 topics: ["Praise", "Humility", "Mercy", "Prophecy", "Scripture"],
 },
 ],
 },
 {
 slug: "anthony-the-great",
 byname: "Father of Monasticism",
 iconUrl: "/saints/icons/anthony-the-great.v3.jpg",
 hasMiracles: true,
 name: "St. Anthony the Great",
 epithet: "Father of Monks · The Great",
 born: "c. 251 (Coma, Lower Egypt)",
 reposed: "January 17, 356 (Mount Colzim)",
 feastDays: ["January 17"],
 shortBio:
 "The Egyptian who gave away his inheritance at a word of the Gospel and went into the desert, becoming the father of Christian monasticism and the great pattern of ascetic struggle.",
 life: [
 "Anthony was born around the year 251 at Coma in Lower Egypt, the son of well-to-do Christian parents who left him a large estate and the care of a younger sister. He was a quiet boy who loved the church more than the schoolroom. When he was about twenty his parents died, and not long after, entering the church, he heard the Gospel read: 'If thou wilt be perfect, go and sell that thou hast, and give to the poor, and thou shalt have treasure in heaven.'",
 "He took the words as spoken to him. He gave the family lands to his village, sold the rest and gave it to the poor, placed his sister with a community of consecrated virgins, and went to live as an ascetic at the edge of his town, learning from the holy old men nearby. He worked with his hands, prayed without ceasing, and ate once a day after sunset.",
 "Seeking greater solitude he withdrew to the tombs, and then across the Nile to an abandoned desert fort, where he shut himself in for nearly twenty years. There the Life of Antony, written by St. Athanasius who knew him, tells of his long warfare with the demons, who came against him as wild beasts and as phantoms and as despair, and whom he overcame by the name of Christ, by prayer, and by humility.",
 "When at last his friends broke open the door, he came out neither wasted nor wild but whole in body and serene in soul, and the report of him drew so many imitators that the desert, in Athanasius's famous phrase, was made a city of monks. Anthony became their father and physician of souls, teaching not by systems but by his life, and by short, piercing words that were remembered and gathered into the Sayings of the Desert Fathers.",
 "Twice he left his solitude for the sake of the Church. In the persecution under Maximinus he went down to Alexandria to comfort the confessors and longed for martyrdom himself; and in old age he came down again to stand publicly with St. Athanasius against the Arians, declaring that the Son is not a creature but the eternal Word, so that pagans and heretics alike marveled at the old monk to whom even the emperors wrote.",
 "He withdrew at the end to the 'Inner Mountain' by the Red Sea, where a monastery bearing his name still stands. There he reposed in peace around the year 356, having lived, the tradition holds, to one hundred and five years, and asking that his burial place be kept secret. He is honored as the father of monasticism, kept on the seventeenth of January, his struggle and his stillness a pattern for all who would seek God.",
 ],
 quotes: [
 {
 text: "Let this especially be the common aim of all, neither to give way having once begun, nor to faint in trouble, nor to say: We have lived in the discipline a long time: but rather as though making a beginning daily let us increase our earnestness.",
 source: "St Athanasius, Life of Antony, 16",
 href: "/saints/anthony-the-great/life-of-antony",
 cite: { kind: "work", saint: "anthony-the-great", work: "life-of-antony", section: 2, paragraph: 18 },
 },
 {
 text: "But fear not to hear of virtue, nor be astonished at the name. For it is not far from us, nor is it without ourselves, but it is within us, and is easy if only we are willing.",
 source: "St Athanasius, Life of Antony, 20",
 href: "/saints/anthony-the-great/life-of-antony",
 cite: { kind: "work", saint: "anthony-the-great", work: "life-of-antony", section: 2, paragraph: 22 },
 },
 {
 text: "So then we ought to fear God only, and despise the demons, and be in no fear of them.",
 source: "St Athanasius, Life of Antony, 30",
 href: "/saints/anthony-the-great/life-of-antony",
 cite: { kind: "work", saint: "anthony-the-great", work: "life-of-antony", section: 2, paragraph: 32 },
 },
 {
 text: "We Christians therefore hold the mystery not in the wisdom of Greek arguments, but in the power of faith richly supplied to us by God through Jesus Christ.",
 source: "St Athanasius, Life of Antony, 78",
 href: "/saints/anthony-the-great/life-of-antony",
 cite: { kind: "work", saint: "anthony-the-great", work: "life-of-antony", section: 2, paragraph: 80 },
 },
 ],
 works: [
 {
 slug: "life-of-antony",
 title: "Life of Antony",
 subtitle: "Written by St. Athanasius the Great",
 year: "c. 360",
 blurb:
 "The first and greatest monastic biography, written by St. Athanasius for the monks abroad. It tells of Anthony's call, his long warfare with the demons, and the wisdom by which the desert was made a city. The book that set countless souls on the ascetic path.",
 topics: ["Monasticism", "Asceticism", "Spiritual Warfare", "Desert", "Prayer"],
 },
 ],
 },
 {
 slug: "arsenius-the-great",
 byname: "Teacher of Silence",
 iconUrl: "/saints/icons/arsenius-the-great.v2.jpg",
 name: "St. Arsenius the Great",
 epithet: "Of Scetis · The Roman",
 born: "c. 350 (Rome)",
 reposed: "c. 449 (Troe, near Memphis)",
 feastDays: ["May 8"],
 shortBio:
 "The Roman deacon and imperial tutor who left the palace of Theodosius for the Egyptian desert, and became the great teacher of silence: flee, be silent, pray always.",
 life: [
 "Arsenius was born at Rome about the year 350, of a senatorial family, and was schooled in Latin and Greek letters to the highest degree his age could give. He was ordained deacon of the Church of Rome, and his learning and his character together brought him to the notice of the Emperor Theodosius the Great, who was seeking a tutor for his sons.",
 "About the year 383 he was called to Constantinople and given the education of the young princes Arcadius and Honorius, who would divide the empire between them. He lived at court in great honour for some eleven years, with servants and rich clothing, and was accounted among the first men of the palace. But his heart was not there, and he prayed to be shown the way of salvation. The tradition holds that he heard a voice saying, Arsenius, flee from men and thou shalt be saved.",
 "He left the palace secretly, crossed to Alexandria, and went into the desert of Scetis, where he asked to be received among the monks. Praying again for the same guidance, he heard the word that shaped the rest of his life: Arsenius, flee, be silent, pray always, for these are the roots of sinlessness. He was given to the care of St. John the Dwarf, who tested the Roman deacon's obedience before the brethren by throwing him bread and bidding him eat it as a dog does, and Arsenius did so without a word.",
 "In Scetis he became the pattern of stillness. He kept apart even from the other monks, spoke rarely, and answered questions with a few words or none, saying that he had often repented of speech and never of silence. His weeping was famous among the fathers, who said that he wept so continually for his sins that his eyelashes fell away. When a brother wondered that a man taught in Latin and Greek should ask an unlettered Egyptian about his thoughts, Arsenius answered that he had indeed learned the letters of the Romans and the Greeks, but did not yet know the alphabet of that peasant.",
 "When the barbarians fell upon Scetis he withdrew with the others, going to Troe near Memphis, and afterwards to Canopus, and back again to Troe. The reckoning kept by the fathers gave him fifty-five years in the world, forty in Scetis, and the remainder in those later refuges. He reposed about the year 449, an old man of some ninety-five years, and when the brethren wept at his departure he told them that the hour was come, and asked that no honour be made of his body.",
 "He is kept on the eighth of May, and the Church remembers him as the teacher of silence: a man who had every advantage his century could offer, and who counted the whole of it worth less than stillness before God.",
 ],
 quotes: [
 {
 text: "Arsenius, flee, be silent, pray always, for these are the roots of sinlessness.",
 source: "The Sayings of the Desert Fathers",
 cite: { kind: "untraced", searched: "No collection of the Sayings of the Desert Fathers is in the app to check these words against. Budge's public-domain translation (The Paradise of the Holy Fathers, 1907) is the edition to search; the wording reads like a modern translation." },
 },
 {
 text: "I have often repented of having spoken, but never of having been silent.",
 source: "The Sayings of the Desert Fathers",
 cite: { kind: "untraced", searched: "No collection of the Sayings of the Desert Fathers is in the app to check these words against. Budge's public-domain translation (The Paradise of the Holy Fathers, 1907) is the edition to search; the wording reads like a modern translation." },
 },
 {
 text: "I have indeed been taught Latin and Greek, but I do not know even the alphabet of this peasant.",
 source: "The Sayings of the Desert Fathers",
 cite: { kind: "untraced", searched: "No collection of the Sayings of the Desert Fathers is in the app to check these words against. Budge's public-domain translation (The Paradise of the Holy Fathers, 1907) is the edition to search; the wording reads like a modern translation." },
 },
 ],
 // No `works`. Arsenius wrote nothing that survives as a corpus; he is known
 // almost entirely through the Apophthegmata, which is a collection about the
 // fathers rather than a book of his. An empty list is the honest record and
 // is what the integrity gate expects, since a listed Work must have a
 // verbatim JSON file on disk behind it.
 works: [
 {
 slug: "sayings-of-abba-arsenius",
 title: "Sayings of Abba Arsenius",
 subtitle: "From the Paradise of the Holy Fathers",
 year: "5th century",
 blurb:
 "The voice that told him in the palace, Flee from men, and in the desert, Flee, keep silence; his tears, his vigils, the reeds he would not hear rustle, and the alphabet of the Egyptian villager he said he had not yet learned. Twenty-three sayings, verbatim from the public-domain English of Budge's Paradise of the Holy Fathers.",
 topics: ["Silence", "Stillness", "Humility", "Tears"],
 },
 ],
 },
 // Fathers of the desert the Orthodox History event "The Desert" names
 // (data/history/anthony-and-the-desert.json), added 2026-10-30. Each Life is
 // the witnesses' own public-domain words (data/saints/{slug}/). The brief,
 // the epithet, the byname and the life below are ours, written from the
 // public-domain sources each Life names and from the calendar of the Church,
 // and they wait for a clergy review with the rest of our framing
 // (docs/editorial-standards.md, Clergy / theological review, item 24).
 {
 slug: "pachomius-the-great",
 byname: "Father of the Common Life",
 iconUrl: "/saints/icons/pachomius-the-great.jpg",
 name: "St. Pachomius the Great",
 epithet: "Abbot of Tabennisi · The Great",
 born: "Late 3rd century (Egypt)",
 reposed: "c. 346 or 348 (the Thebaid, Upper Egypt)",
 feastDays: ["May 15"],
 shortBio:
 "The young Egyptian who came to Christ through the kindness of Christians, gathered the monks of the Thebaid into monasteries under one rule, and is honored as the father of the common life.",
 life: [
 "Pachomius was born to pagan parents in Egypt toward the end of the third century. As a young man he was conscripted into the army in the civil wars of Constantine's day, and the kindness that Christians showed to him and his fellow recruits in their distress drew him to Christ. After his baptism he gave himself to the ascetic life under an old hermit, Palaemon, praying and fasting with him and weaving the rough garments of the monks.",
 "Withdrawing to Tabennisi, a deserted village in the Thebaid of Upper Egypt, he was bidden in a vision to stay and build a monastery for the many who would come to him. His elder brother came first, and then others, and Pachomius did for them what no one had yet done: he joined the solitaries into one common life, in houses within an enclosure, with their meals, their work and their prayers kept by rule.",
 "Palladius records that an angel showed him the rule on a tablet of brass. It let each brother eat and fast as his strength allowed, set the strong to the heavier labours and the weak to the lighter, and divided the brethren into twenty-four classes named by the letters of the Greek alphabet. Work with the hands was part of the life itself: the brethren were farmers, gardeners, smiths, bakers, carpenters, fullers, basket-makers, tanners, shoemakers and copyists, and they learned the Scriptures by heart.",
 "His houses grew quickly. Before his death nine monasteries of men kept his rule, the house where he lived, Pabau, being the mother of the rest, and two of women, the sisters living across the river from the brethren under the same rule. Palladius tells how St. Macarius of Alexandria once came to Tabennisi in disguise and kept the whole of Lent standing in silence, and how Pachomius, when God showed him who the stranger was, thanked him for teaching his monks humility.",
 "He fell asleep about the year 346; the calendars of the Church give 348. Among his disciples was St. Theodore the Sanctified, remembered on the day after him, who in time led his monasteries. His rule, put into Latin by St. Jerome, shaped the common life of monks in East and West. The Church keeps his memory on the fifteenth of May.",
 ],
 works: [
 {
 slug: "life-of-pachomius",
 title: "The Life of St. Pachomius",
 subtitle: "From the Lausiac History of Palladius",
 year: "c. 420",
 blurb:
 "Palladius's chapters on Pachomius and his monks of Tabennisi: the rule an angel gave him on a tablet of brass, the life and labour of the great monastery, the house of the sisters across the river, and the Lent when St. Macarius of Alexandria came to him in disguise. In the public-domain English of W. K. Lowther Clarke (1918).",
 topics: ["Monasticism", "Common Life", "Rule", "Obedience", "Work"],
 },
 ],
 },
 {
 slug: "ammon-of-nitria",
 byname: "Father of Nitria",
 iconUrl: "/saints/icons/ammon-of-nitria.jpg",
 name: "St. Ammon of Nitria",
 epithet: "Of Nitria · The Egyptian",
 reposed: "Before St. Antony, in the 4th century (Nitria)",
 feastDays: ["October 4"],
 shortBio:
 "The Egyptian who kept virginity with his wife through eighteen years of marriage, then went out to the mountain of Nitria and became the father of its monks; St. Antony saw his soul carried up to heaven.",
 life: [
 "Ammon, whom Palladius calls Amoun and St. Athanasius Amun, was an Egyptian of the generation of St. Antony. He was left an orphan, and at about twenty-two his uncle pressed him into marriage. On the night of the wedding he read to his bride from the Apostle and the Gospels and persuaded her to keep her virginity with him, and for eighteen years they lived in one house as brother and sister, he working by day in his garden and among his balsam bushes and praying with her in the evening.",
 "In the end it was his wife who asked that they live apart, so that a virtue like his should not stay hidden. He went out to the inner part of the mountain of Nitria, south of Lake Mareotis, where there were as yet no monasteries, and built himself two round cells. He lived there twenty-two years more and saw his wife twice a year. Disciples gathered about him, and the mountain filled with monks: when Palladius came there, some five thousand men lived on it.",
 "Two wonders were told of him. Once, when he had to cross the canal called the Lycus and would not be seen unclothed, he found himself carried over to the far bank without touching the water. And when he died, St. Antony, thirteen days' journey away, saw his soul carried up to heaven, and the monks who came from Nitria a month later found that he had died on that very day and hour.",
 "He is remembered as the father of the monks of Nitria, from whom the settlements of Nitria and Scetis grew. The Church keeps his memory on the fourth of October.",
 ],
 works: [
 {
 slug: "life-of-ammon",
 title: "The Life of St. Ammon of Nitria",
 subtitle: "From Palladius, St. Athanasius and Sozomen",
 year: "c. 360 to 440",
 blurb:
 "Palladius's chapter on Amoun of Nitria, St. Athanasius's account of the vision in which St. Antony saw his soul carried up, and Sozomen's history of him: a marriage kept in virginity, the first monks of Nitria, and the crossing of the river Lycus. In the public-domain English of W. K. Lowther Clarke (1918) and the Nicene and Post-Nicene Fathers.",
 topics: ["Monasticism", "Chastity", "Marriage", "Desert", "Miracles"],
 },
 ],
 },
 {
 slug: "hilarion-the-great",
 byname: "Father of the Monks of Palestine",
 iconUrl: "/saints/icons/hilarion-the-great.v2.jpg",
 name: "St. Hilarion the Great",
 epithet: "Of Gaza · The Great",
 born: "c. 291 (Thabatha, near Gaza)",
 reposed: "c. 371 (Cyprus)",
 feastDays: ["October 21"],
 shortBio:
 "The young man of Gaza who learned the ascetic life from St. Antony and carried it home, so that the monks of Palestine begin with him; a healer sought by crowds, who spent his old age fleeing their praise.",
 life: [
 "Hilarion was born about the year 291 at Thabatha, a village south of Gaza in Palestine, to pagan parents, who sent him to study at Alexandria. There he came to believe in Christ, and he loved the assemblies of the Church more than the circus and the theatre. Hearing of St. Antony, he went into the desert to see him, and stayed with him about two months, learning his prayer, his humility and his rule of life.",
 "Finding the crowds around Antony too great, he went home, gave what his dead parents had left him to his brothers and to the poor, and at about fifteen went out alone into the wilderness near Majuma, the port of Gaza. He lived there in a hut of reeds and sedge, and later in a cell hardly larger than a tomb, on a few figs a day or a little bread, weaving baskets and singing the Psalms, and he fought for years against hunger, sleep, the flesh and the demons.",
 "After twenty-two years in the wilderness the sick began to find him, and the healings and deliverances God worked through him made his name known through Palestine, Syria and Egypt. Monasteries sprang up after his pattern throughout Palestine, and St. Antony, hearing of him, wrote to him and sent the sick of Syria to him, calling him his son. St. Jerome writes that before Hilarion there were no monasteries in Palestine, and that as the Lord had Antony in Egypt, so He had Hilarion in Palestine.",
 "In old age, weighed down by the crowds and the honour, he fled. He went to Egypt, to the places where Antony had lived and died, then to the oasis of the desert, to Sicily, to Dalmatia and at last to Cyprus, and wherever he hid, the sick and the possessed found him out. His faithful disciple Hesychius followed and found him again and again.",
 "He fell asleep in a remote place in the mountains of Cyprus about the year 371, in his eightieth year, leaving Hesychius his Gospel book and his poor clothes. He was buried there at once, as he had asked, and Hesychius afterwards brought his body home to his old monastery at Majuma. St. Jerome wrote his Life at Bethlehem about twenty years later. The Church keeps his memory on the twenty-first of October.",
 ],
 works: [
 {
 slug: "life-of-saint-hilarion",
 title: "The Life of S. Hilarion",
 subtitle: "Written by St. Jerome",
 year: "c. 390",
 blurb:
 "St. Jerome's Life of the hermit who learned from St. Antony and carried the desert into Palestine: his years in the wilderness of Gaza, the crowds that came to be healed, and his flight in old age through Egypt, Sicily and Dalmatia to Cyprus, where he died. The same text as on St. Jerome's page, in the public-domain English of the Nicene and Post-Nicene Fathers (1893).",
 topics: ["Hagiography", "Asceticism", "Desert", "Miracles", "Humility"],
 },
 {
 slug: "sayings-of-abba-hilarion",
 title: "Sayings of Abba Hilarion",
 subtitle: "From the Paradise of the Holy Fathers",
 year: "5th century",
 blurb:
 "His greeting to St. Antony on the mountain, and the hunting dog that runs on alone after the hare while the others turn back: the two sayings the Syriac collection gives in his name, verbatim from the public-domain English of Budge's Paradise of the Holy Fathers (1907).",
 topics: ["Perseverance", "Desert", "Sayings"],
 },
 ],
 },
 {
 slug: "macarius-the-great",
 byname: "The Egyptian",
 iconUrl: "/saints/icons/macarius-the-great.v2.jpg",
 name: "St. Macarius the Great",
 epithet: "Of Egypt · Father of Scetis",
 born: "c. 300 (Ptinapor, Egypt)",
 reposed: "c. 390 (Scetis)",
 feastDays: ["January 19"],
 shortBio:
 "The father of the monks of Scetis in Egypt, and a disciple of St. Anthony. He covered the faults he saw as if he had not seen them.",
 life: [
 "Macarius was an Egyptian, born about the year 300 in a village called Ptinapor. He married because his parents wanted it, and his wife soon died. He stayed with his old father and mother until they died, and spent what he had on them. He prayed for somebody who could show him the way of salvation, and an old hermit near the village took him in. The hermit taught him to pray, to fast and to keep watch over his heart, and to weave baskets.",
 "Macarius was made a deacon against his will, and he slipped away to another place. He was still young, and lived alone in his own hut, when a girl in a village nearby was with child and said that it was his. People dragged him out and mocked him. He did not argue. He told himself that he now had a wife to feed, worked harder at his baskets, and sent her the money. When her time came she was in pain for days, and could not give birth until she told the truth. The village wanted to beg his pardon, but he had gone in the night. He could bear to be shamed, and he ran from being praised.",
 "Three years later he went to see St. Anthony. Anthony shut the door and left him outside, and when he saw how patiently he waited, opened it again and said with a smile that he had long wished to see him. That night the two sat weaving palm leaves and talking of the salvation of souls. In the morning Anthony saw how much his guest had woven, and kissed his hands. “Great strength hath gone forth from these hands.” Macarius became his disciple. The Church tells that he was there when Anthony died, long after, and was given his staff.",
 "About the age of thirty he went into the desert of Scetis, and he lived there for sixty years. He was so wise so early that the monks called him the young old man. At forty he was ordained a priest, and the monks of that desert lived under his care. So many people came to him to be healed that he dug a tunnel from his cell to a cave, where nobody could find him. Palladius, who came to the desert a year after his death, heard that he said twenty-four prayers on the way there and twenty-four on the way back.",
 "Palladius tells of a wife whom a magician’s spell made everyone see as a mare. Her husband brought her to Macarius, who saw a woman, and told the monks that the fault lay in their own eyes. He blessed water, poured it over her and prayed, and then they all saw her as she was. She had kept away from the Mysteries for five weeks, and he told her never to stay away from the church or from Communion again. In the desert it was also said that he raised a dead man, to show a heretic that the body will rise.",
 "The monks told one another how he bore with people. He came home once to find a thief packing everything he had onto a camel, and he helped the thief. A disciple of his insulted a pagan priest on the road and was beaten half dead. Macarius, who did not know it yet, met the same man and greeted him kindly, and the man became a monk. A voice told Macarius in prayer that he had not come as far as two married women in a city. He took his stick and went to learn from them, and found that in all their years in one house they had never said an evil word to each other. As God covers the world, the monks said, so Macarius covered the faults he saw, as if he had not seen them.",
 "Under the emperor Valens, Lucius, the Arian bishop of Alexandria, persecuted the monks, because they held to the faith of Nicaea, that the Son is of one essence with the Father. Macarius and his namesake of Alexandria were sent to an island where there was no Christian. A pagan priest’s daughter was tormented there by an evil spirit. They healed her, and her father and the whole island were baptized. Later the two were allowed to go home to their monks.",
 "How should one pray? the monks asked him. It does not take many words, he said. It is enough to ask the Lord for mercy, as He wills and as He knows. He died about the year 390, at the age of ninety. Some of the prayers that Orthodox Christians say in the morning and before sleep are his, and the Church reads the Fifty Spiritual Homilies under his name. She keeps his memory on January 19.",
 ],
 works: [
 {
 slug: "life-of-macarius",
 title: "The Life of St. Macarius the Great",
 subtitle: "From Palladius and Socrates",
 year: "c. 420 to 440",
 blurb:
 "Palladius’s chapter on Macarius of Egypt, written by one who came to the desert a year after his death, with Socrates on the two Macarii and their exile to an island under the Arian emperor Valens. In the public-domain English of W. K. Lowther Clarke (1918) and the Nicene and Post-Nicene Fathers.",
 topics: ["Monasticism", "Desert", "Prayer", "Miracles", "Communion"],
 },
 {
 slug: "sayings-of-abba-macarius",
 title: "Sayings of Abba Macarius",
 subtitle: "From the Paradise of the Holy Fathers",
 year: "5th century",
 blurb:
 "The thief whom he helped to load the camel, the pagan priest whom a kind word made a monk, his night of weaving with St. Anthony, the two married women in a city, and his short words to those who asked him how to live. Seventeen sayings, verbatim from the public-domain English of Budge’s Paradise of the Holy Fathers.",
 topics: ["Humility", "Love", "Silence", "Prayer"],
 },
 ],
 },
 {
 slug: "athanasius-the-great",
 byname: "Pillar of Orthodoxy",
 iconUrl: "/saints/icons/athanasius-the-great.v4.jpg",
 name: "St. Athanasius the Great",
 epithet: "Patriarch of Alexandria · Pillar of Orthodoxy",
 born: "c. 297 (Alexandria)",
 reposed: "May 2, 373",
 feastDays: ["January 18", "May 2"],
 see: "Alexandria",
 shortBio:
 "The fearless defender of the Council of Nicaea against the Arian heresy, exiled five times for his confession that the Son is consubstantial with the Father.",
 life: [
 "Athanasius was born in Alexandria about 297, into a Christian family. He had the schooling of his city, and he gave himself still more to the Scriptures. The Church tells that he once played with other children by the sea, and that they made him their bishop. St. Alexander, the Patriarch, watched from a window while the boy baptized his playmates. He sent for the children and their parents, and found that it had been done just as it is done in church. From then on he cared for the boy himself, and in time made him a reader, and then his deacon.",
 "While he was still young he wrote two books that belong together, Against the Heathen and On the Incarnation. They say what he would say all his life: the Word of God, through whom all things were made, came into His own creation to make it new from within.",
 "In 325 he went with his bishop to Nicaea, to the First Ecumenical Council. Arius, a priest of their own city, taught that the Son of God had been made, and that once He was not. No one at the Council was more zealous for the truth than the deacon Athanasius. He saw what was at stake: if the Son is not true God, He cannot make us partakers of God. The Council confessed that the Son is of one essence with the Father, and so we say in the Creed to this day. From then on the Arians hated him.",
 "St. Alexander died in 328, and the people asked for Athanasius with one voice. He said that he was not worthy of it, and gave way only because they all insisted. He was their bishop for almost forty-five years, and spent more than seventeen of them in exile.",
 "Five times emperors drove him from his city, most often because the Arians had their ear. He was sent to Trier, and he found shelter in Rome. For six years he lived hidden, most of that time among the monks of Egypt. He fled up the Nile from Julian, who had gone back to the pagan gods. Under Valens he hid for four months, in a tomb of his family, as the historian Socrates tells. One night in 356 soldiers surrounded the church where he kept vigil with his people. He sat down on his throne and had a psalm read, and he would not go before his people had gone.",
 "Through all of it he went on writing: the Four Discourses Against the Arians, On the Nicene Definition, On the Councils. The monks were his friends. Once St. Anthony himself came down from his mountain to Alexandria, and told the people to have nothing to do with the Arians. After Anthony's death Athanasius wrote his Life, and it carried the way of the monks across the whole Empire. At Trier, the city of his own first exile, two of the Emperor’s men read it and left his service to be monks. St. Augustine tells that in his Confessions, and how the story of Anthony reached him too, shortly before he turned to God.",
 "Later ages said it in one line: Athanasius against the world. In the end his people would not be without him, and Valens let him stay. He had peace for the last seven years of his life, and died in Alexandria on May 2, 373. On that day the Church keeps the moving of his relics, and on January 18 she remembers him together with St. Cyril, a later bishop of the same city. On the Incarnation is read to this day by people who ask why God became man.",
 ],
 quotes: [
 {
 text: "He was made man that we might be made God; and He manifested Himself by a body that we might receive the idea of the unseen Father; and He endured the insolence of men that we might inherit immortality.",
 source: "On the Incarnation, 54",
 href: "/saints/athanasius-the-great/on-the-incarnation#s1",
 cite: { kind: "work", saint: "athanasius-the-great", work: "on-the-incarnation", section: 1, paragraph: 145 },
 },
 {
 text: "In the beginning wickedness did not exist. Nor indeed does it exist even now in those who are holy, nor does it in any way belong to their nature.",
 source: "Against the Heathen, 2",
 href: "/saints/athanasius-the-great/against-the-heathen",
 cite: { kind: "work", saint: "athanasius-the-great", work: "against-the-heathen", section: 4, paragraph: 3 },
 },
 {
 text: "He ever was and is and never was not. For the Father being everlasting, His Word and His Wisdom must be everlasting.",
 source: "Four Discourses Against the Arians, I.9",
 href: "/saints/athanasius-the-great/four-discourses-against-the-arians",
 cite: { kind: "work", saint: "athanasius-the-great", work: "four-discourses-against-the-arians", section: 1, paragraph: 31 },
 },
 {
 text: "The Son is not from nothing but from God, and is Word and Wisdom, and not creature or work, but a proper offspring from the Father.",
 source: "On the Nicene Definition, 19",
 href: "/saints/athanasius-the-great/on-the-nicene-definition",
 cite: { kind: "work", saint: "athanasius-the-great", work: "on-the-nicene-definition", section: 1, paragraph: 87 },
 },
 ],
 works: [
 {
 slug: "on-the-incarnation",
 title: "On the Incarnation",
 subtitle: "De Incarnatione Verbi Dei",
 year: "c. 318",
 blurb:
 "Why God became man, and what He accomplished by doing so. The classic Orthodox treatise on the Person and work of Christ.",
 topics: ["Incarnation", "Trinity", "Salvation", "Christology", "Theology"],
 },
 {
 slug: "against-the-heathen",
 title: "Against the Heathen",
 subtitle: "Contra Gentes",
 year: "c. 318",
 blurb:
 "The companion to On the Incarnation. Athanasius shows how idolatry and evil entered by the soul turning from God, and how creation and the soul itself still point back to the Word through whom all things were made.",
 topics: ["Creation", "Idolatry", "The Soul", "Knowledge of God", "Apologetics"],
 },
 {
 slug: "four-discourses-against-the-arians",
 title: "Four Discourses Against the Arians",
 subtitle: "Orationes contra Arianos",
 year: "c. 356-360",
 blurb:
 "The fullest refutation of Arianism: a verse-by-verse defense of the Son's eternity and equality with the Father, answering every text the Arians pressed into service. The backbone of Nicene theology.",
 topics: ["Trinity", "Christology", "Arianism", "Nicaea", "Scripture"],
 },
 {
 slug: "on-the-nicene-definition",
 title: "On the Nicene Definition",
 subtitle: "De Decretis",
 year: "c. 352",
 blurb:
 "Why the Council of Nicaea chose its words. Athanasius defends the non-scriptural terms 'from the essence' and 'one in essence' as the only way to fence out the Arian evasions and confess the Son truly God.",
 topics: ["Nicaea", "Trinity", "Councils", "Doctrine", "Tradition"],
 },
 {
 slug: "on-the-councils",
 title: "On the Councils of Ariminum and Seleucia",
 subtitle: "De Synodis",
 year: "c. 359-361",
 blurb:
 "A history and theological reckoning of the rival councils and the shifting Arian creeds, written to gather the wavering back to the one faith of Nicaea by showing the unity beneath its disputed words.",
 topics: ["Councils", "Arianism", "Creeds", "Church History", "Unity"],
 },
 {
 slug: "life-of-antony",
 title: "Life of Antony",
 subtitle: "Vita S. Antonii",
 year: "c. 360",
 blurb:
 "Athanasius's life of his friend St. Anthony the Great: the call of the Gospel, the long warfare in the tombs and the desert, and the wisdom by which the desert was made a city. The book that carried monasticism across the world.",
 topics: ["Monasticism", "Asceticism", "Spiritual Warfare", "Desert", "Prayer"],
 },
 {
 slug: "athanasius-in-the-witnesses",
 title: "St. Athanasius in the Witnesses' Words",
 subtitle: "Socrates and Theodoret",
 year: "c. 440 to 450",
 blurb:
 "The boy whom the other children made their bishop, the night when soldiers surrounded his church, in his own words, the boat that he had turned round on the Nile, and his rest. As two Church historians of the next century tell it, in the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Courage", "Arianism", "Church History", "Exile"],
 },
 ],
 disciples: [
 {
 slug: "frumentius-of-axum",
 relation: "Made bishop by him",
 blurb:
 "Frumentius came to Alexandria and asked St. Athanasius to send a bishop to the people he had begun to teach the faith. Athanasius made Frumentius himself their bishop and sent him back (Socrates, Church History I.19).",
 },
 ],
 },
 {
 slug: "john-chrysostom",
 byname: "Golden-Mouth",
 iconUrl: "/saints/icons/john-chrysostom.v2.jpg",
 name: "St. John Chrysostom",
 epithet: "Archbishop of Constantinople · Golden-Mouth",
 born: "c. 347 (Antioch)",
 reposed: "September 14, 407 (Comana in Pontus)",
 feastDays: ["November 13", "January 27", "January 30"],
 see: "Constantinople",
 shortBio:
 "The archbishop of Constantinople whom the Church calls Chrysostom, golden mouth, for his preaching. He told even the palace the truth, was sent into exile, and died on the road.",
 life: [
 "John was born in Antioch in Syria, about the year 347. His father, an army commander, died soon afterward. His mother, Anthusa, a widow at twenty, never married again, and raised her son as a Christian. He learned public speaking from Libanius, a famous pagan. As Libanius lay dying, he was asked who should take his place. John, he said, if the Christians had not taken him.",
 "He was baptized at about twenty, and longed to live as a monk. His mother, he writes in On the Priesthood, sat down beside him on the bed where she had borne him, and wept: “do not plunge me into a second widowhood”. He stayed, and went only after her death. He lived four years in the mountains with an old monk, then two alone in a cave, where he studied the Scriptures and hardly slept. It ruined his health, and he had to come home.",
 "In Antioch he became a deacon in 381 and a priest in 386, and for twelve years he explained the Scriptures to the people. In 387 a crowd, angry about a new tax, pulled down the statues of the emperor and the empress. The city waited in fear. All through that Lent John comforted the people and called them to change their lives, until their old bishop, Flavian, came back before Pascha with the emperor’s pardon.",
 "In 397 he was chosen to be archbishop of Constantinople. The people of Antioch would never have let him go, so the governor asked John to meet him outside the walls, took him into his carriage, and handed him to the emperor’s officers. In the capital John cut the bishop’s own expenses and gave the money to hospitals. He taught the people to pray at night, sent out missionaries, and told even the court what was wrong there.",
 "When the empress Eudoxia wanted a widow’s last land, John took the widow’s side. In 403 a council of his enemies deposed him, and Eudoxia’s husband, the emperor Arcadius, sent him away. That night the earth shook. The frightened empress called him back. His own hands, she wrote, had baptized her children. People in boats, with torches, came to meet him. But in June 404 the emperor sent him away for good, to Cucusus, a lonely place in Armenia. More than two hundred letters from his exile survive.",
 "In 407 he was ordered farther still, to Pityus on the Black Sea. For three months soldiers hurried him on, ill as he was, through rain and heat. At Comana they spent the night by the grave of the martyr Basiliscus, who appeared to John and said that tomorrow they would be together. The next day he could go no farther. He put on white clothes, gave his own away, received Holy Communion, and said what he always said: Glory to God for all things. He died on September 14, and was buried beside the martyr.",
 "On January 27, 438, his body was brought home. The Church tells that nobody could move the coffin until Eudoxia’s son, the emperor Theodosius II, wrote John a letter asking his pardon. Again people in boats, with torches, covered the sea. The emperor laid his forehead on the coffin and prayed for his parents, who had done wrong without knowing it. In the church, it is told, the dead man was heard to say: Peace be to all. Hundreds of his homilies survive, and the Liturgy usually served bears his name. His day is November 13, because he died on the feast of the Cross. His return is kept on January 27, and on January 30 he is honored with St. Basil the Great and St. Gregory the Theologian.",
 ],
 works: [
 {
 slug: "paschal-homily",
 title: "The Paschal Homily",
 subtitle: "Read in every Orthodox church on Pascha night",
 year: "Late 4th c.",
 blurb:
 "The brief sermon, read every Pascha, that calls all to the table of the Resurrection regardless of the hour they came to labor.",
 topics: ["Pascha", "Resurrection", "Love", "Joy", "Mercy"],
 },
 {
 slug: "on-the-priesthood",
 title: "On the Priesthood",
 subtitle: "The six books, complete",
 year: "c. 386",
 blurb:
 "The weight of the priesthood, the manner of those who would bear it, and why the young Chrysostom fled ordination.",
 topics: ["Priesthood", "Humility", "Pride", "Eucharist", "Vocation"],
 },
 {
 slug: "homilies-on-matthew",
 title: "Homilies on the Gospel of Matthew",
 subtitle: "The complete ninety homilies",
 year: "c. 390",
 blurb:
 "The earliest complete commentary on Matthew to survive: Chrysostom's homilies through the whole First Gospel, on the Sermon on the Mount, the parables, and the discipleship of the Kingdom.",
 topics: ["Kingdom", "Almsgiving", "Repentance", "Discipleship", "Scripture", "Theology"],
 },
 {
 slug: "homilies-on-john",
 title: "Homilies on the Gospel of John",
 subtitle: "The complete eighty-eight homilies",
 year: "c. 391",
 blurb:
 "Chrysostom's verse-by-verse preaching through the whole Fourth Gospel, all eighty-eight homilies, the longest patristic treatment of any New Testament book.",
 topics: ["Logos", "Incarnation", "Trinity", "Eucharist", "Scripture", "Theology"],
 },
 {
 slug: "homilies-on-romans",
 title: "Homilies on the Epistle to the Romans",
 subtitle: "The complete thirty-two homilies",
 year: "c. 391",
 blurb:
 "Chrysostom's verse-by-verse exposition of St. Paul's greatest epistle, on grace, faith, the law, and life in the Spirit, across all sixteen chapters.",
 topics: ["Grace", "Faith", "Law", "Salvation", "Repentance", "Scripture"],
 },
 {
 slug: "homilies-on-hebrews",
 title: "Homilies on the Epistle to the Hebrews",
 subtitle: "The complete thirty-four homilies",
 year: "c. 403",
 blurb:
 "Delivered near the end of his life and published from a hearer's notes, Chrysostom's reading of Hebrews on Christ the High Priest and the better covenant.",
 topics: ["Christ", "Priesthood", "Covenant", "Faith", "Perseverance", "Scripture"],
 },
 {
 slug: "homilies-on-1-corinthians",
 title: "Homilies on the First Epistle to the Corinthians",
 subtitle: "The complete forty-four homilies",
 year: "c. 392",
 blurb:
 "Chrysostom's pastoral reading of a divided church, on unity, the gifts, the Eucharist, the resurrection of the body, and the hymn to love in chapter thirteen.",
 topics: ["Love", "Unity", "Eucharist", "Resurrection", "Wisdom", "Scripture"],
 },
 {
 slug: "homilies-on-2-corinthians",
 title: "Homilies on the Second Epistle to the Corinthians",
 subtitle: "The complete thirty homilies",
 year: "c. 392",
 blurb:
 "The most personal of Paul's letters expounded: affliction and comfort, the ministry of reconciliation, godly sorrow, and strength made perfect in weakness.",
 topics: ["Affliction", "Comfort", "Repentance", "Ministry", "Weakness", "Scripture"],
 },
 {
 slug: "homilies-on-ephesians",
 title: "Homilies on the Epistle to the Ephesians",
 subtitle: "The complete twenty-four homilies",
 year: "c. 392",
 blurb:
 "On the mystery of the Church as the body of Christ, grace through faith, the unity of the Spirit, and the whole armour of God.",
 topics: ["Church", "Grace", "Unity", "Marriage", "Spiritual Warfare", "Scripture"],
 },
 {
 slug: "homilies-on-philippians",
 title: "Homilies on the Epistle to the Philippians",
 subtitle: "The complete fifteen homilies",
 year: "c. 400",
 blurb:
 "Joy from a prison cell: the self-emptying of Christ, pressing toward the prize, and learning in whatsoever state to be content.",
 topics: ["Joy", "Humility", "Christ", "Contentment", "Perseverance", "Scripture"],
 },
 {
 slug: "homilies-on-colossians",
 title: "Homilies on the Epistle to the Colossians",
 subtitle: "The complete twelve homilies",
 year: "c. 399",
 blurb:
 "Christ the image of the invisible God and the fullness of the Godhead, against every philosophy that would dim His supremacy.",
 topics: ["Christ", "Wisdom", "Baptism", "Thanksgiving", "Heresy", "Scripture"],
 },
 {
 slug: "homilies-on-1-thessalonians",
 title: "Homilies on the First Epistle to the Thessalonians",
 subtitle: "The complete eleven homilies",
 year: "c. 400",
 blurb:
 "Encouragement to a young church on holiness, brotherly love, work, and the coming of the Lord and the resurrection of those who sleep.",
 topics: ["Hope", "Resurrection", "Holiness", "Love", "Vigilance", "Scripture"],
 },
 {
 slug: "homilies-on-2-thessalonians",
 title: "Homilies on the Second Epistle to the Thessalonians",
 subtitle: "The complete five homilies",
 year: "c. 400",
 blurb:
 "On patience under persecution, the man of sin and the restrainer, and the duty to stand fast and to labour quietly for one's bread.",
 topics: ["Patience", "Judgment", "Tradition", "Work", "Vigilance", "Scripture"],
 },
 {
 slug: "homilies-on-1-timothy",
 title: "Homilies on the First Epistle to Timothy",
 subtitle: "The complete eighteen homilies",
 year: "c. 397",
 blurb:
 "A handbook for the shepherd: sound doctrine, prayer, the qualifications of bishops and deacons, the care of widows, and contentment with godliness.",
 topics: ["Priesthood", "Prayer", "Order", "Almsgiving", "Contentment", "Scripture"],
 },
 {
 slug: "homilies-on-2-timothy",
 title: "Homilies on the Second Epistle to Timothy",
 subtitle: "The complete ten homilies",
 year: "c. 397",
 blurb:
 "Paul's last letter: fan into flame the gift of God, endure hardship as a good soldier, and the charge to preach the word in season and out.",
 topics: ["Perseverance", "Courage", "Scripture", "Suffering", "Ministry", "Faith"],
 },
 {
 slug: "homilies-on-titus",
 title: "Homilies on the Epistle to Titus",
 subtitle: "The complete six homilies",
 year: "c. 397",
 blurb:
 "On ordering the churches of Crete, the character of elders, sound teaching, and the grace of God that trains us to live soberly and godly.",
 topics: ["Order", "Grace", "Good Works", "Teaching", "Sobriety", "Scripture"],
 },
 {
 slug: "homilies-on-philemon",
 title: "Homilies on the Epistle to Philemon",
 subtitle: "The complete three homilies",
 year: "c. 397",
 blurb:
 "On the runaway slave Onesimus returned as a brother: a short letter Chrysostom reads as a lesson in mercy, restitution, and the dignity of every soul.",
 topics: ["Mercy", "Forgiveness", "Brotherhood", "Humility", "Charity", "Scripture"],
 },
 {
 slug: "homilies-on-acts",
 title: "Homilies on the Acts of the Apostles",
 subtitle: "The complete fifty-five homilies",
 year: "c. 400",
 blurb:
 "The only complete patristic commentary on Acts to survive: the descent of the Spirit, the life of the first community, and the apostolic preaching from Jerusalem to Rome.",
 topics: ["Holy Spirit", "Church", "Mission", "Almsgiving", "Martyrdom", "Scripture"],
 },
 {
 slug: "commentary-on-galatians",
 title: "Commentary on the Epistle to the Galatians",
 subtitle: "The complete commentary, all six chapters",
 year: "c. 395",
 blurb:
 "Chrysostom's continuous commentary on Paul's defense of the Gospel of grace: justified by faith and not by the law, and called to the freedom of the children of God.",
 topics: ["Grace", "Faith", "Freedom", "Law", "Spirit", "Scripture"],
 },
 ],
 quotes: [
 {
 text: "Let no one fear death, for the Saviour's death hath set us free.",
 source: "The Paschal Homily, in Hapgood's Service Book (1906)",
 href: "/saints/john-chrysostom/paschal-homily",
 cite: { kind: "work", saint: "john-chrysostom", work: "paschal-homily", section: 1, paragraph: 4 },
 },
 {
 text: "For many of our conceptions about God, we are unable to express, as also many things we express, but have not strength to conceive of them.",
 source: "Homily II on Hebrews (NPNF I 14)",
 href: "/saints/john-chrysostom/homilies-on-hebrews",
 cite: { kind: "work", saint: "john-chrysostom", work: "homilies-on-hebrews", section: 2, paragraph: 1 },
 },
 {
 text: "Nothing is more frigid than a Christian, who cares not for the salvation of others.",
 source: "Homilies on the Acts of the Apostles, Homily 20",
 href: "/saints/john-chrysostom/homilies-on-acts",
 cite: { kind: "work", saint: "john-chrysostom", work: "homilies-on-acts", section: 20, paragraph: 5 },
 },
 {
 text: "Nothing is so important as thy brother's salvation.",
 source: "Homilies on the Epistle to the Romans",
 href: "/saints/john-chrysostom/homilies-on-romans",
 cite: { kind: "work", saint: "john-chrysostom", work: "homilies-on-romans", section: 26, paragraph: 15 },
 },
 {
 text: "Nothing is worse than envy; to destroy another it destroys itself also.",
 source: "Homilies on the Gospel of John",
 href: "/saints/john-chrysostom/homilies-on-john",
 cite: { kind: "work", saint: "john-chrysostom", work: "homilies-on-john", section: 55, paragraph: 33 },
 },
 {
 text: "He that loves never can hate.",
 source: "Homilies on the First Epistle to the Corinthians, on the hymn to love",
 href: "/saints/john-chrysostom/homilies-on-1-corinthians",
 cite: { kind: "work", saint: "john-chrysostom", work: "homilies-on-1-corinthians", section: 33, paragraph: 30 },
 },
 {
 text: "Nothing is more blessed than that chain.",
 source: "Homilies on the Epistle to the Ephesians, on the imprisonment of St. Paul",
 href: "/saints/john-chrysostom/homilies-on-ephesians",
 cite: { kind: "work", saint: "john-chrysostom", work: "homilies-on-ephesians", section: 8, paragraph: 4 },
 },
 {
 text: "Almsgiving I mean, fits not only the rich, but also the needy.",
 source: "Homilies on the Epistle to the Hebrews",
 href: "/saints/john-chrysostom/homilies-on-hebrews",
 cite: { kind: "work", saint: "john-chrysostom", work: "homilies-on-hebrews", section: 1, paragraph: 29 },
 },
 {
 text: "God has bestowed a power on priests greater than that of our natural parents.",
 source: "On the Priesthood",
 href: "/saints/john-chrysostom/on-the-priesthood",
 cite: { kind: "work", saint: "john-chrysostom", work: "on-the-priesthood", section: 3, paragraph: 7 },
 },
 {
 text: "For neither of these did the Law avail, but grace was sufficient for both.",
 source: "Commentary on the Epistle to the Galatians",
 href: "/saints/john-chrysostom/commentary-on-galatians",
 cite: { kind: "work", saint: "john-chrysostom", work: "commentary-on-galatians", section: 1, paragraph: 25 },
 },
 {
 text: "Glory to God for all things.",
 source: "His last words, at Comana in Pontus, 407",
 cite: { kind: "untraced", searched: "His last words as Palladius reports them (Dialogue on the Life of St John Chrysostom, ch. 11), which the app does not carry. In the library the words occur only inside an editor's footnote to NPNF's Homily 33 on Hebrews that quotes Bright's history, not as Chrysostom's own text." },
 },
 ],
 },
 {
 slug: "basil-the-great",
 byname: "Father of Monasticism",
 iconUrl: "/saints/icons/basil-the-great.jpg",
 name: "St. Basil the Great",
 epithet: "Archbishop of Caesarea · Father of Monasticism",
 born: "c. 330 (Caesarea in Cappadocia)",
 reposed: "January 1, 379",
 feastDays: ["January 1", "January 30"],
 see: "Caesarea in Cappadocia",
 shortBio:
 "The Cappadocian father who gave the Eastern Church its monastic rule, its eucharistic liturgy, and the decisive defense of the divinity of the Holy Spirit.",
 life: [
 "Basil came of a family that gave six more saints to the Church: his grandmother Macrina the Elder, his parents Basil and Emmelia, his sister Macrina the Younger, and his brothers Gregory of Nyssa and Peter of Sebaste. He studied at Constantinople and Athens, where he formed a lifelong friendship with Gregory the Theologian.",
 "Returning to Cappadocia he was baptized and withdrew to a hermitage on the river Iris with his sister and brother. There he wrote, with Gregory, the Philokalia of Origen and his own Longer and Shorter Rules, the foundation of all later Eastern monasticism.",
 "Made bishop of Caesarea in 370, he confronted both the Arian emperor Valens and a famine that gripped his city. He sold the family estates to build a hospital, almshouse, and school complex outside the walls, the Basileiad, one of the first such institutions in history.",
 "His treatise On the Holy Spirit is the patristic charter for the Spirit's divinity. The Divine Liturgy that bears his name is still served in Orthodox churches on the Sundays of Great Lent, on his own feast, and on the eves of Nativity and Theophany. He reposed at forty-nine, worn out by ascetic labor and a chronic illness.",
 ],
 quotes: [
 {
 text: "Through His aid hearts are lifted up, the weak are held by the hand, and they who are advancing are brought to perfection.",
 source: "On the Holy Spirit, 9.23 (NPNF II 8)",
 href: "/saints/basil-the-great/on-the-holy-spirit",
 cite: { kind: "work", saint: "basil-the-great", work: "on-the-holy-spirit", section: 9, paragraph: 1 },
 },
 ],
 works: [
 {
 slug: "on-the-holy-spirit",
 title: "On the Holy Spirit",
 subtitle: "The treatise De Spiritu Sancto, complete in thirty chapters",
 year: "375",
 blurb:
 "The foundational defence of the Spirit's divinity, written for Amphilochius of Iconium: that the Spirit is worshipped and glorified together with the Father and the Son, and that the Church's unwritten tradition guards this faith.",
 topics: ["Holy Spirit", "Trinity", "Tradition", "Worship"],
 },
 {
 slug: "hexaemeron",
 title: "The Hexaemeron",
 subtitle: "Nine homilies on the six days of creation",
 year: "c. 378",
 blurb:
 "The classic Orthodox reading of Genesis 1, creation as the word and wisdom of God, delivered orally to a Lenten congregation.",
 topics: ["Creation", "Scripture", "Cosmos", "Wisdom"],
 },
 ],
 },
 {
 slug: "gregory-theologian",
 byname: "The Theologian",
 iconUrl: "/saints/icons/gregory-theologian.v2.jpg",
 name: "St. Gregory the Theologian",
 epithet: "Archbishop of Constantinople · The Theologian",
 born: "c. 329 (Arianzus in Cappadocia)",
 reposed: "January 25, 390",
 feastDays: ["January 25", "January 30"],
 see: "Constantinople",
 shortBio:
 "One of only three saints surnamed 'the Theologian' in the Orthodox Church, for the depth and exactness of his speech concerning the Holy Trinity.",
 life: [
 "Son of the bishop of Nazianzus, Gregory was given to God by his mother Nonna at his birth. He studied at Caesarea, Alexandria, and Athens, where his friendship with Basil the Great deepened into what he later called 'one soul in two bodies.'",
 "He desired the silence of philosophy and the monastic life, but was repeatedly drawn into the labor of the Church: first as priest in his father's parish, then briefly as bishop of the dusty crossroads of Sasima, then, against his will, to Constantinople in 379 to lead the small remnant of the orthodox flock in a city held by Arians.",
 "From a private chapel called the Anastasis, 'Resurrection', he preached the Five Theological Orations that gave him his surname. Within two years he had recalled the city to the Nicene faith. When the Second Ecumenical Council met at Constantinople in 381, St. Meletius of Antioch presided at its opening and confirmed Gregory as archbishop of the city, and when Meletius died during the council, Gregory presided in his place.",
 "He resigned the see almost immediately, longing for the rest he had never had. He returned to Cappadocia, withdrew to his family estate at Arianzus, and spent his last years writing poetry and ascetical letters until his repose on January 25, 390.",
 ],
 works: [
 {
 slug: "on-easter-and-his-reluctance",
 title: "On Easter and His Reluctance",
 subtitle: "Oration I",
 year: "362",
 blurb:
 "Gregory's first sermon as a priest, preached at Nazianzus on Easter Day 362 after he had fled to Pontus from the ordination his father pressed on him, an Easter sermon that is also his apology for that reluctance. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Pascha", "Resurrection", "Priesthood", "Humility"],
 },
 {
 slug: "in-defence-of-his-flight",
 title: "In Defence of His Flight to Pontus",
 subtitle: "Oration II, with an exposition of the character of the priestly office",
 blurb:
 "Gregory's defence of his flight to Pontus after his ordination to the priesthood, written rather than preached, which grows into a full account of the dignity and the dangers of the priestly office. The volume notes that St. John Chrysostom built his Six Books on the Priesthood on it, and St. Gregory the Great his Pastoral Rule. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Priesthood", "Pastoral", "Ministry", "Humility"],
 },
 {
 slug: "to-those-who-had-invited-him",
 title: "To Those Who Had Invited Him, and Not Come to Receive Him",
 subtitle: "Oration III",
 year: "c. 362",
 blurb:
 "A short sermon of about Easter 362 in which Gregory reproves the people of Nazianzus, who had pressed him into the priesthood and then stayed away when he came to preach. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Priesthood", "Pastoral", "Love"],
 },
 {
 slug: "panegyric-on-caesarius",
 title: "Panegyric on His Brother S. Cæsarius",
 subtitle: "Oration VII",
 year: "c. 369",
 blurb:
 "Gregory's funeral oration for his younger brother Caesarius, physician at the imperial court, preached at Nazianzus before their parents, probably in the spring of 369. It consoles them with his brother's life, above all his stand against the Emperor Julian and his baptism after he escaped the earthquake at Nicaea. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Death", "Comfort", "Hagiography", "Baptism"],
 },
 {
 slug: "on-his-sister-gorgonia",
 title: "On his Sister Gorgonia",
 subtitle: "Oration VIII",
 year: "369 to 374",
 blurb:
 "Gregory's funeral oration for his sister Gorgonia, preached between 369 and 374, almost certainly in the city where she had lived her married life. He praises her as a model Christian matron and tells of her cure before the altar. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Death", "Marriage", "Hagiography", "Healing"],
 },
 {
 slug: "to-his-father",
 title: "To His Father, When He Had Entrusted to Him the Care of the Church of Nazianzus",
 subtitle: "Oration XII",
 year: "372",
 blurb:
 "The short discourse Gregory gave in 372 on taking up the care of the Church of Nazianzus as coadjutor to his aged father, after Anthimus had kept him by force of arms from the see of Sasima. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Episcopate", "Pastoral", "Holy Spirit"],
 },
 {
 slug: "on-the-plague-of-hail",
 title: "On His Father's Silence, Because of the Plague of Hail",
 subtitle: "Oration XVI",
 year: "373",
 blurb:
 "Preached at Nazianzus in 373, when a cattle plague, a drought and then a storm of hail had ruined the harvest and Gregory's aged father, the bishop, was too overcome to speak, so that the people begged the son to take the pulpit. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Repentance", "Providence", "Suffering", "Judgment"],
 },
 {
 slug: "on-the-death-of-his-father",
 title: "On the Death of His Father",
 subtitle: "Oration XVIII",
 year: "374",
 blurb:
 "Gregory's funeral oration for his father, the elder Gregory, bishop of Nazianzus, preached in 374 before his mother Nonna and St. Basil. It tells how his father came to the faith through Nonna's prayers and example, and of his long years as bishop. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Death", "Episcopate", "Marriage", "Hagiography"],
 },
 {
 slug: "on-the-great-athanasius",
 title: "On the Great Athanasius, Bishop of Alexandria",
 subtitle: "Oration XXI",
 year: "c. 380",
 blurb:
 "Gregory's panegyric on St. Athanasius of Alexandria, preached at Constantinople, probably on his feast in 380, which the volume's introduction calls the model of an ecclesiastical panegyric. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Hagiography", "Confessor", "Nicaea", "Arianism"],
 },
 {
 slug: "first-theological-oration",
 title: "The First Theological Oration. A Preliminary Discourse Against the Eunomians",
 subtitle: "Oration XXVII",
 year: "379 to 381",
 blurb:
 "The first of the five Theological Orations, preached in the Anastasia at Constantinople between 379 and 381, a preliminary discourse against the Eunomians on who may speak of God, when, and before whom. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Theology", "Trinity", "Knowledge of God", "Asceticism"],
 },
 {
 slug: "second-theological-oration",
 title: "The Second Theological Oration",
 subtitle: "Oration XXVIII",
 year: "379 to 381",
 blurb:
 "The second of the five Theological Orations, preached at Constantinople between 379 and 381, on how far the nature of God can be known, which Gregory illustrates from the mysteries of the created world. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Knowledge of God", "Apophasis", "Creation", "Theology"],
 },
 {
 slug: "third-theological-oration",
 title: "The Third Theological Oration. On the Son",
 subtitle: "Oration XXIX",
 year: "379 to 381",
 blurb:
 "The third of the five Theological Orations, the first on the Son, preached at Constantinople between 379 and 381, in which Gregory answers the Eunomian arguments about the Son's begetting and turns to the texts of Scripture they cited. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Trinity", "Christology", "Arianism", "Scripture"],
 },
 {
 slug: "fourth-theological-oration",
 title: "The Fourth Theological Oration, Which is the Second Concerning the Son",
 subtitle: "Oration XXX",
 year: "379 to 381",
 blurb:
 "The fourth of the five Theological Orations, the second on the Son, preached at Constantinople between 379 and 381, in which Gregory takes in turn the passages of Scripture his opponents urged and then speaks of the names given to the Son. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Christology", "Scripture", "Exegesis", "Incarnation"],
 },
 {
 slug: "fifth-theological-oration",
 title: "The Fifth Theological Oration. On the Holy Spirit",
 subtitle: "Oration XXXI",
 year: "379 to 381",
 blurb:
 "The last of the five Theological Orations, on the Holy Spirit, preached at Constantinople between 379 and 381 against the Macedonians, who would not confess His Godhead. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Holy Spirit", "Trinity", "Theology", "Scripture"],
 },
 {
 slug: "against-the-arians",
 title: "Against The Arians, and Concerning Himself",
 subtitle: "Oration XXXIII",
 year: "380",
 blurb:
 "Preached at Constantinople about the middle of 380, while the Arians still held the city's churches, in answer to those who mocked the poverty of Gregory and his little flock. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Arianism", "Poverty", "Persecution", "Trinity"],
 },
 {
 slug: "on-the-arrival-of-the-egyptians",
 title: "On the Arrival of the Egyptians",
 subtitle: "Oration XXXIV",
 year: "380",
 blurb:
 "Preached at Constantinople in 380 to the crews of the Egyptian corn fleet, who, coming ashore for a feast soon after the affair of Maximus, passed by the Arians' churches to worship in Gregory's little Anastasia. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Unity", "Trinity", "Constantinople", "Faith"],
 },
 {
 slug: "on-the-words-of-the-gospel",
 title: "On the Words of the Gospel",
 subtitle: "Oration XXXVII, on St. Matthew 19:1, When Jesus had finished these sayings",
 blurb:
 "Gregory's sermon on St. Matthew 19, which the volume's Prolegomena counts the only sermon of his on a set text to come down to us, on the indissolubility of marriage. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Marriage", "Chastity", "Virginity", "Scripture"],
 },
 {
 slug: "oration-on-the-nativity",
 title: "On the Theophany, or Birthday of Christ",
 subtitle: "Oration XXXVIII, for the feast of the Nativity",
 year: "c. 380",
 blurb:
 "Gregory's sermon for the feast of the Lord's birth, which his age called the Theophany, preached at Constantinople. Its opening words, Christ is born, glorify ye Him, are the first words of the canon the Church still sings at the feast. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Nativity", "Incarnation", "Feasts", "Theology"],
 },
 {
 slug: "on-the-holy-lights",
 title: "Oration on the Holy Lights",
 subtitle: "Oration XXXIX",
 year: "381",
 blurb:
 "Gregory's sermon for the feast of the Lights, the Epiphany of 381, on the Baptism of Christ in the Jordan, in which he names five kinds of baptism and answers the rigorism of the followers of Novatus. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Theophany", "Baptism", "Feasts", "Repentance"],
 },
 {
 slug: "on-holy-baptism",
 title: "The Oration on Holy Baptism",
 subtitle: "Oration XL",
 year: "381",
 blurb:
 "Preached at Constantinople in 381, the day after the sermon on the Holy Lights, on the gift of baptism, against putting it off till the approach of death, with an exposition of the Creed. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Baptism", "Repentance", "Catechesis", "Trinity"],
 },
 {
 slug: "on-pentecost",
 title: "On Pentecost",
 subtitle: "Oration XLI",
 year: "c. 381",
 blurb:
 "A Pentecost sermon preached at Constantinople, probably in 381, on the Godhead of the Holy Spirit, argued afresh after some words on how feasts are kept and on the number seven. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Holy Spirit", "Feasts", "Trinity"],
 },
 {
 slug: "the-last-farewell",
 title: "The Last Farewell in the Presence of the One Hundred and Fifty Bishops",
 subtitle: "Oration XLII",
 year: "381",
 blurb:
 "Gregory's farewell in 381 to the hundred and fifty bishops of the Second Ecumenical Council and to his flock at Constantinople, when he resigned the see for the sake of peace, with an account of his work there and his last public exposition of the faith. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Second Council", "Episcopate", "Unity", "Constantinople"],
 },
 {
 slug: "funeral-oration-on-basil",
 title: "Funeral Oration on the Great S. Basil, Bishop of Cæsarea in Cappadocia",
 subtitle: "Oration XLIII",
 year: "c. 381",
 blurb:
 "Gregory's funeral oration for his friend St. Basil the Great, archbishop of Caesarea, who died on January 1, 379, given probably after Gregory's return to Nazianzus in 381. It includes his account of their student years together at Athens. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Hagiography", "Death", "Episcopate", "Brotherhood"],
 },
 {
 slug: "second-oration-on-easter",
 title: "The Second Oration on Easter",
 subtitle: "Oration XLV",
 blurb:
 "Gregory's last sermon, for Easter, preached in the church of Arianzus near Nazianzus in his retirement, which reads the Passover of the Law as a figure of Christ. Two passages are taken over word for word from his sermon on the Nativity. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Pascha", "Resurrection", "Incarnation", "Feasts"],
 },
 ],
 },
 {
 slug: "john-of-damascus",
 byname: "Defender of the Holy Icons",
 iconUrl: "/saints/icons/john-of-damascus.v2.jpg",
 name: "St. John of Damascus",
 epithet: "Hymnographer · Defender of the Holy Icons",
 born: "c. 675 (Damascus)",
 reposed: "December 4, 749",
 feastDays: ["December 4"],
 shortBio:
 "The last great Father of the East, who under Muslim rule defended the veneration of holy icons against the iconoclast emperors and gave the Church its definitive systematic theology.",
 life: [
 "John was born into the Mansur family, Christian Arabs who served as chief financial officers of the Umayyad Caliphate at Damascus. He inherited the post from his father and held it under the caliph Abd al-Malik before resigning all worldly office to enter the Lavra of St. Sabbas in the Judean desert.",
 "When the Byzantine emperor Leo III issued the edicts of iconoclasm in 726 and 730, John, safely beyond Leo's reach in the caliphate, wrote three Apologies in defense of the holy images. He argued that since the invisible God had become visible flesh in Christ, the matter of the image was now itself sanctified.",
 "Tradition holds that the iconoclast emperor procured a forged letter in John's hand and sent it to the caliph, who ordered John's right hand cut off. John prayed before an icon of the Theotokos; in the morning the hand was restored. The Theotokos icon called 'Tricheirousa', 'of the Three Hands', still stands at Hilandar Monastery on Mount Athos in memory of the miracle.",
 "He spent the rest of his life at St. Sabbas writing hymns, the Paschal Canon among them, and his Fountain of Knowledge, whose third part, the Exact Exposition of the Orthodox Faith, became the East's standard summa.",
 ],
 quotes: [
 {
 text: "Energy is the efficient (drastike) and essential activity of nature: the capacity for energy is the nature from which proceeds energy: the product of energy is that which is effected by energy: and the agent of energy is the person or subsistence which uses the energy.",
 source: "Exact Exposition of the Orthodox Faith III.15 (NPNF II 9)",
 href: "/saints/john-of-damascus/exact-exposition-of-the-orthodox-faith",
 cite: { kind: "work", saint: "john-of-damascus", work: "exact-exposition-of-the-orthodox-faith", section: 58, paragraph: 1 },
 },
 ],
 works: [
 {
 slug: "exact-exposition-of-the-orthodox-faith",
 title: "An Exact Exposition of the Orthodox Faith",
 subtitle: "The Exact Exposition, complete in four books",
 year: "c. 740",
 blurb:
 "The Eastern Church's classic systematic theology, complete: God known and unknowable, the Trinity, creation and the angels, man, the Incarnation and the two wills of Christ, the sacraments, the icons, and the last things.",
 topics: ["Theology", "Trinity", "Knowledge of God", "Essence and Energies"],
 },
 // December's push 2 (1.9): his apologies and sermons in Mary H. Allies's English (1898).
 {
 slug: "on-holy-images",
 title: "On Holy Images",
 subtitle: "His three apologies against those who decry them",
 year: "8th century",
 blurb:
 "His three apologies for the holy images, written when the emperor Leo the Isaurian made war on them, each followed by the testimonies of the Fathers he gathered. In the public-domain English of 1898.",
 topics: ["Icons", "Incarnation", "Tradition"],
 },
 {
 slug: "sermons-on-the-dormition",
 title: "Three Sermons on the Dormition",
 subtitle: "On the falling asleep of the Mother of God",
 year: "8th century",
 blurb:
 "His three sermons for the feast of the falling asleep of the Mother of God, which the 1898 English calls the Assumption. In the public-domain English of 1898.",
 topics: ["Theotokos", "Feasts"],
 },
 // 2.0, the owner's word of 2026-11-30: "add ... Disputation Between a Saracen and a Christian".
 {
 slug: "disputation-between-a-saracen-and-a-christian",
 title: "Disputation Between a Saracen and a Christian",
 subtitle: "A Christian's answers to a Muslim's questions",
 year: "8th century",
 blurb:
 "How a Christian should answer a Muslim's questions on the Word of God, the Incarnation and free will, from a Father who served at the caliph's court. Saracen was the name the Christians of his time gave the Arab Muslims. It has come down under his name; some scholars hold that Theodore Abu Qurrah wrote it down from his teaching. In the public-domain English of 1935.",
 topics: ["Apologetics", "Islam", "Incarnation", "Free Will"],
 },
 ],
 },
 {
 slug: "seraphim-of-sarov",
 byname: "Acquirer of the Holy Spirit",
 iconUrl: "/saints/icons/seraphim-of-sarov.v3.jpg",
 name: "St. Seraphim of Sarov",
 epithet: "Wonderworker · Acquirer of the Holy Spirit",
 born: "July 19, 1754 (Kursk)",
 reposed: "January 2, 1833",
 feastDays: ["January 2", "July 19"],
 shortBio:
 "The Russian wonderworker who lived a thousand nights on a stone in the Sarov forest and taught that the whole aim of the Christian life is the acquisition of the Holy Spirit.",
 life: [
 "Prokhor Moshnin was born in Kursk to a pious merchant family. At seven he fell from the scaffolding of a bell tower and was found unharmed. When he lay gravely ill as a boy, the Theotokos came to him in a dream and promised to heal him. He came to the Sarov monastery on November 20, 1778, served there eight years as a novice, and was then tonsured with the name Seraphim, 'fiery one.'",
 "For fifteen years he lived as a hermit in the forest, three and a half miles from the monastery, growing his own food and reading the whole New Testament each week. For a thousand days and nights he prayed on a great rock in the forest and a small one in his cell: 'God, be merciful to me, a sinner.' Wild bears came to his hand for bread. Three robbers beat him nearly to death. He asked that they not be punished, and walked bent over for the rest of his life.",
 "In 1810 he came back to the monastery and shut himself in his cell. After five years he let the monks come in, and still kept silence. On November 25, 1825 the Theotokos told him to end his seclusion and give himself to others. Tens of thousands came, peasants, generals, governors, the dying, the demon-troubled, and he greeted each one with the Paschal salutation: 'Christ is risen, my joy!'",
 "At the end of November 1831 he spoke with the layman Nicholas Motovilov about the aim of the Christian life. Motovilov wrote their conversation down, and it was found and printed in 1903. St. Seraphim foretold his own repose, and on January 2, 1833 he was found on his knees before an icon of the Mother of God, his arms crossed on his chest.",
 ],
 works: [
 {
 slug: "spiritual-instructions",
 title: "Spiritual Instructions",
 subtitle: "His teaching, told in our words",
 year: "Recorded 1815-1833",
 blurb:
 "His teaching on the acquisition of the Holy Spirit, on joy and on unceasing prayer, told in our words: no public-domain English of his Instructions or of his conversation with Motovilov has been found.",
 topics: ["Prayer", "Holy Spirit", "Jesus Prayer", "Joy", "Repentance"],
 },
 ],
 },
 {
 slug: "ignatius-of-antioch",
 byname: "Theophorus, Disciple of John",
 iconUrl: "/saints/icons/ignatius-of-antioch.v2.jpg",
 name: "St. Ignatius of Antioch",
 epithet: "Bishop of Antioch · Disciple of the Theologian · Apostolic Father",
 born: "1st century",
 reposed: "December 20, c. 107 (Rome)",
 feastDays: ["December 20", "January 29"],
 see: "Antioch",
 shortBio:
 "The second bishop of Antioch, taken in chains to Rome and killed there by wild beasts. On the way he wrote seven letters, which we still have.",
 life: [
 "Ignatius was bishop of Antioch, today Antakya in Turkey, where the disciples of Christ were first called Christians. He was the second; Evodius had been the first. St. John Chrysostom says that apostles had laid their hands on the head of Ignatius. The Church tells that he and St. Polycarp of Smyrna were disciples of St. John the Theologian. In every letter he calls himself Theophorus, the God-bearer, for he carried God in his heart. A later tradition says that he was the child whom Christ once took in His arms, though Chrysostom says that he had never seen the Lord.",
 "An old historian tells that Ignatius once saw angels singing to the Holy Trinity, one choir answering the other, and taught his own church to sing so. From Antioch this way of singing came to all the churches.",
 "About the year 107, under the emperor Trajan, he was condemned to die by the wild beasts in Rome. The Church tells that he went before the emperor of his own will, to turn the danger from his people, and that Trajan could not bring him to sacrifice to the idols. Ten soldiers took him, by land and by sea, chained to him day and night. He called them ten leopards, who only grew worse when treated well. But in city after city Christians came to meet him, even from places off his road.",
 "At Smyrna he was with St. Polycarp, its bishop. Three other bishops came to see him there, and he wrote to their churches, in Ephesus, Magnesia and Tralles, and to the Christians of Rome. From Troas he wrote to the churches of Philadelphia and Smyrna, and to Polycarp, whom he told to stand firm like an anvil under the blows. By then he had heard that his own church had peace again. Polycarp kept the letters, and sent them to the Christians of Philippi when they asked.",
 "These letters show what the Church believed while people who had known the apostles were still alive. Christ was truly born, truly died and truly rose; if not, Ignatius asks, why am I in chains? The Eucharist is the flesh of our Savior, and the medicine of immortality. There is one altar and one bishop, with his priests and deacons. Ignatius is the first we know of who wrote of the catholic Church, as the Creed does: it is wherever Jesus Christ is. He asks that widows not be forgotten nor slaves despised, and that cruelty be answered with gentleness.",
 "The Christians of Rome might have saved him, but he wrote and begged them not to. He was seeking Christ, who died for us and rose again, and he wanted to be a Christian in truth, not only in name. He was the wheat of God, he said, and the teeth of the beasts would make him the pure bread of Christ. He had been a bishop for years, and he wrote: “Now I begin to be a disciple.”",
 "In Rome, before the whole city, he was given to the beasts. Christians gathered his bones, and he went home. City after city, says Chrysostom, took him on its shoulders and sang, all the way to Antioch, which had sent out a bishop and was given back a martyr. At his tomb outside the city gate, nearly three hundred years later, Chrysostom told the people that whoever was downcast, or ill, or deep in sin, should come there with faith and go home with joy. Later Ignatius was brought into the city, and at last to Rome, to the church of St. Clement. The Church keeps the day of his death on December 20, and his return on January 29.",
 ],
 quotes: [
 {
 text: "I am the wheat of God, and let me be ground by the teeth of the wild beasts, that I may be found the pure bread of Christ.",
 source: "Epistle to the Romans 4 (ANF 1)",
 href: "/saints/ignatius-of-antioch/epistle-to-the-romans",
 cite: { kind: "work", saint: "ignatius-of-antioch", work: "epistle-to-the-romans", section: 5, paragraph: 0 },
 },
 ],
 works: [
 {
 slug: "life-of-ignatius",
 title: "The Life of St. Ignatius the God-bearer, Bishop of Antioch",
 subtitle: "From his own letters and the witness of Polycarp, Irenaeus, Origen, and Eusebius",
 blurb:
 "A careful four-section vita drawn from documented public-domain sources in order of antiquity: Ignatius's own letters as autobiographical witness (Lightfoot 1885-1890, ANF 1885); Polycarp's Epistle to the Philippians IX and XIII; Irenaeus, Against Heresies V.28.4; Origen, Homily VI on Luke; and Eusebius, Ecclesiastical History III.22, III.36, IV.14-15 (McGiffert NPNF 1890). The Theophorus-as-the-child-of-Matt.18 legend is identified as a ninth-century Symeon-Metaphrastes addition rather than as biography; the later Martyrium Ignatii is named in its place as a fifth- or sixth-century devotional composition.",
 topics: [
 "Hagiography",
 "Apostolic Fathers",
 "Bishopric",
 "Martyrdom",
 "Antioch",
 "Theophorus",
 "Polycarp",
 "Eusebius",
 ],
 },
 {
 slug: "epistle-to-the-ephesians",
 title: "Epistle to the Ephesians",
 subtitle: "On the bishop, the bread, and the silent God",
 year: "c. 107",
 blurb:
 "The longest and earliest of the seven letters. Onesimus is bishop, the Eucharist is the medicine of immortality, and the Incarnation is one of the three mysteries wrought in silence by God.",
 topics: [
 "Eucharist",
 "Unity",
 "Bishopric",
 "Incarnation",
 "Heresy",
 "Christology",
 ],
 },
 {
 slug: "epistle-to-the-magnesians",
 title: "Epistle to the Magnesians",
 subtitle: "On the youthful bishop and against the Sabbath",
 year: "c. 107",
 blurb:
 "Ignatius praises the Magnesians for honoring their bishop Damas despite his youth, warns against living after the Sabbath rather than the Lord's Day, and presses the corpus's theme that the bishop is the visible center of unity.",
 topics: ["Bishopric", "Lord's Day", "Unity", "Judaizing", "Tradition"],
 },
 {
 slug: "epistle-to-the-trallians",
 title: "Epistle to the Trallians",
 subtitle: "Against the Docetic denial of Christ's flesh",
 year: "c. 107",
 blurb:
 "A short refutation of those who taught that Christ only seemed to suffer. Ignatius answers that his own real chains are unintelligible if Christ's passion was only an appearance.",
 topics: ["Incarnation", "Heresy", "Martyrdom", "Bishopric"],
 },
 {
 slug: "epistle-to-the-romans",
 title: "Epistle to the Romans",
 subtitle: "On the road to martyrdom",
 year: "c. 107",
 blurb:
 "The fiercest of the seven letters: Ignatius begs the Roman Christians not to intervene to spare him from the wild beasts.",
 topics: ["Martyrdom", "Eucharist", "Bishopric", "Unity"],
 },
 {
 slug: "epistle-to-the-philadelphians",
 title: "Epistle to the Philadelphians",
 subtitle: "On the bishop's silence, and the one altar of the Church",
 year: "c. 107",
 blurb:
 "Written from Troas after Ignatius heard of disorder at Philadelphia. The opening passage on the silence of the bishop, \"by his silence he is able to accomplish more than those who vainly talk\", became a patristic touchstone on the spiritual authority of restraint.",
 topics: ["Bishopric", "Unity", "Eucharist", "Schism"],
 },
 {
 slug: "epistle-to-the-smyrnaeans",
 title: "Epistle to the Smyrnaeans",
 subtitle: "On the truly suffering and risen flesh of Christ",
 year: "c. 107",
 blurb:
 "The most explicit Ignatian witness to the bodily resurrection. Quotes the risen Lord's words to those with Peter (\"Lay hold, handle me, and see that I am not an incorporeal spirit\") and condemns those who deny the real flesh of Christ in the Eucharist.",
 topics: ["Resurrection", "Incarnation", "Eucharist", "Heresy"],
 },
 {
 slug: "epistle-to-polycarp",
 title: "Epistle to Polycarp",
 subtitle: "A bishop writes to a bishop",
 year: "c. 107",
 blurb:
 "The seventh and shortest of the letters, written to Polycarp, Ignatius's fellow disciple of the Apostle John. Less a doctrinal letter than a pastoral charge: be diligent, do not be moved by those who teach strange doctrine, bear the infirmities of all, marry in the Lord, honour the slaves of God.",
 topics: ["Pastoral", "Bishopric", "Marriage", "Slavery", "Patience"],
 },
 ],
 },
 {
 slug: "maximus-the-confessor",
 byname: "The Confessor",
 iconUrl: "/saints/icons/maximus-the-confessor.v2.jpg",
 name: "St. Maximus the Confessor",
 epithet: "Monk · Theologian of the Two Wills of Christ",
 born: "c. 580 (Constantinople)",
 reposed: "August 13, 662",
 feastDays: ["January 21", "August 13"],
 shortBio:
 "A monk, once first secretary to an emperor. He taught that Christ has a human will as well as a divine one, and lost his tongue and his right hand for it.",
 life: [
 "Maximus was born in Constantinople about the year 580, to devout parents of an old and noble family. He was well taught, and the emperor Heraclius made him the first of his secretaries. But he had long wished to live alone with God, and now a false teaching was taking hold at court. He left it all, and became a monk at Chrysopolis, across the water from the city. When the brothers lost their abbot, they made Maximus take his place.",
 "The new teaching said that Christ has only one will. It is called Monothelitism, from the Greek for one will. In 638 Heraclius ordered everyone to accept it, and in 648 his grandson Constans, for the sake of peace, forbade people to argue about it. But Jesus is truly God and truly man, said Maximus, and so He has a will as God and a will as man. He gave his reason in Africa, before the governor and the bishops. It was by his will that Adam fell. If the Son of God took on no human will when He became man, then ours is not healed. In His prayer before the Cross, Maximus wrote, that human will speaks, and agrees with the will of God: “not as I will, but as thou wilt.”",
 "In 649 St. Martin, the Pope of Rome, held a council with Maximus beside him, and it condemned the false teaching. The emperor had them both arrested. Maximus was led barefoot from the ship to a prison in Constantinople. He was about seventy-five. A man who had never seen him accused him of handing Egypt over to the Arabs. That evening two men of the palace asked him whether he alone would be saved, and everyone else lost. The three young men in Babylon condemned nobody, he said, when they would not bow to the image. Nor did he, but he would rather die than go against his conscience.",
 "He was exiled to Bizya, a fort in Thrace. In August 656 a bishop named Theodosius came to win him over, and it was the bishop who gave way. They all knelt in tears, and kissed the Gospels, the cross and the icon of Christ, to seal what they had agreed. But in September the emperor’s men offered Maximus great honor, if he would share Communion with them and be silent. He turned to the bishop in tears, and the bishop looked at the ground. Then let him keep his faith in his heart, one of them said. Maximus answered that God asks us to confess Him before men.",
 "In 662 he was condemned with two companions, both named Anastasius. Their tongues were cut out for what they had said, and their right hands cut off for what they had written. They were sent to the Caucasus, and one of the two wrote down how it went. Maximus was too ill to ride. So twigs were woven into a bed, and he was carried on it to a fort. He told people there on what day the Lord would take him, and on that day, August 13, he died. The Church tells that three lights were seen at night over his grave.",
 "Nineteen years later the Sixth Ecumenical Council confessed that Christ has two wills, and that His human will does not resist the divine, but follows it. This is the faith that Maximus suffered for. He left books on love, on the services of the Church and on the Lord’s Prayer. The Church calls him the Confessor, because he held to the faith under suffering, and keeps his day on January 21 and August 13.",
 ],
 quotes: [
 ],
 works: [],
 },
 {
 slug: "symeon-the-new-theologian",
 byname: "The New Theologian",
 name: "St. Symeon the New Theologian",
 epithet: "Abbot of St. Mamas · Father of Hesychasm",
 born: "949 (Galatia)",
 reposed: "March 12, 1022",
 feastDays: ["March 12", "October 12"],
 shortBio:
 "One of only three saints surnamed 'the Theologian' in the Orthodox Church, who insisted, against the academic theology of his day, that the same gifts of the Holy Spirit given to the apostles are available to every Christian who seeks them.",
 life: [
 "Symeon entered the imperial service in Constantinople, but at the age of twenty-seven he abandoned the world to become a monk under the elder Symeon the Studite, whose name and discipleship he afterwards bore.",
 "Some years into his monastic life, while at prayer in his cell, he was visited by an experience of the uncreated divine light. He saw himself filled with light, and within the light he saw Christ Himself. The experience was repeated many times throughout his life and became the central theme of his preaching: that the vision of God is not reserved for the apostles or for the great fathers, but is offered to every Christian who repents and prays.",
 "Made abbot of the monastery of St. Mamas in Constantinople, he reformed it and shepherded it for twenty-five years. His insistence that the gifts of the Spirit are still given drew opposition from churchmen who considered it presumptuous; he was eventually exiled to a small abandoned chapel across the Bosphorus, where his disciples followed him and a new monastery grew up around him.",
 "His Hymns of Divine Love, his Catechetical Discourses, and the Practical and Theological Chapters became the foundation of the hesychast tradition that flowered three centuries later under Gregory Palamas. He reposed in his hermitage on March 12, 1022.",
 ],
 works: [
 {
 slug: "discourse-on-faith",
 title: "Discourse on Faith",
 subtitle: "His Discourse on Faith, retold in our words",
 year: "Late 10th c.",
 blurb:
 "A retelling in our words of Symeon's twenty-second Catechetical Discourse, On Faith, for which no public-domain English exists: the young man who saw the divine light at prayer, and the grace still offered to every Christian who seeks it.",
 topics: ["Holy Spirit", "Light", "Repentance", "Mysticism"],
 },
 ],
 },
 {
 slug: "augustine-of-hippo",
 byname: "Blessed Augustine",
 iconUrl: "/saints/icons/augustine-of-hippo.v2.jpg",
 name: "St. Augustine of Hippo",
 epithet: "Bishop of Hippo · Blessed Augustine",
 born: "November 13, 354 (Tagaste, North Africa)",
 reposed: "August 28, 430",
 feastDays: ["June 15", "August 28"],
 see: "Hippo Regius",
 shortBio:
 "The North African bishop whose long Tractates on the Gospel of John gave the Latin Church its deepest reading of the Fourth Gospel.",
 life: [
 "Augustine was born in Tagaste in Roman North Africa to a pagan father, Patricius, and a Christian mother, Monica, whose prayers and tears the Church remembers as the model of every persevering parent. He was educated in rhetoric at Carthage and grew into a brilliant teacher of pagan letters before his conversion.",
 "For nine years he followed the Manichaean sect, then briefly Neoplatonism, restless and divided in himself. The decisive turn came in 386 in a garden in Milan, where he heard a child's voice and opened Paul's epistle to the Romans. He was baptized by Ambrose of Milan at the Paschal Vigil of 387, his mother present, then sailed home to Africa.",
 "Ordained priest at Hippo Regius almost against his will, he was consecrated bishop there in 395 and held that small African see for thirty-five years. He preached without rest, wrote without rest, and answered every controversy of his age, from the Donatists to the Pelagians to the pagan accusation that the sack of Rome in 410 was Christianity's fault.",
 "His Confessions are the first interior autobiography in Christian literature. His City of God reframes history. His one hundred twenty-four Tractates on John, delivered as a homiletic series to his African flock, walk the entire Gospel verse by verse. He reposed at Hippo on August 28, 430, while the Vandals besieged the city, with the penitential Psalms pinned to the wall above his bed.",
 ],
 works: [
 {
 slug: "confessions",
 title: "Confessions",
 subtitle: "Complete in thirteen books (Pusey translation)",
 year: "c. 397-400",
 blurb:
 "The first interior autobiography in Christian literature, in thirteen books: his infancy and boyhood, the years of his wandering, his conversion in a garden at Milan and his mother's death, and then memory, time, and the first chapter of Genesis.",
 topics: ["Autobiography", "Prayer", "Sin", "Grace", "Memory", "Theology"],
 },
 {
 slug: "tractates-on-john",
 title: "Tractates on the Gospel of John",
 subtitle: "Selections from the one hundred twenty-four homilies",
 year: "406-420",
 blurb:
 "Augustine's verse-by-verse reading of the Fourth Gospel, the longest Latin commentary on John from the early Church.",
 topics: ["Logos", "Incarnation", "Trinity", "Eucharist", "Scripture", "Theology"],
 },
 {
 slug: "sermon-on-the-mount",
 title: "Our Lord's Sermon on the Mount",
 subtitle: "Two books on Matthew 5 to 7",
 year: "c. 394",
 blurb:
 "The earliest sustained commentary on the Sermon that survives, written while Augustine was still a priest at Hippo. Three chapters of Matthew read straight through as one continuous rule of Christian life, from the Beatitudes to the house built on rock.",
 topics: ["Beatitudes", "Scripture", "Prayer", "Ethics", "Exegesis"],
 },
 {
 slug: "sermons-on-selected-lessons",
 title: "Sermons on Selected Lessons of the New Testament",
 subtitle: "Ninety-seven sermons, each on one lesson",
 year: "c. 400-420",
 blurb:
 "Augustine in the pulpit rather than at the desk. Each sermon takes one lesson as it was read in church that day and works it through for the people in front of him, which is why the Lord's Prayer gets four sermons running and the rich young ruler gets one.",
 topics: ["Preaching", "Gospels", "Prayer", "Exegesis", "Pastoral"],
 },
 {
 slug: "harmony-of-the-gospels",
 title: "The Harmony of the Gospels",
 subtitle: "Four books on the agreement of the evangelists",
 year: "c. 400",
 blurb:
 "Augustine answers the charge that the four evangelists contradict one another, going through the Gospels side by side and showing where each tells what the others leave out. The first sustained treatment of the question in the Church, and still the shape the argument takes.",
 topics: ["Gospels", "Scripture", "Apologetics", "Exegesis", "Evangelists"],
 },
 ],
 },
 {
 slug: "cyril-of-alexandria",
 byname: "Seal of the Fathers",
 iconUrl: "/saints/icons/cyril-of-alexandria.v2.jpg",
 name: "St. Cyril of Alexandria",
 epithet: "Patriarch of Alexandria · Seal of the Fathers",
 born: "c. 376 (Alexandria or its surrounds)",
 reposed: "June 27, 444",
 feastDays: ["June 9", "January 18"],
 see: "Alexandria",
 shortBio:
 "The patriarch whose Christology defeated Nestorianism at the Council of Ephesus and whose commentary on John defends the eternal divinity of the Word.",
 life: [
 "Cyril was born about 376 to a notable Alexandrian family and trained from his youth in Scripture and the writings of Athanasius, his predecessor by two generations on the throne of St. Mark. As a young man he spent five years among the monks of the Egyptian desert before returning to the city to assist his uncle, the patriarch Theophilus.",
 "He succeeded Theophilus in 412 and would govern the Church of Alexandria for thirty-two years. His earliest works are exegetical: a long commentary on John, a parallel commentary on Luke, a treatise on the Trinity in dialogue form. He read every line of Scripture against the question that mattered to him most: who is Christ?",
 "In 428 Nestorius, archbishop of Constantinople, denied that the Virgin Mary should be called Theotokos, the God-bearer, on the grounds that Christ had two persons. Cyril answered with twelve anathemas and rallied the Church. At the Third Ecumenical Council at Ephesus in 431, the title Theotokos was vindicated and Nestorius was deposed.",
 "Cyril spent his last years defending and refining the Christology that the Council had received, and is honored to this day as the Seal of the Fathers for the precision and authority of his teaching. He reposed in Alexandria on June 27, 444.",
 ],
 works: [
 {
 slug: "commentary-on-john",
 title: "Commentary on the Gospel of John",
 subtitle: "The twelve books, in the Library of the Fathers translation",
 year: "c. 425",
 blurb:
 "Cyril's reading of the Fourth Gospel, ordered by the question who is Christ, given to the Church before the Nestorian crisis erupted. All twelve books, the fullest Greek commentary on St John that survives.",
 topics: ["Christology", "Trinity", "Logos", "Incarnation", "Theotokos", "Scripture"],
 },
 {
 slug: "five-tomes-against-nestorius",
 title: "Five Tomes Against Nestorius",
 subtitle: "Selections from Books I, II, III, and V",
 year: "c. 430",
 blurb:
 "Cyril's first systematic answer to Nestorius, written in the spring before Ephesus. Quotes Nestorius line by line and refutes him from Scripture, the Fathers, and the rule of faith.",
 topics: ["Christology", "Nestorianism", "Theotokos", "Eucharist", "Polemics"],
 },
 {
 slug: "three-epistles-to-nestorius",
 title: "Three Epistles to Nestorius",
 subtitle: "The Second Letter, the Third Letter, and the Twelve Anathemas",
 year: "c. 430",
 blurb:
 "The two dogmatic letters and the Twelve Anathemas appended to the third: the conciliar standard received at Ephesus in 431 as the Church's confession of the one incarnate Word.",
 topics: ["Christology", "Anathemas", "Ephesus", "Letters", "Theotokos"],
 },
 {
 slug: "commentary-on-luke",
 title: "Commentary on the Gospel of Luke",
 subtitle: "The surviving sermons, translated from the Syriac",
 year: "c. 430",
 blurb:
 "Cyril's homiletic reading of Luke, preserved chiefly in Syriac. One hundred and thirty-eight sermons carrying the Gospel from the Virgin's consent to the road to Emmaus, and the only patristic commentary this library holds on Luke.",
 topics: ["Exegesis", "Christology", "Feasts", "Transfiguration", "Theotokos"],
 },
 {
 slug: "scholia-on-the-incarnation",
 title: "Scholia on the Incarnation of the Only-Begotten",
 subtitle: "A short Christological handbook",
 year: "c. 435",
 blurb:
 "Cyril's compact teacher's syllabus on the Incarnation (the eternal generation, the personal union, the communicatio idiomatum), written for clergy who needed precise definitions after Ephesus.",
 topics: ["Christology", "Catechesis", "Incarnation", "Communicatio idiomatum"],
 },
 ],
 quotes: [
 {
 text: "And it is with reference to this notion of a union without confusion that we proclaim the holy Virgin to be the mother of God, because God the Word was made flesh and became man, and by the act of conception united to Himself the temple that He received from her.",
 source: "Commentary on Luke, Sermon 1 (tr. Payne Smith, 1859)",
 href: "/saints/cyril-of-alexandria/commentary-on-luke",
 cite: { kind: "work", saint: "cyril-of-alexandria", work: "commentary-on-luke", section: 1, paragraph: 4 },
 },
 ],
 },
 {
 slug: "irenaeus-of-lyons",
 byname: "Disciple of the Disciple",
 iconUrl: "/saints/icons/irenaeus-of-lyons.v2.jpg",
 name: "St. Irenaeus of Lyons",
 epithet: "Bishop of Lugdunum · Disciple of Polycarp",
 born: "c. 130 (Smyrna)",
 reposed: "c. 202",
 feastDays: ["August 23"],
 see: "Lugdunum (Lyons)",
 shortBio:
 "The second-century bishop who heard Polycarp who heard John, and whose Against Heresies preserved the apostolic faith against the Gnostic teachers of his age.",
 life: [
 "Irenaeus was born in Asia Minor, probably in Smyrna, around the year 130. As a boy he heard the elder Polycarp, bishop and martyr, who had himself been a disciple of John the Theologian. The continuity from the Apostle to Polycarp to Irenaeus is one of the visible threads by which the early Church guarded the deposit of faith.",
 "He travelled west to Gaul as a priest of the Christian community at Lyons. When the persecution of 177 cut down the bishop Pothinus and a great company of the faithful, Irenaeus was away in Rome bearing a letter; on his return he was consecrated to the empty see.",
 "His Against Heresies, written about 180, was the first systematic refutation of the Gnostic sects, especially the school of Valentinus. He answered them, paradoxically, by going through their own writings and showing how completely they had abandoned the apostolic preaching, particularly the testimony of the Fourth Gospel.",
 "Irenaeus is the earliest extant Father to cite all four Gospels together as a single canonical witness, and the first to develop in detail the doctrine of recapitulation: that Christ, by becoming what we are, sums up the whole of human nature and restores in Himself what Adam lost. He is honored as a martyr, though the manner of his repose around 202 is not certainly known.",
 ],
 works: [
 {
 slug: "against-heresies-on-john",
 title: "Against Heresies: On the Fourth Gospel",
 subtitle: "Selections from Books III and V",
 year: "c. 180",
 blurb:
 "Irenaeus on why the Church reads four Gospels and how the Word who was with the Father became flesh to recapitulate the whole of humanity.",
 topics: ["Logos", "Incarnation", "Recapitulation", "Gospel", "Tradition", "Theology"],
 },
 ],
 },
 {
 slug: "apostle-paul",
 byname: "The Apostle to the Nations",
 iconUrl: "/saints/icons/apostle-paul.v3.jpg",
 name: "Holy Apostle Paul",
 epithet: "Apostle to the Nations · Chosen Vessel",
 born: "c. AD 5 (Tarsus in Cilicia)",
 reposed: "c. AD 67 (Rome)",
 feastDays: ["June 29", "June 30"],
 shortBio:
 "The Pharisee from Tarsus who hunted the Church until the risen Christ stopped him on the road to Damascus, and who from that day to his beheading at Rome traveled the empire planting the Gospel.",
 life: [
 "Saul was born around the year five in Tarsus of Cilicia to a family of Roman citizens. He was educated at the feet of Gamaliel, the leading rabbi of his generation, and grew into a zealous Pharisee. He held the cloaks of those who stoned the first martyr Stephen, and was on the road to Damascus to arrest Christians when the Lord Himself appeared to him in light and called him by name.",
 "The blinding of Saul became the opening of the Apostle Paul. After three days of prayer in Damascus he was baptized by Ananias, and after a season in Arabia he began the work that would fill the rest of his life. Three missionary journeys, more than ten thousand miles by land and sea, planted the Gospel in cities from Antioch to Corinth to Rome.",
 "His epistles, more than any other writing, gave the early Church the words by which it learned to speak of Christ. Romans, the two letters to Corinth, Galatians, Ephesians, Philippians, Colossians, the letters to Thessalonica, Timothy, and Titus, the letter to Philemon, and the long sermon to the Hebrews together fill the second half of the New Testament.",
 "Paul wrote his last letter from a Roman prison, awaiting execution under Nero. He was beheaded on the Ostian Way, traditionally on the same day Peter was crucified, around the year sixty-seven. The Church keeps their feast together on June 29, and his alone on June 30 with the Synaxis of the Twelve Apostles.",
 ],
 works: [
 {
 slug: "letter-from-the-prison",
 title: "Final Words from Prison",
 subtitle: "Selected passages from 2 Timothy and Philippians",
 year: "c. 64-67",
 blurb:
 "Paul's last surviving letters, written in chains, on contentment, the good fight, and the crown of righteousness laid up for those who love His appearing.",
 topics: ["Apostle", "Suffering", "Hope", "Mission", "Scripture"],
 },
 ],
 },
 {
 slug: "mary-of-egypt",
 pronoun: "her",
 byname: "The Desert Penitent",
 iconUrl: "/saints/icons/mary-of-egypt.v3.jpg",
 name: "St. Mary of Egypt",
 epithet: "Ascetic of the Jordan · Mother of all penitents",
 born: "c. 344 (Alexandria)",
 reposed: "c. 421 (the Trans-Jordanian desert)",
 feastDays: ["April 1", "Fifth Sunday of Great Lent"],
 shortBio:
 "The Alexandrian who lived in dissolution for seventeen years, was halted at the doors of the Holy Sepulchre by an unseen hand, and spent forty-seven years alone in the desert weeping for her sins until the Theotokos sent the priest Zosimas to find her.",
 life: [
 "Mary was born in Egypt around the year three hundred and forty-four. At twelve she ran from her parents to Alexandria, where for seventeen years she lived by begging and prostitution, not so much for money as for the pleasure of sin. With a band of pilgrims sailing for Jerusalem to venerate the Cross she crossed the sea, paying her passage as she paid for everything, with her body.",
 "On the feast of the Exaltation she tried to enter the church of the Holy Sepulchre with the crowd, and an unseen power held her back at the doors. After three failed attempts she understood. She went outside, prayed before an icon of the Theotokos, vowed to leave her life, and returned: this time the doors opened.",
 "Hearing within her heart the voice that said, 'Cross the Jordan, and there you will find rest,' she bought three small loaves and walked into the desert, where she lived for forty-seven years alone with no one but God. Toward the end of her life the priest Zosimas, fasting in the same desert during Great Lent, found her and learned her story. She received Communion from him the following year on Holy Thursday, beside the Jordan, and was dead and buried in the sand when he came back a year later.",
 "Her life, written by Saint Sophronius of Jerusalem, is read in full in Orthodox monasteries at Matins of the Thursday of the fifth week of Great Lent, the Great Canon of St. Andrew of Crete sung throughout. She is the patroness of every penitent who has thought it too late to turn.",
 ],
 works: [
 {
 slug: "life-by-sophronius",
 title: "The Life of St. Mary of Egypt",
 subtitle: "Selections from the Life by St. Sophronius of Jerusalem",
 year: "c. 638",
 blurb:
 "The astonishing account of Mary's encounter at the doors of the Sepulchre, her forty-seven years in the desert, and her last Communion at the hands of Zosimas.",
 topics: ["Repentance", "Asceticism", "Theotokos", "Forgiveness", "Lent"],
 },
 ],
 },
 {
 slug: "nicholas-the-wonderworker",
 iconUrl: "/saints/icons/nicholas-the-wonderworker.v2.jpg",
 byname: "The Wonderworker",
 name: "St. Nicholas the Wonderworker",
 epithet: "Archbishop of Myra in Lycia · The Wonderworker",
 born: "c. 270 (Patara in Lycia)",
 reposed: "December 6, 343",
 feastDays: ["December 6", "May 9"],
 see: "Myra in Lycia",
 shortBio:
 "The fourth-century bishop of Myra whose secret almsgiving, deliverances at sea, and reckless love for the poor have made him the most universally honored saint of the Christian world.",
 life: [
 "Nicholas was born around the year two hundred and seventy at Patara, the son of devout Christian parents who left him their estate when he was still a young man. He spent the inheritance not on himself but on those in need, most famously on three sisters whose father had no dowry for them and was preparing to sell them into prostitution. Three nights in a row Nicholas threw a bag of gold through their window, the last time being caught by the father as he ran away.",
 "He was ordained reader, deacon, and presbyter while still very young, and after a pilgrimage to the Holy Land was chosen by direct revelation to succeed the dead archbishop of Myra. He governed that see through the last great persecution under Diocletian, was imprisoned and tortured for the Faith, and emerged at the peace of Constantine to attend the First Ecumenical Council at Nicaea in 325, where he is said to have struck Arius across the face for his blasphemy.",
 "The wonders worked through him filled the synaxaria of every Orthodox nation. He calmed storms at sea, raised the drowned, fed the starving in a famine year, struck down corrupt officials and softened cruel ones. The sailors of every Mediterranean port took him for their patron, and the children of every Christian household keep his feast still.",
 "He reposed in Myra on December the sixth, 343. His relics were translated to Bari in southern Italy in 1087, where they myrrh still flows from them. He is honored everywhere: in Russia his icon hangs in every home, in Greece his troparion is sung at every Liturgy, in the West his memory is the seed of the Father Christmas of the modern world. The Orthodox Church does not let the figure be sentimentalized; he remains a wonderworker, an iconoclast of injustice, and the swift help of all who call on him.",
 ],
 works: [
 {
 slug: "stories-and-prayers",
 title: "Stories and Prayers of St. Nicholas",
 subtitle: "Selected episodes from the Life and a prayer for sailors",
 year: "Compiled from sources of the 4th-9th centuries",
 blurb:
 "The three bags of gold, the famine in Myra, the rescue of the unjustly condemned officers, and the Orthodox troparion still sung at his Liturgy.",
 topics: ["Almsgiving", "Justice", "Hospitality", "Prayer", "Wonders"],
 },
 ],
 },
 {
 slug: "marina-the-great-martyr",
 pronoun: "her",
 byname: "Margaret of Antioch",
 iconUrl: waits("/saints/icons/marina-the-great-martyr.v3.jpg", "/saints/icons/marina-the-great-martyr.v2.jpg"),
 name: "St. Marina the Great-Martyr",
 epithet: "Great-Martyr of Antioch in Pisidia · Margaret",
 born: "c. 255 (Antioch in Pisidia)",
 reposed: "c. 275",
 feastDays: ["July 17"],
 shortBio:
 "The young virgin of Pisidia who confessed Christ before her own pagan father, endured fierce tortures, and is venerated in the West under the name Margaret.",
 life: [
 "Marina was born around the middle of the third century at Antioch in Pisidia, the daughter of a pagan priest named Aedesius. Her mother died while she was an infant, and the child was given over to a Christian nurse in the countryside, who raised her in the faith and the love of Christ. When her father learned that she had become a Christian he cast her off, and so the girl who might have inherited his house became instead a keeper of sheep.",
 "In her fifteenth year the eparch Olybrius, passing through the region, saw the beautiful shepherdess and desired her for his wife, on the one condition that she renounce Christ. Marina answered that she was already betrothed to the Lord and would not deny Him. The enraged official had her seized and brought to judgment, where she confessed her faith openly before the tribunal.",
 "She was subjected to terrible tortures, beaten with rods, her body torn with iron combs, burned with torches, and bound and cast into a vessel of water. At each torment, the Synaxarion relates, she was strengthened from heaven and her wounds were healed, so that the crowds who watched began themselves to believe, and many were martyred with her. The tradition tells also of her struggle with the demon in her prison cell, whom she overcame by the sign of the Cross.",
 "At last she was beheaded, around the year 275, while still a girl. Her relics were widely venerated across both East and West, and under the name Margaret she became one of the most beloved virgin-martyrs of medieval Christendom. The Orthodox Church keeps her memory on the seventeenth of July, honoring in her the fearless confession of a child against the powers of the age.",
 ],
 works: [],
 },
 {
 slug: "hermione-of-ephesus",
 pronoun: "her",
 byname: "Daughter of the Apostle Philip",
 name: "St. Hermione of Ephesus",
 epithet: "Virgin-Martyr · Daughter of the Apostle Philip",
 born: "1st century",
 reposed: "c. 117 (Ephesus)",
 feastDays: ["September 4"],
 shortBio:
 "One of the four prophesying daughters of the Apostle Philip, a healer of the sick at Ephesus who confessed Christ before two emperors and died a martyr.",
 life: [
 "Hermione was one of the four daughters of the holy Apostle Philip, the deacon and evangelist of whom the Book of Acts says that they 'did prophesy.' Raised in the apostolic household, she and her sister Eutychia set out after their father's repose to find the Apostle John the Theologian, but arriving at Ephesus they learned that he too had already fallen asleep in the Lord.",
 "They remained at Ephesus, where Hermione was instructed by a disciple of the apostles named Petronius and gave herself to the service of the Church. She received from God the gift of healing, and her dwelling became a place of refuge where the sick of body and soul were cured in the name of Christ, so that many of the pagans came to the faith through her.",
 "In the days of the emperor Trajan, and again under his successor Hadrian, she was brought before the authorities and commanded to sacrifice to the idols. She confessed Christ boldly, and was subjected to torture; but the tradition relates that her tormentors were themselves converted by the wonders that attended her sufferings, and that she healed even those who had been sent to harm her.",
 "After long endurance she gave up her soul to God at Ephesus around the year 117. The Church honors her on the fourth of September as a virgin and martyr, and as one of the prophesying daughters of an apostle, a living link between the age of the Twelve and the Church of the Fathers.",
 ],
 works: [
 {
 slug: "life-of-hermione",
 title: "The Life of St. Hermione, Daughter of the Apostle Philip",
 subtitle: "From Acts, Eusebius's preservation of Polycrates, and the Synaxarion",
 blurb:
 "A four-section vita drawn from the documented public-domain sources in order of antiquity: Acts 21:8-9 (KJV), the letter of Polycrates of Ephesus to Pope Victor preserved by Eusebius (Ecclesiastical History III.31 and V.24, McGiffert NPNF 1890), and the Synaxarion of Constantinople for September 4. The later Passion narrative known as the Acts of Hermione is named in its place as a Byzantine devotional source, not as a primary witness, and the older identification problem (Philip of the Twelve versus Philip of the Seven) is set out without being resolved.",
 topics: [
 "Hagiography",
 "Apostolic Age",
 "Prophesying Daughters",
 "Acts 21:9",
 "Eusebius",
 "Polycrates of Ephesus",
 "Synaxarion",
 ],
 },
 ],
 },
 {
 slug: "isidora-of-tabenna",
 iconUrl: "/saints/icons/isidora-of-tabenna.jpg",
 pronoun: "her",
 byname: "The Fool-for-Christ",
 name: "St. Isidora of Tabenna",
 epithet: "Fool-for-Christ · Nun of the Tabennisi Convent",
 born: "4th century",
 reposed: "c. 365 (Tabennisi, Egypt)",
 feastDays: ["May 1"],
 shortBio:
 "The nun of the Tabennisi convent who hid her holiness beneath the guise of madness, served as the lowest of all, and is honored as the first fool-for-Christ.",
 life: [
 "Isidora was a nun of the great women's monastery at Tabennisi in Egypt, the community founded under the rule of St. Pachomius. Among the four hundred sisters of that convent she chose for herself the lowest of all places, and concealed the gifts God had given her under the appearance of folly and derangement.",
 "She wore a rag bound about her head instead of the monastic veil, worked in the kitchen at every menial labor, ate only the scraps and the crumbs left from the pots, and never sat at table with the others. The sisters mocked her, struck her, and treated her as one out of her mind, and she bore all their contempt without a word of complaint, never angry, never idle, praying always in secret.",
 "Her hidden sanctity was revealed when an angel appeared to the great anchorite Pitirim of Porphyrite, telling him that a woman more pleasing to God than he dwelt at Tabennisi, wearing a crown upon her head. Coming to the convent, the old man asked to see all the sisters; and when Isidora was at last brought forward against her will, he bowed to the ground before her and asked her blessing, declaring that she was the holy one the angel had shown him.",
 "The sisters, astonished, fell at her feet and begged forgiveness for their long mistreatment. But Isidora, unable to bear the honor and praise of men, secretly left the monastery and was never found again; whether she withdrew into the desert or fell asleep in the Lord no one knew. The Church keeps her memory on the first of May and honors her as the first of the fools-for-Christ, who counted the world's esteem as nothing for the sake of humility.",
 ],
 works: [
 {
 slug: "life-of-isidora",
 title: "The Life of the Holy Mother Isidora, Fool-for-Christ",
 subtitle: "From the Lausiac History of Palladius",
 blurb:
 "Palladius's own chapter on her, Lausiac History XXXIV, the single ancient witness to her life, in the public-domain English of W. K. Lowther Clarke (1918), with short introductions of ours. Palladius gives her no name; the name Isidora is supplied by the Synaxarion of Constantinople for the first of May.",
 topics: [
 "Hagiography",
 "Fool-for-Christ",
 "Humility",
 "Tabennesi",
 "Egyptian Monasticism",
 "Palladius",
 ],
 },
 ],
 },
 {
 slug: "olympias-the-deaconess",
 pronoun: "her",
 byname: "Deaconess of Constantinople",
 iconUrl: "/saints/icons/olympias-the-deaconess.v2.jpg",
 name: "St. Olympias the Deaconess",
 epithet: "Deaconess of the Great Church · Friend of St. John Chrysostom",
 born: "c. 361 (Constantinople)",
 reposed: "c. 408 (Nicomedia)",
 feastDays: ["July 25"],
 shortBio:
 "The noble widow of Constantinople who gave her vast fortune to the poor and the Church, served as deaconess of the Great Church, and stood by St. John Chrysostom in his exile.",
 life: [
 "Olympias was born around 361 into one of the great families of Constantinople, the granddaughter of a prefect and heiress to an immense fortune. Left an orphan, she was raised under the guidance of devout relatives and married a young prefect of the city, Nevridius; but he died within a year or two of the wedding, and Olympias, still very young, resolved to remain a widow and to consecrate herself wholly to God.",
 "The emperor Theodosius, wishing her to marry a kinsman of his, placed her property under guardianship when she refused; but she bore the deprivation with such joy, thanking the emperor for relieving her of the burden of administering her wealth, that he relented and restored all to her. From that time she poured out her riches without measure, endowing churches and hospitals, ransoming captives, feeding the poor, and supporting clergy and monastics throughout the East.",
 "The Patriarch Nectarius ordained her deaconess of the Great Church, though she was barely thirty, and in that ministry she served the women of the Church, the sick, and the needy. When St. John Chrysostom came to the throne of Constantinople, he found in her a daughter and a fellow-laborer; she gathered a community of devout women about her near the cathedral, living in fasting, prayer, and works of mercy.",
 "When Chrysostom was driven into exile, Olympias remained steadfastly loyal to him, and for this she was persecuted, slandered, fined, and at last banished from the city. From his exile the saint wrote her a long series of letters, seventeen of which survive, comforting her in her afflictions and bidding her not to grieve. She died in exile at Nicomedia around 408, worn out by sorrow and labor; the Church honors her on the twenty-fifth of July as a deaconess and a confessor.",
 ],
 works: [
 {
 slug: "life-of-olympias",
 title: "The Life of the Holy Deaconess Olympias",
 subtitle: "A synaxarion-style vita drawn from the surviving primary witnesses",
 blurb:
 "A careful vita of the Deaconess of the Great Church and friend of St. John Chrysostom, compiled from documented public-domain sources: Palladius's Dialogue and Lausiac History, the anonymous fifth-century Life of Olympias (Vita Olympiadis), Sozomen's Ecclesiastical History, the seventeen Letters of St. John Chrysostom addressed to her, and the Synaxarion of Constantinople for July 25. Each section's notes name the primary witness, so every claim is checkable against an actual public-domain source.",
 topics: [
 "Hagiography",
 "Deaconess",
 "Almsgiving",
 "St. John Chrysostom",
 "Widowhood",
 "Constantinople",
 "Confessor",
 ],
 },
 ],
 },
 {
 slug: "gregory-of-nyssa",
 byname: "The Cappadocian",
 iconUrl: "/saints/icons/gregory-of-nyssa.v3.jpg",
 name: "St. Gregory of Nyssa",
 epithet: "Bishop of Nyssa · The Cappadocian Father",
 born: "c. 335 (Caesarea in Cappadocia)",
 reposed: "c. 395 (Nyssa)",
 feastDays: ["January 10"],
 see: "Nyssa",
 shortBio:
 "The youngest of the great Cappadocians, brother of St. Basil and St. Macrina, a profound mystical theologian whose works on the soul and the vision of God shaped all later Orthodox thought.",
 life: [
 "Gregory was born around 335 at Caesarea in Cappadocia, into a family that gave more saints to the Church than perhaps any other: his grandmother Macrina the Elder, his parents Basil and Emmelia, his elder brother Basil the Great, his sister Macrina the Younger, and his brother Peter of Sebaste are all numbered among the saints. In his early life he leaned toward the career of a rhetorician rather than the service of the Church.",
 "Drawn back to the things of God by the example of his sister Macrina and the urging of his brother Basil, he was eventually ordained, and around the year 372 Basil consecrated him bishop of the small town of Nyssa, needing a trustworthy ally in the struggle against the Arians. Gregory was no administrator, Basil himself complained of his brother's unworldliness, and the Arian party soon contrived his deposition and exile.",
 "He returned in triumph at the death of the Arian emperor Valens, and after the repose of Basil he came into his own as a theologian of the first rank. At the Second Ecumenical Council in Constantinople in 381 he was a leading defender of the divinity of the Holy Spirit, and the council named him a touchstone of orthodoxy for the churches of Pontus.",
 "His writings, the great catechetical oration, the treatise on the soul and the resurrection composed as a dialogue with the dying Macrina, the Life of Moses, the homilies on the Song of Songs, and his works against Eunomius, explore the endless ascent of the soul toward a God who can never be exhausted. He reposed around 395, and the Church honors him on the tenth of January among the great Fathers and teachers of the Cappadocian age.",
 ],
 quotes: [
 {
 text: "You ask the reason why God was born among men. If you take away from life the benefits that come to us from God, you would not be able to tell me what means you have of arriving at any knowledge of Deity.",
 source: "The Great Catechism, 15 (NPNF II 5)",
 href: "/saints/gregory-of-nyssa/the-great-catechism",
 cite: { kind: "work", saint: "gregory-of-nyssa", work: "the-great-catechism", section: 17, paragraph: 0 },
 },
 ],
 works: [
 {
 slug: "the-great-catechism",
 title: "The Great Catechism",
 subtitle: "Oratio Catechetica Magna, the Trinity, the Incarnation, the Sacraments, in forty chapters",
 year: "c. 385",
 blurb:
 "Gregory's catechist's notebook: how to teach the Trinity, the Incarnation, the Atonement, and the Sacraments to Jews, pagans, Manicheans, and Arians. One of the great systematic theological works of the fourth century, alongside Athanasius on the Incarnation and Basil on the Holy Spirit.",
 topics: [
 "Trinity",
 "Incarnation",
 "Atonement",
 "Sacraments",
 "Apologetics",
 "Catechesis",
 ],
 },
 ],
 },
 {
 slug: "paisios-the-athonite",
 byname: "Elder of the Holy Mountain",
 name: "St. Paisios the Athonite",
 epithet: "Monk of Mount Athos · Elder of Panagouda",
 born: "July 25, 1924 (Farasa, Cappadocia)",
 reposed: "July 12, 1994 (Souroti, near Thessaloniki)",
 feastDays: ["July 12"],
 shortBio:
 "The Cappadocian-born monk of Mount Athos whose hermitage at Panagouda was for twenty-five years a place of pilgrimage for tens of thousands seeking counsel, and who, since his glorification in 2015, has been venerated as one of the great elders of the modern Orthodox world.",
 life: [
 "Arsenios Eznepidis was born in the village of Farasa in Cappadocia on the twenty-fifth of July, 1924, and baptized by St. Arsenius of Cappadocia, the priest of Farasa, who gave the child his own name, Arsenios, and foretold that he would one day become a monk. Less than a month after his baptism his family was uprooted by the population exchange between Greece and Turkey, and they settled at Konitsa in Epirus, where he grew up.",
 "He learned carpentry, served in the Greek army as a signalman during the civil war of 1948-1949, and from his youth practiced a strict prayer rule and read the lives of the saints. After his military service he sought out the monastic life, first at the monastery of Esphigmenou on Mount Athos in 1950, then at Philotheou, and was tonsured to the small schema with the name Paisios in 1954.",
 "From 1958 to 1962 he was sent at the bidding of the Metropolitan to help revive monastic life at the dilapidated monastery of Stomion in Konitsa; from 1962 to 1964 he lived on Mount Sinai, struggling in solitude in the cave of Sts. Galaktion and Episteme; and in 1964 he returned to Athos for good. After years at the Iviron skete and at Katounakia, in 1979 he settled at the small cell of Panagouda, a dependency of the monastery of Koutloumousiou, where he was to spend the remaining fifteen years of his life.",
 "There, against all the inclinations of his solitary heart, he gave himself to the multitudes who climbed the steep path to his door, pilgrims from every corner of Greece and from many nations, sometimes a thousand a day in the summer months. He spoke with each as if there were no other, healed the sick by his prayer, foresaw the difficulties of his visitors, and refused all gifts but a little flour for the prosphora.",
 "He suffered from cancer in his last years and bore it without painkillers, as he had borne every cross. He was taken from Panagouda to the women's monastery of St. John the Theologian at Souroti, near Thessaloniki, which had grown up under his guidance, and there he reposed on the twelfth of July, 1994. His grave at Souroti has been since that day a place of unbroken pilgrimage. The Ecumenical Patriarchate canonized him on the thirteenth of January, 2015, naming his feast on the day of his repose.",
 ],
 quotes: [],
 works: [],
 },
 {
 slug: "john-the-baptist",
 byname: "The Forerunner",
 iconUrl: "/saints/icons/john-the-baptist.jpg",
 name: "Holy Prophet, Forerunner, and Baptist John",
 epithet: "The Forerunner · Greatest born of women",
 born: "1st century BC (hill country of Judea)",
 reposed: "c. AD 29 (beheaded at Machaerus)",
 feastDays: [
 "January 7",
 "February 24",
 "May 25",
 "June 24",
 "August 29",
 "September 23",
 ],
 shortBio:
 "The son of the priest Zacharias and of Elisabeth, conceived by promise in their old age, who went into the deserts until the day of his showing unto Israel, preached the baptism of repentance at the Jordan, baptized the Lord and saw the Spirit descending as a dove, and was beheaded by Herod for the truth's sake. The Lord Himself said of him that among them that are born of women there hath not risen a greater.",
 life: [
 "John was born of the priest Zacharias and of Elisabeth, a kinswoman of the Virgin Mary, when both his parents were well stricken in years. The archangel Gabriel announced his conception to Zacharias as he served in the temple, and the child was filled with the Holy Spirit even from his mother's womb; at his circumcision his father's tongue was loosed, and Zacharias prophesied that the child would be called the prophet of the Highest, going before the face of the Lord to prepare His ways. The Church keeps the feast of his conception on the twenty-third of September and of his nativity on the twenty-fourth of June.",
 "The Gospel says of his youth only this: the child grew, and waxed strong in spirit, and was in the deserts till the day of his showing unto Israel. He came in the spirit and power of Elias, having his raiment of camel's hair and a leathern girdle about his loins, and his meat was locusts and wild honey.",
 "In the fifteenth year of Tiberius Caesar the word of God came unto him in the wilderness, and he came into all the country about Jordan preaching the baptism of repentance for the remission of sins, as it is written in Esaias: the voice of one crying in the wilderness, Prepare ye the way of the Lord. Jerusalem and all Judea went out to him and were baptized, confessing their sins, and he spared neither Pharisee nor soldier nor king in his preaching.",
 "When the Lord Himself came from Galilee to the Jordan to be baptized of him, John forbad Him, saying, I have need to be baptized of Thee, and comest Thou to me? But at the Lord's word he suffered Him. And going up out of the water, the heavens were opened, and the Spirit of God descended like a dove and lighted upon Him, and a voice from heaven said, This is My beloved Son, in whom I am well pleased. This the Church keeps at Theophany, and honours the Baptist's part in it with his Synaxis on the seventh of January, the day after the feast.",
 "When the Lord began to preach, John pointed his own disciples away from himself: Behold the Lamb of God, which taketh away the sin of the world. Asked whether he were the Christ, he confessed and denied not: I am not the Christ, but am sent before Him. He must increase, said the Forerunner, but I must decrease.",
 "Because he reproved Herod the tetrarch for taking Herodias his brother Philip's wife, he was shut up in prison. At Herod's birthday feast the daughter of Herodias danced, and at her mother's bidding asked for the head of John the Baptist in a charger; and the king, though sorry, for his oath's sake commanded it to be given. He was beheaded in the prison, and his disciples took up the body and buried it, and went and told Jesus. The historian Josephus records that the place of his imprisonment and death was the fortress of Machaerus, beyond the Jordan. The Church keeps the Beheading on the twenty-ninth of August, a day of strict fasting.",
 "Of no other man did the Lord say what He said of John: Among them that are born of women there hath not risen a greater than John the Baptist. The Church names him the Forerunner in her services more often than any saint but the Theotokos, sets him at the Lord's left hand in the Deisis as she sets the Theotokos at His right, and keeps besides the findings of his precious head on the twenty-fourth of February and the twenty-fifth of May.",
 ],
 quotes: [
 {
 text: "Repent ye: for the kingdom of heaven is at hand.",
 source: "Matthew 3:2 (KJV)",
 href: "/saints/john-the-baptist/selected-passages",
 cite: { kind: "scripture", book: "matthew", chapter: 3, from: 2 },
 },
 {
 text: "Behold the Lamb of God, which taketh away the sin of the world.",
 source: "John 1:29 (KJV)",
 href: "/saints/john-the-baptist/selected-passages",
 cite: { kind: "scripture", book: "john", chapter: 1, from: 29 },
 },
 {
 text: "He must increase, but I must decrease.",
 source: "John 3:30 (KJV)",
 href: "/saints/john-the-baptist/selected-passages",
 cite: { kind: "scripture", book: "john", chapter: 3, from: 30 },
 },
 ],
 works: [
 {
 slug: "selected-passages",
 title: "The Forerunner in the Gospels",
 subtitle: "The scriptural witness, from his conception to his beheading",
 year: "1st century",
 blurb:
 "The Gospel record of the Forerunner carried verbatim in the King James Version: the annunciation to Zacharias and the Benedictus, the preaching at the Jordan, the Baptism of the Lord, his witness that Christ is the Lamb of God, the Lord's own words concerning him, and the account of his beheading.",
 topics: [
 "Forerunner",
 "Repentance",
 "Theophany",
 "Baptism",
 "Prophecy",
 "Martyrdom",
 "Scripture",
 ],
 },
 ],
 },
 {
 slug: "apostle-peter",
 byname: "Chief of the Apostles",
 iconUrl: "/saints/icons/apostle-peter.v3.jpg",
 name: "Holy Apostle Peter",
 epithet: "Chief of the Apostles · The Rock",
 born: "c. AD 1 (Bethsaida of Galilee)",
 reposed: "c. AD 67 (Rome)",
 feastDays: ["June 29", "June 30", "January 16"],
 see: "Antioch, then Rome",
 shortBio:
 "The Galilean fisherman whom Christ called from his nets to be a fisher of men, whose confession at Caesarea Philippi the Church names the rock of her faith, and who, after a night of denial and a morning of restoration, fed the sheep of the Lord until he was crucified head-downward in Rome.",
 life: [
 "Simon was the son of Jonas, a fisherman of Bethsaida on the Sea of Galilee, and brother of the Apostle Andrew. He was already married and settled in Capernaum when his brother brought him to Jesus with the words, 'We have found the Messias.' At their meeting the Lord looked upon him and said, 'Thou art Simon the son of Jonas: thou shalt be called Cephas,' the Aramaic word the Greek Gospel renders Peter, that is, a stone.",
 "He left his nets at a word and followed. He was at the wedding of Cana, the calming of the storm, the raising of Jairus's daughter, the Transfiguration on Tabor, and the agony in Gethsemane. He was the first of the Twelve to confess, when the Lord asked the question at Caesarea Philippi, 'Thou art the Christ, the Son of the living God,' and heard in answer the words on which the Church has never ceased to reflect: 'Upon this rock I will build my church, and the gates of hell shall not prevail against it.'",
 "He was also the disciple who, on the night the Lord was taken, denied Him three times in the high priest's courtyard, and who at the cock-crow went out and wept bitterly. After the Resurrection the Lord sought him out by the Sea of Tiberias, and over a breakfast of bread and fish gave him a threefold commission to balance the threefold fall: 'Lovest thou me? Feed my sheep.' From that morning his ministry was a tending of the flock.",
 "At Pentecost he was the first to speak to the gathered crowd, and three thousand were baptized at his preaching. He healed the lame man at the Beautiful Gate, raised Tabitha at Joppa, received in a vision at the house of Simon the tanner the command to take the Gospel to the Gentiles, and baptized the centurion Cornelius and his household, opening the door of the Church to the nations.",
 "Tradition holds that he served as the first bishop of Antioch before going to Rome, where he labored in the last years of his life. There, in the persecution under Nero around the year 67, he was crucified; and the tradition relates that, counting himself unworthy to suffer in the manner of his Master, he asked to be hanged head-downward. He was buried on the Vatican hill, and the Church keeps his feast together with the Apostle Paul on the twenty-ninth of June, and the feast of his Chains on the sixteenth of January.",
 ],
 quotes: [
 {
 text: "Thou art the Christ, the Son of the living God.",
 source: "His confession at Caesarea Philippi (Matthew 16:16)",
 cite: { kind: "scripture", book: "matthew", chapter: 16, from: 16 },
 },
 {
 text: "Lord, to whom shall we go? thou hast the words of eternal life.",
 source: "John 6:68",
 cite: { kind: "scripture", book: "john", chapter: 6, from: 68 },
 },
 {
 text: "Casting all your care upon him; for he careth for you.",
 source: "1 Peter 5:7 (KJV)",
 href: "/saints/apostle-peter/the-two-epistles",
 cite: { kind: "scripture", book: "1-peter", chapter: 5, from: 7 },
 },
 {
 text: "Whom having not seen, ye love; in whom, though now ye see him not, yet believing, ye rejoice with joy unspeakable and full of glory.",
 source: "1 Peter 1:8 (KJV)",
 href: "/saints/apostle-peter/the-two-epistles",
 cite: { kind: "scripture", book: "1-peter", chapter: 1, from: 8 },
 },
 {
 text: "But grow in grace, and in the knowledge of our Lord and Saviour Jesus Christ.",
 source: "2 Peter 3:18 (KJV)",
 href: "/saints/apostle-peter/the-two-epistles",
 cite: { kind: "scripture", book: "2-peter", chapter: 3, from: 18 },
 },
 ],
 works: [
 {
 slug: "the-two-epistles",
 title: "Selected Passages from the Two Epistles",
 subtitle: "From the First and Second Epistles General of Peter",
 year: "c. 62-67",
 blurb:
 "Five passages from Peter's two catholic epistles, on the living hope born from the Resurrection, the royal priesthood of the Church, the duty of shepherds, the casting of every care on God, and the call to grow in grace.",
 topics: ["Hope", "Church", "Priesthood", "Humility", "Suffering", "Scripture"],
 },
 ],
 },
 {
 slug: "apostle-matthew",
 byname: "The Evangelist",
 iconUrl: "/saints/icons/apostle-matthew.v3.jpg",
 name: "Holy Apostle and Evangelist Matthew",
 epithet: "Evangelist · Levi the Publican",
 born: "1st century (Galilee)",
 reposed: "1st century (tradition: Ethiopia)",
 feastDays: ["November 16", "June 30"],
 shortBio:
 "The customs officer of Capernaum who left his ledger at a word of the Lord and afterwards wrote the first of the four Gospels, the Gospel of the Kingdom for the Hebrews.",
 life: [
 "Matthew, also called Levi the son of Alphaeus, was a Jew of Galilee who held the customs post at Capernaum, gathering tolls on the trade road that ran from Damascus down to the Mediterranean. To his own people his trade made him an outcast, lumped together with sinners; to the Romans he was a useful man.",
 "He was sitting at the receipt of custom when the Lord passed by and called him with a single word. The other evangelists who tell the story call him Levi at the booth and Matthew among the Twelve; he himself, in his own Gospel, gives only the name by which the disciples afterwards knew him, and adds without comment the dinner he gave at his house that night for his old colleagues, the publicans and sinners.",
 "He travelled with the Twelve through the rest of the Lord's ministry, was numbered with them in the Acts after the Resurrection, and was present in the upper room at Pentecost. Tradition holds that he then preached among the Hebrews in Judaea for some years, during which he wrote his Gospel in their tongue, ordered around the great discourses of the Lord and arranged to show how every fulfilment had been foretold by the prophets.",
 "Later traditions take him to Ethiopia or to Parthia, where he is said to have died a martyr's death. The relics venerated as his now lie at Salerno in southern Italy. The Church keeps him among the four evangelists, signified in the iconography by a man (or an angel), the symbol assigned him from the opening of his Gospel with the human genealogy of Christ.",
 ],
 quotes: [
 {
 text: "The book of the generation of Jesus Christ, the son of David, the son of Abraham.",
 source: "Matthew 1:1 (KJV)",
 cite: { kind: "scripture", book: "matthew", chapter: 1, from: 1 },
 },
 {
 text: "And he arose, and followed him.",
 source: "Matthew 9:9 (KJV)",
 cite: { kind: "scripture", book: "matthew", chapter: 9, from: 9 },
 },
 ],
 works: [
 {
 slug: "selected-passages",
 title: "Selected Passages from the Gospel",
 subtitle: "From the Gospel according to St. Matthew",
 year: "c. 50-65",
 blurb:
 "Three scenes from the Gospel he wrote: his own call at the tax booth, the opening of the Sermon on the Mount, and the Great Commission with which his Gospel closes.",
 topics: ["Gospel", "Repentance", "Kingdom", "Beatitudes", "Mission", "Scripture"],
 },
 ],
 },
 {
 slug: "apostle-john",
 byname: "The Theologian",
 iconUrl: "/saints/icons/apostle-john.v3.jpg",
 name: "Holy Apostle and Evangelist John",
 epithet: "The Theologian · The Beloved Disciple",
 born: "1st century (Bethsaida of Galilee)",
 reposed: "c. AD 100 (Ephesus)",
 feastDays: ["May 8", "September 26"],
 shortBio:
 "The fisherman of Galilee whom the Lord loved, who reclined on his breast at the Mystical Supper and stood beneath his Cross, and who afterwards wrote the Fourth Gospel, the three catholic epistles, and the Apocalypse, the only apostle to die in peace, having lived to a very great age at Ephesus.",
 life: [
 "John was the son of Zebedee, a fisherman of Bethsaida, and of Salome, who according to tradition was a daughter of Joseph the Betrothed and therefore a kinswoman of the Lord. He and his elder brother James were partners with Simon Peter in the fishing trade on the Sea of Galilee, and were called by the Lord from their nets on the same day Peter was called.",
 "From the first he was reckoned among the Lord's closest disciples. With Peter and James he alone was admitted to the raising of Jairus's daughter, to the Transfiguration on Tabor, and to the agony in Gethsemane. He calls himself in his own Gospel only 'the disciple whom Jesus loved,' and that disciple reclined on the Lord's breast at the Mystical Supper.",
 "He was the only one of the Twelve who did not flee on the night the Lord was taken. He followed to the courtyard of the high priest, and stood at the foot of the Cross, and there received from the dying Lord the charge of his Mother: 'Behold thy mother.' He took her into his own house, and cared for her until her Dormition.",
 "He was among the first at the empty tomb on the morning of the Resurrection, saw the linen clothes lying, and believed. After Pentecost he laboured with Peter at Jerusalem and was reckoned one of the pillars of the Church there.",
 "Tradition relates that after the Dormition of the Theotokos he settled at Ephesus, the great Christian metropolis of Asia, and was the spiritual father of all the churches of Asia Minor. Exiled by the emperor Domitian to the island of Patmos, he received there the visions that became the Book of Revelation. Returning to Ephesus under Nerva, he wrote in his very old age the Fourth Gospel, that the Church might know in his words who the Word had been from before the world. He wrote also the three catholic epistles, the last of them perhaps the briefest writing in the New Testament.",
 "He lived to a very great age, the tradition says past a hundred, and was the only one of the Twelve to die in peace. The Fathers add that he laid himself down in a grave he had himself prepared at Ephesus, and when his disciples opened it the next day his body was no longer there. The Church keeps the memory of his Dormition on the twenty-sixth of September and a feast of him with the rest of the Twelve on the thirtieth of June; on the eighth of May, the tradition relates, a fragrant dust rose from his grave and brought healing to all who took it, and that miracle is kept as its own feast.",
 ],
 quotes: [
 {
 text: "In the beginning was the Word, and the Word was with God, and the Word was God.",
 source: "John 1:1 (KJV)",
 href: "/saints/apostle-john/selected-passages",
 cite: { kind: "scripture", book: "john", chapter: 1, from: 1 },
 },
 {
 text: "And the Word was made flesh, and dwelt among us.",
 source: "John 1:14 (KJV)",
 href: "/saints/apostle-john/selected-passages",
 cite: { kind: "scripture", book: "john", chapter: 1, from: 14 },
 },
 {
 text: "That which was from the beginning, which we have heard, which we have seen with our eyes, which we have looked upon, and our hands have handled, of the Word of life.",
 source: "1 John 1:1 (KJV)",
 cite: { kind: "scripture", book: "1-john", chapter: 1, from: 1 },
 },
 {
 text: "Beloved, let us love one another: for love is of God.",
 source: "1 John 4:7 (KJV)",
 href: "/saints/apostle-john/selected-passages",
 cite: { kind: "scripture", book: "1-john", chapter: 4, from: 7 },
 },
 {
 text: "He that loveth not knoweth not God; for God is love.",
 source: "1 John 4:8 (KJV)",
 href: "/saints/apostle-john/selected-passages",
 cite: { kind: "scripture", book: "1-john", chapter: 4, from: 8 },
 },
 ],
 works: [
 {
 slug: "life-of-the-theologian",
 title: "The Life of St. John the Theologian",
 subtitle: "From the New Testament, Polycrates, Irenaeus, Tertullian, Clement, Eusebius, and Jerome",
 blurb:
 "A careful five-section vita drawn from documented public-domain sources in order of antiquity: the Gospel, Epistles, Apocalypse, and Acts as autobiographical witness (KJV); Polycrates of Ephesus (Eusebius H.E. III.31, V.24); Tertullian, De Praescriptione Haereticorum 36 (ANF 3); Irenaeus, Against Heresies II.22.5, III.1.1, III.3.4, V.30.3 (ANF 1); Clement of Alexandria, Quis Dives Salvetur 42 via Eusebius (H.E. III.23); Papias via Eusebius (H.E. III.39); Eusebius, H.E. III.18, III.23, III.31 (McGiffert NPNF 1890); and Jerome on Galatians 6:10 (NPNF II.3). The apocryphal Acts of John is named as a second-century devotional composition. The question of John the Apostle vs the Elder is set out and the older five-fold attribution is followed without pretending the Papias-and-Dionysius question has not been asked.",
 topics: [
 "Hagiography",
 "Apostolic Age",
 "Beloved Disciple",
 "Ephesus",
 "Patmos",
 "Apocalypse",
 "Domitian",
 "Polycrates",
 "Irenaeus",
 ],
 },
 {
 slug: "selected-passages",
 title: "Selected Passages from the Gospel and First Epistle",
 subtitle: "From the Theologian's Gospel and his catholic epistles",
 year: "c. 90-100",
 blurb:
 "Four passages from the Fourth Gospel and the First Epistle: the Prologue, the new commandment of love, the High-Priestly Prayer, and the great chapter that confesses God is love.",
 topics: ["Logos", "Incarnation", "Love", "Unity", "Trinity", "Scripture"],
 },
 ],
 disciples: [
 {
 slug: "ignatius-of-antioch",
 relation: "Disciple at Antioch",
 blurb:
 "Bishop of Antioch and one of the small handful of figures who form the visible bridge from the apostles to the Fathers. Formed by John in his years at Ephesus, he carried the Johannine teaching on the Word, the Eucharist, and the unity of the Church into his seven letters, written in chains on the road to martyrdom at Rome around 108.",
 },
 {
 slug: "polycarp-of-smyrna",
 relation: "Disciple at Ephesus",
 blurb:
 "As a young man Polycarp sat at John's feet at Ephesus and was made by him bishop of Smyrna. He shepherded that church for upwards of sixty years and was burned and stabbed in its stadium around 155, at the age of eighty-six. His own disciple Irenaeus carried the chain one further link west into Gaul.",
 },
 {
 slug: "papias-of-hierapolis",
 relation: "Hearer at Ephesus",
 blurb:
 "Bishop of Hierapolis in Phrygia and a friend of Polycarp, Papias was 'a hearer of John' and gathered from the elders who had known the apostles the earliest external accounts of the writing of the Gospels of Matthew and Mark.",
 },
 {
 slug: "prochorus-the-deacon",
 relation: "Scribe on Patmos",
 blurb:
 "One of the Seven Deacons of Acts 6, who according to tradition accompanied John into exile on Patmos and wrote at the apostle's dictation. The iconography of John the Theologian on Patmos almost always shows Prochorus at his feet, pen in hand.",
 },
 ],
 },
 {
 slug: "apostle-thomas",
 byname: "Didymus, the Twin",
 iconUrl: "/saints/icons/apostle-thomas.v2.jpg",
 name: "Holy Apostle Thomas",
 epithet: "Apostle to India · The Twin",
 born: "1st century (Galilee)",
 reposed: "1st century (tradition: Mylapore in India)",
 feastDays: ["October 6", "June 30", "Antipascha (Thomas Sunday)"],
 shortBio:
 "The apostle whose honest doubt at the Resurrection drew from the Risen Lord the offer of his wounds, and whose confession 'My Lord and my God' is the highest the Gospels record from any human mouth; tradition sends him to India, where he founded the Church of the Malabar coast.",
 life: [
 "Thomas was a Galilean Jew, called among the Twelve and given the Aramaic name Thomas, which means 'twin'; the Gospel of John, when he is mentioned, glosses the name into Greek as Didymus.",
 "He appears three times by name in the Fourth Gospel and each time speaks. He proposed to his fellow disciples, when the Lord turned back into Judaea to raise Lazarus, that they should go with him to die together; he asked at the Mystical Supper the question that drew from the Lord the saying 'I am the way, the truth, and the life'; and on the eighth day after the Resurrection he was given by the Lord the wounds of the hands and the side and answered with the confession the Church has not ceased to repeat: 'My Lord and my God.'",
 "Tradition relates that when the apostles cast lots after Pentecost to divide the world between them for preaching, India fell to Thomas. He went first to Parthia, then to the kingdom of Gondophares in north India, and afterwards down the Malabar coast in the south, where he founded seven churches that survive to this day as the ancient St. Thomas Christians of Kerala.",
 "He was martyred at Mylapore near the modern city of Chennai, run through with a spear, around the middle of the first century. The Church keeps his memory on the sixth of October, and on the Sunday after Pascha as Thomas Sunday or the Antipascha, the eighth day on which the Risen Lord returned to the upper room to meet him.",
 ],
 quotes: [
 {
 text: "Let us also go, that we may die with him.",
 source: "John 11:16 (KJV)",
 href: "/saints/apostle-thomas/the-confession",
 cite: { kind: "scripture", book: "john", chapter: 11, from: 16 },
 },
 {
 text: "Lord, we know not whither thou goest; and how can we know the way?",
 source: "John 14:5 (KJV)",
 href: "/saints/apostle-thomas/the-confession",
 cite: { kind: "scripture", book: "john", chapter: 14, from: 5 },
 },
 {
 text: "My Lord and my God.",
 source: "John 20:28 (KJV)",
 href: "/saints/apostle-thomas/the-confession",
 cite: { kind: "scripture", book: "john", chapter: 20, from: 28 },
 },
 ],
 works: [
 {
 slug: "the-confession",
 title: "The Confession of Thomas",
 subtitle: "Selected passages from the Gospel of John",
 year: "c. 90",
 blurb:
 "The three scenes in which Thomas speaks in the Fourth Gospel: his courage on the road to Bethany, his question at the Supper, and his confession of the Risen Lord on the eighth day.",
 topics: ["Resurrection", "Faith", "Doubt", "Christology", "Scripture"],
 },
 ],
 },
 {
 slug: "mary-magdalene",
 pronoun: "her",
 byname: "Equal-to-the-Apostles",
 iconUrl: "/saints/icons/mary-magdalene.v3.jpg",
 name: "St. Mary Magdalene",
 epithet: "Myrrhbearer · Equal-to-the-Apostles · Apostle to the Apostles",
 born: "1st century (Magdala on the Sea of Galilee)",
 reposed: "1st century (tradition: Ephesus)",
 feastDays: ["July 22", "Third Sunday of Pascha"],
 shortBio:
 "The woman of Magdala from whom the Lord cast out seven demons and who afterwards followed him to the Cross, kept vigil at his tomb, and was the first to see and to announce the Resurrection.",
 life: [
 "Mary was a woman of the fishing town of Magdala on the western shore of the Sea of Galilee. The Gospel of Luke records that she was healed by the Lord of seven demons, and that from that day she gave up everything to follow him, joining a small company of women who travelled with him and the Twelve and provided for them from their own means.",
 "She is named more often in the Resurrection accounts than any other woman, and stands by the Cross when most of the disciples have fled. With the other myrrhbearing women she watched where the body was laid on the evening of the Crucifixion, and came back at first light on the third day with spices to anoint the dead.",
 "It was to her, the Fourth Gospel records, that the Risen Lord first appeared, in the garden by the empty tomb, and her he sent to the apostles with the news that he was risen and ascending to his Father. For this the Orthodox Church names her Equal-to-the-Apostles, and the Fathers from St. Hippolytus onward call her the 'apostle to the apostles.'",
 "After Pentecost the tradition holds that she preached the Resurrection widely. A long-standing account relates that she travelled to Rome, where she was received by the emperor Tiberius and greeted him with the Paschal salutation; from that meeting comes the Orthodox custom of the red Paschal egg. She afterwards joined the Apostle John at Ephesus, and there reposed in peace and was buried. Her relics were translated to Constantinople under Leo the Wise in 886, and remain in part to this day at the monastery of Simonopetra on Mount Athos.",
 "The Orthodox Church has never accepted the Western conflation of Mary Magdalene with the unnamed sinful woman of Luke 7 or with Mary of Bethany. She is honored as a chaste and faithful disciple, the first witness of the Resurrection, and the first preacher of it.",
 ],
 quotes: [
 {
 text: "They have taken away my Lord, and I know not where they have laid him.",
 source: "John 20:13 (KJV)",
 href: "/saints/mary-magdalene/the-myrrhbearer",
 cite: { kind: "scripture", book: "john", chapter: 20, from: 13 },
 },
 {
 text: "Rabboni; which is to say, Master.",
 source: "John 20:16 (KJV)",
 href: "/saints/mary-magdalene/the-myrrhbearer",
 cite: { kind: "scripture", book: "john", chapter: 20, from: 16 },
 },
 {
 text: "Sir, if thou have borne him hence, tell me where thou hast laid him, and I will take him away.",
 source: "John 20:15 (KJV)",
 cite: { kind: "scripture", book: "john", chapter: 20, from: 15 },
 },
 {
 text: "Christ is risen.",
 source: "Her greeting to the emperor Tiberius (tradition)",
 href: "/saints/mary-magdalene/the-myrrhbearer",
 cite: { kind: "untraced", searched: "A greeting the tradition gives her before the emperor Tiberius; no public-domain text in the app carries it as her words." },
 },
 ],
 works: [
 {
 slug: "the-myrrhbearer",
 title: "The Myrrhbearer at the Tomb",
 subtitle: "Selected passages from the Gospels",
 year: "Recorded in the Gospels, c. 60-90",
 blurb:
 "Four scenes: her healing of the seven demons, her steadfastness at the Cross, the encounter with the Risen Lord in the garden, and the tradition of the Paschal egg before the emperor.",
 topics: ["Resurrection", "Faith", "Repentance", "Mission", "Scripture"],
 },
 ],
 },
 {
 slug: "apostle-andrew",
 byname: "The First-Called",
 iconUrl: "/saints/icons/apostle-andrew.v2.jpg",
 name: "Holy Apostle Andrew",
 epithet: "Protokletos · The First-Called · Brother of Peter",
 born: "1st century (Bethsaida of Galilee)",
 reposed: "1st century (Patras in Achaia)",
 feastDays: ["November 30", "June 30"],
 shortBio:
 "The brother of Simon Peter, first of the disciples of John the Baptist to follow the Lord, and the apostle whose preaching opened the Gospel to the lands of the Black Sea and to the city that would become Constantinople.",
 life: [
 "Andrew was born at Bethsaida of Galilee, the son of Jonas and the elder brother of Simon Peter, and worked with his brother as a fisherman on the Sea of Galilee. He was a disciple of John the Baptist when, on the day after John pointed out the Lord as the Lamb of God, Andrew and another disciple turned and followed Jesus. He was the first of the Twelve to confess him, and the first thing he did afterwards was to find his brother and bring him.",
 "He travelled with the Lord through the years of the Galilean ministry and was numbered among the Twelve. After Pentecost the tradition sends him on the longest northern missionary route of any of the apostles: along the coasts of Asia Minor, into Scythia and the lands beyond the Black Sea, into Thrace and Macedonia, and most famously to Byzantium, where he ordained Stachys as the first bishop of the see that became the Ecumenical Patriarchate.",
 "He ended his preaching at Patras in Achaia, in southern Greece, where he had converted a great multitude including the wife and brother of the proconsul Aegeates. The proconsul condemned him to crucifixion, and the oldest accounts relate that he was bound, not nailed, to a cross of the saltire form so that his suffering would be longer. He hung on it for two days, preaching to the people from the cross, and reposed on the thirtieth of November around the year sixty.",
 "His relics were translated to Constantinople in 357 by the emperor Constantius II and laid in the Church of the Holy Apostles. Portions were taken west to Amalfi in Italy, and the skull was returned by Pope Paul VI to Patras in 1964. He is honored as the patron of Russia, of Romania, of Scotland, and of the Ecumenical Patriarchate, which keeps his feast as its great feast of thanksgiving.",
 ],
 quotes: [
 {
 text: "We have found the Messias, which is, being interpreted, the Christ.",
 source: "John 1:41 (KJV)",
 href: "/saints/apostle-andrew/the-first-called",
 cite: { kind: "scripture", book: "john", chapter: 1, from: 41 },
 },
 {
 text: "There is a lad here, which hath five barley loaves, and two small fishes: but what are they among so many?",
 source: "John 6:9 (KJV)",
 cite: { kind: "scripture", book: "john", chapter: 6, from: 9 },
 },
 ],
 works: [
 {
 slug: "the-first-called",
 title: "The First-Called",
 subtitle: "Selected passages from the Gospels",
 year: "c. 30-60",
 blurb:
 "The call on the bank of the Jordan, the bringing of Peter to the Lord, and the long northern mission ending at the saltire cross of Patras.",
 topics: ["Mission", "Calling", "Brotherhood", "Martyrdom", "Scripture"],
 },
 ],
 },
 {
 slug: "apostle-james-zebedee",
 byname: "Son of Thunder",
 iconUrl: "/saints/icons/apostle-james-zebedee.v3.jpg",
 name: "Holy Apostle James, Son of Zebedee",
 epithet: "Brother of John the Theologian · First of the Twelve to Suffer",
 born: "1st century (Galilee)",
 reposed: "c. AD 44 (Jerusalem)",
 feastDays: ["April 30"],
 shortBio:
 "The elder brother of John the Theologian and the first of the Twelve to die for the Name, beheaded at Jerusalem under King Herod Agrippa I around the year 44.",
 life: [
 "James was the son of Zebedee, a Galilean fisherman of considerable means with hired servants, and of Salome, who was, the tradition holds, a kinswoman of the Lord. With his younger brother John he was a partner of Simon Peter in the fishing trade, and was mending nets in the boat with his father when the Lord called the brothers, and they left both nets and father and followed.",
 "He was numbered among the three closest disciples: with Peter and John he alone was admitted to the raising of Jairus's daughter, to the Transfiguration on Mount Tabor, and to the agony in the garden of Gethsemane. The Lord named the two brothers together Boanerges, 'sons of thunder,' perhaps for the fervor which once asked to call down fire on a Samaritan village.",
 "Once their mother, with the brothers beside her, asked the Lord that they might sit on either side of him in his kingdom. The Lord turned to them and asked whether they could drink the cup he was to drink. They said they could. The Lord answered that they would indeed drink it; and so it proved.",
 "Around the year forty-four, King Herod Agrippa I, the grandson of Herod the Great, sought favor with his Jewish subjects by turning against the new community at Jerusalem. He laid hold of James and had him beheaded with the sword. He was the first of the Twelve to die for the Faith, and his martyrdom is recorded in the twelfth chapter of the Book of Acts, the only such record of an apostle's death in the New Testament.",
 "Eusebius preserves a tradition that the officer who led James to execution was so moved by his bearing on the way that he confessed Christ on the spot and was beheaded with him. The Church keeps James's memory on the thirtieth of April; his relics, after long translations, came to rest at Santiago de Compostela in Spain, one of the great pilgrimage shrines of the medieval and modern world.",
 ],
 quotes: [
 {
 text: "We can.",
 source: "His answer with John to the question of the cup (Mark 10:39, KJV)",
 href: "/saints/apostle-james-zebedee/first-of-the-martyrs",
 cite: { kind: "scripture", book: "mark", chapter: 10, from: 39 },
 },
 ],
 works: [
 {
 slug: "first-of-the-martyrs",
 title: "First of the Apostles to Suffer",
 subtitle: "Selected passages from the Gospels and Acts",
 year: "c. 30-44",
 blurb:
 "Two scenes: the request for the cup that turned into a prophecy of martyrdom, and the brief notice in Acts of his beheading under Herod.",
 topics: ["Martyrdom", "Discipleship", "Suffering", "Witness", "Scripture"],
 },
 ],
 },
 {
 slug: "apostle-philip",
 byname: "Of Bethsaida",
 iconUrl: "/saints/icons/apostle-philip.v2.jpg",
 name: "Holy Apostle Philip",
 epithet: "Apostle of Hierapolis · One of the Twelve",
 born: "1st century (Bethsaida of Galilee)",
 reposed: "1st century (Hierapolis in Phrygia)",
 feastDays: ["November 14"],
 shortBio:
 "The Galilean of Bethsaida who brought Nathanael to the Lord with the words 'Come and see,' asked at the Mystical Supper to be shown the Father, and preached the Gospel through Phrygia until he was crucified at Hierapolis.",
 life: [
 "Philip was a Galilean of Bethsaida, the same town as Andrew and Peter. He was called by the Lord himself on the day after Andrew's call, with the single word 'Follow me,' and on his way home he found Nathanael, also called Bartholomew, and brought him to the Lord with the invitation 'Come and see.'",
 "He is mentioned by name in each of the four Gospel lists of the Twelve, and the Fourth Gospel gives him three further scenes. He is the disciple to whom the Lord turns at the feeding of the five thousand, to test what he would answer; he is the one to whom the Greeks who came to the feast first put their request, 'Sir, we would see Jesus'; and at the Mystical Supper it is he who asks the question that draws from the Lord the great saying, 'He that hath seen me hath seen the Father.'",
 "After Pentecost the tradition sends Philip into Phrygia and Lydia, where he preached the Gospel with his sister Mariamne and, the older accounts agree, with the apostle Bartholomew. He confronted the cult of the serpent at Hierapolis, and converted the wife of the proconsul. The proconsul, enraged at the loss of his household, condemned the two apostles. Philip was crucified, head-downward in some accounts, and reposed on the cross. Bartholomew, after being released through the prayer of the dying Philip, took the body for burial and went on to other lands.",
 "His memory is kept on the fourteenth of November; the Nativity Fast that begins the next day is sometimes called Philip's Fast, taking its name from the eve.",
 ],
 quotes: [
 {
 text: "Come and see.",
 source: "His invitation to Nathanael (John 1:46, KJV)",
 href: "/saints/apostle-philip/come-and-see",
 cite: { kind: "scripture", book: "john", chapter: 1, from: 46 },
 },
 {
 text: "Lord, shew us the Father, and it sufficeth us.",
 source: "John 14:8 (KJV)",
 href: "/saints/apostle-philip/come-and-see",
 cite: { kind: "scripture", book: "john", chapter: 14, from: 8 },
 },
 ],
 works: [
 {
 slug: "come-and-see",
 title: "Come and See",
 subtitle: "Selected passages from the Gospel of John",
 year: "c. 30-60",
 blurb:
 "Two Johannine scenes: the call of Philip and his bringing of Nathanael, and the question at the Supper that draws out one of the great sayings on the Father and the Son.",
 topics: ["Mission", "Christology", "Discipleship", "Scripture"],
 },
 ],
 },
 {
 slug: "apostle-bartholomew",
 byname: "Nathanael, the Israelite Indeed",
 iconUrl: "/saints/icons/apostle-bartholomew.v2.jpg",
 name: "Holy Apostle Bartholomew",
 epithet: "Nathanael of Cana · Apostle of Armenia and India",
 born: "1st century (Cana of Galilee)",
 reposed: "1st century (Albanopolis in Armenia)",
 feastDays: ["June 11", "August 25"],
 shortBio:
 "The Israelite in whom the Lord said there was no guile, called Nathanael in the Gospel of John and Bartholomew in the synoptics, whose long missions reached India and Armenia and who was flayed and beheaded for the Faith.",
 life: [
 "He was born at Cana of Galilee, the same village where the Lord turned water into wine. The synoptic Gospels number him among the Twelve under the name Bartholomew, 'son of Tolmai,' which is a patronymic; the Gospel of John, which never uses that name, calls him Nathanael and tells the story of his call. The two have been identified as the same man from very early in the Church's reading.",
 "He was sitting under a fig tree when his friend Philip brought him word of the Lord. He answered with the question 'Can there any good thing come out of Nazareth?' But he came when Philip said 'Come and see,' and as he was coming the Lord saw him from afar and said, 'Behold an Israelite indeed, in whom is no guile.' When the Lord told him that he had been seen praying under the fig tree, before Philip had called him, Bartholomew confessed: 'Rabbi, thou art the Son of God; thou art the King of Israel.'",
 "After Pentecost the traditions send him on some of the longest journeys of any of the Twelve: into Mesopotamia, into India, where Eusebius records that Pantaenus of Alexandria in the second century found a Hebrew copy of Matthew left by him, and at last into Armenia, where the Armenian Church honors him with Thaddaeus as her founding apostle.",
 "In Armenia he converted the king Polymius and a great part of his court. The king's brother, raised against him, ordered him arrested, and he was flayed alive and then beheaded at Albanopolis on the western shore of the Caspian. His iconography often shows him holding his own skin as the witness of his cost. The Orthodox Church keeps his memory on the eleventh of June together with Barnabas, and on the twenty-fifth of August at the translation of his relics.",
 ],
 quotes: [
 {
 text: "Rabbi, thou art the Son of God; thou art the King of Israel.",
 source: "John 1:49 (KJV)",
 href: "/saints/apostle-bartholomew/nathanael-under-the-fig-tree",
 cite: { kind: "scripture", book: "john", chapter: 1, from: 49 },
 },
 {
 text: "Can there any good thing come out of Nazareth?",
 source: "John 1:46 (KJV)",
 href: "/saints/apostle-bartholomew/nathanael-under-the-fig-tree",
 cite: { kind: "scripture", book: "john", chapter: 1, from: 46 },
 },
 ],
 works: [
 {
 slug: "nathanael-under-the-fig-tree",
 title: "Nathanael Under the Fig Tree",
 subtitle: "Selected passages from the Gospel of John",
 year: "c. 30-65",
 blurb:
 "The call of Nathanael in the first chapter of the Fourth Gospel, and the tradition of his mission and martyrdom in Armenia.",
 topics: ["Calling", "Confession", "Mission", "Martyrdom", "Scripture"],
 },
 ],
 },
 {
 slug: "apostle-james-alphaeus",
 byname: "Son of Alphaeus",
 iconUrl: "/saints/icons/apostle-james-alphaeus.v2.jpg",
 name: "Holy Apostle James, Son of Alphaeus",
 epithet: "One of the Twelve · The Silent Apostle",
 born: "1st century (Galilee)",
 reposed: "1st century (tradition: Egypt)",
 feastDays: ["October 9", "June 30"],
 shortBio:
 "The second James named among the Twelve, distinguished in the apostolic lists from James the son of Zebedee and from James the Brother of God, who labored quietly through the apostolic age and died a martyr in Egypt.",
 life: [
 "James the son of Alphaeus is one of the apostles whom the Gospel names but does not describe at length. He is set down in all four lists of the Twelve, in Matthew, in Mark, in Luke, and in the Acts; beyond his name, the Gospels record no word of his. The Church has always honored him in the company of the rest, taking the silence as part of his witness.",
 "He is to be carefully distinguished from two other Jameses of the apostolic age. James the son of Zebedee, the brother of John, was the first of the Twelve to be martyred, around the year forty-four. James 'the Brother of God,' the first bishop of Jerusalem and the author of the catholic epistle, was a kinsman of the Lord rather than one of the original Twelve. James of Alphaeus is the third, and the silent one.",
 "Some of the older Fathers identify him with James 'the Less' or 'the Little' (Mark 15:40), whose mother stood at the Cross of the Lord; if that identification holds, he is the brother of the apostle Matthew, the son of the same Alphaeus. The Orthodox tradition keeps the identification possible but does not require it.",
 "The synaxaria report that after Pentecost he preached in Judaea, in Gaza, in Eleutheropolis, and at last in Egypt. The manner of his martyrdom is variously told, some accounts saying that he was stoned, some that he was crucified, some that he was sawn asunder. The Church keeps his memory on the ninth of October.",
 ],
 works: [
 {
 slug: "the-second-james",
 title: "The Second James Among the Twelve",
 subtitle: "Passages from the Gospels and tradition",
 year: "c. 30-65",
 blurb:
 "His name in the apostolic lists, the difficulty of identifying him with the other Jameses of the New Testament, and the traditions of his silent mission and martyrdom.",
 topics: ["Apostle", "Discipleship", "Mission", "Martyrdom", "Scripture"],
 },
 ],
 },
 {
 slug: "apostle-jude",
 byname: "Thaddaeus, the Brother of James",
 iconUrl: "/saints/icons/apostle-jude.v3.jpg",
 name: "Holy Apostle Jude",
 epithet: "Thaddaeus · Brother of James · Apostle to Armenia",
 born: "1st century (Galilee)",
 reposed: "1st century (tradition: Ararat in Armenia)",
 feastDays: ["June 19"],
 shortBio:
 "The apostle whom Matthew and Mark call Thaddaeus and whom Luke calls Jude the brother of James, the writer of the brief catholic epistle that bears his name, careful through it all not to be confused with Judas Iscariot.",
 life: [
 "Jude, also called Thaddaeus and in some manuscripts Lebbaeus, was one of the Twelve, the brother of James (the son of Alphaeus, by older tradition, or the Brother of God, by another reading), and, the Church holds, a kinsman of the Lord on the side of Joseph the Betrothed. The Gospel of John carefully calls him 'Judas, not Iscariot' (John 14:22), so that the readers should not confuse him with the traitor.",
 "On the night of the Mystical Supper he put one question to the Lord, the only words the Gospels record from him: 'Lord, how is it that thou wilt manifest thyself unto us, and not unto the world?' The Lord's answer is one of the great sayings of the farewell discourse, that the one who keeps his word will be loved of the Father, and the Father and the Son will come and make their abode with him.",
 "He is the author of the short catholic epistle that bears his name, twenty-five verses long. He calls himself in it not an apostle but a servant of Christ and a brother of James, the great bishop of Jerusalem. The letter sharply warns the early churches against teachers who turn grace into license, and ends with a doxology sung in Orthodox services to this day.",
 "After Pentecost he is said to have preached in Judaea, Galilee, Samaria, and Idumaea, and afterwards in Mesopotamia, Edessa, Persia, and Armenia, where with Bartholomew he is honored as the founding apostle of the Armenian Church. He died a martyr, the tradition relates, at Ararat, around the year seventy-two. His memory is kept on the nineteenth of June.",
 ],
 quotes: [
 {
 text: "Lord, how is it that thou wilt manifest thyself unto us, and not unto the world?",
 source: "John 14:22 (KJV)",
 cite: { kind: "scripture", book: "john", chapter: 14, from: 22 },
 },
 {
 text: "Keep yourselves in the love of God, looking for the mercy of our Lord Jesus Christ unto eternal life.",
 source: "Jude 21 (KJV)",
 href: "/saints/apostle-jude/the-brother-of-james",
 cite: { kind: "scripture", book: "jude", chapter: 1, from: 21 },
 },
 {
 text: "Now unto him that is able to keep you from falling, and to present you faultless before the presence of his glory with exceeding joy.",
 source: "Jude 24 (KJV)",
 href: "/saints/apostle-jude/the-brother-of-james",
 cite: { kind: "scripture", book: "jude", chapter: 1, from: 24 },
 },
 ],
 works: [
 {
 slug: "the-brother-of-james",
 title: "Selections from the Epistle",
 subtitle: "From the Catholic Epistle of Jude",
 year: "c. 65-80",
 blurb:
 "The opening greeting of the short catholic epistle and the closing counsels and doxology that end it: a manual of perseverance in twenty-five verses.",
 topics: ["Perseverance", "Doctrine", "Doxology", "Mercy", "Scripture"],
 },
 ],
 },
 // The Evangelists Mark and Luke and St. James the Brother of the Lord (2.1, his yes of 2026-12-12): the writers
 // of the Gospels and the Epistle the Church reads whose writers had no page, so that every reading on the Calendar
 // can wear its writer's icon (docs/plans/v2.1/calendar-revamp/). Built as the saints are from November 2026: no
 // life of ours, the plain facts with their source, and the Life in the witnesses' own words
 // (scripts/menologion/evangelists-lives.mjs).
 {
  slug: "apostle-mark",
  iconUrl: "/saints/icons/apostle-mark.jpg",
  byname: "The Evangelist",
  name: "Holy Apostle and Evangelist Mark",
  epithet: "Evangelist · Interpreter of Peter · Founder of the Church of Alexandria",
  born: "1st century",
  reposed: "In the eighth year of Nero, c. 62 (Alexandria)",
  feastDays: ["April 25"],
  pronoun: "his",
  shortBio:
    "John whose surname was Mark, in whose mother's house at Jerusalem the Church prayed, the companion of Barnabas and Paul whom Peter calls his son. He wrote down Peter's preaching as the Gospel that bears his name, was the first to preach it in Egypt, where he founded the Church of Alexandria, and died there in the eighth year of Nero.",
  entrySource:
    "The Acts of the Apostles and the Epistles; Eusebius, Church History II.15-16 and III.39 (NPNF II 1, 1890); St. Jerome, Lives of Illustrious Men 8 (NPNF II 3, 1892)",
  life: [],
  works: [
    {
      slug: "life-of-mark",
      title: "The Life of St. Mark",
      subtitle: "From the Acts and the Epistles, St. Irenaeus, Eusebius and St. Jerome",
      year: "1st century to 392",
      blurb:
        "Where Scripture names him, St. Irenaeus on the four Gospels, Eusebius and Papias on how his Gospel was written from St. Peter's preaching and how he first preached in Egypt, and St. Jerome's chapter on him. In the public-domain English of 1885 to 1892, with the King James Version.",
      topics: ["Scripture", "Gospel", "Apostles"],
    },
  ],
 },

 {
  slug: "apostle-luke",
  iconUrl: "/saints/icons/apostle-luke.jpg",
  byname: "The Evangelist",
  name: "Holy Apostle and Evangelist Luke",
  epithet: "Evangelist · The Beloved Physician · Companion of Paul",
  born: "1st century (Antioch)",
  reposed: "1st century",
  feastDays: ["October 18"],
  pronoun: "his",
  shortBio:
    "A physician of Antioch, the beloved physician of St. Paul's letters and the companion of his journeys, who wrote the Gospel that bears his name and the Acts of the Apostles. His relics were brought to Constantinople with St. Andrew's in the reign of Constantius.",
  entrySource:
    "The Epistles; St. Irenaeus, Against Heresies III.1 and III.14 (ANF 1, 1885); Eusebius, Church History III.4 (NPNF II 1, 1890); St. Jerome, Lives of Illustrious Men 7 (NPNF II 3, 1892)",
  life: [],
  works: [
    {
      slug: "life-of-luke",
      title: "The Life of St. Luke",
      subtitle: "From his own books and St. Paul's, St. Irenaeus, Eusebius and St. Jerome",
      year: "1st century to 392",
      blurb:
        "The openings of his Gospel and of the Acts, St. Paul's words of him, St. Irenaeus on the companion inseparable from Paul, Eusebius on the physician of Antioch and his two books, and St. Jerome's chapter on him. In the public-domain English of 1885 to 1892, with the King James Version.",
      topics: ["Scripture", "Gospel", "Apostles"],
    },
  ],
 },

 {
  slug: "apostle-james-brother-of-the-lord",
  iconUrl: "/saints/icons/apostle-james-brother-of-the-lord.jpg",
  byname: "The Just",
  name: "Holy Apostle James, Brother of the Lord",
  epithet: "The Just · First Bishop of Jerusalem",
  born: "1st century",
  reposed: "c. 62 (Jerusalem)",
  feastDays: ["October 23"],
  see: "Jerusalem",
  pronoun: "his",
  shortBio:
    "Called the brother of the Lord, Eusebius writes, because he was known as a son of Joseph, and surnamed the Just for his virtue: the first bishop of Jerusalem, whom St. Paul names a pillar of the Church and who spoke at the Apostles' council there. He was thrown from the temple and beaten to death with a fuller's club about the year 62.",
  entrySource:
    "The Acts of the Apostles and the Epistles; Eusebius, Church History II.1 and II.23, with Hegesippus and Josephus (NPNF II 1, 1890)",
  life: [],
  works: [
    {
      slug: "life-of-james-the-just",
      title: "The Life of St. James the Just",
      subtitle: "From the Scriptures, and Eusebius with Hegesippus",
      year: "1st century to c. 325",
      blurb:
        "Where Scripture names him, and Eusebius on the first bishop of Jerusalem, with Hegesippus's account of his life and his death at the temple and Josephus's of his trial. In the public-domain English of 1890, with the King James Version.",
      topics: ["Scripture", "Apostles", "Martyrdom"],
    },
  ],
 },

 {
 slug: "apostle-simon-zealot",
 byname: "The Zealot",
 iconUrl: "/saints/icons/apostle-simon-zealot.v2.jpg",
 name: "Holy Apostle Simon the Zealot",
 epithet: "The Canaanite · One of the Twelve",
 born: "1st century (Galilee)",
 reposed: "1st century (tradition: Persia or the Caucasus)",
 feastDays: ["May 10"],
 shortBio:
 "The second Simon among the Twelve, distinguished by the byname Zealot from Simon Peter, an apostle whose missionary travels in the early tradition span Egypt, Britain, Persia, and the Caucasus, and who was martyred by being sawn asunder.",
 life: [
 "Simon, called Zelotes in Luke and the Canaanite in Matthew and Mark, was one of the Twelve. The names Zealot and Canaanite are the Greek and Aramaic forms of the same word: not 'of Cana' nor 'of Canaan,' but 'the zealous one,' a man who had once belonged, or had at least sympathized, with the party of Jewish patriots who longed for the deliverance of Israel from Rome.",
 "A pious tradition going back to early Christian centuries identifies him with the bridegroom of the wedding at Cana, the first to receive a miraculous sign from the Lord through the request of his Mother. The identification is not given in Scripture, and the Church receives it as devout speculation rather than as a defined memory.",
 "After Pentecost the traditions follow Simon over the widest map of any of the Twelve. The synaxaria send him through Egypt and along the coasts of North Africa to Mauretania and Cyrene; some accounts add a voyage to the west as far as Britain. He returned at last to the East, where he laboured among the Persians and the Iberians of the Caucasus, in some accounts together with the apostle Jude.",
 "He was martyred for the Gospel, the older sources agree, by being sawn asunder. The Orthodox Church keeps his memory on the tenth of May. His relics, divided over many centuries, rest in part at the Vatican Basilica in Rome, and in part at the Iberian monastery of New Athos in Abkhazia, where a cave in which he is said to have lived is shown to pilgrims.",
 ],
 works: [
 {
 slug: "from-cana-to-the-nations",
 title: "From Cana to the Nations",
 subtitle: "Passages from the Gospels and tradition",
 year: "c. 30-72",
 blurb:
 "His name in the apostolic lists, the tradition that he was the bridegroom of Cana, and the long missionary travels that ended in his martyrdom by the saw.",
 topics: ["Mission", "Martyrdom", "Discipleship", "Zeal", "Scripture"],
 },
 ],
 },
 {
 slug: "apostle-matthias",
 byname: "Numbered with the Eleven",
 iconUrl: "/saints/icons/apostle-matthias.v3.jpg",
 name: "Holy Apostle Matthias",
 epithet: "Successor to Judas Iscariot · One of the Seventy",
 born: "1st century (Bethlehem of Judaea, by tradition)",
 reposed: "1st century (tradition: Colchis or Jerusalem)",
 feastDays: ["August 9"],
 shortBio:
 "The disciple who had companied with the Twelve through the whole of the Lord's ministry and was chosen by lot in the upper room before Pentecost to fill the place vacated by Judas Iscariot, taking the apostolate the traitor had cast away.",
 life: [
 "Matthias was a disciple of the Lord from the beginning, present, the Acts say, from the baptism of John until the day the Lord was taken up. The tradition numbers him also among the Seventy whom the Lord sent out two by two to prepare his way (Luke 10:1). He was not, however, among the original Twelve.",
 "Between the Ascension and Pentecost the disciples were gathered in the upper room at Jerusalem, a hundred and twenty in all. Peter stood up and reminded them that the prophecy of the Psalm required the place left empty by Judas to be filled, and that the one chosen must be a witness of the Resurrection. Two were put forward, Joseph called Barsabas and Matthias. They prayed, cast lots, and the lot fell upon Matthias, who was numbered with the Eleven.",
 "After Pentecost he preached, the synaxaria relate, in Judaea, in Cappadocia, on the coasts of the Black Sea, and as far as Colchis on the eastern shore. He suffered much for the Gospel, was imprisoned, blinded for a time and restored, and at last condemned for confessing Christ. The accounts of his death differ: some say he was stoned in Jerusalem, some that he was crucified in Colchis, some that he was beheaded after being stoned. The Church keeps his memory on the ninth of August, and his relics rest in part at Trier in Germany, brought there from the East in the early centuries.",
 "He is the last of the Twelve to be added before Pentecost, and the figure in whom the Church first learned that an apostolic office, once given, must be passed on. The order of succession that has held the Church together since rests, in its very pattern, on the choosing of Matthias.",
 ],
 quotes: [
 ],
 works: [
 {
 slug: "numbered-with-the-eleven",
 title: "Numbered with the Eleven",
 subtitle: "From the Acts of the Apostles",
 year: "c. 33",
 blurb:
 "Two scenes: the choosing in the upper room as recorded in Acts 1, and the tradition of his long missionary travels ending in martyrdom in the East.",
 topics: ["Apostolate", "Succession", "Mission", "Martyrdom", "Scripture"],
 },
 ],
 },
 {
 slug: "anianus-of-alexandria",
 byname: "Successor of St. Mark",
 iconUrl: "/saints/icons/anianus-of-alexandria.v2.jpg",
 name: "St. Anianus of Alexandria",
 epithet: "Second Bishop of Alexandria · Cobbler of the See of St. Mark",
 born: "1st century (Alexandria)",
 reposed: "c. 86 (Alexandria)",
 feastDays: ["April 25"],
 see: "Alexandria",
 shortBio:
 "The Alexandrian cobbler whose pierced hand the Apostle Mark healed at his first preaching in the city, who was baptized with his household, and who after Mark's martyrdom became the second bishop of the see he founded.",
 life: [
 "Anianus was a cobbler at Alexandria when the holy Evangelist Mark first came to the city from Cyrene to preach the Gospel. The tradition of the Alexandrian Church relates that, as Mark entered the city, the thong of his sandal broke, and he sought out the nearest workshop to have it mended. Anianus, taking the sandal, pierced his own hand with the awl and cried out involuntarily on the one God whose name he knew. Mark took the wounded hand, prayed, and healed it.",
 "He received Mark into his house, was catechized, baptized with his household, and became the first fruits of the great Egyptian Church. Many of his neighbors followed him to the Faith, and the wonder of the healing was the seed of the patriarchate that has continued in Alexandria since.",
 "When the Apostle Mark, after several returns to Alexandria, was at last seized by a pagan mob on the morning of Pascha in 68 and dragged through the streets to his death, the new community received Anianus as their bishop. He sat on the throne of St. Mark for some twenty-two years, through the reigns of Vespasian, Titus, and into the years of Domitian. He reposed in peace around 86.",
 "The Orthodox and Coptic Churches keep his memory together with the Evangelist Mark on the twenty-fifth of April. Every succession of the great Patriarchate of Alexandria, Athanasius, Cyril, and all the rest, traces itself back through every patriarch to him.",
 ],
 quotes: [
 {
 text: "One God!",
 source: "His involuntary cry when the awl pierced his hand (Coptic synaxarion)",
 href: "/saints/anianus-of-alexandria/the-second-bishop",
 cite: { kind: "untraced", searched: "From the Coptic synaxarion, which the app does not carry in public-domain English." },
 },
 ],
 works: [
 {
 slug: "the-second-bishop",
 title: "The Second Bishop of Alexandria",
 subtitle: "From the tradition of the Alexandrian Church",
 year: "1st century",
 blurb:
 "The healing of the cobbler's hand by the Evangelist Mark, the founding of the Alexandrian Church, and Anianus's twenty-two years as successor to the apostle.",
 topics: ["Succession", "Mission", "Healing", "Episcopate", "Tradition"],
 },
 ],
 },
 {
 slug: "polycarp-of-smyrna",
 byname: "Disciple of John",
 iconUrl: "/saints/icons/polycarp-of-smyrna.v2.jpg",
 name: "St. Polycarp of Smyrna",
 epithet: "Bishop of Smyrna · Hieromartyr · Disciple of the Theologian",
 born: "c. 69",
 reposed: "c. 155 (Smyrna)",
 feastDays: ["February 23"],
 see: "Smyrna in Asia Minor",
 shortBio:
 "The bishop of Smyrna who as a young man sat at the feet of the Apostle John, who pastored his church for upwards of sixty years, and who at the age of eighty-six was burned and finally stabbed for the Faith in the stadium of his city.",
 life: [
 "Polycarp was born around the year sixty-nine, less than a generation after the Resurrection, and as a young man was a disciple of the Apostle John during John's last years at Ephesus. From John he received the Faith and from John, the tradition holds, his consecration as bishop of Smyrna in Asia Minor. He governed that see for upwards of sixty years.",
 "He stands at the visible bridge between the apostolic generation and the second-century Fathers. He gave hospitality to Ignatius of Antioch as the chained bishop passed through Smyrna on the way to his martyrdom at Rome, received four of his letters, and gathered the others for forwarding. He afterwards wrote his own short letter to the Philippians, the only surviving writing from his hand. His own disciple, Irenaeus of Lyons, would as an old man recall the way Polycarp had described those who had seen the Lord, and would credit him with the orthodox reading of the Gospel of John against the Gnostics.",
 "In his very old age he travelled to Rome to discuss the date of Pascha with Pope Anicetus. They could not bring their traditions into agreement, but they parted in peace, and Anicetus gave Polycarp the place of honor at the Eucharist as to one whose hands had been blessed by the hands of an apostle.",
 "Around the year one hundred and fifty-five a pagan festival in Smyrna sought victims, and Polycarp was named. He was taken at a country house outside the city, set on an ass, and brought into the stadium before the proconsul, who pressed him to swear by the genius of the emperor and revile Christ. Polycarp answered that for eighty-six years he had served his Lord and that his Lord had done him no wrong; he could not blaspheme his King who saved him.",
 "He was condemned to be burned. As the fire was kindled around him he gave thanks aloud that he had been counted worthy to share in the cup of Christ. When the fire did not consume him, an executioner stabbed him with a dagger, and his blood put out the flames. The church of Smyrna gathered his bones as more precious than jewels and kept the annual day of his death as his 'birthday', the first surviving use of that expression for a martyr's anniversary, which the Church has not ceased to use since.",
 ],
 quotes: [
 {
 text: "Eighty and six years have I served Him, and He never did me any injury: how then can I blaspheme my King and my Saviour?",
 source: "The Martyrdom of Polycarp 9 (ANF 1)",
 href: "/saints/polycarp-of-smyrna/the-martyrdom-of-polycarp",
 cite: { kind: "work", saint: "polycarp-of-smyrna", work: "the-martyrdom-of-polycarp", section: 10, paragraph: 0 },
 },
 {
 text: "I give Thee thanks that Thou hast counted me, worthy of this day and this hour, that I should have a part in the number of Thy martyrs, in the cup of thy Christ, to the resurrection of eternal life, both of soul and body.",
 source: "The Martyrdom of Polycarp 14 (ANF 1)",
 href: "/saints/polycarp-of-smyrna/the-martyrdom-of-polycarp",
 cite: { kind: "work", saint: "polycarp-of-smyrna", work: "the-martyrdom-of-polycarp", section: 15, paragraph: 0 },
 },
 ],
 works: [
 {
 slug: "epistle-to-the-philippians",
 title: "Epistle to the Philippians",
 subtitle: "The bridge between St. John and St. Irenaeus",
 year: "c. 110",
 blurb:
 "The only surviving writing from Polycarp's hand: a short letter to the Philippians on righteousness, the Eucharist, and the apostolic teaching, written within months of Ignatius's martyrdom. The fourteenth chapter is the historical anchor for the entire Ignatian corpus.",
 topics: [
 "Apostolic Succession",
 "Tradition",
 "Prayer",
 "Eucharist",
 "Episcopate",
 "Perseverance",
 ],
 },
 {
 slug: "the-martyrdom-of-polycarp",
 title: "The Martyrdom of Polycarp",
 subtitle: "The Encyclical Epistle of the Church at Smyrna",
 year: "c. 155 (events) / c. 156 (encyclical)",
 blurb:
 "The earliest surviving Christian martyrology, written by the church of Smyrna to the church of Philomelium within a year of Polycarp's death. The eyewitness account of his arrest, his \"eighty and six years I have served Him\" before the proconsul, his prayer at the pyre, and the burning that became the model for every Christian martyrdom thereafter. The first known use of \"birthday\" for a martyr's day of death.",
 topics: [
 "Martyrdom",
 "Witness",
 "Roman Persecution",
 "Episcopate",
 "Eucharist",
 "Birthday of a Martyr",
 ],
 },
 {
 slug: "eighty-and-six-years",
 title: "Eighty and Six Years",
 subtitle: "From the Letter to the Philippians and the Martyrdom of Polycarp",
 year: "c. 110-155",
 blurb:
 "His discipleship under John, his counsels to the Philippians on prayer, mercy, and watchfulness, and the eyewitness account of his martyrdom in the stadium of Smyrna.",
 topics: ["Martyrdom", "Apostolic Succession", "Perseverance", "Episcopate", "Tradition"],
 },
 ],
 disciples: [
 {
 slug: "irenaeus-of-lyons",
 relation: "Disciple at Smyrna",
 blurb:
 "As a boy Irenaeus heard Polycarp preach at Smyrna, and as an old man he could still describe the saint's appearance and manner. He carried the apostolic teaching west to Gaul, where as bishop of Lyons he wrote Against Heresies, defending the rule of faith handed down from the apostles through Polycarp.",
 },
 ],
 },
 {
 slug: "papias-of-hierapolis",
 byname: "Hearer of the Elders",
 iconUrl: "/saints/icons/papias-of-hierapolis.v2.jpg",
 name: "St. Papias of Hierapolis",
 epithet: "Bishop of Hierapolis · Hearer of John · Companion of Polycarp",
 born: "c. 70",
 reposed: "c. 155 (Hierapolis in Phrygia)",
 feastDays: ["February 22"],
 see: "Hierapolis in Phrygia",
 shortBio:
 "The bishop of Hierapolis whom Irenaeus calls 'a hearer of John, and a companion of Polycarp,' the writer of five lost books on the oracles of the Lord, and the earliest extra-biblical witness to the writing of the Gospels of Matthew and Mark.",
 life: [
 "Papias was bishop of Hierapolis in Phrygia, the same town in which the Apostle Philip had been crucified two generations earlier and where his prophesying daughters were remembered into the second century. He was a disciple of the Apostle John in John's old age, and a friend of Polycarp of Smyrna, who like himself had heard the Theologian.",
 "Somewhere between 110 and 130 he composed a five-volume work in Greek under the title Expositions of the Oracles of the Lord. The five books are lost. Eusebius of Caesarea, two centuries later, preserved fragments that are now the chief witness to what they had contained. Irenaeus, Polycarp's disciple, quotes him also.",
 "He had set himself, he wrote in his preface, to gather not only what was in the books but what the elders had reported of what Andrew or Peter or Philip or Thomas or James or John or Matthew or any of the rest of the Lord's disciples had said. He preferred, he confessed, a living voice to a written page, because the truth could be felt only in the company of one who had handled it.",
 "Through Papias the Church possesses the earliest external accounts of the writing of the Gospels of Matthew and Mark, and a vivid fragment, attributed through John to the Lord, on the abundance of the world to come. The Orthodox tradition keeps his memory on the twenty-second of February, the day before that of his fellow disciple Polycarp.",
 ],
 quotes: [
 {
 text: "I did not suppose that things from books would benefit me as much as things from a living and abiding voice.",
 source: "From the preface to his five books, preserved by Eusebius (Church History III.39.4)",
 href: "/saints/papias-of-hierapolis/the-living-voice",
 cite: { kind: "untraced", searched: "Eusebius, Church History III.39.4 (NPNF II 1), is not in the app; the app's page on Papias gives only a few words of it." },
 },
 ],
 works: [
 {
 slug: "the-living-voice",
 title: "The Living Voice",
 subtitle: "From the surviving fragments of his five books",
 year: "c. 110-130",
 blurb:
 "His preface on the elders, the famous notices on the writing of Matthew and Mark, and the great millennial fragment on the kingdom to come.",
 topics: ["Tradition", "Gospel", "Apostolic Succession", "Eschatology", "Scripture"],
 },
 ],
 },
 {
 slug: "prochorus-the-deacon",
 byname: "Scribe of the Theologian",
 iconUrl: "/saints/icons/prochorus-the-deacon.v2.jpg",
 name: "St. Prochorus, Deacon and Bishop",
 epithet: "One of the Seven Deacons · Scribe of John on Patmos · Bishop of Nicomedia",
 born: "1st century",
 reposed: "late 1st century (Antioch or Nicomedia)",
 feastDays: ["July 28"],
 see: "Nicomedia in Bithynia",
 shortBio:
 "One of the Seven Deacons chosen with Stephen in the sixth chapter of Acts, who afterwards attached himself to the Apostle John, served him as scribe on Patmos at the dictation of the Fourth Gospel, and reposed a martyr as bishop of Nicomedia.",
 life: [
 "Prochorus is named in the sixth chapter of Acts as one of the Seven set apart by the apostles to serve the tables of the daily distribution at Jerusalem, the first deacons of the Church. He was, with the rest of the Seven, 'a man of good report, full of the Holy Ghost and wisdom.'",
 "After the martyrdom of Stephen and the scattering of the Seven, the later Greek tradition relates that Prochorus attached himself to the Apostle John, travelled with him through his missionary labors in Asia, and accompanied him into exile when the emperor Domitian banished him to the island of Patmos around the year ninety-five.",
 "On Patmos, the synaxarion holds, after the visions of the Apocalypse had been given to John, the apostle dictated to Prochorus the Fourth Gospel, that the Church might have in writing the words on which the whole later theology of the Word would rest. The iconography of John the Theologian in the cave on Patmos almost always shows Prochorus seated at his feet, pen in hand, writing on a scroll.",
 "After John's release and return to Ephesus, Prochorus was consecrated bishop of Nicomedia in Bithynia. There he labored to the end of his life, and at last died a martyr's death for the Faith around the close of the first century. His memory is kept on the twenty-eighth of July with the rest of the Seven Deacons.",
 ],
 quotes: [
 ],
 works: [
 {
 slug: "scribe-on-patmos",
 title: "Scribe on Patmos",
 subtitle: "From the Acts of the Apostles and the tradition of the Seven",
 year: "1st century",
 blurb:
 "His choosing as one of the Seven in Acts 6, and the long tradition of his service to the Apostle John in exile, where the Fourth Gospel was given to the Church through his hand.",
 topics: ["Diaconate", "Mission", "Tradition", "Episcopate", "Scripture"],
 },
 ],
 },
 {
 slug: "archangel-michael",
 byname: "Captain of the Heavenly Hosts",
 iconUrl: "/saints/icons/archangel-michael.v3.jpg",
 name: "The Holy Archangel Michael",
 epithet: "Archistratigos of the Bodiless Hosts · Defender of the Faith · First among the Angels",
 feastDays: ["September 6", "November 8"],
 shortBio:
 "The chief of the angelic orders who in the Scriptures stands for Israel against the prince of Persia, contends with the devil over the body of Moses, casts the dragon out of heaven, and to whom the Church gives the protection of every soul, every parish, and every Christian people.",
 life: [
 "Michael is named four times in the canonical Scriptures, three times in Daniel (10:13, 10:21, and 12:1), once in the Epistle of Jude, and once in the Apocalypse (12:7), and each time he is the one whom God appoints to stand. In Daniel he is the great prince \"that stands over the children of thy people\"; in Jude he is the one who, contending with the devil over the body of Moses, dares not bring against him a railing accusation, but says \"the Lord rebuke thee\"; in Revelation he is the captain who fights the dragon and casts him out of heaven with his angels.",
 "His name in Hebrew is a question, מִיכָאֵל, Mi-ka-El, \"who is like God?\", the standing rebuke to every creaturely claim to divinity, beginning with the fallen one whose pride filled heaven and was cast out. The Fathers read the angelic war of Revelation 12 back into the first hour of creation: when Lucifer rose, it was Michael who answered \"who is like God?\", and the host that followed him became the holy angels who serve the Lord without falling.",
 "He is, in the language of the Eastern Liturgy, the Archistratigos, the chief commander, the first of the bodiless hosts. The Synaxis of November 8 commemorates Michael together with Gabriel and the whole heavenly host, set on the ninth month from March (the month of the Annunciation) and on the eighth day to recall the eighth day of the Resurrection and the age to come.",
 "The September 6 feast commemorates the Miracle at Chonae, where the Archangel rescued a small church dedicated to his name in Asia Minor: pagans, seeking to destroy the church and the sacristan Archippus, diverted two rivers to flood the site, and Michael appeared with his staff and split the rock to swallow the waters, leaving the church standing. The chasm, called the \"Khoni\" (funnel), gave the place its name.",
 "Michael appears in nearly every order of the Church's prayer: at the head of the deisis after Christ and the Theotokos, at the Anaphora as one of the powers that surround the throne, at the deathbed as the one who escorts the soul, at the parish patronage of countless monasteries and cathedrals. The faithful pray him as the defender of the Faith against heresy, the defender of Christian peoples in war, and the personal guardian against the demonic.",
 ],
 quotes: [
 {
 text: "The Lord rebuke thee.",
 source: "Jude 1:9 (KJV)",
 cite: { kind: "scripture", book: "jude", chapter: 1, from: 9 },
 },
 ],
 works: [
 {
 slug: "hymns-to-the-bodiless-hosts",
 title: "Hymns to the Bodiless Hosts",
 subtitle: "The standard liturgical texts of the November 8 Synaxis",
 year: "Byzantine, traditional",
 blurb:
 "The apolytikion, kontakion, and megalynarion appointed by the Church for the feast of the Archangels and all the Bodiless Hosts; the kontakion in the public-domain English of Hapgood's Service Book (1906).",
 topics: ["Angels", "Hymnography", "Protection", "Liturgy", "Spiritual Warfare"],
 },
 ],
 },
 {
 slug: "nektarios-of-aegina",
 byname: "Wonderworker of Aegina",
 iconUrl: "/saints/icons/nektarios-of-aegina.v2.jpg",
 name: "St. Nektarios of Aegina",
 epithet: "Metropolitan of Pentapolis · Wonderworker · Modern Saint",
 born: "October 1, 1846 (Selybria, Eastern Thrace)",
 reposed: "November 9, 1920 (Athens)",
 feastDays: ["November 9"],
 see: "Pentapolis in the Patriarchate of Alexandria",
 shortBio:
 "A modern saint of the Greek tradition, a Metropolitan slandered out of his see who spent the rest of his life teaching poor seminarians in Athens, founded a convent on Aegina, was buried there in 1920, and within a generation was glorified as one of the most-loved wonderworkers of the Greek-speaking world.",
 life: [
 "He was born Anastasios Kephalas in 1846 in Selybria, Eastern Thrace, to a poor Greek family. As a boy he travelled alone to Constantinople to work and study, sleeping in a shop and reading the Fathers by candle-light. At twenty-two he went to the island of Chios, was tonsured a monk with the name Lazarus, and a year later was given the name Nektarios at his monastic profession.",
 "He was ordained deacon and sent at the expense of a benefactor to study at the Theological School of Athens, then to Alexandria, where the Patriarch Sophronios ordained him priest, made him archimandrite, and appointed him patriarchal secretary. In 1889, at the age of forty-three, he was consecrated Metropolitan of Pentapolis, the ancient titular see in Libya. He served the Patriarchate of Alexandria with a freshness and a closeness to the poor that earned him both immense affection from the people and the jealousy of senior clergy.",
 "Calumnies were brought against him. The Patriarch, without trial, removed him from his see, and he was left a bishop without a diocese. He returned to Greece with no income and no welcome. For a year he walked the streets of Athens looking for any clerical work; finally he was given a small place preaching in country parishes, and then, when the slander followed him there too, was made the director of the Rizareios Ecclesiastical School in Athens, a teacher of poor seminarians, where he served fifteen years.",
 "He lived in radical poverty and humility. The students saw him sweeping the school's floors before dawn, fixing the boys' shoes by hand, taking the blame for breakages he had not caused so that the cooks would not be punished. He wrote treatises on dogmatic theology, on the Church, on the Holy Trinity, on the path of repentance, on Christian morals, all in plain Greek, for the parish and the catechumen, not for the academy.",
 "In his last years he founded a convent of nuns on the small Saronic island of Aegina, the Holy Trinity Monastery, restoring an old ruined community. He retired there in 1908, served the small church, heard the sisters' confessions, planted the gardens, and bore the long illness that finally killed him, cancer of the prostate, in great pain, in the Aretaieio public hospital in Athens. He fell asleep in the Lord on the night of November 8 / 9, 1920.",
 "Within a year of his repose the wonders began. The patient in the next bed was healed when a sweater of Nektarios's was laid on him. His relics, when they were translated, gave off myrrh. The Greek Orthodox Patriarchate of Constantinople formally glorified him as a saint on April 20, 1961. The Holy Trinity Monastery on Aegina has since become one of the most visited pilgrimage sites in the Greek Orthodox world, and St. Nektarios is one of the most-loved modern wonderworkers in every Greek and Greek-tradition jurisdiction.",
 ],
 quotes: [
 {
 text: "Christ is everything to those who love Him. Without Christ joy is not joy, light is not light, love is not love.",
 source: "Saying preserved by his disciples at the Holy Trinity Monastery, Aegina",
 cite: { kind: "untraced", searched: "Searched the library: not found. A saying his disciples kept, with no public-domain printed source in the app." },
 },
 ],
 // His hymns and his Rule of Life were a work here until 2026-10-26: the
 // hymns' English copied a modern translation still in copyright, and the
 // Rule and a letter gave first-person words no printed public-domain
 // English carries (F-49). Nothing of his is in the public domain in
 // English yet.
 works: [],
 },
 {
 slug: "florian-of-lorch",
 byname: "Martyr of Noricum",
 iconUrl: "/saints/icons/florian-of-lorch.v3.jpg",
 name: "St. Florian of Lorch",
 epithet: "Roman Officer · Holy Martyr of Noricum · Patron of those in danger from fire",
 born: "c. 250 (Aelium Cetium, Roman Noricum)",
 reposed: "May 4, 304 (Lauriacum on the river Enns, drowned with a millstone)",
 feastDays: ["May 4"],
 shortBio:
 "A Roman officer of the province of Noricum who, in the great persecution under Diocletian, refused to take part in the sacrifices, confessed himself a Christian, was scourged and drowned in the river Enns with a millstone tied around his neck. A pre-Schism Western saint received by the Eastern Orthodox Church alongside the other martyrs of the Undivided Church.",
 life: [
 "Florian was born around the year two hundred and fifty in Aelium Cetium, in the Roman province of Noricum (in what is today Lower Austria). He rose to the rank of senior officer in the Roman civil administration of the province, with charge over the imperial fire brigades, the official watchmen against fires, both natural and arson, in the cities along the Danube frontier.",
 "When the persecution of Diocletian was published in 303, the prefect Aquilinus was sent into Noricum to enforce it. Some forty Christian soldiers from the garrison at Lauriacum were arrested, refused to sacrifice, and were imprisoned. Florian, hearing of them, left his post at Aelium Cetium and went down to Lauriacum to stand with them.",
 "He met the prefect on the road, was recognized, was challenged to sacrifice, and refused. He said, as the early Latin Acts record, that he had been a Christian since his youth and would not now learn another way of praying. He was scourged, his shoulder blades were broken, and a millstone was tied around his neck. He was thrown from the bridge over the river Enns and drowned. The forty soldiers were beheaded shortly after.",
 "A pious Christian woman named Valeria, the Acts say, was given his body by night and buried him quietly on her land. A church rose over the grave, then an abbey, the great Augustinian abbey of Sankt Florian, still standing today in Upper Austria, on the spot of his burial. From there his name spread through Bavaria, Bohemia, Hungary, and especially Poland, where King Casimir II in 1184 obtained a portion of his relics and made him a co-patron of the realm.",
 "St. Florian is venerated among the Western martyrs of the pre-Schism Church received by the Eastern Orthodox Church, the so-called Saints of the Undivided Church, whose witness is from the seven hundred years before the breach of 1054 and is held in common by both East and West. The Polish Autocephalous Orthodox Church keeps his feast on May 4 in the Old Calendar reckoning, and a number of other Slavic Orthodox jurisdictions of Central Europe likewise commemorate him. Outside the liturgical calendar he is widely known as the heavenly patron of those whose work is to stand between people and fire, fire fighters, chimney sweeps, brewers, and soap makers, and of the city of Linz and the land of Upper Austria.",
 ],
 quotes: [
 {
 text: "I have served my God since I was a youth, and I will not now learn another way of praying.",
 source: "Traditional answer to the prefect Aquilinus, from the Latin Passio Floriani",
 cite: { kind: "untraced", searched: "The Latin Passio Floriani is not in the app in public-domain English; the words are a traditional answer, not a translation we can point to." },
 },
 ],
 works: [
 {
 slug: "the-passion-of-florian",
 title: "The Passion of St. Florian",
 subtitle: "The Acts of his martyrdom at Lauriacum, May 4, 304",
 year: "Latin Passio, traditional",
 blurb:
 "The short account of his witness before the prefect Aquilinus, his confession, his scourging, the millstone, the drowning in the Enns, and his burial by Valeria, drawn from the public-domain English of the Acta Sanctorum tradition.",
 topics: ["Martyrdom", "Roman Persecution", "Witness", "Pre-Schism Western Saints", "Patronage"],
 },
 ],
 },
 {
 slug: "constantine-the-great",
 byname: "Equal-to-the-Apostles",
 iconUrl: "/saints/icons/constantine-the-great.v2.jpg",
 name: "St. Constantine the Great",
 epithet: "Equal-to-the-Apostles · First Christian Emperor · Convener of the First Ecumenical Council",
 born: "c. 272 (Naissus, Moesia Superior)",
 reposed: "May 22, 337 (near Nicomedia)",
 feastDays: ["May 21"],
 shortBio:
 "The Emperor who saw the sign of the Cross in the sky before the battle of the Milvian Bridge, gave the Church her freedom by the Edict of Milan (313), summoned the First Ecumenical Council at Nicaea, and re-founded New Rome at Constantinople. Venerated together with his mother St. Helena, equal-to-the-apostles, who found the True Cross.",
 life: [
 "Constantine was born around the year 272 in Naissus (modern Niš in Serbia), the son of the western Caesar Constantius Chlorus and the holy Helena, an innkeeper's daughter who had quietly been a Christian for most of her life. He grew up as a hostage at the court of Diocletian in the East, where he saw the great persecution of 303 with his own eyes: bishops imprisoned, churches burned, Scriptures put to the fire.",
 "On the eve of the battle of the Milvian Bridge in October of 312, as he marched against his rival Maxentius for the rule of the Western half of the empire, Constantine saw a sign of the Cross in the sky at midday, together with the words ἐν τούτῳ νίκα, in this sign conquer. He placed the chi-rho on the shields of his army; he won the battle; and within months he had issued, together with his eastern colleague Licinius, the Edict of Milan, which gave the Church her freedom throughout the Roman world.",
 "When he came to the sole rule of the empire in 324, he summoned the First Ecumenical Council to settle the Arian controversy. He paid the travel of the three hundred and eighteen Fathers from the public treasury; he opened the council in person with an oration in Latin; he assured the Fathers that whatever they decided would be the law of his empire; and at the close he kissed the scars of those who had been confessors in the recent persecutions before he kissed their bishop's rings.",
 "He re-founded the old Greek town of Byzantium as a new Christian capital, Constantinople, the New Rome. He sent his mother St. Helena to the Holy Land, where she found the True Cross and built the great churches of the Anastasis at the Holy Sepulchre and of the Nativity at Bethlehem. He passed laws on the side of the Faith: the Lord's Day made a public rest, the cross adopted as the imperial standard, the crucifixion abolished as a punishment.",
 "He delayed his own baptism, in the manner of many fourth-century Christians, until he was on his deathbed in 337. He was baptized at Nicomedia by Eusebius, the same bishop who had been the chief political patron of the Arian party at Nicaea, an irony the historians have not always known what to do with. He died on the Day of Pentecost, May 22, 337, in white baptismal garments. The Church glorified him equal-to-the-apostles, and keeps his memory with his mother St. Helena on May 21.",
 ],
 quotes: [
 {
 text: "In this sign, conquer.",
 source: "ἐν τούτῳ νίκα, the words seen with the sign of the Cross before the battle of the Milvian Bridge, October 312, preserved by Eusebius in the Vita Constantini",
 cite: { kind: "untraced", searched: "Eusebius, Life of Constantine I.28 (NPNF II 1), is not in the app; its English there reads \"Conquer by this\", as the History section quotes it (edict-of-milan)." },
 },
 ],
 works: [
 {
 slug: "the-vision-and-the-council",
 title: "The Vision and the Council",
 subtitle: "From the Life of Constantine by Eusebius of Caesarea",
 year: "c. 339",
 blurb:
 "Three scenes from Eusebius's contemporary biography: the vision of the Cross before the Milvian Bridge, the opening of the Council of Nicaea, and the death on the Day of Pentecost. With the standard apolytikia for the May 21 feast of Constantine and Helena.",
 topics: ["Equal-to-the-Apostles", "Vision", "Ecumenical Council", "Cross", "Symphonia"],
 },
 ],
 },
 {
 slug: "alexander-of-alexandria",
 iconUrl: "/saints/icons/alexander-of-alexandria.jpg",
 byname: "The Confessor",
 name: "St. Alexander of Alexandria",
 epithet: "Patriarch of Alexandria · Father of Nicaea · Bishop of St. Athanasius",
 born: "c. 250",
 reposed: "April 17, 328 (Alexandria)",
 feastDays: ["May 29"],
 see: "Alexandria",
 shortBio:
 "Patriarch of Alexandria who deposed the presbyter Arius in 318, gathered the local synod that anathematized his teaching, and led the anti-Arian party at the First Ecumenical Council in 325. The bishop who ordained the young deacon Athanasius and brought him to Nicaea.",
 life: [
 "Alexander succeeded St. Achillas as Patriarch of Alexandria around 312, in the years after the peace of Constantine. He inherited a great church recovering from persecution, and a clergy of immense theological vitality. Among his presbyters was a popular preacher named Arius, who had charge of the church of Baucalis in the city.",
 "Around the year 318, Alexander preached in his cathedral on the eternity of the Word and on the equal honour due to Father, Son, and Holy Spirit. Arius accused him of crypto-Sabellianism, and began to teach, both in his own church and in letters to the bishops of the East, that the Son was a creature, the first and highest, but a creature: \"there was when He was not.\" Alexander gathered a synod of the bishops of Egypt and Libya, examined the doctrine, deposed Arius from the priesthood, and sent encyclical letters to the bishops of the world warning against his teaching.",
 "Arius found refuge in Asia Minor and his powerful old fellow-student Eusebius of Nicomedia took up his cause. By 324 the controversy had divided the Eastern half of the empire. When Constantine summoned the Council of Nicaea in 325, Alexander travelled there with his young deacon Athanasius, who had been by his side throughout the controversy and would carry the Nicene Faith forward for the next half-century.",
 "At Nicaea Alexander led the anti-Arian party. The Synodal Letter from the Council, sent back to the church of Alexandria, is in effect a report to his see of what had been done in his name and in the name of his presbytery. He returned to Alexandria in glory and lived for not quite three more years, dying on April 17, 328. On his deathbed he named Athanasius as his successor, a recommendation the bishops of Egypt ratified within weeks.",
 "He is remembered as the bishop who saw the question, gave it its first canonical answer, and gave the Church the man who would carry that answer through fifty years of struggle. The Church keeps his memory on May 29.",
 ],
 quotes: [
 {
 text: "Who that hears John saying, “In the beginning was the Word,” does not condemn those who say there was a time when He was not?",
 source: "Encyclical Letter Against Arius",
 href: "/saints/alexander-of-alexandria/encyclical-against-arius",
 cite: { kind: "work", saint: "alexander-of-alexandria", work: "encyclical-against-arius", section: 3, paragraph: 0 },
 },
 ],
 works: [
 {
 slug: "encyclical-against-arius",
 title: "Encyclical Letter Against Arius",
 subtitle: "The first canonical condemnation of the Arian doctrine, c. 319",
 year: "c. 319",
 blurb:
 "Alexander's circular letter to the bishops of the Catholic Church in every place: he names those who went out from the Church with Arius, sets down what they taught, and answers it from the Scriptures. The whole letter, in the English of the Ante-Nicene Fathers; Socrates preserves it in his Church History.",
 topics: ["Trinity", "Arianism", "Episcopate", "Encyclical"],
 },
 ],
 },
 {
 slug: "hosius-of-cordova",
 byname: "Confessor of the West",
 iconUrl: "/saints/icons/hosius-of-cordova.v2.jpg",
 name: "St. Hosius of Cordova",
 epithet: "Bishop of Cordova · Confessor · Elder of the West at Nicaea",
 born: "c. 256 (Cordova, Hispania)",
 reposed: "c. 359 (in exile, Sirmium)",
 feastDays: ["August 27"],
 see: "Cordova in Hispania",
 shortBio:
 "Bishop of Cordova in Spain for sixty years, the Western Father who survived the persecution of Diocletian to become St. Constantine's theological adviser and the elder whose name signs first at the First Ecumenical Council. In his last years he was tortured into a brief subscription to an Arian formula, recanted it on his deathbed, and died confessing the Nicene Faith.",
 life: [
 "Hosius (Ossius in Spanish) was born around the year 256 in Cordova, in Roman Hispania. He was elected to the see of Cordova as a young man, around 295, and held it until his death almost sixty-five years later. In the great persecution under Diocletian he was a confessor: he refused to sacrifice, was tortured, and bore the scars to his grave.",
 "When the Donatist schism broke out in North Africa after the persecution, Constantine sent Hosius into Africa as his ecclesiastical envoy. The two had met and Hosius became, in the years that followed, the closest theological adviser of the Emperor: it was Hosius who travelled with Constantine's letter to Alexander and Arius in 324 attempting to settle the controversy in advance, and it was Hosius who, when that letter failed, advised the Emperor to summon the Ecumenical Council.",
 "At Nicaea, Hosius is the first signatory in every surviving subscription list. The Western tradition has read this as evidence that he presided over the council's sessions; the Eastern tradition gives the opening oration to Eustathius of Antioch and the chief theological work to Alexander and Athanasius. Both are right that he was the elder of the West, and that his subscription gave the council its weight in the Latin churches.",
 "He returned to his see in Spain and to a long old age. He held Cordova for another thirty years. He presided over the Council of Sardica in 343, the great Western synod that vindicated Athanasius against the eastern Arians.",
 "In his last years the Arianizing Emperor Constantius II ordered him brought to Sirmium and pressed him to sign one of the Arianizing formulae of the 350s. He was over a hundred years old. He held out under threats and beatings for a long time, and at length, under torture, his hand was guided to subscribe a compromise formula. On his deathbed in 359 he recanted that subscription and confessed the Nicene Faith in full. The Church kept his memory as a Confessor: a man whose lifelong testimony was not overturned by what was extorted from him at the end.",
 ],
 quotes: [
 ],
 works: [
 {
 slug: "the-elder-of-the-west",
 title: "The Elder of the West",
 subtitle: "Athanasius on Hosius, and Hosius's letter to the Emperor",
 year: "c. 356 to 358",
 blurb:
 "St. Athanasius's account of the great old man of Cordova, the father of the bishops, against whom the Arians turned the Emperor Constantius: his letter refusing the Emperor, his year under constraint at Sirmium, and the dying witness in which he anathematized the Arian heresy.",
 topics: ["Confessor", "Persecution", "Nicaea", "Western Saints", "Episcopate"],
 },
 ],
 },
 {
 slug: "eustathius-of-antioch",
 byname: "The Confessor",
 iconUrl: "/saints/icons/eustathius-of-antioch.v3.jpg",
 name: "St. Eustathius of Antioch",
 epithet: "Patriarch of Antioch · Confessor · Opener of the First Council",
 born: "c. 270 (Side, Pamphylia)",
 reposed: "c. 360 (in exile, Trajanopolis)",
 feastDays: ["February 21"],
 see: "Antioch",
 shortBio:
 "Patriarch of Antioch and a Confessor under Licinius before the peace of the Church. He gave the opening address to the First Ecumenical Council in the Eastern tradition. Deposed by an Arianizing synod at Antioch around 330 and exiled until his death some thirty years later.",
 life: [
 "Eustathius was born around the year 270 in Side in Pamphylia. He was a Confessor in the last of the persecutions: under Licinius, before the peace of the Church, he was imprisoned and bore torture for the Faith. He became bishop of Beroea (modern Aleppo) and then, around the year 324, was translated to the great see of Antioch.",
 "In the year of his elevation the Arian controversy reached its open phase. At the First Ecumenical Council at Nicaea in 325, Eustathius gave the opening address to the assembled Fathers, in the role the Eastern tradition assigns him as senior bishop of the Eastern half of the empire. He subscribed the Creed without reservation and led the anti-Arian party in the Antiochene patriarchate in the years immediately after.",
 "Around 330, the resurgent Arian party gathered a council of bishops at Antioch on a pretext (Eustathius was accused, falsely, of Sabellianism and of insulting the Emperor's mother Helena), deposed him, and obtained his exile from the Emperor Constantine. He was sent to Trajanopolis in Thrace, where he died, perhaps in 360, after some thirty years of exile.",
 "He wrote many works in defense of Nicaea, of which only one is preserved in full (a treatise against Origen on the Witch of Endor) and a number of fragments. The Antiochene tradition counted him among its three or four great Fathers, alongside Babylas and Ignatius before him and Meletius after.",
 "The faithful of Antioch who held to him after his exile, the Eustathians, kept apart for more than eighty years, until Bishop Alexander of Antioch brought them back into one communion. The Church keeps his memory as the Confessor whose long exile preserved the apostolic faith of Antioch through its hardest decades.",
 ],
 quotes: [
 {
 text: "But we do not believe that these atheists can ever thus overcome the Deity.",
 source: "On Proverbs 8:22, of the Arians who signed at Nicaea and plotted after it; kept by Theodoret, Ecclesiastical History I.7",
 cite: { kind: "work", saint: "eustathius-of-antioch", work: "the-confessor-of-antioch", section: 4, paragraph: 1 },
 },
 ],
 works: [
 {
 slug: "the-confessor-of-antioch",
 title: "The Confessor of Antioch",
 subtitle: "Nicaea and exile, and his own account of the Council",
 year: "325 and after",
 blurb:
 "Theodoret on the opening of Nicaea, St. Athanasius on the false charge that sent Eustathius into exile, and a fragment of his own in which he tells what he saw at the Council. With the troparion of his February 21 feast.",
 topics: ["Confessor", "Patriarchate", "Nicaea", "Antioch", "Exile"],
 },
 ],
 },
 {
 slug: "spyridon-of-trimythous",
 byname: "The Wonderworker",
 iconUrl: "/saints/icons/spyridon-of-trimythous.v3.jpg",
 name: "St. Spyridon of Trimythous",
 epithet: "Shepherd of Cyprus · Bishop of Trimythous · Wonderworker · Father of Nicaea",
 born: "c. 270 (Cyprus)",
 reposed: "c. 348 (Trimythous)",
 feastDays: ["December 12"],
 see: "Trimythous in Cyprus",
 shortBio:
 "The shepherd-bishop of Trimythous in Cyprus, married, unlettered in the secular learning of his day, who carried his flock through the great persecution and stood at the First Ecumenical Council in 325, where the tradition gives him the famous demonstration of the Holy Trinity with the brick. His relics on the island of Corfu remain incorrupt to this day.",
 life: [
 "Spyridon was born around the year 270 in a village in Cyprus. He was the son of shepherds, married a quiet wife, and lived as a shepherd himself for the first part of his life. After his wife reposed he was given to the priesthood; in the years before the Edict of Milan he was consecrated bishop of the small see of Trimythous in Cyprus and was a Confessor in the great persecution: he lost his right eye and bore the scars on his face.",
 "At the First Ecumenical Council in 325, Spyridon appeared in his shepherd's clothing and was looked at askance by some of the more learned Fathers, who thought him unfit to dispute with the philosophical Arian party. The tradition gives him the great demonstration of the Holy Trinity to the assembled bishops: he took a brick into his hand, made the sign of the Cross, and from the one brick fire shot upward, water dripped downward, and clay remained in his palm. Three natures, held in one substance.",
 "He returned from Nicaea to his small see in Cyprus and to the life of a country bishop. The traditions of his pastorate are full of wonders: the conversion of a thief by his quiet mercy; a flood that he turned aside with the sign of the Cross; the raising of his own daughter Irene from sleep to answer a question and laying her down again; the appearance of an icon-painter who was warned in a vision and turned back from defrauding a poor woman.",
 "He reposed around the year 348 and was buried in his small see. When the Arab raids on Cyprus in the seventh and eighth centuries threatened the island, his relics were translated to Constantinople; at the fall of the City in 1453 they were carried west to Corfu, where they remain in the church of St. Spyridon to this day, incorrupt and warm to the touch, with shoes upon his feet that the keepers of his shrine say wear out every year and must be replaced.",
 "He is one of the most-loved of the early Fathers in the Greek-speaking and Cypriot Orthodox world. The faithful keep his feast on December 12, and the islanders of Corfu carry his relics in procession four times a year in thanksgiving for the wonders he has worked for them.",
 ],
 quotes: [
 {
 text: "There is one God, and in that one God the Father, the Son, and the Holy Spirit, three persons and one nature, like as in this brick you see fire and water and clay, three natures and one substance.",
 source: "Traditional explanation given with the brick miracle at the First Ecumenical Council, 325",
 cite: { kind: "untraced", searched: "A traditional explanation; no public-domain text in the app carries it as his words." },
 },
 ],
 works: [
 {
 slug: "the-brick-and-the-flood",
 title: "The Brick and the Flood",
 subtitle: "Episodes from the Life of the shepherd-bishop of Trimythous",
 year: "Traditional Life",
 blurb:
 "Five scenes from the traditional Life: the shepherd called to the bishopric; the brick miracle at Nicaea; the flood turned aside with the sign of the Cross; the thief converted by mercy; the daughter Irene raised to answer a question and laid back down. With the standard apolytikion of his December 12 feast.",
 topics: ["Wonderworking", "Nicaea", "Trinity", "Shepherd", "Cyprus"],
 },
 ],
 },
 {
 slug: "theodosius-the-great",
 byname: "The Great",
 iconUrl: "/saints/icons/theodosius-the-great.jpg",
 name: "St. Theodosius the Great",
 epithet: "Emperor of the Romans · Convener of the Second Ecumenical Council · Defender of Nicaea",
 born: "January 11, 347 (Cauca, Hispania)",
 reposed: "January 17, 395 (Milan)",
 feastDays: ["January 17"],
 shortBio:
 "The first emperor since Constantine to confess the Nicene Faith without reservation, who took the throne in 379 in the wake of the disaster at Adrianople, made the Nicene Faith the public confession of the empire (380), convened the Second Ecumenical Council at Constantinople (381), and submitted to public penance under St. Ambrose of Milan after the massacre at Thessaloniki (390).",
 life: [
 "Theodosius was born on January 11, 347, in Cauca in northern Spain, the son of the Roman general Theodosius the Elder. He was raised a Nicene Christian in a Spanish provincial home. He served as a young general under Valentinian I and was set aside under the Arian Emperor Valens.",
 "When Valens was killed by the Goths at the battle of Adrianople in August of 378, the empire passed to the western Augustus Gratian, who recalled Theodosius from retirement and made him emperor of the East. Within a year of his elevation, Theodosius issued the Edict of Thessalonica (380) declaring the Faith of Nicaea, as held by the Bishop of Rome and the Patriarch of Alexandria, to be the public confession of the Roman world. The Arianizing settlements of the previous fifty years were quietly ended.",
 "In 381 he summoned the Second Ecumenical Council at Constantinople, to ratify Nicaea, to confess the divinity of the Holy Spirit against the Pneumatomachi, and to set the order of the new Eastern patriarchates. He was present at the council in person, supported St. Gregory the Theologian when he was attacked, and, when Gregory withdrew to spare the council division, presided in person at the baptism, ordination, and consecration of Nectarius to the throne of Constantinople in a single day.",
 "In April of 390 there was a riot at Thessaloniki in which an imperial general was killed by the crowd. In retaliation Theodosius ordered a public reprisal in the city's circus, and the slaughter was extensive (the traditional figure is seven thousand). St. Ambrose of Milan refused him Communion until he had done public penance. Theodosius came out of his palace in the dress of a penitent, stood at the door of the cathedral of Milan with the catechumens, and was not received again to the Holy Mysteries until he had wept his way through the canonical period of penance. It is the most famous instance in the patristic age of an emperor submitted to the discipline of the Church, and the principle has stood ever since: there is no rank in the Body of Christ above the canons of the Faith.",
 "He died at Milan on January 17, 395, in the presence of his sons Arcadius and Honorius and of St. Ambrose, who preached his funeral oration. The Church keeps his memory as Theodosius the Great, equal to Constantine in his defense of the Nicene confession.",
 ],
 quotes: [
 ],
 works: [
 {
 slug: "the-edict-and-the-penance",
 title: "The Edict and the Penance",
 subtitle: "Two scenes from the reign of the Emperor of Nicaea",
 year: "380 and 390",
 blurb:
 "Two scenes from his reign as the historians tell them: the law of February 380 by which the faith of Nicaea became the confession of the empire, as Sozomen reports it, and the public penance at Milan in 390 after the massacre at Thessalonica, as Theodoret tells it. With the troparion of his January 17 feast.",
 topics: ["Symphonia", "Nicaea", "Penance", "Episcopate", "Equal-to-Constantine"],
 },
 ],
 },
 {
 slug: "meletius-of-antioch",
 byname: "Confessor of Antioch",
 iconUrl: "/saints/icons/meletius-of-antioch.v3.jpg",
 name: "St. Meletius of Antioch",
 epithet: "Patriarch of Antioch · Confessor · Presider of the Second Council",
 born: "c. 310 (Melitene, Armenia)",
 reposed: "May 381 (Constantinople, during the Second Council)",
 feastDays: ["February 12"],
 see: "Antioch",
 shortBio:
 "Patriarch of Antioch who was thrice exiled by the Arianizing emperors for confessing the consubstantial Faith. Restored to his see by St. Theodosius the Great in 378, he presided over the opening of the Second Ecumenical Council at Constantinople in 381 and died during its sessions. St. Gregory of Nyssa preached his funeral oration at Constantinople.",
 life: [
 "Meletius was born around the year 310 in Melitene in Lesser Armenia. He was made bishop of Sebaste in 357, in a difficult period of the Arianizing settlements; finding his see unworkable, he withdrew to Beroea. In 360 the emperor Constantius II, attempting to find a candidate acceptable to both the Nicene and the moderate Arian parties at Antioch, had Meletius translated to the great see of Antioch.",
 "Within a month of his enthronement, Meletius preached a public sermon in the cathedral on Proverbs 8:22 in which he confessed the Nicene Faith without ambiguity. The Arianizing party that had elected him in the hope of compromise had him deposed and exiled within weeks. The Nicene community of Antioch, who had hoped for him from the first, gathered around him as their true bishop.",
 "He was three times exiled and three times restored, his see changing hands as the emperor changed: deposed under Constantius II in 360, restored under Julian in 362, deposed again under Valens in 365, restored under the western Valentinian briefly in 367, deposed again under Valens, and finally restored under St. Theodosius the Great in 378 with the change of imperial policy after Adrianople.",
 "When Theodosius summoned the Second Ecumenical Council to Constantinople in 381, Meletius presided over its opening sessions as the senior bishop of the Nicene Patriarchate of Antioch. He had been at the Council only a short time when he was struck by his last illness and reposed. The whole city followed his funeral procession, and St. Gregory of Nyssa preached the funeral oration before his body was taken back to Antioch. Some years later St. John Chrysostom, whom Meletius had baptized, preached at Antioch on his feast.",
 "The schism in the Antiochene Church that had arisen during his long absences (the so-called Meletian Schism, between his own followers and those of the rigorist Paulinus) outlasted him and his successor Flavian, and was healed only under Bishop Alexander, about the year 415. The Church keeps Meletius's memory on February 12, and remembers him as the patriarch whose long suffering kept the Nicene Faith at Antioch through the worst of the fourth century.",
 ],
 quotes: [
 ],
 works: [
 {
 slug: "the-confessor-and-the-funeral",
 title: "The Confessor and the Funeral",
 subtitle: "The bishop of Antioch and St. Gregory of Nyssa's funeral oration",
 year: "381",
 blurb:
 "A short account of the thrice-exiled bishop who kept the faith of Nicaea at Antioch, with passages from the funeral oration St. Gregory of Nyssa preached over him at Constantinople in 381, during the Second Ecumenical Council (NPNF Series II Vol. 5). With the troparion of his February 12 feast.",
 topics: ["Confessor", "Patriarchate", "Antioch", "Nicaea", "Exile"],
 },
 ],
 },
 {
 slug: "cyril-of-jerusalem",
 byname: "Catechist of the Holy City",
 iconUrl: "/saints/icons/cyril-of-jerusalem.v2.jpg",
 name: "St. Cyril of Jerusalem",
 epithet: "Patriarch of Jerusalem · Catechist · Father of the Second Council",
 born: "c. 315 (Jerusalem)",
 reposed: "March 18, 386 (Jerusalem)",
 feastDays: ["March 18"],
 see: "Jerusalem",
 shortBio:
 "Patriarch of Jerusalem for thirty-five years, three times exiled by the Arianizing emperors for confessing the consubstantial Faith. His twenty-three Catechetical Lectures, preached to the catechumens in the Anastasis at the Holy Sepulchre in the years before his consecration, are the foundational fourth-century introduction to the Christian Mysteries.",
 life: [
 "Cyril was born around the year 315 in or near Jerusalem, in the years just after Constantine's restoration of the Holy City and the building of the great church of the Anastasis at the Holy Sepulchre. He was raised in the Faith, ordained presbyter under his predecessor Maximus around 343, and during his presbytery preached the twenty-three Catechetical Lectures that have come down to us: eighteen pre-baptismal lectures to the catechumens during Great Lent (the Procatechesis and Catecheses I-XVIII), and five mystagogical lectures to the newly-baptized during Bright Week (the Mystagogical Catecheses).",
 "He was consecrated Patriarch of Jerusalem around the year 350, in succession to Maximus. His relations with the Arianizing metropolitan of Caesarea (Acacius) were difficult from the start: Cyril held the Nicene Faith without ambiguity, and the more Acacius pressed his Arianizing sympathies, the more clearly Cyril preached against them. Acacius secured his first deposition in 357 on a pretext about church property he had sold to feed the poor during a famine. Cyril was sent into exile in Tarsus.",
 "He was restored by the Council of Seleucia in 359, exiled again under Constantius II, restored under Julian, exiled a third time under Valens, and finally restored under St. Theodosius the Great in 378. Of the thirty-five years between his first consecration and his death, he had spent some sixteen in exile.",
 "He came to the Second Ecumenical Council in 381 as one of the long-suffering elders of the Nicene Faith. The Council's Synodical Letter, written the following year to Pope Damasus, explicitly names him and vindicates the canonicity of his ordination against the slanders of the earlier decades: \"the right reverend and most religious Cyril is bishop, who was some time ago canonically ordained by the bishops of the province, and has in several places fought a good fight against the Arians.\"",
 "He died at Jerusalem on March 18, 386, after thirty-five years on the throne of the Holy City. The Mystagogical Catecheses are a principal witness to how the Holy Mysteries were celebrated at Jerusalem in the fourth century: Baptism with its threefold immersion and the anointing with chrism, and the Eucharist with the invocation of the Holy Spirit upon the gifts.",
 ],
 quotes: [
 {
 text: "Make thou thy fold with the sheep: flee from the wolves: depart not from the Church.",
 source: "Catechetical Lecture VI.36, on the heresies, Jerusalem, c. 348",
 cite: { kind: "text", author: "St. Cyril of Jerusalem", work: "Catechetical Lectures", place: "Lecture 6, §36", edition: "NPNF II 7" },
 },
 {
 text: "After the invocation the Bread becomes the Body of Christ, and the Wine the Blood of Christ.",
 source: "Mystagogical Catechesis I.7, preached to the newly baptized at the Holy Sepulchre, c. 350",
 cite: { kind: "text", author: "St. Cyril of Jerusalem", work: "Catechetical Lectures", place: "Lecture 19, §7 (On the Mysteries I, §7)", edition: "NPNF II 7" },
 },
 {
 text: "Though the Prophet makes the explanation, we cannot yet understand it even as we read. But if we cannot understand the throne which he has described, how shall we be able to comprehend Him who sits thereon, the Invisible and Ineffable God? To scrutinise then the nature of God is impossible; but it is in our power to send up praises of His glory for His works that are seen.",
 source: "Catechesis VI.6, on the Unity of God and the incomprehensibility of His nature (NPNF II.7)",
 href: "/saints/gregory-palamas/essence-and-energies",
 cite: { kind: "untraced", searched: "Catechetical Lecture 6 is not in the library; the app has the words only in the florilegium on St Gregory Palamas's page (essence-and-energies, section 3), not word for word." },
 },
 ],
 works: [
 {
 slug: "the-catechist-of-jerusalem",
 title: "The Catechist of Jerusalem",
 subtitle: "Selections from the Catechetical and Mystagogical Lectures",
 year: "c. 347-350",
 blurb:
 "An introduction and selections from the Catechetical and Mystagogical Lectures: the prologue to the catechumenate (the Procatechesis), the faith in the Son and the Holy Spirit (Lecture IV), and the Eucharist (the Mystagogical Catecheses). PD English from NPNF Series II Vol. 7.",
 topics: ["Catechesis", "Mysteries", "Eucharist", "Baptism", "Holy City"],
 },
 ],
 },
 {
 slug: "nectarius-of-constantinople",
 byname: "The Senator-Bishop",
 iconUrl: "/saints/icons/nectarius-of-constantinople.jpg",
 name: "St. Nectarius of Constantinople",
 epithet: "Archbishop of Constantinople · Father of the Second Council · Successor of St. Gregory the Theologian",
 born: "c. 330 (Tarsus, Cilicia)",
 reposed: "September 27, 397 (Constantinople)",
 feastDays: ["October 11"],
 see: "Constantinople",
 shortBio:
 "The unbaptized senator of Constantinople who, on the withdrawal of St. Gregory the Theologian, was elected to the throne of Constantinople in 381, baptized, ordained, and consecrated in the same day. He presided over the latter half of the Second Ecumenical Council and the final issue of its decrees, and was the predecessor under whom St. John Chrysostom served as a presbyter.",
 life: [
 "Nectarius was born around the year 330 in Tarsus in Cilicia, of a Christian family of senatorial rank. He served in the imperial civil administration and rose to be praetor of Constantinople. He was at the Council of 381 as a catechumen, unbaptized but having lived in the Christian register all his life, intending to receive baptism in his own time.",
 "When St. Gregory the Theologian withdrew from the throne of Constantinople rather than be a cause of division between the Eastern and Egyptian factions at the Council, the bishops asked the Emperor Theodosius to nominate a successor. Theodosius gave them a list of candidates including Nectarius, whose name he placed last. The bishops, examining the list, found themselves drawn to the senator, and elected him.",
 "On the same day he was catechised, baptized, chrismated, ordained deacon, ordained presbyter, and consecrated to the throne of Constantinople in a sequence of services that began at dawn and was completed before the evening, the Emperor and the Council standing as witnesses. He presided over the rest of the Council, the Council subscribed the Creed and the canons under his presidency, and the Synodical Letter to the West the following year went out in his name.",
 "He held the throne for sixteen years, a quiet and able pastor of a city that had been theologically tumultuous for sixty years. He kept St. Gregory of Nyssa, St. Gregory the Theologian (in retirement at Cappadocia), and the other Cappadocian elders as his theological counsellors. He ordained the young John Chrysostom as deacon and presbyter in Antioch on Meletius's recommendation, the foundation of Chrysostom's later succession to the throne of Constantinople.",
 "He reposed on September 27, 397, after sixteen years on the throne. The Church keeps his memory on October 11. He is remembered as the man elected for the qualities of his Christian life before he was elected for the qualities of his episcopate, and as a witness to the older patristic principle that the throne does not make the man but finds him.",
 ],
 quotes: [
 {
 text: "I was a catechumen at dawn; before evening I had taken the throne. I had time only to pray that what I had received in the morning would be enough for what was asked of me by night.",
 source: "Saying attributed to him in the Synaxarion on the day of his October 11 commemoration",
 cite: { kind: "untraced", searched: "Searched the library: not found. A saying the synaxarion attributes to him, with no public-domain printed source in the app." },
 },
 ],
 works: [
 {
 slug: "the-senator-bishop",
 title: "The Senator-Bishop",
 subtitle: "How a senator not yet baptized was chosen bishop",
 year: "381",
 blurb:
 "Sozomen's account of how the Emperor Theodosius chose Nectarius, a senator not yet baptized, for the see of Constantinople at the Council of 381, with a short account of his sixteen years as bishop.",
 topics: ["Episcopate", "Baptism", "Constantinople", "Second Council"],
 },
 ],
 },
 {
 slug: "epiphanius-of-salamis",
 byname: "Hammer of Heresies",
 iconUrl: "/saints/icons/epiphanius-of-salamis.v2.jpg",
 name: "St. Epiphanius of Salamis",
 epithet: "Archbishop of Salamis · Confessor · Author of the Panarion",
 born: "c. 315 (Besanduc, near Eleutheropolis, Palestine)",
 reposed: "May 12, 403 (at sea, returning from Constantinople)",
 feastDays: ["May 12"],
 see: "Salamis in Cyprus",
 shortBio:
 "Archbishop of Salamis in Cyprus for thirty-five years, a Palestinian-born ascetic who knew six languages and devoted his life to refuting the heresies of the fourth century. His Ancoratus (c. 374) preserves the baptismal creed scholars hold to be a near-cousin of the Niceno-Constantinopolitan Creed; his Panarion is the great fourth-century encyclopedia of heresies.",
 life: [
 "Epiphanius was born around the year 315 in Besanduc, a village near Eleutheropolis in Palestine. He grew up in a Jewish family and converted to Christ as a young man. He went to Egypt and spent his early monastic formation among the Egyptian Fathers, returning to Palestine to found his own monastery near Eleutheropolis, which he ruled for some thirty years.",
 "He was known in his own lifetime for the rigor of his Faith, the breadth of his languages (Greek, Latin, Hebrew, Syriac, Coptic, and some Egyptian, the five-tongued doctor in the tradition), and his uncompromising opposition to every heresy he encountered. Around 367 he was called to the throne of Salamis in Cyprus and consecrated archbishop of the island, a see he held for the remaining thirty-six years of his life.",
 "Around 374 he composed the Ancoratus (the \"anchored one\"), a long treatise on the Faith intended to give the ordinary Christian an anchor against the storms of heresy. At the end of the Ancoratus he set out a long baptismal creed which, in its main lines, agrees almost word for word with the Niceno-Constantinopolitan Creed that the Second Ecumenical Council would issue seven years later. The scholarly tradition since Tillemont has held that the Council did not invent its Symbol but received and ratified a creed already in liturgical use in the East, of which the Epiphanian text is the principal documentary witness.",
 "Around 377 he composed the Panarion (the \"medicine chest,\" sometimes translated as Against the Heresies): a long encyclopedic refutation of eighty heresies, from the first century to his own day. The Panarion is one of the most-used patristic sources for the early history of Gnostic and post-Nicene heresy, and many heresies (including the Ebionites and several Jewish-Christian groups) are known to us today principally because Epiphanius described them.",
 "In his last years he was drawn into the Origenist controversy on the side of the rigorists, and travelled to Constantinople at the request of his old correspondent the empress Eudoxia, who wanted his weight against St. John Chrysostom. He arrived in Constantinople, learned more of the situation, regretted being there, and embarked on a ship for Cyprus. He died at sea on the return voyage, on May 12, 403, in the eighty-eighth year of his life and the thirty-sixth of his episcopate.",
 ],
 quotes: [
 {
 text: "The children of the Church have received from the holy Fathers, that is from the holy Apostles, the Faith to keep, and to hand down, and to teach their children.",
 source: "Ancoratus 119, preface to the Salaminian baptismal creed, c. 374",
 cite: { kind: "untraced", searched: "The words are in the app's the-anchored-one (section 2), whose source line names no printed public-domain English that can be checked: it cites Holl's Greek edition and \"the Williams translation tradition\", and Williams's English of the Panarion is in copyright." },
 },
 ],
 works: [
 {
 slug: "the-anchored-one",
 title: "The Anchored One",
 subtitle: "The creed at the close of the Ancoratus",
 year: "374",
 blurb:
 "The creed Epiphanius gives at the close of the Ancoratus, which everyone preparing for baptism in his Church had to learn, in Philip Schaff's English (1877). It agrees almost word for word with the Creed of the Council of Constantinople, seven years later. With the troparion of his May 12 feast.",

 topics: ["Heresy", "Catechesis", "Creed", "Cyprus", "Polemics"],
 },
 ],
 },
 {
 slug: "gregory-palamas",
 byname: "Defender of Hesychasm",
 iconUrl: "/saints/icons/gregory-palamas.v3.jpg",
 name: "St. Gregory Palamas",
 epithet: "Archbishop of Thessaloniki · Theologian of the Uncreated Light · Defender of the Hesychasts",
 born: "1296 (Constantinople)",
 reposed: "November 14, 1359 (Thessaloniki)",
 feastDays: ["November 14", "Second Sunday of Great Lent"],
 see: "Thessaloniki",
 shortBio:
 "Athonite monk and Archbishop of Thessaloniki who, against the philosophical attacks of Barlaam the Calabrian, defended the hesychast prayer of the heart and gave the Eastern Orthodox Church its mature theological grammar for what man knows of God: that God is unknowable in His essence and truly known in His uncreated energies, the same uncreated divine light the three disciples saw on Tabor.",
 life: [
 "Gregory was born in Constantinople in 1296, the eldest son of a senator at the court of the Emperor Andronikos II. His father reposed when Gregory was a small child, and the Emperor himself took on the upbringing of the four orphaned children, intending Gregory for a high office in the imperial administration. Gregory studied at the imperial university, where he excelled especially in Aristotelian logic; at twenty he gave a public oration on Aristotle that astonished his teachers.",
 "He resolved to enter the monastic life. He brought his two brothers, his mother, his two sisters, and most of the household servants to the consent of his decision, and the whole household entered monasteries at the same time: Gregory and his brothers to Mount Athos, his mother and sisters to a convent in Constantinople. Gregory was twenty years old; the year was 1316.",
 "On the Holy Mountain he was placed under the elder Nikodemos of Vatopedi and was given the prayer of Jesus and a long period of silence and watchfulness in the cell. After the death of Nikodemos he passed to the Great Lavra, then to a small hermitage near it, then, when the Turkish raids made the southern Athonite peninsula unsafe, to the monastery of St. Sabbas at Beroea on the mainland, where he spent five more years in stricter asceticism. He returned to Athos in 1331 and was ordained to the priesthood.",
 "In 1335 the controversy began that would consume the rest of his life. The Calabrian philosopher and theologian Barlaam, who had come to Constantinople from southern Italy, attacked the Athonite hesychasts in writing: he ridiculed their practice of the Jesus Prayer joined to the breath, their claim that pure-hearted ascetics could behold an uncreated divine light, and their teaching that God can be truly known in something other than the bare logical concept of His existence. Gregory was asked by the Athonite community to answer Barlaam. The Triads in Defense of the Holy Hesychasts (1338–1341), three sets of three treatises each, are the principal answer. In them Gregory worked out the distinction the Church has held ever since: God's essence is unknowable and incommunicable to any creature, but His uncreated energies, His operations, His grace, are truly God Himself, and through them the saints really partake of God, by deification, while remaining creatures.",
 "Three Constantinopolitan synods, in 1341, 1347, and 1351, vindicated the Palamite teaching against Barlaam, against the later attacks of Akindynos and Nikephoros Gregoras, and against the philosophical view that the divine light is created. The Synodal Tomos of 1351 was placed in the Synodikon of Orthodoxy and is read aloud in many Orthodox churches on the First Sunday of Great Lent (Sunday of Orthodoxy). The Tomos Hagioreitikos, the brief Athonite confession Gregory had co-drafted with the elders of the Holy Mountain in 1340 in support of the hesychast practice, was received by the Church as the Athonite witness to the same teaching.",
 "In 1347 Gregory was consecrated Archbishop of Thessaloniki. He held the see for the last twelve years of his life, interrupted by a year of captivity among the Turks (1354–1355) when his ship was taken in the Sea of Marmara; in captivity he debated theology calmly with the Muslim scholars set over him, and was ransomed by the Christians of Bursa. He reposed at Thessaloniki on November 14, 1359, at the age of sixty-three. Nine years later, in 1368, the Patriarch Philotheos Kokkinos of Constantinople (who had been one of his disciples) presided over his glorification as a saint; the second Sunday of Great Lent was set aside for the universal commemoration of his memory and his teaching, as a kind of continuation of the Sunday of Orthodoxy: that the Faith confessed against the iconoclasts in 843 is the same Faith confessed against the philosophical attack on hesychasm in 1351.",
 ],
 quotes: [
 ],
 works: [
 {
 slug: "the-holy-hesychast",
 title: "The Holy Hesychast",
 subtitle: "The Hagioritic Tome and the Triads in our words, with his apolytikion and kontakion",
 year: "1340 (Hagioritic Tome); 1338-1341 (Triads); 1351 (Synodal Tomos)",
 blurb:
 "What the Hagioritic Tome of 1340 and his Triads teach, told in our words since no public-domain English of them has been found: the uncreated light of Tabor, the essence and the energies, the prayer of the heart. With his apolytikion in the public-domain English of 1914, his kontakion in ours, and a prayer to him written for Purify.",
 topics: [
 "Hesychasm",
 "Essence and Energies",
 "Uncreated Light",
 "Tabor",
 "Jesus Prayer",
 "Deification",
 ],
 },
 {
 slug: "essence-and-energies",
 title: "The Essence and the Energies, in the Words of the Fathers",
 subtitle: "A florilegium of patristic and Scriptural witnesses",
 year: "compiled 2026",
 blurb:
 "A short florilegium of the Scriptural and patristic witnesses to the essence-energies distinction: St. Cyril of Jerusalem, St. Athanasius, St. John Chrysostom, St. Basil, St. Ambrose and St. John of Damascus in the public-domain English of the Nicene and Post-Nicene Fathers, and the teaching of St. Cyril of Alexandria and of Palamas's own Chapters and letters in our words. Prepared with the assistance of a reader from the Purify Discord (ChristosAnesti).",
 topics: [
 "Essence and Energies",
 "Apophasis",
 "Theophany",
 "Deification",
 "Uncreated Light",
 "Florilegium",
 ],
 },
 ],
 },
 {
 slug: "theophylact-of-ohrid",
 byname: "Theophylact of Bulgaria",
 iconUrl: "/saints/icons/theophylact-of-ohrid.v2.jpg",
 name: "St. Theophylact of Ohrid",
 epithet: "Archbishop of Ohrid · Explainer of the Gospels",
 born: "c. 1055 (Euripos, Euboea)",
 reposed: "c. 1107 (Ohrid)",
 feastDays: ["December 31"],
 see: "Ohrid (Achrida) in the Archbishopric of Bulgaria",
 shortBio:
 "The eleventh-century Byzantine scholar and bishop whose verse-by-verse Explanations of the Four Gospels, the Acts of the Apostles, and the Epistles became, and remain, the most-loved continuous patristic commentary on the New Testament in the Orthodox East.",
 life: [
 "Theophylact was born around 1055 on the island of Euboea, in the town of Euripos, and went as a young man to Constantinople for his education. He studied under Michael Psellos, the great Byzantine humanist, and rose in the patriarchal household to become deacon of the Great Church of Hagia Sophia and tutor to the imperial prince Constantine Doukas.",
 "Around the year 1090, at the height of his career in the capital, he was named Archbishop of Ohrid, the see of the Bulgarian church, and sent to govern a flock of Slavs who did not speak his language, in mountains he had never seen. He kept the office for the rest of his life. He never settled into the place, and his letters from Ohrid to his friends in Constantinople are full of homesickness and loneliness; but he stayed and served, and his commentaries were written in those mountains.",
 "His chief work is the Explanation, a continuous patristic commentary on the Four Gospels, the Book of Acts, and the Epistles of the Apostles (and, partially, the Minor Prophets). He composed it, he said in his preface, for the simple reader: he gathered the meaning the earlier Fathers had given to each verse, especially St. John Chrysostom, and rendered it in clearer Greek, leaving out the rhetorical flights and tightening the doctrine. The Explanation has been read continuously ever since, copied in Greek monasteries, translated into Slavonic, and beloved in the Russian Church as one of the great practical commentaries on the New Testament.",
 "He reposed around the year 1107 at Ohrid. The Orthodox Church keeps his memory on the thirty-first of December.",
 ],
 quotes: [
 ],
 // Work files are pending: the Explanation has not yet been ingested.
 // A clean public-domain English source must be confirmed before any
 // text is added (see docs/prd/v6.4-community-feedback.md §3).
 works: [],
 },
 {
 slug: "ephraim-the-syrian",
 byname: "Harp of the Spirit",
 iconUrl: "/saints/icons/ephraim-the-syrian.v2.jpg",
 name: "St. Ephraim the Syrian",
 epithet: "Deacon of Edessa · Harp of the Spirit",
 born: "Early 4th century (Nisibis)",
 reposed: "June 9, 373 (Edessa)",
 feastDays: ["January 28"],
 shortBio:
 "The deacon of Edessa who wrote true words to tunes that people loved, and died after feeding the city in a famine. The Church prays the prayer that bears his name all through Great Lent.",
 life: [
 "Ephraim was born early in the fourth century at Nisibis, then on the edge of the Roman Empire, today Nusaybin in Turkey. His parents, plain people who had confessed Christ before a judge, taught him the faith. But the Confession handed down as his says what he was like when young: he insulted people and hit them, was hard on strangers and on the poor, and fought over things of no worth. He was almost sure that everything happens by chance.",
 "The Church tells how that changed. Wolves tore a flock in the night while its shepherd lay drunk, and Ephraim, his guest, was put in prison as the thief. In his sleep he was told to think over what he had done. He remembered a poor man’s cow, which he had once driven out at night for spite, and which a wild animal had killed. After almost seventy days he was free, and he no longer believed in chance. He went to the hermits in the mountains.",
 "His bishop was St. James of Nisibis, who, the Church tells, took him to the Council of Nicaea in 325. Three times the Persians besieged the city, and three times it held out. We still have Ephraim’s hymns about the siege of 350. But in 363, after a lost war, the emperor gave Nisibis to the Persians, and its Christians left. Ephraim came to Edessa, today Urfa, lived in a cell on a hill beside it, and was a deacon of its church. When a town wanted him for its bishop, he ran to the market place, dragged his clothes about and ate there like a madman, until they let him be.",
 "The Syrians loved the songs of Harmonius, who had put false teachings to beautiful music. Ephraim studied how they were made, and wrote true words to the same tunes. Theodoret, a bishop of the next century, calls them a delight and a medicine, and Ephraim the harp of the Spirit. He also wrote commentaries on the Scriptures, but nearly everything else he wrote is in verse, even his sermons. Soon some churches read his writings aloud after the Bible.",
 "He had been quick to anger, but as a monk, it is said, he never showed it. Once, when he had fasted long, the man who brought his supper dropped the dish and was full of shame. Take heart, said Ephraim: since the food is not coming to us, we will go to the food. And he sat down beside the pieces and ate.",
 "In his last year a famine came to Edessa. Ephraim left his cell and asked the rich how they could let the poor die around them. They said they knew nobody to trust with their money. What do you think of me? he asked, and they trusted him. One of his hymns for Christ’s birth says, “In this day in which the Rich became poor for our sakes, let the rich man make the poor man share with him at his table.” He set up about three hundred beds in the public porches, fed the hungry, nursed the sick and buried the dead. When the famine was over he went back to his cell, and a month later he died.",
 "That was in 373, on June 9 by the chronicle of Edessa. In the Testament handed down as his he asks to be buried in his coat, among strangers and the brokenhearted, so that Christ, when He comes, may embrace him there and raise him with them. His day is January 28. On the weekdays of Great Lent Orthodox Christians bow to the ground and pray the prayer that bears his name, asking to see their own sins and not to judge a brother.",
 ],
 quotes: [
 {
 text: "His garments white as light showed that the glory of His divinity flooded from His whole body, and His light shone from all His members. For His flesh did not shine with splendour from outside, like Moses, but the glory of His divinity flooded from Him.",
 source: "Homily on the Transfiguration of the Lord, on the uncreated light of Tabor",
 href: "/saints/ephraim-the-syrian/on-the-transfiguration-of-the-lord",
 cite: { kind: "untraced", searched: "No public-domain English of this homily has been found. The app's page for it (on-the-transfiguration-of-the-lord) retells it in our words, and the florilegium on St Gregory Palamas's page, which gave these words, left them out on 2026-10-26." },
 },
 ],
 works: [
 {
 slug: "hymns-on-the-nativity",
 title: "Hymns on the Nativity",
 subtitle: "Nineteen hymns on the birth of Christ in the flesh",
 year: "4th century",
 blurb:
 "The Harp of the Spirit sings the Lord's birth: nineteen hymns in which the Virgin speaks to her Child, shepherds and Magi come to worship, and He who holds all things is held in His mother's arms. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Nativity", "Incarnation", "Theotokos", "Hymnody"],
 },
 {
 slug: "on-the-transfiguration-of-the-lord",
 title: "On the Transfiguration of the Lord",
 subtitle: "The homily on Tabor, retold in our words",
 year: "c. 370",
 blurb:
 "A retelling in our words of the homily on the Transfiguration handed down under his name, for which no public-domain English exists: why Christ led the disciples up Tabor, the two suns on the mountain, and the light that came from within His own divinity, not reflected from outside as on the face of Moses.",
 topics: ["Transfiguration", "Uncreated Light", "Christology", "Tabor", "Glory"],
 },
 ],
 },
 {
 slug: "justin-martyr",
 byname: "The Philosopher",
 iconUrl: "/saints/icons/justin-martyr.v2.jpg",
 name: "St. Justin Martyr",
 epithet: "Philosopher and Martyr · Apologist of the Second Century",
 born: "c. 100 (Flavia Neapolis, Samaria)",
 reposed: "c. 165 (Rome)",
 feastDays: ["June 1"],
 shortBio:
 "The first great Christian philosopher, a convert who kept the philosopher's cloak and gave his life at Rome, leaving the earliest full defense of the faith and the oldest description we possess of Baptism and the Eucharist.",
 life: [
 "Justin was born around the year 100 at Flavia Neapolis in Samaria, the ancient Shechem and the modern Nablus, to a pagan Greek family. From his youth he was seized by the longing to know God, and he passed in turn through the schools of the philosophers, the Stoics, the Peripatetics, the Pythagoreans, and at last the Platonists, hoping by reason to come to the vision of the divine.",
 "His conversion he tells in his own words in the Dialogue with Trypho. Walking one day by the sea, he met an old man who questioned his confidence in the philosophers and pointed him beyond them to the Hebrew prophets, who had spoken by the Spirit of God and foretold Christ. The old man bade him pray that the gates of light be opened to him. Reading the Prophets, and seeing the steadfastness of the Christians under persecution, Justin found the philosophy he had long sought, and was baptized.",
 "He did not lay aside the philosopher's cloak but wore it still as a Christian, holding that Christ is the Word, the Logos, in whom all reason shares, so that whatever truth the Greeks had spoken belonged already to Christ. He travelled and taught, and settled at last in Rome, where he opened a school and disputed publicly with pagans and heretics, among them Crescens the Cynic, whose enmity, the tradition says, brought about his death.",
 "From Rome he addressed his two Apologies, the first to the emperor Antoninus Pius and the Roman Senate around the year 155, the second occasioned by the unjust execution of Christians under the prefect Urbicus. In them he asked only that Christians be judged by their deeds and not condemned for the name alone, and he set down for all time the shape of Christian worship and the meaning of the Mysteries (the sacraments).",
 "Denounced as a Christian, Justin was brought with six companions before Rusticus, the prefect of Rome, around the year 165. He confessed Christ without wavering, refused to sacrifice to the gods, and was scourged and beheaded. The record of his trial, the Acts of Justin, survives from the hand of those who witnessed it. The Church honours him as Justin the Philosopher and Martyr, and keeps his memory on the first of June.",
 ],
 works: [
 {
 slug: "first-apology",
 title: "The First Apology",
 subtitle: "To the Emperor Antoninus Pius, in defense of the Christians",
 year: "c. 155",
 blurb:
 "Justin's open letter to the emperor and the Roman Senate: a plea that Christians be tried for their deeds and not their name, an answer to the charges of atheism and immorality, and the earliest full account we possess of how Christians baptize and celebrate the Eucharist.",
 topics: ["Apologetics", "Eucharist", "Baptism", "Worship", "The Logos"],
 },
 {
 slug: "second-apology",
 title: "The Second Apology",
 subtitle: "To the Roman Senate, on the punishment of Christians",
 year: "c. 155",
 blurb:
 "A shorter appeal, written after three Christians were put to death at Rome, pressing the injustice of punishing the name alone and teaching that the seed of the Word is sown in all people, so that whatever was rightly said by anyone belongs to Christians.",
 topics: ["Apologetics", "Martyrdom", "Providence", "The Logos", "Reason"],
 },
 {
 slug: "dialogue-with-trypho",
 title: "Dialogue with Trypho the Jew",
 subtitle: "The longest surviving second-century dialogue between a Christian and a Jew",
 year: "c. 160",
 blurb:
 "Justin's record of a two-day conversation at Ephesus with Trypho, a learned Jew: his own road through philosophy to Christ, and a long argument from the Hebrew Scriptures that Jesus is the promised Messiah, that a new covenant has been given, and that the Church is the true Israel.",
 topics: ["Scripture", "Prophecy", "Christ", "Covenant", "The Church"],
 },
 ],
 quotes: [
 {
 text: "But straightway a flame was kindled in my soul; and a love of the prophets, and of those men who are friends of Christ, possessed me; and whilst revolving his words in my mind, I found this philosophy alone to be safe and profitable.",
 source: "Dialogue with Trypho, Chapter 8, on his conversion",
 href: "/saints/justin-martyr/dialogue-with-trypho",
 cite: { kind: "work", saint: "justin-martyr", work: "dialogue-with-trypho", section: 8, paragraph: 0 },
 },
 {
 text: "Whatever things were rightly said among all men, are the property of us Christians.",
 source: "The Second Apology, Chapter 13",
 href: "/saints/justin-martyr/second-apology",
 cite: { kind: "work", saint: "justin-martyr", work: "second-apology", section: 13, paragraph: 0 },
 },
 ],
 },
 {
 slug: "isaac-the-syrian",
 byname: "of Nineveh",
 iconUrl: "/saints/icons/isaac-the-syrian.v2.jpg",
 name: "St. Isaac the Syrian",
 epithet: "Bishop of Nineveh · Hermit of the Mountain",
 born: "7th c. (Beth Qatraye)",
 reposed: "Late 7th c. (Mesopotamia)",
 feastDays: ["January 28"],
 see: "Nineveh",
 shortBio:
 "The seventh-century hermit-bishop whose homilies on repentance, stillness, and the boundless mercy of God became one of the most beloved guides to the inner life across the whole Orthodox world.",
 life: [
 "Isaac was born in the seventh century in Beth Qatraye, the region along the western shore of the Persian Gulf, near the modern Qatar. From his youth he embraced the monastic life, devoting himself to the reading of Scripture, to silence, and to unceasing prayer, until his holiness became widely known.",
 "He was consecrated bishop of Nineveh, in the land of the Assyrians, by the Catholicos George. But after only five months he asked to lay down the office and return to the solitude he loved. He withdrew to the wilderness of the mountain of Matout, and afterward to the monastery of Rabban Shabur in the mountains of Khuzistan, where he gave himself wholly to ascetic struggle and the contemplation of God.",
 "In his old age, the tradition relates, he lost his sight from his constant reading and weeping over the Scriptures, and he dictated his teachings to his disciples. He reposed in great old age and was buried at the monastery of Rabban Shabur. His writings, gathered as the Ascetical Homilies, treat of repentance and compunction, of tears and stillness, of humility, and above all of the mercy of God, which he calls a heart burning for all creation.",
 "Isaac lived and served within the Church of the East, beyond the eastern frontier of the Roman empire, in a body separated from the imperial Church by the controversies of the fifth century. Yet his ascetical writings, free of those disputes and wholly given to the life of prayer, were received with love throughout the Orthodox Church. Translated into Greek at the Lavra of St. Sabas, they passed into Slavonic and into every Orthodox land, and have been treasured by the monks of Athos, by the elders of Optina, and by countless faithful, as among the surest guides to the heart's return to God.",
 "The Greek and Slavic Churches keep his memory on the twenty-eighth of January, with St. Ephraim the Syrian, honouring the two great fathers of the Syriac East together.",
 ],
 works: [
 {
 slug: "mystic-treatises",
 title: "Mystic Treatises",
 subtitle: "Six Treatises on the Behaviour of Excellence: the opening homilies",
 year: "7th c.",
 blurb:
 "The opening homilies of Isaac's great corpus on the inner life: fear of God as the foundation of every virtue, the soul's stillness in the desert, the ladder of the Kingdom hidden within the heart. Verbatim public-domain English from A. J. Wensinck's 1923 translation, with more homilies to follow as the text is sourced.",
 topics: [
 "Asceticism",
 "Stillness",
 "Repentance",
 "Prayer",
 "Humility",
 "The Inner Life",
 ],
 },
 ],
 },
 {
 slug: "mark-of-ephesus",
 byname: "Mark Eugenikos",
 iconUrl: "/saints/icons/mark-of-ephesus.jpg",
 name: "St. Mark of Ephesus",
 epithet: "Metropolitan of Ephesus · Pillar of Orthodoxy",
 born: "1392 (Constantinople)",
 reposed: "June 23, 1444 (Constantinople)",
 feastDays: ["January 19"],
 see: "Ephesus",
 shortBio:
 "The metropolitan who stood alone against the union of Florence, refusing to sign away the Orthodox faith on the Filioque and the other points dividing East and West, and so was honoured by the Church as the Pillar of Orthodoxy.",
 life: [
 "Mark was born in Constantinople in 1392 and baptized Manuel, the son of a deacon of the Great Church. He received the finest education the imperial city could give, studying rhetoric and philosophy, and in time opened his own school. Drawn to the monastic life, he was tonsured with the name Mark and withdrew to a monastery, giving himself to prayer, fasting, and the study of the Fathers.",
 "Ordained priest and known for his learning and holiness, he was raised, against his own wish, to be Metropolitan of Ephesus. When the emperor John VIII and the Patriarch resolved to seek union with the Church of Rome, hoping for aid against the Turks who pressed upon a dying Constantinople, Mark was chosen as one of the chief spokesmen for the Orthodox at the council that gathered in Italy.",
 "At the Council of Ferrara-Florence, in the years 1438 and 1439, Mark contended for the faith of the Fathers against the Latin teaching. He defended the Creed against the addition of the Filioque, the clause that the Holy Spirit proceeds from the Father and the Son, which the East had never confessed; and he opposed the Latin doctrine of purgatory, the use of unleavened bread in the Eucharist, and the claims of the papacy over the whole Church.",
 "When the decree of union was drawn up, every other Orthodox bishop present subscribed it, some from conviction, many from weariness, fear, or the emperor's pressure. Mark alone refused his signature. On hearing that Mark had not signed, the pope is said to have declared, We have accomplished nothing. Returning home, Mark became the rallying point of all who rejected the union; he would not concelebrate with those who had signed, and the faithful of the City looked to him as the guardian of Orthodoxy.",
 "Worn by his labours and by exile, Mark reposed on the twenty-third of June, 1444, at the age of fifty-two, charging his disciple George Scholarios, afterward Patriarch Gennadius, to defend the faith in his stead. Within a few years the union collapsed utterly, and the Church glorified Mark of Ephesus as a saint and confessor, the Pillar and Defender of Orthodoxy, keeping his memory on the nineteenth of January.",
 ],
 works: [],
 },
 {
 slug: "photius-the-great",
 iconUrl: "/saints/icons/photius-the-great.v2.jpg",
 byname: "The Great",
 name: "St. Photius the Great",
 epithet: "Patriarch of Constantinople · Pillar of Orthodoxy · Defender of the Procession of the Spirit",
 born: "c. 810 (Constantinople)",
 reposed: "February 6, 893 (Armenia)",
 feastDays: ["February 6"],
 see: "Constantinople",
 shortBio:
 "The most learned man of his age and twice Patriarch of Constantinople, who answered the Frankish addition of the Filioque to the Creed with the first full Eastern treatise on the procession of the Holy Spirit, presided over the great reconciling council of 879-880, and sent the mission of Cyril and Methodius to the Slavs. The Church honours him as one of the three Pillars of Orthodoxy, with St. Gregory Palamas and St. Mark of Ephesus.",
 life: [
 "Photius was born in Constantinople around the year 810, into a noble and devout family that suffered for the holy icons during the second iconoclast persecution; his great-uncle was St. Tarasius, the Patriarch who had presided over the Seventh Ecumenical Council. He received and then surpassed the finest education the empire could give, mastering grammar, rhetoric, philosophy, theology, medicine, and the natural sciences, and was reckoned by his own and later ages the most learned man of the Byzantine world. He taught publicly in Constantinople, numbering among his hearers Constantine, the future St. Cyril, apostle of the Slavs, and rose to be chief secretary of state and a senator.",
 "In 858 the Emperor's government deposed the Patriarch Ignatius, and Photius, still a layman, was raised through the clerical orders in a few days and enthroned as Patriarch of Constantinople. The disputed manner of his elevation, and the rival claims of the partisans of Ignatius, set off a long contest with Rome. Pope Nicholas I, intervening in the affair and pressing the claims of the Roman see over the East, declared against Photius; Photius in turn, in 867, denounced as an innovation the Frankish insertion of the Filioque, the clause that the Holy Spirit proceeds from the Father and the Son, which the missionaries in Bulgaria had begun to teach.",
 "Set aside for a time when Ignatius was restored, and reconciled with him before Ignatius's death, Photius was recognised again as Patriarch, and in 879-880 a great council of some three hundred and eighty bishops met in Constantinople, with the legates of Pope John VIII consenting, and restored full communion between the Churches, condemned any addition to the Creed, and vindicated Photius. Many in the Orthodox East have counted this as the Eighth Ecumenical Council, the last at which East and West confessed the Creed together without the Frankish addition.",
 "Against that addition Photius wrote the Mystagogy of the Holy Spirit, the first systematic Eastern answer to the Filioque, arguing from Scripture and the Fathers that the Spirit proceeds from the Father alone, as the Lord Himself had taught. His vast learning he set down in the Bibliotheca, or Myriobiblon, a review of some two hundred and eighty volumes of ancient pagan and Christian literature he and his circle had read, which preserves for us the substance of many works since lost. He gathered his replies on Scripture and doctrine in the Amphilochia, a long series of questions answered for his friend Amphilochius of Cyzicus; he compiled a Lexicon of difficult words for students of the older Greek; and he left a great body of Homilies, among them the two famous sermons preached when the fleet of the Rus' first threatened the City in 860, and many Letters of pastoral and theological weight.",
 "He was a missionary patriarch. Under him the Bulgarians were brought into the Church, and he sent the brothers Constantine, his own pupil, and Methodius to evangelise the Slavs of Moravia in their own tongue, the beginning of the Christian enlightenment of the whole Slavic world. He reposed in exile at a monastery in Armenia on the sixth of February, 893, and was in time glorified by the Church. The Orthodox keep his memory on the sixth of February and honour him, with Gregory Palamas and Mark of Ephesus, as one of the three great Pillars of Orthodoxy who in three different ages defended the faith against the innovations of the West.",
 ],
 quotes: [
 {
 text: "Regarding the fulfilment of your request as a sacred obligation, we engaged a secretary, and set down all the summaries we could recollect.",
 source: "The Bibliotheca, prefatory letter to his brother Tarasius (tr. J. H. Freese, 1920, PD)",
 href: "/saints/photius-the-great/the-bibliotheca",
 cite: { kind: "work", saint: "photius-the-great", work: "the-bibliotheca", section: 1, paragraph: 1 },
 },
 ],
 // The Bibliotheca is shipped in the public-domain English of J. H. Freese
 // (SPCK, 1920). Photius's other chief writings (the Mystagogy of the Holy
 // Spirit, the Amphilochia, the Lexicon, and the Homilies and Letters) are
 // pending: their only English translations are modern and under copyright,
 // so they are described in the life above and await a confirmed
 // public-domain source before any verbatim text is ingested.
 works: [
 {
 slug: "the-bibliotheca",
 title: "The Bibliotheca",
 subtitle: "His review of the books he had read, with the prefatory letter to his brother Tarasius",
 year: "9th c. (tr. Freese, 1920)",
 blurb:
 "Photius's reading journal: short notices of the hundreds of pagan and Christian volumes his circle had read, dictated from memory for his brother Tarasius. It is the single richest witness to what the ninth-century East had read, and the only trace of many ancient books now lost. This selection gives his prefatory letter and representative codices (on the writings of Dionysius the Areopagite, the Acts of the Ecumenical Councils, Gregory of Nyssa, and Origen) in the public-domain English of J. H. Freese (1920).",
 topics: [
 "Bibliotheca",
 "Patristics",
 "Ecumenical Councils",
 "Scholarship",
 "Lost Works",
 "Constantinople",
 ],
 },
 ],
 },
 {
 slug: "cyril-and-methodius",
 iconUrl: "/saints/icons/cyril-and-methodius.v2.jpg",
 name: "Saints Cyril and Methodius",
 pronoun: "their",
 byname: "Equals-to-the-Apostles",
 epithet: "Equals-to-the-Apostles · Enlighteners of the Slavs · Teachers of the Slavonic Letters",
 born: "c. 815 (Methodius) and c. 827 (Cyril), Thessaloniki",
 reposed: "February 14, 869 (Cyril, Rome) and April 6, 885 (Methodius, Moravia)",
 feastDays: ["May 11", "February 14", "April 6"],
 see: "Sirmium (St. Methodius)",
 shortBio:
 "The two brothers from Thessaloniki who carried the Gospel to the Slavs in their own tongue. To do it they devised the first Slavic alphabet and rendered the Scriptures and the services of the Church into Slavonic, becoming the fathers of an entire Christian civilisation and the patrons of all the Slavic peoples.",
 life: [
 "Constantine, who took the name Cyril at the end of his life, and his elder brother Methodius were born in Thessaloniki, the sons of a senior officer of the city, around the years 827 and 815. Thessaloniki was ringed by Slavic settlements, and the brothers grew up knowing the Slavic speech of the region as well as their native Greek. Methodius first followed his father into the imperial service and governed a Slavic province, then withdrew to the monastic life on Mount Olympus in Bithynia. Constantine, called 'the Philosopher' for his learning, studied at Constantinople under the future Patriarch Photius and others, was ordained, and taught philosophy in the capital; he was sent on imperial embassies to the Arabs and, with his brother, to the Khazars, disputing in defence of the Faith.",
 "About the year 862 Prince Rastislav of Great Moravia asked the Emperor and the Patriarch Photius for teachers who could instruct his people in the Christian faith in their own language. The brothers were chosen. Before they set out, Constantine devised an alphabet fitted to the sounds of the Slavic tongue, the Glagolitic letters, and with it began to put the word of God into Slavonic. As a preface to the Gospel he composed the Proglas, a poem in Slavonic verse in praise of the letters and of the Scriptures in the people's own speech, the first original poem of Slavic literature.",
 "In Moravia the brothers translated and taught. They rendered into Old Church Slavonic the Gospel and the New Testament, the Psalter, and the liturgical books needed for the services, so that the Slavs could hear the Liturgy and the Hours in a tongue they understood. With these they gave the young Church its law as well as its worship: the Zakon Sudnyj Ljudem, the Court Law for the People, the earliest Slavic legal code, and a Slavonic Nomocanon, the canons of the Church arranged for the governance of the new Christian nation. After Cyril's death Methodius carried on the labour, completing the translation of nearly the whole of the Old Testament.",
 "Summoned to Rome to answer those who held that God might be worshipped only in Hebrew, Greek, and Latin, the brothers defended the right of every people to praise God in its own tongue, and Pope Adrian II blessed the Slavonic books. At Rome Constantine fell ill, took the monastic habit with the name Cyril, and reposed on the fourteenth of February, 869, charging Methodius to finish their work. Methodius was consecrated archbishop for the Slavs and laboured on amid bitter opposition from the Frankish clergy, who imprisoned him for a time; he reposed in Moravia on the sixth of April, 885. Their disciples, driven out after Methodius's death, carried the Slavonic letters south to Bulgaria and Ohrid, where the alphabet now called Cyrillic took its mature form and spread to the Serbs, the Bulgarians, and at last the Russians.",
 "The Church honours Cyril and Methodius as Equals-to-the-Apostles and Enlighteners of the Slavs, keeping their joint memory on the eleventh of May, with Cyril remembered also on the fourteenth of February and Methodius on the sixth of April. From their work descends the whole tradition of Slavic Orthodox Christianity and letters.",
 ],
 // Work files are pending. The brothers' legacy (the Glagolitic alphabet,
 // the Proglas, the Old Church Slavonic translations of the New Testament,
 // Psalter, liturgical books and Old Testament, the Zakon Sudnyj Ljudem
 // legal code, and the Slavonic Nomocanon) is described in the life above.
 // A confirmed public-domain English source for any of these texts must be
 // secured before verbatim content is ingested into
 // data/saints/cyril-and-methodius/; the works index is left empty until then.
 works: [],
 },
 {
 slug: "nikon-metanoeite",
 byname: "Metanoeite (Repent)",
 iconUrl: "/saints/icons/nikon-metanoeite.v2.jpg",
 name: "St. Nikon the Metanoeite",
 epithet: "Preacher of Repentance · Enlightener of Crete and Sparta",
 born: "c. 930 (Pontus)",
 reposed: "c. 998 (Lacedaemon)",
 feastDays: ["November 26"],
 shortBio:
 "The tenth-century wandering preacher whose single cry, Metanoeite, Repent, called whole regions back to Christ, from the mountains of Pontus to newly delivered Crete and the cities of the Peloponnese.",
 life: [
 "Nikon was born about the year 930 in Pontus, in the region of Polemonion on the southern shore of the Black Sea, the son of a wealthy landowner. While still young he fled his father's house and his inheritance, longing for God alone, and entered the monastery of Chrysopetro, the Golden Rock, on the border of Pontus and Paphlagonia, where he was tonsured and trained in the ascetic life.",
 "After twelve years his abbot sent him out to preach repentance to the world. He went through the towns and villages of Asia Minor crying the one word that became his name, Metanoeite, Repent, and at that word multitudes turned from their sins. He passed through Paphlagonia, Pontus, and Armenia, calling all to amendment of life and to the mercy of God.",
 "When the general Nikephoros Phokas recovered Crete from the Arabs in the year 961, after long generations of Saracen rule, Nikon crossed to the island and preached there for some seven years, baptizing, instructing, and restoring the Christian faith to a people who had nearly lost it. From Crete he went on to the Peloponnese, to Euboea and the islands, and at last to Lacedaemon, the old Sparta, where he settled.",
 "At Lacedaemon he built a church of the Saviour's Transfiguration and gathered disciples about him. The tradition records many wonders worked through him, healings of the sick and the deliverance of the city from a deadly plague when the people heeded his call to repentance. He guided the city as a father, rebuking the powerful and comforting the lowly, until his repose around the year 998.",
 "His Life was written by Gregory, abbot of the monastery Nikon founded at Sparta, and from it the Church has kept his memory. He is honoured as Nikon the Metanoeite, the Preacher of Repentance, on the twenty-sixth of November.",
 ],
 works: [],
 },
 {
 slug: "leo-the-great",
 byname: "The Great",
 iconUrl: "/saints/icons/leo-the-great.v2.jpg",
 name: "St. Leo the Great",
 epithet: "Pope of Rome · Father of Chalcedon · Author of the Tome",
 born: "c. 400 (Tuscany)",
 reposed: "November 10, 461 (Rome)",
 feastDays: ["February 18"],
 see: "Rome",
 shortBio:
 "Pope of Rome whose dogmatic letter to Flavian of Constantinople, the Tome, was received by the Fourth Ecumenical Council at Chalcedon in 451 as the standard of the faith, the bishops crying out that Peter had spoken through Leo. He defended the city of Rome from Attila the Hun and is one of only two Popes the Church has named the Great.",
 life: [
 "Leo was born around the year 400, of a Tuscan family, and rose through the Roman clergy as a deacon of weight and learning under Popes Celestine and Sixtus III. While he was away in Gaul on an imperial commission, the clergy and people of Rome elected him bishop of the city, and he was consecrated in September of 440.",
 "His pontificate fell in the years when the Church was tearing itself apart over the person of Christ. The archimandrite Eutyches of Constantinople taught that after the union the Lord had but one nature, the human swallowed up by the divine. When Eutyches was condemned and then restored by the violent synod that met at Ephesus in 449, the synod the Church has ever after called the Robber Council, Flavian of Constantinople appealed to Rome.",
 "Leo answered with his Letter to Flavian, the Tome, setting out in measured Latin the confession of one Christ in two natures, each nature keeping its own proper character and acting in communion with the other. Two years later, at the Council of Chalcedon in 451, the Tome was read to the assembled Fathers, and the acts record that they cried out, This is the faith of the Fathers, Peter has spoken thus through Leo. His letter became, with the council's own Definition, the dogmatic charter of the Fourth Ecumenical Council.",
 "He was as much a shepherd of the city as a teacher of the Church. In 452, when Attila and the Huns marched on Rome, Leo went out to meet him and persuaded him to turn back. Three years later, when the Vandals under Gaiseric entered the city, Leo could not prevent the sack but won from them the lives of the people and the churches. His sermons, preached through the cycle of the Christian year, remain among the clearest voices of the early Latin Church.",
 "He governed the Roman Church for twenty-one years and reposed on the tenth of November, 461. The Church keeps his memory on the eighteenth of February. He is one of only two bishops of Rome on whom both East and West have set the title of the Great.",
 ],
 quotes: [
 {
 text: "For each form does what is proper to it with the co-operation of the other; that is the Word performing what appertains to the Word, and the flesh carrying out what appertains to the flesh.",
 source: "From the Tome, his Letter XXVIII to Flavian, read and acclaimed at the Council of Chalcedon, 451",
 cite: { kind: "work", saint: "leo-the-great", work: "the-tome-of-leo", section: 5, paragraph: 0 },
 },
 ],
 works: [
 {
 slug: "the-tome-of-leo",
 title: "The Tome of Leo",
 subtitle: "The Letter to Flavian received at Chalcedon, 449",
 year: "449",
 blurb:
 "Leo's dogmatic letter to Flavian of Constantinople, setting out the confession of one Christ in two natures. Read aloud at the Fourth Ecumenical Council, where the Fathers acclaimed it as the voice of Peter. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Incarnation", "Chalcedon", "Christology", "Two Natures"],
 },
 {
 slug: "sermons-on-the-nativity",
 title: "Sermons on the Nativity",
 subtitle: "Seven sermons on the Feast of the Nativity",
 year: "440 to 461",
 blurb:
 "Seven of the sermons Leo preached at Rome on the feast of the Lord's birth: the joy of the day, the Word made flesh without ceasing to be what He was, and the Christian called to acknowledge his dignity. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Nativity", "Incarnation", "Christology", "Feasts"],
 },
 ],
 },
 {
 slug: "celestine-of-rome",
 iconUrl: "/saints/icons/celestine-of-rome.v2.jpg",
 name: "St. Celestine of Rome",
 epithet: "Pope of Rome · Father of Ephesus · Judge against Nestorius",
 born: "c. 370 (Campania)",
 reposed: "July 27, 432 (Rome)",
 feastDays: ["April 8"],
 see: "Rome",
 shortBio:
 "Pope of Rome who, hearing of the teaching of Nestorius of Constantinople, gathered a Roman synod that condemned it and entrusted to Cyril of Alexandria the execution of its sentence. His legates carried the judgment of the West to the Third Ecumenical Council at Ephesus in 431.",
 life: [
 "Celestine was a Roman, raised to the see of the city in 422. His pontificate fell in the decade when the controversy over the Mother of God came to its head. Nestorius, made archbishop of Constantinople in 428, began to preach against the title Theotokos, Mother of God, holding that Mary had borne only the man in whom the Word dwelt.",
 "Cyril of Alexandria wrote to Rome laying the matter before Celestine. In the year 430 Celestine gathered a synod of the Roman Church, examined the teaching of Nestorius, and condemned it, charging Cyril to carry the sentence into effect and to require of Nestorius a recantation within ten days.",
 "When the Emperor Theodosius summoned the Third Ecumenical Council to Ephesus in 431, Celestine sent three legates to represent the Roman Church, with instructions to act in concord with Cyril and to guard the authority of the apostolic see. The council deposed Nestorius and confirmed the title Theotokos as the faith of the Church.",
 "Celestine also sent the bishop Palladius and, by tradition, gave his blessing to the mission of Patrick to Ireland, and acted against the Pelagian teaching in the West. He reposed on the twenty-seventh of July, 432, not long after the council whose judgment he had set in motion.",
 "The Church keeps his memory on the eighth of April. He is honoured among the Fathers of Ephesus as the bishop of the West whose synod first pronounced the sentence that the council confirmed.",
 ],
 works: [
 {
 slug: "letter-to-the-synod-of-ephesus",
 title: "Letter to the Synod of Ephesus",
 subtitle: "Read to the Third Ecumenical Council, 431",
 year: "431",
 blurb:
 "The pope's letter carried by his legates to the Third Ecumenical Council and read in its second session, where the bishops cried, One faith of the Synod, one faith of the world. It asks the Fathers to keep the faith received from the Apostles at the very place where St Paul charged the elders of Ephesus. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Councils", "Apostolic Tradition", "Unity of Faith"],
 },
 ],
 },
 {
 slug: "memnon-of-ephesus",
 // Commons' unmarked copy of the Dionysiou fresco (1.9, build 90 note 3; lib/saints/iconRights.ts).
 iconUrl: "/saints/icons/memnon-of-ephesus.v3.jpg",
 name: "St. Memnon of Ephesus",
 epithet: "Archbishop of Ephesus · Host and Father of the Third Council",
 born: "Fourth century",
 reposed: "c. 440 (Ephesus)",
 feastDays: ["December 16"],
 see: "Ephesus",
 shortBio:
 "Archbishop of Ephesus who opened his city and his cathedral to the Third Ecumenical Council in 431, and who stood with Cyril of Alexandria against Nestorius. The council met in the great church of the Theotokos in his see, and he bore the brunt of the counter-synod of John of Antioch, which deposed both him and Cyril before the wider council restored them.",
 life: [
 "Memnon was archbishop of Ephesus when the Emperor Theodosius chose that city for the Third Ecumenical Council in the year 431. The choice was fitting, for Ephesus was the city of the Apostle John and, by the tradition of the Church, the place where the Mother of God had dwelt, and the council was to defend her title, Theotokos.",
 "When Cyril of Alexandria and the assembled bishops opened the council in the great church of the Theotokos, Memnon stood with them. Nestorius, supported by only a handful of bishops, refused to appear, and the council, with Cyril and Memnon at its head and more than two hundred Fathers consenting, condemned and deposed him.",
 "John of Antioch arrived late with the eastern bishops and, refusing to recognize what had been done, gathered a rival synod that pronounced sentence of deposition against both Cyril and Memnon. For a season the two were held under guard, until the council and the Emperor confirmed the original judgment, lifted the unjust sentence, and restored them to their sees.",
 "Memnon hosted the later sessions of the council in his episcopal palace and saw the faith of the Theotokos vindicated in his own city. He reposed in peace some time before the year 440. Little else is recorded of him beyond his part in the council.",
 "The Church keeps his memory on the sixteenth of December, honouring him among the Fathers of the Third Ecumenical Council as the shepherd whose city sheltered the defence of the Mother of God.",
 ],
 works: [],
 },
 {
 slug: "juvenal-of-jerusalem",
 iconUrl: "/saints/icons/juvenal-of-jerusalem.v2.jpg",
 name: "St. Juvenal of Jerusalem",
 epithet: "Patriarch of Jerusalem · Father of Ephesus and Chalcedon",
 born: "Fourth century",
 reposed: "July 2, 458 (Jerusalem)",
 feastDays: ["July 2"],
 see: "Jerusalem",
 shortBio:
 "Bishop of Jerusalem under whom the holy city was raised to the rank of a patriarchate. He stood among the Fathers of the Third Ecumenical Council at Ephesus and of the Fourth at Chalcedon, where the apostolic dignity of the see of Jerusalem was confirmed. By the tradition of the Church he was present at the falling asleep of the Mother of God recounted to the empress Pulcheria.",
 life: [
 "Juvenal became bishop of Jerusalem around the year 422 and held the see for some thirty-six years, through the whole of the great christological controversy. He laboured to raise the church of the holy city, which held the very places of the Lord's passion and resurrection, to a dignity answering to its sanctity.",
 "He was present at the Third Ecumenical Council at Ephesus in 431, where he stood with Cyril of Alexandria in the defence of the title Theotokos and the condemnation of Nestorius. In the troubled years that followed he wavered for a time toward the party of Dioscorus, but at the Fourth Ecumenical Council at Chalcedon in 451 he returned to the Orthodox confession and subscribed the Definition of the faith.",
 "At Chalcedon the dignity of the see of Jerusalem was confirmed, and the three provinces of Palestine were placed under its care, so that Jerusalem took its place among the patriarchates of the Church. When Juvenal returned home, a party of monks who had rejected the council drove him from the city for a season, until imperial authority restored him to his throne.",
 "By an ancient tradition recorded in the Church, it was to Juvenal that the empress Pulcheria turned for the relics of the Mother of God, and he related to her the account of the Dormition and of the empty tomb, the burial garments alone remaining. He governed his church in peace in his later years and reposed on the second of July, 458.",
 "The Church keeps his memory on the second of July, honouring him among the Fathers of two ecumenical councils and as the shepherd under whom Jerusalem was numbered among the great sees of Christendom.",
 ],
 works: [],
 },
 {
 slug: "anatolius-of-constantinople",
 iconUrl: "/saints/icons/anatolius-of-constantinople.v2.jpg",
 name: "St. Anatolius of Constantinople",
 epithet: "Patriarch of Constantinople · Father of Chalcedon",
 born: "Alexandria",
 reposed: "July 3, 458 (Constantinople)",
 feastDays: ["July 3"],
 see: "Constantinople",
 shortBio:
 "Patriarch of Constantinople who succeeded the martyred Flavian and presided, with the imperial commissioners and the Roman legates, over the sessions of the Fourth Ecumenical Council at Chalcedon in 451. Several of the hymns of the Church are ascribed to his hand.",
 life: [
 "Anatolius was an Alexandrian, a deacon of that church who had served as its representative at Constantinople. He was raised to the see of the imperial city in 449, in the troubled aftermath of the Robber Council, in succession to Flavian, who had been beaten at that synod and died of his injuries.",
 "Though he came to the throne under the shadow of Dioscorus, Anatolius soon showed himself Orthodox. He received the Tome of Leo and required its subscription of the clergy of the capital, and he worked with the new Emperor Marcian and the empress Pulcheria to summon a true council that would undo the violence of Ephesus.",
 "At the Fourth Ecumenical Council at Chalcedon in 451 Anatolius sat among those who guided the sessions, and he set his hand to the Definition of the faith, the confession of one Christ in two natures. The council's celebrated twenty-eighth canon, which ordered the honour of his see, was framed in his time, though Leo of Rome would not consent to it.",
 "He governed the church of Constantinople until his repose on the third of July, 458. The tradition of the Church ascribes to him a number of the hymns sung in the services, and counts him among the early hymnographers of the Byzantine rite.",
 "The Church keeps his memory on the third of July, honouring him among the Fathers of Chalcedon as the shepherd of the imperial city who received the Tome and confirmed the faith of the council.",
 ],
 works: [],
 },
 {
 slug: "marcian-the-emperor",
 byname: "The Right-believing Emperor",
 iconUrl: "/saints/icons/marcian-the-emperor.v2.jpg",
 name: "St. Marcian the Emperor",
 epithet: "Emperor of the Romans · Convener of the Fourth Ecumenical Council",
 born: "c. 392 (Thrace)",
 reposed: "January 27, 457 (Constantinople)",
 feastDays: ["February 17"],
 shortBio:
 "Emperor of the East who, with the empress Pulcheria whom he took to wife, summoned the Fourth Ecumenical Council at Chalcedon in 451 to undo the violence of the Robber Council and to confess the faith of the two natures of Christ. A soldier raised to the purple late in life, remembered with Pulcheria as a defender of Orthodoxy.",
 life: [
 "Marcian was born in Thrace around the year 392, the son of a soldier, and spent the greater part of his life in the ranks of the army, serving with distinction in the eastern wars. He was already an old man when, on the death of Theodosius the Younger in 450, the empress Pulcheria chose him as her consort and raised him to the throne of the East, on the condition, which both honoured, that her vow of virginity be preserved.",
 "He came to the purple at the height of the christological crisis. The Robber Council of Ephesus had two years before acquitted Eutyches and driven out Flavian, and the East was in confusion. Marcian, with Pulcheria, resolved to set the matter right by a true and general council.",
 "In 451 he summoned the Fathers to Chalcedon, across the water from the capital, where more than six hundred bishops gathered. The Emperor and empress attended in person at the session that set forth the Definition of the faith, and the acts record the bishops hailing Marcian as a new Constantine and a new David, a priest as well as a king for the firmness of his confession.",
 "He governed the East for some seven years, kept the peace, husbanded the treasury, and upheld the council to the end of his reign. He reposed on the twenty-seventh of January, 457.",
 "The Church keeps his memory together with Pulcheria on the seventeenth of February, honouring the Emperor who gave the Fourth Ecumenical Council its summons and its peace.",
 ],
 works: [],
 },
 {
 slug: "pulcheria-the-empress",
 byname: "The Virgin Empress",
 iconUrl: "/saints/icons/pulcheria-the-empress.v2.jpg",
 name: "St. Pulcheria the Empress",
 epithet: "Empress of the Romans · Guardian of the Faith of Chalcedon",
 born: "January 19, 399 (Constantinople)",
 reposed: "July 453 (Constantinople)",
 feastDays: ["September 10"],
 shortBio:
 "Empress of the East, elder sister and guardian of Theodosius the Younger, who took a vow of virginity in her youth and governed with wisdom and piety for half a century. With her consort Marcian she summoned the Fourth Ecumenical Council at Chalcedon, and she is honoured as a defender of the faith of the Mother of God and of the two natures of Christ.",
 life: [
 "Pulcheria was born in 399, the eldest daughter of the Emperor Arcadius. While still a girl of fifteen she took into her own hands the care of her younger brother Theodosius, heir to the throne, and the governance of the palace. With her two sisters she dedicated her virginity to God, and turned the imperial court into something near a monastery, ordered by prayer, fasting, and works of mercy.",
 "For decades she was the steadying hand of the Eastern empire. She built churches to the Mother of God in the capital, among them the great shrines that housed the holy robe and girdle of the Theotokos, and she was a firm friend of the Orthodox confession through the rise and fall of Nestorius, whose teaching against the title Theotokos she opposed from the first.",
 "When Theodosius died in 450, the bishops and the army looked to Pulcheria. She chose the soldier Marcian as Emperor and consented to a marriage that preserved her vow, and the two together resolved to heal the Church wounded by the Robber Council of Ephesus.",
 "She lived to see the Fourth Ecumenical Council gathered at Chalcedon in 451, and was present with Marcian when the Definition of the faith was set forth. By the tradition of the Church it was Pulcheria who, seeking the relics of the Mother of God, received from Juvenal of Jerusalem the account of the Dormition and the empty tomb.",
 "She reposed in the summer of 453, leaving her possessions to the poor. The Church keeps her memory on the tenth of September, and together with Marcian on the seventeenth of February, honouring the virgin empress who guarded the faith of the councils.",
 ],
 works: [],
 pronoun: "her",
 },
 {
 slug: "justinian-the-great",
 byname: "The Great",
 iconUrl: "/saints/icons/justinian-the-great.v2.jpg",
 name: "St. Justinian the Great",
 epithet: "Emperor of the Romans · Convener of the Fifth Ecumenical Council · Builder of Hagia Sophia",
 born: "c. 482 (Tauresium, Illyria)",
 reposed: "November 14, 565 (Constantinople)",
 feastDays: ["November 14"],
 shortBio:
 "Emperor of the East who reigned for nearly forty years, codified the Roman law, raised the great church of Hagia Sophia, and summoned the Fifth Ecumenical Council at Constantinople in 553 to confirm the faith of Chalcedon against the Three Chapters. The hymn Only-begotten Son, sung at every Liturgy, is ascribed by tradition to his hand.",
 life: [
 "Justinian was born around the year 482 in Illyria, of peasant stock, and was raised to greatness by his uncle the Emperor Justin, who adopted him and gave him the finest education the capital could offer. He came to the throne in 527 and reigned for thirty-eight years, the longest and most consequential reign of the early Byzantine age.",
 "His works were vast. He had the whole inheritance of Roman law gathered and set in order in the Code and the Digest that bear his name and that became the foundation of the law of Christendom. He rebuilt the church of Holy Wisdom, Hagia Sophia, on a scale never before attempted, and on entering it at its dedication is said to have cried, Solomon, I have surpassed you. With his consort Theodora he ruled an empire that for a time recovered Italy, Africa, and part of Spain.",
 "He held the Christ-loving faith of Chalcedon and laboured all his life to reconcile to it those who had rejected the council. To that end he summoned the Fifth Ecumenical Council at Constantinople in 553, which condemned the Three Chapters, the writings that had given comfort to Nestorianism, and confirmed the council of Chalcedon rightly understood.",
 "He was himself a writer on the faith, issuing edicts and confessions of doctrine, and the Church ascribes to him the hymn Only-begotten Son and Word of God, which from his day has been sung at the Divine Liturgy of every Orthodox church. He governed in piety and reposed on the fourteenth of November, 565.",
 "The Church keeps his memory, with the empress Theodora, on the fourteenth of November, honouring the Emperor who gave the Church the Fifth Ecumenical Council and Christendom its greatest temple.",
 ],
 quotes: [
 {
 text: "O Only-begotten Son and Word of God! Thou who art immortal yet didst deign for our salvation to become incarnate of the Holy Birth-giver of God and ever-virgin Mary; and without change of essence wast made man; who also wast crucified for us, O Christ our God, trampling down Death by death; who art one of the Holy Trinity, and art glorified together with the Father and the Holy Spirit: Save us.",
 source: "The hymn Only-begotten Son, in Hapgood's Service Book (1906)",
 cite: { kind: "text", author: "The Divine Liturgy of St John Chrysostom", work: "the Anthem, Only-begotten Son", place: "pages 121 to 122", edition: "tr. Hapgood, Service Book, 1906" },
 },
 ],
 works: [
 {
 slug: "anathematisms-against-origen",
 title: "The Anathematisms against Origen",
 subtitle: "The close of the emperor's treatise against Origen, 543",
 year: "543",
 blurb:
 "The nine anathematisms with which the emperor closed his treatise against the Origenist monks of Palestine: against souls existing before their bodies, souls in the stars, and a restoration of the demons at the end. The Fifth Ecumenical Council took up the same condemnation ten years later. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Heresies", "Origenism", "The Soul", "The Last Things"],
 },
 ],
 },
 {
 slug: "eutychius-of-constantinople",
 iconUrl: "/saints/icons/eutychius-of-constantinople.v2.jpg",
 name: "St. Eutychius of Constantinople",
 epithet: "Patriarch of Constantinople · President of the Fifth Council · Confessor",
 born: "c. 512 (Phrygia)",
 reposed: "April 6, 582 (Constantinople)",
 feastDays: ["April 6"],
 see: "Constantinople",
 shortBio:
 "Patriarch of Constantinople who presided over the Fifth Ecumenical Council in 553. In his later years he was driven from his see and into twelve years of exile for resisting the Emperor Justinian on a point of doctrine, and was restored to his throne under a later Emperor, dying in peace as a confessor.",
 life: [
 "Eutychius was born around the year 512 in a village of Phrygia and was given young to the monastic life. He came to Constantinople as the representative of the bishop of Amasea, and his learning and holiness so impressed the Emperor Justinian that, on the death of the patriarch Menas, he was chosen for the see of the imperial city in 552.",
 "Within a year of his elevation the Fifth Ecumenical Council gathered at Constantinople, in 553, and Eutychius presided over its sessions. The council, with the Patriarch at its head, condemned the Three Chapters and confirmed the faith of Chalcedon, and its acts go out under his name as president.",
 "In his later years the aged Justinian fell into the opinion that the body of the Lord was incorruptible even before the Resurrection, a teaching the Church judged to undo the truth of the Incarnation. Eutychius refused to consent to it, and for his resistance he was deposed and sent into exile, where he remained for twelve years.",
 "When the throne passed to others, Eutychius was recalled and restored to his see in 577, and he governed the church of Constantinople for five years more. He reposed on the sixth of April, 582, having outlived the controversy that had cost him his throne.",
 "The Church keeps his memory on the sixth of April, honouring the Patriarch who presided over the Fifth Ecumenical Council and bore exile rather than confess an error.",
 ],
 works: [],
 },
 {
 slug: "agatho-of-rome",
 iconUrl: "/saints/icons/agatho-of-rome.jpg",
 name: "St. Agatho of Rome",
 epithet: "Pope of Rome · Father of the Sixth Council · Wonderworker",
 born: "Sicily",
 reposed: "January 10, 681 (Rome)",
 feastDays: ["February 20"],
 see: "Rome",
 shortBio:
 "Pope of Rome whose dogmatic letter to the Emperors, confessing two wills and two operations in the one Christ, was received by the Sixth Ecumenical Council at Constantinople in 681 as the standard of the faith against the Monothelite heresy. A Sicilian of great age and gentleness, remembered as a wonderworker.",
 life: [
 "Agatho was a Sicilian, by tradition a man of Greek speech and monastic formation, who came to the Roman clergy and was raised to the see of the city in 678, already advanced in years. His short pontificate fell at the moment the Church was to settle the last of the great christological questions.",
 "The heresy of the age was Monothelitism, the teaching that in Christ, though there be two natures, there is but one will and one operation. The Emperor Constantine the Fourth, desiring peace and unity, summoned a general council at Constantinople and asked the Roman Church for its confession of the faith.",
 "Agatho gathered a synod of the Western bishops at Rome and sent to the Emperor a letter, in the name of the apostolic see, confessing two natural wills and two natural operations in the one Christ, the human will freely subject to the divine. This letter was read at the Sixth Ecumenical Council in 681 and received by the Fathers as the voice of Peter, and its doctrine was written into the council's Definition of the faith.",
 "Agatho did not live to hear the council's close; he reposed on the tenth of January, 681, while its sessions were still being held. The tradition of the Church remembers him as a man of great gentleness and as a worker of wonders, who healed the sick by the laying on of hands.",
 "The Church keeps his memory on the twentieth of February, honouring the bishop of Rome whose letter gave the Sixth Ecumenical Council its dogmatic charter.",
 ],
 quotes: [
 {
 text: "On this account the inventors of the new dogma have been shewn to have taught things mutually contradictory, because they were not willing to be followers of the Evangelical and Apostolic faith.",
 source: "From his Letter to the Emperors, read and received at the Sixth Ecumenical Council, 681",
 cite: { kind: "work", saint: "agatho-of-rome", work: "the-letter-to-the-emperors", section: 4, paragraph: 0 },
 },
 ],
 works: [
 {
 slug: "the-letter-to-the-emperors",
 title: "The Letter to the Emperors",
 subtitle: "The confession of two wills received at the Sixth Council, 680",
 year: "680",
 blurb:
 "Agatho's dogmatic letter in the name of the Roman Church, confessing two natural wills and two operations in the one Christ. Read at the Sixth Ecumenical Council and received as the standard of the faith against the Monothelites. Verbatim selections from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Christology", "Two Wills", "Sixth Council", "Monothelitism"],
 },
 ],
 },
 {
 slug: "sophronius-of-jerusalem",
 iconUrl: "/saints/icons/sophronius-of-jerusalem.v2.jpg",
 name: "St. Sophronius of Jerusalem",
 epithet: "Patriarch of Jerusalem · Defender against the Monothelites · Hymnographer",
 born: "c. 560 (Damascus)",
 reposed: "March 11, 638 (Jerusalem)",
 feastDays: ["March 11"],
 see: "Jerusalem",
 shortBio:
 "Patriarch of Jerusalem and one of the first and clearest voices against the Monothelite heresy, whose synodical letter prepared the way for the confession of the Sixth Ecumenical Council. A monk and a poet, he wrote the Life of Mary of Egypt and many hymns of the Church, and it fell to him to surrender the holy city to the Arabs in his last years.",
 life: [
 "Sophronius was born around the year 560 at Damascus and was given the name of the Sophist for his learning. He embraced the monastic life and travelled the monasteries of Egypt, Sinai, and Palestine in the company of his teacher and friend John Moschus, who gathered in those journeys the tales of the desert fathers that became the Spiritual Meadow.",
 "He was a monk of deep prayer and a poet of the Church. He wrote the Life of our holy Mother Mary of Egypt, which the Church reads each year in the fast of Great Lent, and many of the hymns and prayers still sung in the services, among them the verses of the Great Blessing of the Waters at Theophany.",
 "Late in his life, in 634, he was made Patriarch of Jerusalem, and at once raised his voice against the new teaching of one will in Christ that was spreading from the capital. His synodical letter, sent on his enthronement, set out the faith of two natural wills and operations with such fullness that it became one of the foundations on which the Sixth Ecumenical Council would build, half a century after his death.",
 "His patriarchate fell in the years of the Arab conquest. When the armies of the Caliph Omar came to Jerusalem, it was Sophronius who, after a long siege, went out to surrender the holy city, securing by treaty the safety of the Christians and their churches. He is said to have wept to see the conqueror standing on the place of the Temple.",
 "He reposed not long after, on the eleventh of March, 638. The Church keeps his memory on that day, honouring the patriarch, hymnographer, and confessor whose defence of the two wills of Christ went before the Sixth Ecumenical Council.",
 ],
 works: [],
 },
 {
 slug: "martin-the-confessor",
 byname: "The Confessor",
 iconUrl: "/saints/icons/martin-the-confessor.v3.jpg",
 name: "St. Martin the Confessor",
 epithet: "Pope of Rome · Confessor · Martyr of the Two Wills",
 born: "Todi, Umbria",
 reposed: "September 16, 655 (Cherson)",
 feastDays: ["April 14"],
 see: "Rome",
 shortBio:
 "Pope of Rome who gathered the Lateran Synod of 649 to condemn the Monothelite heresy, and who for that confession was seized by the imperial power, dragged to Constantinople, tried, beaten, and exiled to the Crimea, where he died of his sufferings. The last bishop of Rome the Church honours as a martyr, a forerunner of the Sixth Ecumenical Council.",
 life: [
 "Martin was born at Todi in Umbria and rose through the Roman clergy, serving for a time as the representative of the apostolic see at Constantinople. He was raised to the see of Rome in 649, in the height of the struggle over the one will in Christ, when the imperial court was pressing on the Church a decree of silence, the Typos, that forbade the question to be discussed at all.",
 "Martin would not be silent. In the year of his consecration he gathered a great synod of the Western bishops at the Lateran, more than a hundred Fathers, which set out the Orthodox confession of two natural wills and two operations in Christ and condemned the authors of the heresy by name. He sent the acts of the synod through the Church, that the faith might be known.",
 "The Emperor Constans answered with force. Martin, old and sick with the gout, was seized in Rome, carried by sea to Constantinople, paraded through the city, tried on a charge of treason, stripped of his vesture, and led in chains before the people. He was condemned to death, and the sentence was commuted to exile in the wastes of the Crimea.",
 "At Cherson he endured hunger, cold, and neglect, and from there he wrote letters of patience and resignation, grieving more for the silence of those who had abandoned him than for his own want. He reposed there of his sufferings on the sixteenth of September, 655.",
 "The Church keeps his memory on the fourteenth of April, honouring the bishop of Rome who would not keep silent, whose Lateran Synod went before the Sixth Ecumenical Council, and who is counted the last of the Popes among the martyrs.",
 ],
 works: [],
 },
 {
 slug: "tarasius-of-constantinople",
 iconUrl: "/saints/icons/tarasius-of-constantinople.v2.jpg",
 name: "St. Tarasius of Constantinople",
 epithet: "Patriarch of Constantinople · President of the Seventh Council",
 born: "c. 730 (Constantinople)",
 reposed: "February 25, 806 (Constantinople)",
 feastDays: ["February 25"],
 see: "Constantinople",
 shortBio:
 "Patriarch of Constantinople, raised from the lay state to the throne of the imperial city, who with the empress Irene summoned and presided over the Seventh Ecumenical Council at Nicaea in 787, which restored the holy icons. A statesman of mildness and a generous almsgiver.",
 life: [
 "Tarasius was born around the year 730 of a noble family of Constantinople and rose in the imperial service to the high office of first secretary to the throne. He was a layman of learning and probity when, on the resignation of the patriarch Paul, the empress Irene and the Church looked to him to fill the see of the imperial city.",
 "He consented only on the condition that a general council be summoned to heal the wound of the iconoclast heresy, which for sixty years had stripped the churches of their holy images and persecuted those who venerated them. He was ordained through the grades of the clergy and enthroned as patriarch in 784.",
 "With Irene he set about the gathering of the Seventh Ecumenical Council. A first attempt at Constantinople in 786 was broken up by iconoclast soldiers; the next year the Fathers met in safety at Nicaea, the city of the First Council, and there, with Tarasius presiding, more than three hundred bishops restored the veneration of the holy icons, distinguishing the honour paid to the image from the worship due to God alone.",
 "He governed the church of Constantinople for more than twenty years, gentle toward the penitent and lavish toward the poor, for whom he kept open table and built houses of mercy. He reposed on the twenty-fifth of February, 806.",
 "The Church keeps his memory on that day, honouring the patriarch who presided over the Seventh Ecumenical Council and gave back to the Church her icons.",
 ],
 works: [
 {
 slug: "words-at-the-seventh-council",
 title: "Words at the Seventh Council",
 subtitle: "From the acts of the Second Council of Nicaea, 787",
 year: "787",
 blurb:
 "The patriarch who presided at Nicaea, in his own words from the council's acts: welcoming back the bishops who repented of iconoclasm, confessing the faith of the holy images, asking whether we shall not weep before an image of the crucified Lord, and answering why our icons need not work miracles. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Holy Icons", "Councils", "Repentance"],
 },
 ],
 },
 {
 slug: "irene-the-empress",
 byname: "The Right-believing Empress",
 iconUrl: "/saints/icons/irene-the-empress.v2.jpg",
 name: "St. Irene the Empress",
 epithet: "Empress of the Romans · Convener of the Seventh Ecumenical Council",
 born: "c. 752 (Athens)",
 reposed: "August 803 (Lesbos)",
 feastDays: ["August 7"],
 shortBio:
 "Empress of the East, an Athenian raised to the throne by marriage, who as regent for her young son summoned the Seventh Ecumenical Council at Nicaea in 787 and restored the veneration of the holy icons after sixty years of iconoclasm. Honoured by the Church for the defence of the images of Christ and his saints.",
 life: [
 "Irene was born around the year 752 at Athens, of a Greek family, and was chosen for her beauty and wit to be the bride of the heir to the Eastern throne. She came to Constantinople in the years when the iconoclast policy was at its height, and she kept her veneration of the holy icons in her heart through a court that condemned them.",
 "On the death of her husband she became regent for her young son Constantine, and with the power of the state in her hands she resolved to restore the icons to the Church. She found in Tarasius, whom she raised to the patriarchate, a like mind, and together they summoned a general council.",
 "The first gathering at Constantinople in 786 was scattered by iconoclast soldiers of the guard. Irene did not relent; she had the disaffected troops removed and called the Fathers again, this time to Nicaea, where in 787 the Seventh Ecumenical Council met and restored the veneration of the holy icons, teaching that the honour given to the image passes to its prototype.",
 "Her later years were darkened by the long and bitter struggle with her son for the throne, and at the last she was deposed and sent into exile on the island of Lesbos, where she reposed in 803, having given her wealth to the poor and the Church.",
 "The Church keeps her memory on the seventh of August, honouring the empress who gave the Seventh Ecumenical Council its summons and gave back to the faithful the icons of Christ and his saints.",
 ],
 works: [
 {
 slug: "letters-for-the-seventh-council",
 title: "Letters for the Seventh Council",
 subtitle: "The imperial Sacra to Pope Adrian and to the Fathers at Nicaea, 785 to 787",
 year: "785 to 787",
 blurb:
 "The two letters, written in her name and her young son's, that brought the Seventh Ecumenical Council about: the summons to Pope Adrian of Rome, and the letter read to the bishops at Nicaea, telling how the dying Patriarch Paul repented and why Tarasius would take the throne only if a council were held. Verbatim from the public-domain English of the Nicene and Post-Nicene Fathers.",
 topics: ["Councils", "Holy Icons", "Unity of Faith"],
 },
 ],
 pronoun: "her",
 },
 {
 slug: "adrian-of-rome",
 // The file this page showed until 2026-11-10 was a young martyr with a cross,
 // not Pope Adrian I (build 90 note 3). Now the woodcut the Nuremberg Chronicle
 // names "Hadrianus primus" (1493; lib/saints/iconRights.ts).
 iconUrl: "/saints/icons/adrian-of-rome.v2.jpg",
 name: "St. Adrian of Rome",
 epithet: "Pope of Rome · Father of the Seventh Council",
 born: "Rome",
 reposed: "December 25, 795 (Rome)",
 feastDays: ["October 11"],
 see: "Rome",
 shortBio:
 "Pope of Rome whose legates and whose dogmatic letters upholding the veneration of the holy icons were read and received at the Seventh Ecumenical Council at Nicaea in 787. He governed the Roman Church for twenty-three years, the longest pontificate of the early medieval West.",
 life: [
 "Adrian was a Roman of noble family, raised to the see of the city in 772, and he held it for twenty-three years, longer than any bishop of Rome before him save the Apostle Peter by tradition. His pontificate fell at the turn of the iconoclast age, when the empress Irene of Constantinople sought to restore the holy icons to the Church.",
 "When Irene and the patriarch Tarasius resolved to summon a general council, they wrote to Rome for its confession and its presence. Adrian answered with letters that set out at length the ancient tradition of the Church in the making and veneration of holy images, drawing on the Scriptures and the Fathers, and he sent two legates to represent the apostolic see.",
 "At the Seventh Ecumenical Council, which met at Nicaea in 787, the letters of Adrian were read to the assembled Fathers and received as the witness of the Roman Church to the veneration of the icons. The council, with the Roman legates among its presidents, restored the holy images and condemned the iconoclast error.",
 "Adrian governed the Western Church through years of great change, building and adorning the churches of Rome and ordering the care of the poor. He reposed on the twenty-fifth of December, 795.",
 "He is honoured among the Fathers of the Seventh Ecumenical Council, whose memory the Church keeps on the Sunday nearest the eleventh of October, as the bishop of Rome whose witness upheld the veneration of the holy icons.",
 ],
 works: [],
 },
  {
    slug: "paisius-velichkovsky",
    byname: "Translator of the Philokalia",
    iconUrl: "/saints/icons/paisius-velichkovsky.v3.jpg",
    name: "St. Paisius Velichkovsky",
    epithet: "Elder of Neamț · Reviver of Hesychasm",
    born: "December 21, 1722 (Poltava)",
    reposed: "November 15, 1794 (Neamț Monastery)",
    feastDays: ["November 15"],
    shortBio:
      "The Ukrainian-born elder who, from the monasteries of Moldavia, revived the inward prayer of the heart and rendered the Philokalia into Slavonic, sending the hesychast tradition out across the whole Orthodox East.",
    life: [
      "He was born in Poltava in 1722 and named Peter at baptism. After early studies at the Kyiv academy, which he found barren of living prayer, he left to seek out the monks of the forests and the Carpathians, taking the name Plato when he was tonsured.",
      "His search for living elders carried him at last to Mount Athos, where he settled as a hermit and gathered around himself a brotherhood drawn by his teaching on the Jesus Prayer. Ordained and given the name Paisius, he led his community first on the Holy Mountain and then, when their numbers outgrew it, to the principalities of Moldavia and Wallachia.",
      "As abbot of the great monastery of Neamț he formed a community of hundreds of monks of many tongues, ordering its life around obedience, the reading of the Fathers, and the unceasing prayer of the heart. He set his most learned monks to the labor of collating Greek manuscripts and correcting the Slavonic texts of the ascetic Fathers.",
      "From that labor came his Slavonic Philokalia (Dobrotolubiye), printed in 1793, which carried the hesychast teaching into Russia and the Slavic lands, where it shaped the elders of Optina and the spiritual revival of the nineteenth century. He reposed at Neamț on November 15, 1794.",
    ],
    works: [],
  },
  {
    slug: "dumitru-staniloae",
    byname: "Editor of the Romanian Philokalia",
    name: "St. Dumitru Stăniloae",
    epithet: "Priest and Theologian · Confessor",
    born: "November 16, 1903 (Vlădeni, Transylvania)",
    reposed: "October 5, 1993 (Bucharest)",
    feastDays: ["October 4"],
    shortBio:
      "The Transylvanian priest counted among the foremost Orthodox theologians of the twentieth century, who translated and annotated the Romanian Philokalia and suffered imprisonment under the communist regime.",
    life: [
      "He was born in 1903 in the Transylvanian village of Vlădeni, the youngest of a large family, and studied theology at Cernăuți and in Athens, Munich, Berlin, and Paris before returning to teach at the theological academy of Sibiu.",
      "Convinced that theology must be drawn from the living springs of the Fathers, he began in 1946 the immense work of translating the Philokalia into Romanian, adding his own extensive notes; the series would grow to twelve volumes carried on across the decades.",
      "In 1958 the communist authorities arrested him, and he spent five years in prison, much of it at Aiud, for his faith and his association with the Burning Bush circle of Bucharest. He returned to teaching after his release, his witness deepened by the suffering.",
      "His many-volumed Orthodox Dogmatic Theology and his studies of prayer and the world as gift made him known far beyond Romania, and he taught and lectured across Europe in his last years. He reposed in Bucharest on October 5, 1993.",
    ],
    works: [],
  },
  {
    slug: "cleopas-of-sihastria",
    byname: "Elder of Sihăstria",
    name: "St. Cleopas of Sihăstria",
    epithet: "Archimandrite · Spiritual Father of Romania",
    born: "April 10, 1912 (Sulița, Botoșani)",
    reposed: "December 2, 1998 (Sihăstria Monastery)",
    feastDays: ["December 2"],
    shortBio:
      "The shepherd-turned-monk whose plain, fervent counsel and command of the Scriptures and Fathers made him the most sought-after spiritual father of twentieth-century Romanian monasticism.",
    life: [
      "He was born Constantine Ilie in 1912 in the county of Botoșani, one of ten children of a pious peasant family. As a young man he kept the sheep of the Sihăstria skete in the forests of Moldavia, reading the lives of the saints in the high pastures.",
      "Tonsured a monk with the name Cleopas, he was chosen while still young to be abbot of Sihăstria, and later helped restore the monastic life of Slatina. His preaching drew such crowds that the suspicion of the new communist state fell on him.",
      "Three times he withdrew into the mountains, living for years as a hermit in the forests of the Carpathians under the pressure of the authorities, before returning at last to Sihăstria, where pilgrims came to him without ceasing.",
      "For decades he received the streams of people who sought his word, answering with a wealth of Scripture, patristic teaching, and homely parable, and his recorded conversations and sermons were gathered and widely read. He reposed at Sihăstria on December 2, 1998.",
    ],
    works: [],
  },
  {
    slug: "sofian-of-antim",
    byname: "The Iconographer",
    name: "St. Sofian of Antim",
    epithet: "Archimandrite of Antim Monastery · Iconographer and Confessor",
    born: "October 7, 1912 (Cuconeștii Vechi, Bessarabia)",
    reposed: "September 14, 2002 (Bucharest)",
    feastDays: ["September 16"],
    shortBio:
      "The abbot and master iconographer of the Antim Monastery in Bucharest, a gentle confessor who endured years in the communist prisons and adorned the churches of Romania and beyond with his frescoes.",
    life: [
      "He was born Serghie Boghiu in 1912 in a village of Bessarabia, and entered the monastery of Dobrușa as a youth, where his gift for drawing was noticed and turned to the painting of icons. He took the name Sofian at his tonsure.",
      "He studied at the Academy of Fine Arts and the Faculty of Theology in Bucharest, joining the brotherhood of the Antim Monastery and the Burning Bush circle of spiritual renewal that gathered there in the years after the war.",
      "In 1958 he was arrested with other members of the Burning Bush and imprisoned by the communist regime; he bore the years of confinement without bitterness and was remembered by fellow prisoners for his peace.",
      "After his release he led the Antim Monastery as abbot, restoring and painting churches across Romania, Lebanon, and Western Europe, and serving as a beloved confessor to countless faithful and clergy. He reposed in Bucharest on September 14, 2002.",
    ],
    works: [],
  },
  {
    slug: "arsenius-of-prislop",
    byname: "Spiritual Father of the Romanians",
    name: "St. Arsenius of Prislop",
    epithet: "Hieromonk of Prislop · Confessor",
    born: "September 29, 1910 (Vața de Sus, Transylvania)",
    reposed: "November 28, 1989 (Sinaia)",
    feastDays: ["November 28"],
    shortBio:
      "The Transylvanian hieromonk, iconographer, and preacher whose ministry at the monastery of Prislop drew vast crowds, and who suffered repeated imprisonment and surveillance under the communist regime.",
    life: [
      "He was born Zian Boca in 1910 in a village of the Transylvanian highlands, and studied theology at Sibiu and fine arts in Bucharest before traveling to Mount Athos. Returning home, he was tonsured a monk with the name Arsenie and ordained.",
      "At the monastery of Prislop, which he labored to restore, his preaching and confession drew immense throngs of the faithful from across the region, and his painting and iconography filled its church.",
      "The communist authorities, alarmed by his influence, arrested him repeatedly from the late 1940s onward; he passed through the prisons and forced-labor camps, including the canal works, and was kept under constant surveillance and forbidden to serve.",
      "Forbidden the priesthood, he spent his last decades painting at the church of Drăgănescu near Bucharest and counseling the many who still sought him out. He reposed at Sinaia on November 28, 1989, and his grave at Prislop became a place of unceasing pilgrimage.",
    ],
    works: [],
  },
  // ── Serbian saints ─────────────────────────────────────────────────────────
  // Biographies are editorial summaries of widely-attested hagiographic facts,
  // like the rest of the registry. No `works` or `quotes` are shipped: the
  // medieval Serbian fathers have no confirmed public-domain English
  // translation, and the writings of Ss. Nikolaj and Justin are 20th-century
  // and firmly under copyright. The texts are described in each life and await
  // a confirmed public-domain source before any verbatim text is ingested.
  {
    slug: "simeon-the-myrrh-streaming",
    iconUrl: waits("/saints/icons/simeon-the-myrrh-streaming.v2.jpg", "/saints/icons/simeon-the-myrrh-streaming.jpg"),
    byname: "the Myrrh-streaming",
    name: "St. Simeon the Myrrh-streaming",
    epithet: "Grand Prince of Serbia · Founder of the Nemanjić Dynasty",
    born: "c. 1113 (Ribnica, near modern Podgorica)",
    reposed: "February 13, 1199 (Hilandar, Mount Athos)",
    feastDays: ["February 13"],
    shortBio:
      "The Grand Prince Stefan Nemanja, who gathered the Serbian lands into one realm and founded the Nemanjić dynasty, then laid down his crown to become a monk and died on the Holy Mountain: the father, in the flesh and in the spirit, of St. Sava.",
    life: [
      "He was born around 1113 as Stefan Nemanja, in the lands of Zeta near the river Ribnica, and rose to become Grand Prince of the Serbs. Through long struggle he united the divided Serbian principalities into a single state and secured its independence, founding the Nemanjić dynasty that would rule Serbia through its golden age.",
      "A builder of churches and monasteries, he raised among others the great monastery of Studenica, with its white-marble church of the Mother of God, which became the spiritual heart of the young Serbian Church. He labored to root out the dualist Bogomil heresy from his lands and to establish his people firmly in the Orthodox faith.",
      "His youngest son Rastko had fled in secret to Mount Athos and there become the monk Sava. In 1196, after more than thirty years of rule, Nemanja summoned a council, abdicated his throne in favor of his son Stefan, and was tonsured a monk at Studenica with the name Simeon, his wife Anna becoming the nun Anastasia.",
      "Not long after, the aged Simeon left Serbia to join his son Sava on the Holy Mountain. Together, father and son obtained the ruined monastery of Hilandar and rebuilt it as a house for Serbian monks, which it remains to this day. There Simeon ended his life in ascetic labor, reposing on the thirteenth of February, 1199.",
      "From his relics there flowed a fragrant myrrh, and for this the Church names him the Myrrh-streaming. His son Sava later carried his body home to Studenica, and his veneration spread through all the Serbian lands. He is honored as the holy forefather of the Serbian people and the first of the line of holy kings and bishops that sprang from his house.",
    ],
    works: [],
  },
  {
    slug: "sava-of-serbia",
    iconUrl: waits("/saints/icons/sava-of-serbia.v3.jpg", "/saints/icons/sava-of-serbia.v2.jpg"),
    byname: "Enlightener of Serbia",
    name: "St. Sava of Serbia",
    epithet: "First Archbishop of Serbia · Enlightener of the Serbs",
    born: "c. 1174 (Rastko Nemanjić)",
    reposed: "January 14, 1236 (Tarnovo, Bulgaria)",
    feastDays: ["January 14"],
    see: "Serbia (Žiča)",
    shortBio:
      "The youngest son of the Grand Prince Stefan Nemanja, who forsook a royal future for the monastic life on Mount Athos and became the first Archbishop of an autocephalous Serbian Church: the father of Serbian letters, law, and Christian nationhood.",
    life: [
      "He was born around 1174 as Rastko, the youngest son of the Grand Prince Stefan Nemanja. Given a province to govern while still a youth, he longed instead for God; and at about the age of seventeen he fled in secret to Mount Athos, where he was tonsured a monk with the name Sava and gave himself wholly to prayer and obedience.",
      "His father followed him to the Holy Mountain, becoming the monk Simeon, and together they restored the abandoned monastery of Hilandar as a spiritual home for the Serbian people. There Sava composed its rule and grew into a teacher of monks, until the affairs of his homeland drew him back. He brought the relics of his father Simeon to Serbia to reconcile his quarreling brothers, and the wonders that attended them quieted the strife.",
      "Seeing that his people needed a Church of their own, Sava traveled in 1219 to Nicaea, where the Emperor and the Ecumenical Patriarch Manuel I then resided in exile. From them he obtained the autocephaly, the self-governing freedom, of the Serbian Church, and was himself consecrated its first Archbishop. Returning home, he organized bishoprics across the land, ordained clergy, founded schools, and translated the books of the Church into the language of his people.",
      "He gave the Serbs not only a hierarchy but a Christian civilization: he compiled the Nomocanon, the first body of Serbian law uniting the canons of the Church with the statutes of the state; he wrote the Life of his father St. Simeon and the typika for Hilandar and his hermitage at Karyes; and he is honored as the founder of Serbian literature, medicine, and education. Twice he made the long pilgrimage to the holy places of the East.",
      "Returning from his second pilgrimage to the Holy Land, he fell ill at Tarnovo in Bulgaria and reposed there on the fourteenth of January, 1236. His relics were carried home to the monastery of Mileševa, where they became a fountain of healing and a sign of Serbian identity, until in 1594 the Ottoman Sinan Pasha, to break the people's spirit, burned them upon the hill of Vračar in Belgrade, where the great church dedicated to St. Sava now stands. He is loved by the Serbs above all their saints, as the enlightener and father of their nation.",
    ],
    works: [],
  },
  {
    slug: "lazar-of-serbia",
    iconUrl: "/saints/icons/lazar-of-serbia.v2.jpg",
    byname: "the Great Martyr",
    name: "St. Lazar of Serbia",
    epithet: "Prince of the Serbs · Holy Great-Martyr of Kosovo",
    born: "c. 1329 (Prilepac)",
    reposed: "June 15, 1389 (the Battle of Kosovo)",
    feastDays: ["June 15"],
    shortBio:
      "The Prince who gathered the Serbian lands after the fall of the Nemanjić kings and led the Christian host against the Ottomans at Kosovo, choosing, in the words of the tradition, the Kingdom of Heaven over an earthly crown, and dying there as a holy martyr.",
    life: [
      "He was born around 1329 at Prilepac, of a noble family in the service of the Serbian kings. After the death of the last Nemanjić ruler and the breaking apart of the empire of Stefan Dušan, Lazar rose to gather the Serbian lands of the Morava valley under his rule, governing as Prince and laboring to restore the unity of his people and the order of the Church.",
      "A pious ruler, he built and endowed monasteries (among them Ravanica, which he raised as his own foundation) and worked to heal the breach that had opened between the Serbian Church and the Patriarchate of Constantinople, securing the lifting of the schism and the recognition of the Serbian Patriarchate.",
      "As the power of the Ottoman Turks pressed ever deeper into the Balkans, Lazar gathered a coalition of Serbian and allied lords to meet them. On the field of Kosovo, on the fifteenth of June, the feast of Vidovdan, in the year 1389, the two armies clashed in a battle of terrible cost. Both Prince Lazar and the Ottoman Sultan Murad were slain that day.",
      "The Serbian tradition remembers Lazar's choice on the eve of the battle as a covenant: offered, in the words of the epic, the kingdom of earth or the Kingdom of Heaven, he chose the heavenly and eternal, and so consecrated his people's suffering under the long Ottoman yoke as a martyrdom borne for Christ. Taken after the battle, he was beheaded.",
      "His body was laid to rest, and his relics, kept at Ravanica and venerated through the centuries of bondage, became a sign of hope and resurrection for the Serbian people. The Church honors him as the Holy Great-Martyr Lazar, and his memory on Vidovdan stands at the very heart of the Serbian Christian conscience.",
    ],
    works: [],
  },
  {
    slug: "basil-of-ostrog",
    iconUrl: "/saints/icons/basil-of-ostrog.v2.jpg",
    byname: "the Wonderworker of Ostrog",
    name: "St. Basil of Ostrog",
    epithet: "Metropolitan of Zahumlje and the Coastlands · Wonderworker",
    born: "1610 (Mrkonjić, Popovo Polje, Herzegovina)",
    reposed: "1671 (Ostrog Monastery, Montenegro)",
    feastDays: ["April 29"],
    see: "Zahumlje and the Coastlands",
    shortBio:
      "The seventeenth-century Herzegovinian shepherd who became Metropolitan of Zahumlje and withdrew to the cliffs of Ostrog, where his incorrupt relics rest to this day: one of the most beloved wonderworkers of the Balkans, venerated by Christians and non-Christians alike.",
    life: [
      "He was born in 1610 as Stojan, in the village of Mrkonjić in the Popovo Polje of Herzegovina, to a poor and devout family. Drawn from childhood to the things of God, he entered the monastery of the Dormition at Tvrdoš near Trebinje, where he was tonsured a monk with the name Basil and was in time ordained.",
      "His holiness and zeal led to his consecration as Metropolitan of Zahumlje and the Coastlands. He labored without rest among a flock crushed between the Ottoman power and the pressure of the Latins, strengthening the people in the Orthodox faith, ransoming captives, building and repairing churches, and enduring slander and danger for the sake of his calling.",
      "Persecution at last forced him to leave the lowlands, and he withdrew to the high cliffs above the valley of Bjelopavlići, in what is now Montenegro. There, in a cave-church carved into the sheer rock, he gathered a small brotherhood and established the monastery of Ostrog, giving himself in his final years to fasting, prayer, and ceaseless ascetic struggle.",
      "He reposed at Ostrog in the year 1671. Some years later, the tradition relates, he appeared in a vision, and his body was found incorrupt and fragrant; it was placed in the upper cave-church, where it remains.",
      "From that day the relics of St. Basil have been a fountain of healings and wonders without number, and the monastery of Ostrog has become one of the greatest places of pilgrimage in the Orthodox world, sought not by the Orthodox alone, but by Catholics and Muslims also, who come to the holy cliff to ask the prayers of the Wonderworker of Ostrog.",
    ],
    works: [],
  },
  {
    slug: "nikolaj-velimirovic",
    iconUrl: "/saints/icons/nikolaj-velimirovic.jpg",
    byname: "the Serbian Chrysostom",
    name: "St. Nikolaj Velimirović",
    epithet: "Bishop of Žiča and Ohrid · the New Chrysostom",
    born: "January 4, 1881 (Lelić, western Serbia)",
    reposed: "March 18, 1956 (South Canaan, Pennsylvania, USA)",
    feastDays: ["March 18"],
    see: "Žiča and Ohrid",
    shortBio:
      "The bishop, preacher, and poet often called the Serbian Chrysostom: among the most influential Orthodox writers of the twentieth century, a confessor imprisoned in Dachau, and in his last years a teacher in the Orthodox seminaries of America.",
    life: [
      "He was born in 1881 in the mountain village of Lelić in western Serbia, the eldest of many children in a peasant family, and was schooled by the monks of the nearby monastery of Ćelije. Gifted and devout, he studied theology and philosophy at home and abroad, earning doctorates in the West, and was tonsured a monk and ordained, taking the name Nikolaj.",
      "His preaching and writing soon made him known across the Orthodox world. As Bishop first of Žiča and then of Ohrid, and afterward of Žiča again, he revived the spiritual life of his people, fostered a popular movement of prayer and repentance among the faithful, and poured out a great stream of homilies, poems, and meditations, among them the Prologue of Ohrid, a treasury of the lives of the saints for every day of the year, and the Prayers by the Lake.",
      "When the Second World War came, Bishop Nikolaj was arrested by the occupying powers and at length deported, with the Serbian Patriarch Gavrilo, to the concentration camp of Dachau, where he shared the sufferings of the confessors and was delivered only at the war's end.",
      "Unwilling to return to a homeland fallen under communist rule, he made his way to the United States, where he spent his last years teaching and writing in the Orthodox seminaries of the Russian and Serbian Churches in America (at Saint Sava's in Libertyville, at Saint Vladimir's, and at Saint Tikhon's), helping to form a generation of clergy for the growing Church on that continent.",
      "He reposed on the eighteenth of March, 1956, at the monastery of Saint Tikhon in South Canaan, Pennsylvania, and was buried there; in 1991 his relics were returned in triumph to his native Lelić. In 2003 the Serbian Orthodox Church numbered him among the saints, and he is venerated wherever Orthodox Christians read his words, honored as a new Chrysostom for the richness and fire of his preaching.",
    ],
    works: [],
  },
  {
    slug: "justin-popovic",
    byname: "of Ćelije",
    name: "St. Justin Popović",
    epithet: "Archimandrite of Ćelije · Confessor and Theologian",
    born: "April 6, 1894 (Vranje, southern Serbia)",
    reposed: "April 7, 1979 (Ćelije Monastery, near Valjevo)",
    feastDays: ["June 1"],
    shortBio:
      "The archimandrite and theologian of Ćelije, reckoned among the foremost Orthodox thinkers of the twentieth century: a fearless witness to the faith under communism, a spiritual father to a generation of bishops, and the author of a vast dogmatic and devotional corpus centered on the God-Man, Christ.",
    life: [
      "He was born in 1894 in Vranje in southern Serbia, the son of a priest, into a family that had given priests to the Church for generations. Baptized Blagoje, he studied at the seminary in Belgrade, served as a nurse amid the horrors of the First World War, and during those years was tonsured a monk with the name Justin.",
      "He pursued theological studies abroad, in Russia, England, and Greece, and took his doctorate at Athens with a thesis on the spiritual world of Dostoevsky. Returning home, he taught in the seminaries and was in time made professor of dogmatic theology in the University of Belgrade, where his lectures drew the devotion of his students and the suspicion of the worldly.",
      "When the communists seized power after the Second World War, Father Justin was expelled from the university and silenced. He withdrew to the convent of Ćelije near Valjevo, where he served as spiritual father to the nuns and lived, watched and harassed by the regime, for more than thirty years, laboring at his writing, receiving the many who sought his counsel, and celebrating the divine services with burning fervor.",
      "From Ćelije came the great body of his work: a three-volume Dogmatics of the Orthodox Church, the monumental Lives of the Saints gathered for the whole year, his philosophical writings on man and the God-Man, and his searching critique of the spirit of the age. At the heart of all of it stands the Person of Christ, the God-Man, in whom alone, he taught, man finds the measure and the healing of his humanity.",
      "Around him gathered the disciples who would become a renewal of the Serbian Church in the next generation, among them the bishops Athanasius, Amphilochius, and Irenaeus. He reposed at Ćelije on the seventh of April, 1979: by tradition the very feast of the Annunciation, the day of his birth. In 2010 the Serbian Orthodox Church glorified him as Saint Justin the New, of Ćelije.",
    ],
    works: [],
  },
  {
    slug: "moses-the-ethiopian",
    iconUrl: "/saints/icons/moses-the-black.v2.jpg",
    name: "St. Moses the Ethiopian",
    byname: "Moses the Black, the Strong",
    epithet: "Desert Father of Scetis · Once a robber, then a monk and martyr",
    born: "c. 330 (Africa)",
    reposed: "c. 405 (Scetis, Egypt)",
    feastDays: ["August 28"],
    pronoun: "his",
    shortBio:
      "A tall and powerful Ethiopian who had been a household slave, dismissed for theft, and then the chief of a band of robbers in Egypt, until grace overtook him and he became a monk of Scetis. By long and violent struggle against his passions he was made gentle, a priest and a teacher of the brethren, and at the last a martyr, having refused to lift a hand against the marauders who fell upon his cell.",
    life: [
      "Moses was an Ethiopian, large of body and great of strength, who had been a slave in the house of an official in Egypt. He was put out of the household for theft and for his violent temper, and he gathered to himself a band of robbers, of whom he became the leader, terrible in those parts for his thefts and his cruelty. The Fathers do not hide what he had been, for the wonder of what he became is measured by it.",
      "By a working of God that the tradition recounts in more than one way, this man came at last, fleeing or seeking, to the monks of the desert of Scetis, and was received among them. He could not at first be rid of the passions that had ruled him, and he struggled against the desires of the flesh and the memory of his old life with a violence equal to the violence he had once done to others, watching, fasting, standing through the nights in prayer, and laying bare his thoughts to the elders.",
      "When a brother had fallen into a fault and the others gathered to judge him, they sent for Moses. He came carrying a basket pierced with holes and filled with sand, which ran out behind him along the path. His own sins, he told them, ran out behind him and he did not see them, and he had come to judge the sins of another. Hearing this, the brethren forgave the one who had fallen and said no more.",
      "In time the passions were stilled and Moses was made gentle and discerning, so that he was ordained priest, and many came to him for a word of salvation. The sayings of the desert keep many of his words, on humility, on guarding the tongue, and on weeping for one's own sins. He had been the chief of robbers; he became a father of monks.",
      "When at the last a band of marauders came against the cells of Scetis, Moses, who had foreseen it, would not take up arms, but said that he who takes the sword shall perish by the sword, and he received them. With seven of the brethren who remained with him he was killed, about the year 405, and so the former man of blood was perfected as a martyr. The Church keeps his memory on the twenty-eighth of August, and his life is told in the sayings of the Desert Fathers.",
    ],
    works: [],
  },
  {
    slug: "niketas-the-goth",
    iconUrl: waits("/saints/icons/niketas-the-goth.v3.jpg", "/saints/icons/niketas-the-goth.v2.jpg"),
    name: "St. Niketas the Goth",
    byname: "The Great Martyr",
    epithet: "Greatmartyr among the Goths",
    born: "Fourth century (beyond the Danube)",
    reposed: "372 (Gothia)",
    feastDays: ["September 15"],
    pronoun: "his",
    shortBio:
      "A Goth of the lands beyond the Danube who received the faith of Nicaea and labored to spread it among his own people, and who in the persecution raised against the Christian Goths confessed Christ under torture and was burned, about the year 372. His body, found unharmed by the fire, was carried to Mopsuestia in Cilicia, where his relics were honored.",
    life: [
      "Niketas was a Goth, born in the fourth century among his people who dwelt along the river Danube, beyond the borders of the Roman Empire. He was instructed in the Christian faith as it had been confessed at Nicaea, and the tradition associates his enlightenment with the labors of the bishop who had brought the Gospel to the Goths and had been among the Fathers of the first council.",
      "Christianity had taken root among the Goths, but it was bound up with the wars and divisions of their rulers. When the chieftain who held the upper hand turned against the Christians, a fierce persecution arose, and the faithful among the Goths were called to choose between their fathers' gods and the Cross. Niketas did not waver, but the more openly confessed Christ and strengthened others to stand.",
      "He was seized and subjected to many torments to make him deny the faith. Enduring all of them, he was at the last condemned to the fire and burned, giving up his soul to God about the year 372, and so was numbered among the great martyrs of the Church.",
      "The tradition recounts that his body, when the fire had gone out, was found whole and unharmed by the flames, and that a friend named Marian, guided to the place, recovered it and bore it away to his own country, to the city of Mopsuestia in Cilicia. There the relics of the martyr were enshrined and became a source of healing for those who came to them.",
      "The Church keeps his memory on the fifteenth of September, honoring Niketas the Goth among the great martyrs as one of the first fruits of his people offered to Christ.",
    ],
    works: [],
  },
  {
    slug: "nino-of-georgia",
    iconUrl: "/saints/icons/nino-of-georgia.jpg",
    name: "St. Nino of Georgia",
    byname: "Equal-to-the-Apostles, Enlightener of Georgia",
    epithet: "Equal-to-the-Apostles · Enlightener of Iberia",
    born: "c. 296 (Cappadocia)",
    reposed: "c. 338–340 (Bodbe, Kakheti)",
    feastDays: ["January 14"],
    pronoun: "her",
    shortBio:
      "A young woman of Cappadocia who came to the kingdom of Iberia, the land of eastern Georgia, and by her prayer, her purity, and her preaching brought its king and people to Christ in the fourth century. She is honored as Equal-to-the-Apostles and the Enlightener of Georgia, and her cross of grapevine, bound with her own hair, is kept as a treasure of that Church.",
    life: [
      "Nino was born about the year 296 in Cappadocia, of a devout family, and from her youth she gave herself wholly to Christ. The tradition of the Georgian Church recounts that she came to the land of Iberia, the eastern kingdom of the Georgians, longing to find the seamless robe of the Lord, which by an ancient account had been carried there, and to make Christ known among a people who did not yet know Him.",
      "She lived among them quietly, in prayer and fasting and works of mercy, dwelling at the edge of the royal city of Mtskheta. Through her prayer the sick were healed, and the report of it spread. When a noblewoman's child was made well, and then the queen, Nana, was raised up from a grave sickness after Nino prayed over her, the queen believed in Christ.",
      "King Mirian was slower to believe, and for a time was set against the faith of his wife. The tradition tells that while he was hunting a sudden darkness fell upon him and his way was lost, and that in his fear he called upon the God of Nino, vowing that if he were delivered he would worship Christ. The darkness lifted, and the king came home a believer, and with him his house and, in time, his people.",
      "By the labor of Nino and the zeal of the converted king, the faith was established in Iberia, and the first church was raised at Mtskheta. The Georgians keep the memory of her cross, made of two lengths of grapevine bound together with her own hair, which she had carried as her sign and staff. Having seen the kingdom turned to Christ, she withdrew to Bodbe in the region of Kakheti.",
      "There she reposed in peace, about the year 338, and over her tomb a church was built that remains a place of pilgrimage. The Church keeps her memory on the fourteenth of January, honoring Nino as Equal-to-the-Apostles and the Enlightener of Georgia.",
    ],
    works: [],
  },
  {
    slug: "xenia-of-petersburg",
    name: "St. Xenia of St. Petersburg",
    byname: "Blessed Xenia, Fool for Christ",
    epithet: "Fool for Christ · Wonderworker of St. Petersburg",
    born: "Between 1719 and 1732",
    reposed: "Year not recorded (St. Petersburg)",
    feastDays: ["January 24"],
    pronoun: "her",
    shortBio:
      "A widow of St. Petersburg who, when her husband died suddenly without confession or communion, gave away all that she had, put on his clothes, and answered only to his name for the rest of her long life. Mocked as mad and homeless, she wandered the city by day and prayed in the fields by night for forty-five years, and God granted her foresight and the grace of helping all who came to her. Her chapel at the Smolensk cemetery remains one of the most beloved places of pilgrimage in Russia.",
    life: [
      "Xenia Grigorievna lived in St. Petersburg in the eighteenth century, in the reigns of the Empresses Elizabeth and Catherine II. Little is known of her family or her early years, only that her father's name was Grigory, and her Lives do not agree on when she was born: at some time between 1719 and 1731 by one account, and about 1730 or about 1732 by others. She married Andrei Feodorovich Petrov, a colonel who sang in the imperial court choir, and the two made their home in St. Petersburg.",
      "When she was twenty-six, her husband died suddenly, after drinking with his friends, without confession and without Holy Communion. She was left a childless widow, and her grief was above all for his soul, taken from the world unprepared. The blow, her oldest Life says, all but took her reason; but she laid her sorrow before God and gave herself wholly to prayer.",
      "From that day she sought no happiness on earth. She gave all that she had to the poor, and her house to a friend, Paraskeva Antonova, on condition that the poor be sheltered in it. Her relatives, sure that grief had taken her mind, petitioned her late husband's superiors to stop her giving her goods away. They called her before them and spoke with her, and found her entirely sound and free to do with her property as she wished.",
      "On the day of his funeral she put on her husband's clothes, his army coat and his waistcoat, and to all who came to comfort her she said that it was not Andrei Feodorovich who had died but his wife Xenia. From then on she would not answer to her own name, and answered only to his. Many thought she had lost her mind, and even her own family looked on her so. She had taken up the hard and hidden path of the fool for Christ.",
      "Some of her Lives add that for eight years she was gone from the city. It is believed that she spent them in a hermitage or a monastery, learning the spiritual life from elders and ascetics, and one account holds that she knew St. Theodore of Sanaxar and profited from his counsel.",
      "She had no home. By day she wandered the Petersburg Side, then a quarter of poor folk in little wooden houses, in her strange clothes and barely shod, speaking in riddles, and she was mocked and abused by many, the street boys above all. She bore it without a murmur. Only once in the forty-five years of her wandering, the tradition says, did the people of the quarter see her angry, when a crowd of boys pelted her with stones and mud, and after that they put an end to her tormenting.",
      "When her husband's clothes fell to pieces she dressed in rags, and from then on, summer and winter, she wore a red jacket and a green skirt, or a green jacket and a red skirt, the colors, it is thought, of his uniform. She would take no warm clothing, and went through the hardest frosts in worn shoes on bare feet. Of alms she took only the old kopeck stamped with a horseman, which she called \"the tsar on horseback\" and gave at once to the poor.",
      "Where she spent her nights no one knew, until the police, finding it suspicious, set out to learn. Each night, in every season and every weather, she went out beyond the city into the open field and knelt there in prayer until dawn, bowing to the ground toward each of the four quarters in turn.",
      "When the stone church of the Smolensk cemetery was being built in place of the old wooden one, between 1786 and 1790, the masons found each morning that bricks had been carried up onto the scaffolding in the night. They kept watch, and saw that it was Xenia who bore them up the walls all night until daybreak.",
      "Little by little the city came to see the holiness beneath her folly. Her coming into a house was taken for a blessing. Mothers rejoiced when she rocked a cradle or kissed a child, sure that her kiss would bring it happiness, and a sick child she took in her arms got well. When she came to the market square the traders opened their baskets and begged her to take something, a pie or a piece of gingerbread, for whoever's wares she tasted sold out that day, and cab drivers vied to carry her, sure that it would bring them luck. Whoever does not belong to the world, people said, belongs to God.",
      "God gave her foresight, and her words were often understood only afterward. On the eve of the Nativity she went from street to street telling everyone to bake blini, for all Russia would soon be baking them. Blini are made when the dead are remembered, and the next day, Christmas Day, the Empress Elizabeth died suddenly. Her oldest Life gives the year as 1761 and others as 1762, for Russia then kept the old calendar: by it the Empress died on the twenty-fifth of December 1761, and by the new calendar that day was the fifth of January 1762.",
      "She foresaw the death of Ivan VI as well. Proclaimed emperor in 1740 as a baby of two months and overthrown the next year, he had been a prisoner ever since, from 1756 in the fortress of Shlisselburg. Before his death Xenia went weeping through the streets day after day, and to those who asked who had wronged her she answered that the streams and the canals there were full of blood, and cried, \"Blood, blood, blood!\" In July 1764 an officer of the garrison, Vasily Mirovich, tried to set him free, and the guards killed their prisoner there and then, as their secret orders bade them. Her Lives differ on how long before it she wept: every day for three weeks in the oldest, a few days in others.",
      "She foresaw the lives of ordinary people too, often in words they understood only later. Coming once into a house where a mother and her grown daughter sat over their coffee, she told the girl that she sat drinking coffee while her husband was burying his wife at Okhta. The two went to Okhta, found a funeral on its way to the cemetery, and walked with it, and before long that widower made the girl his wife. Leaving the house of a merchant's wife named Krapivina, she looked back at its windows and said that the nettle, krapiva, was green but would soon wither, and Krapivina died soon after. And she sent her friend Paraskeva Antonova hurrying to the Smolensk cemetery, telling her that God had sent her a son: on the way Paraskeva came upon a crowd around a woman struck down by a carriage, who had given birth to a boy before she died, and she took the child and raised him as her own.",
      "She lived forty-five years after her husband's death and died at seventy-one, but the year of her death was not kept. Her Lives place it at the end of the eighteenth century, about 1800, or about 1803, and one older account before 1777. She was buried at the Smolensk cemetery, near the church whose walls she had helped to raise. The stone laid over her grave said that she was left a widow at twenty-six, wandered forty-five years, lived seventy-one years in all, and was called by the name Andrei Feodorovich, and it asked all who had known her to remember her soul, for the salvation of their own.",
      "Pilgrims came to her grave soon after her death, and from the 1820s in crowds, to have the memorial service sung for her and to ask her prayers. So many took earth from the mound as a blessing that it had to be heaped up again and again, and the stone slab laid over it was broken and carried home piece by piece. A chapel was built over the grave, from the offerings left there by one account and at the cost of a widow of rank by another, and in 1902 a larger chapel of stone was raised there, to the design of the architect Alexander Vseslavin. In the Soviet years it was closed and put to other uses, and a fence was raised around it, but people still came, and slipped notes with their prayers and their thanks into the fence. In the 1980s the chapel was given back to the parish of the Smolensk church, and pilgrims still walk around it praying, press their foreheads to its walls, and leave their notes among the flowers.",
      "The accounts of her help after her death are many. A captain's son, given up by the doctors, recovered after drinking water into which earth from her grave had been stirred. A colonel's widow who had brought her two sons to St. Petersburg for the Cadet Corps, and been refused, was weeping on a bridge on the day she was to go home when a plainly dressed woman told her to go back and have a memorial service sung at Xenia's grave; she did so, found a messenger from the Corps waiting at her lodgings, and learned that both boys had been accepted. A later account tells that when the future Emperor Alexander III lay gravely ill as heir, his wife put sand from the grave under his pillow, and that Xenia appeared to her that night and said that he would recover and that a daughter would be born to them, whom they should name Xenia. Those who turn to her today ask her help above all in finding work, a home, or a husband or wife, the very things she gave up for Christ.",
      "The Russian Orthodox Church Outside of Russia glorified her in 1978, and the Church in Russia at its Local Council of 1988, the year of the millennium of the Baptism of Rus'. Her memory is kept on the twenty-fourth of January.",
    ],
    works: [],
  },
  {
    slug: "john-cassian",
    iconUrl: "/saints/icons/john-cassian.v2.jpg",
    name: "St. John Cassian",
    byname: "Cassian the Roman",
    epithet: "Monk of East and West · Teacher of the ascetic life",
    born: "c. 360 (Scythia Minor)",
    reposed: "c. 435 (Marseilles, Gaul)",
    feastDays: ["February 29"],
    pronoun: "his",
    shortBio:
      "A monk who gathered the wisdom of the Egyptian desert and carried it to the West. Trained among the Fathers of Scetis, ordained by St. John Chrysostom at Constantinople, he settled at last in Gaul and founded monasteries at Marseilles, setting down what he had learned in his Institutes and Conferences, the books by which the East taught the West how to pray.",
    life: [
      "John Cassian was born about the year 360 in the province of Scythia Minor, by the mouths of the Danube. As a young man, with his friend Germanus, he entered a monastery at Bethlehem; but the two soon set out for Egypt, drawn by the fame of the monks of the desert, and there they remained for many years, sitting at the feet of the great elders of Scetis and Nitria and learning the discernment of thoughts and the science of prayer.",
      "When the troubles over the writings of Origen drove many monks from Egypt, Cassian came to Constantinople, where the archbishop, St. John Chrysostom, received him and ordained him deacon. After Chrysostom was driven into the exile in which he died, Cassian went to Rome to plead his bishop's cause, and there, it seems, he was ordained priest.",
      "He came at last to Gaul, to the city of Marseilles, and there about the year 415 he founded two monasteries, one for men and one for women, and gave them a rule drawn from all he had seen in the East. For these communities, and at the request of the bishops of Gaul, he wrote his two great works: the Institutes, on the outward order of the monastic life and the eight principal faults, and the Conferences, the recorded discourses of the Egyptian Fathers on the inner life of prayer and purity of heart.",
      "Through these books the desert spoke to the West for centuries. St. Benedict commended the Conferences to his monks, and the whole later tradition of Western monasticism drank from them. Cassian taught that purity of heart is the aim of all the monk's labor, and the vision of God its end, and he held firmly to the working together of grace and the will against those who would deny either.",
      "He reposed in peace at Marseilles about the year 435. The Eastern Church honors him as a Father and teacher of the ascetic life and keeps his memory on the twenty-ninth of February, the day given in the leap year to the Roman monk who belonged to both halves of the Christian world.",
    ],
    works: [
      {
        slug: "institutes",
        title: "The Institutes",
        subtitle: "The twelve books on the rules of the monasteries and the eight faults",
        year: "c. 425",
        blurb:
          "What Cassian saw in Egypt, written down for the monasteries of Gaul: how the monks dressed, prayed, and kept the night office, and then the eight thoughts that make war on the soul. The book that taught the Latin West to pray as the desert prayed.",
        topics: ["Asceticism", "Monasticism", "Prayer", "The eight thoughts"],
      },
      {
        slug: "conferences",
        title: "The Conferences",
        subtitle: "Twenty-four conversations with the fathers of the Egyptian desert",
        year: "c. 429",
        blurb:
          "Cassian sets down what the old men of Scete answered when he asked them. On the goal of the monastic life, on discretion, on unceasing prayer, on the protection of God. St. Benedict told his monks to read it aloud before Compline.",
        topics: ["Asceticism", "Monasticism", "Prayer", "Discernment", "Desert Fathers"],
      },
      // Filed after the Conferences as "Conference 24" until 1.8 (round 6,
      // the owner's note 79): its own work now, as NPNF II 11 prints it. Old
      // places in the Conferences are carried here (lib/saints/workMoves.ts).
      {
        slug: "on-the-incarnation",
        title: "On the Incarnation of the Lord",
        subtitle: "Seven books against Nestorius",
        year: "c. 430",
        blurb:
          "Cassian's last work, written at the request of Leo, then archdeacon of Rome, shortly before the Council of Ephesus: seven books against Nestorius, answering him from the Scriptures, from the creed of Antioch in which he was baptized, and from the Fathers of East and West.",
        topics: ["Incarnation", "Christology", "Theotokos", "Heresy"],
      },
    ],
  },
  // The Fathers the commentary rail quotes most heavily and who had no profile
  // of their own. Between them they speak in 3,434 notes, and until now a reader
  // could read St Gregory the Great 1,179 times without being able to learn who
  // he was. None carries an iconUrl: no inspected, rights-cleared image of any
  // of them exists in public/saints/icons/, and the standing rule is that no
  // auto-sourced image ships unopened.
  {
    slug: "gregory-the-dialogist",
    name: "St. Gregory the Great",
    byname: "The Dialogist",
    iconUrl: "/saints/icons/gregory-the-dialogist.v3.jpg",
    epithet: "Pope of Rome · Father of the Moralia",
    born: "c. 540 (Rome)",
    reposed: "12 March 604 (Rome)",
    feastDays: ["March 12"],
    pronoun: "his",
    shortBio:
      "A Roman of senatorial family who sold his inheritance to found monasteries, served as papal envoy at Constantinople, and was drawn against his will to the see of Rome. The East calls him the Dialogist, for his Dialogues on the Italian Fathers, and keeps his memory on the twelfth of March. His Moralia on Job is the commentary on that book for the whole Latin Middle Ages.",
    life: [
      "Gregory was born at Rome about the year 540, of a wealthy senatorial house, and rose to be prefect of the city. At the height of that office he laid it down, turned the family estates into monasteries, and made his own house on the Caelian hill into one more, where he lived as a monk.",
      "He was sent to Constantinople as the pope's representative, and there, at the request of the brethren who had come with him, he began the work on the book of Job that became the Moralia: thirty-five books reading Job historically, allegorically and morally, delivered first as conferences to his monks.",
      "In 590, when plague was in the city and he had tried to refuse, he was made bishop of Rome. He called himself the servant of the servants of God, a title his successors kept. He fed the poor of the city from the Church's estates, ordered its worship, sent Augustine and his companions to preach to the English, and wrote the Pastoral Rule on the care of souls, which became the handbook of bishops in both East and West.",
      "He reposed on the twelfth of March in the year 604. The Orthodox Church honors him as Gregory the Dialogist and ascribes to him the Liturgy of the Presanctified Gifts served in Great Lent, a tradition of long standing in the East whatever the history of the rite itself.",
    ],
    works: [
      {
        slug: "morals-on-the-book-of-job",
        title: "Morals on the Book of Job",
        subtitle: "The Moralia, in thirty-five books",
        year: "c. 579 to 596",
        blurb:
          "Begun at Constantinople as conferences for the monks who had come with him, and finished after he was made bishop of Rome. Gregory reads Job three times over, historically, allegorically and morally, and the last of those readings is the one the whole Latin Middle Ages learned its moral theology from. The largest work in this library.",
        topics: ["Patience", "Suffering", "Scripture", "Humility", "Providence", "The Church"],
      },
    ],
  },
  {
    slug: "jerome-of-stridon",
    name: "St. Jerome",
    byname: "Jerome of Stridon",
    iconUrl: "/saints/icons/jerome-of-stridon.v3.jpg",
    epithet: "Translator of the Scriptures · Ascetic of Bethlehem",
    born: "c. 347 (Stridon, Dalmatia)",
    reposed: "c. 420 (Bethlehem)",
    feastDays: ["June 15"],
    pronoun: "his",
    shortBio:
      "The most learned scholar of the Latin Fathers, who left Rome for a cave beside the place of the Nativity and spent his life among the languages of Scripture. He translated the Bible into Latin from the Hebrew and the Greek, and his commentaries carried the exegesis of the Greek Fathers west.",
    life: [
      "Jerome was born about the year 347 at Stridon, on the border of Dalmatia, and was educated at Rome in grammar and rhetoric. After his baptism he travelled east, lived for a time as a hermit in the desert of Chalcis, and there set himself to learn Hebrew, which almost no Christian of the West then read.",
      "At Rome he served as secretary to Pope Damasus, who set him to revising the Latin Gospels. Around him gathered a circle of noble Roman women drawn to the ascetic life, and his direction of them, and his sharp tongue against the worldliness of the city's clergy, made him enemies enough that he left Rome for good.",
      "He settled at Bethlehem about the year 386 and remained there the rest of his life, in a monastery beside the cave of the Nativity. There he completed the translation of the Old Testament from the Hebrew, judging that the Church should have the truth of the original tongue, and wrote commentaries on the prophets, on Matthew, and on several of the epistles.",
      "He reposed at Bethlehem about the year 420. He was a difficult man and knew it, quarrelling with Rufinus and with Augustine by letter, but no one in the Latin West equalled his knowledge of the Scriptures in their own languages. The Orthodox Church keeps his memory on the fifteenth of June.",
    ],
    works: [
      {
        slug: "life-of-paulus-the-first-hermit",
        title: "The Life of Paulus the First Hermit",
        subtitle: "Written in the Syrian desert, about 375",
        year: "c. 375",
        blurb:
          "Jerome's answer to the question of who went into the desert first. He gives it to Paulus rather than to Antony, and tells of the raven that brought bread, the two lions that dug the grave, and the palm-leaf tunic Jerome says he would sooner have than the purple of kings.",
        topics: ["Monasticism", "Desert Fathers", "Asceticism", "Providence"],
      },
      {
        slug: "life-of-saint-hilarion",
        title: "The Life of S. Hilarion",
        subtitle: "The hermit who carried the desert into Palestine",
        year: "c. 390",
        blurb:
          "Hilarion heard Antony in Egypt and took that life home to Gaza, and the solitary life in Palestine begins with him. The longest of the three Lives, and the one most crowded with the ordinary people who came looking for him.",
        topics: ["Monasticism", "Asceticism", "Miracles", "Desert Fathers"],
      },
      {
        slug: "life-of-malchus-the-captive-monk",
        title: "The Life of Malchus, the Captive Monk",
        subtitle: "Told to Jerome by the man himself",
        year: "c. 391",
        blurb:
          "An old man Jerome met in Syria, who had left his monastery, been taken by raiders on the road, and kept his continence through slavery and a forced marriage. Jerome sets it down as he was told it, to show that virtue can be held captive and not conquered.",
        topics: ["Chastity", "Endurance", "Monasticism", "Providence"],
      },
      {
        slug: "the-perpetual-virginity-of-blessed-mary",
        title: "The Perpetual Virginity of Blessed Mary",
        subtitle: "Against Helvidius, about 383",
        year: "c. 383",
        blurb:
          "The treatise that settled the question in the West: that the brethren of the Lord are His kinsmen, that the Mother of God remained ever-virgin, and that Joseph was her guardian and not her husband in fact. Sharp in tone, as Jerome usually is, and its conclusion is what the Church confesses.",
        topics: ["Theotokos", "Virginity", "Scripture", "Incarnation"],
      },
    ],
  },
  {
    slug: "bede-the-venerable",
    iconUrl: "/saints/icons/bede-the-venerable.jpg",
    name: "St. Bede",
    byname: "The Venerable",
    epithet: "Monk of Jarrow · Father of English history",
    born: "c. 673 (Northumbria)",
    reposed: "26 May 735 (Jarrow)",
    feastDays: ["May 27"],
    pronoun: "his",
    shortBio:
      "Given to a monastery at seven years old and never leaving it, Bede turned a small house on the Northumbrian coast into a light for the whole West. He wrote commentaries on most of the Scriptures and the Ecclesiastical History of the English People, and died dictating a translation of St John's Gospel.",
    life: [
      "Bede was born about the year 673 on lands belonging to the monastery of Wearmouth and Jarrow, and at seven was given to the abbot to be raised. He remained in that house all his life, ordained deacon at nineteen and priest at thirty, and by his own account found his chief delight in learning, teaching and writing.",
      "He wrote commentaries on most of the books of Scripture, drawing the Fathers together for readers who had no libraries, and it is chiefly through these that his voice reaches the commentary of the later Church. He also wrote on chronology, and the reckoning of the years from the Incarnation, which he did much to establish, is largely his doing.",
      "His Ecclesiastical History of the English People traced the coming of the Gospel to the English from the mission St Gregory the Great had sent. He took pains over his sources, naming the men who told him what he could not himself have known, which is why the book is trusted where much else of that age is not.",
      "He reposed on the twenty-sixth of May in the year 735, having finished dictating a translation of the Gospel of St John into English on the last evening of his life. He is the only Englishman among the Fathers whom the whole Church receives, and the title Venerable has been attached to his name since not long after his death.",
    ],
    works: [],
  },
  {
    slug: "hilary-of-poitiers",
    iconUrl: "/saints/icons/hilary-of-poitiers.jpg",
    name: "St. Hilary of Poitiers",
    byname: "The Athanasius of the West",
    epithet: "Bishop of Poitiers · Confessor against Arianism",
    born: "c. 310 (Poitiers, Gaul)",
    reposed: "c. 367 (Poitiers)",
    feastDays: ["January 13"],
    pronoun: "his",
    shortBio:
      "A pagan philosopher who read his way to Christ through the Scriptures, became bishop of his own city, and was exiled to Asia Minor for refusing to condemn St Athanasius. In exile he learned the Greek theology of the Trinity and brought it back to the Latin West.",
    life: [
      "Hilary was born at Poitiers in Gaul about the year 310, into a pagan family of standing, and was educated in philosophy. He has left an account of how the reading of the Scriptures, and above all the opening of the Gospel of St John, brought him to faith. He was baptized as a grown man and not long after, though married and a layman, was chosen bishop of the city.",
      "When the emperor Constantius pressed the bishops of the West to condemn St Athanasius, Hilary refused, and was banished to Phrygia about the year 356. The exile proved a gift: in the East he read the Greek Fathers in their own tongue and came to understand the Arian controversy from the inside.",
      "There he wrote On the Trinity, twelve books setting out the consubstantiality of the Son in Latin for the first time with the full weight of the Greek argument behind it. His commentary on St Matthew, written earlier, is the oldest surviving Latin commentary on that Gospel.",
      "He returned to Gaul and reposed at Poitiers about the year 367. For his stand and his teaching the West called him the Athanasius of the West, and the Orthodox Church keeps his memory on the thirteenth of January.",
    ],
    works: [],
  },
  {
    slug: "ambrose-of-milan",
    iconUrl: "/saints/icons/ambrose-of-milan.jpg",
    name: "St. Ambrose",
    byname: "Ambrose of Milan",
    epithet: "Bishop of Milan · Teacher of emperors",
    born: "c. 339 (Trier)",
    reposed: "4 April 397 (Milan)",
    feastDays: ["December 7"],
    pronoun: "his",
    shortBio:
      "The governor who went to keep order at a disputed episcopal election and was acclaimed bishop by the crowd, though not yet baptized. He gave the Church of Milan its hymns, stood up to emperors, and by his preaching brought St Augustine to the font.",
    life: [
      "Ambrose was born about the year 339 at Trier, where his father was praetorian prefect of Gaul, and was trained for public life. As governor at Milan he went to the cathedral to keep the peace between the Nicene and Arian parties during the election of a bishop, and the people, it is said at the cry of a child, acclaimed him instead. He was still only a catechumen, and was baptized, ordained and consecrated within a week.",
      "He gave away his property, set himself to study the Scriptures and the Greek Fathers, and became one of the great preachers of the age. He is remembered for the singing of hymns and psalms in the Western Church, which he ordered when his congregation kept vigil in the basilica against the demand that it be handed to the Arians.",
      "He would not flatter power. He refused the emperor Theodosius communion until he had done public penance for the massacre at Thessalonica, and the emperor submitted. He resisted the restoration of the altar of Victory in the Senate and the attempts of the empress Justina to take a church for the Arians.",
      "Among those who came to hear him preach was a teacher of rhetoric from Africa named Augustine, whom he baptized at Milan in 387. Ambrose reposed on Holy Saturday, the fourth of April, in the year 397. The Orthodox Church keeps his memory on the seventh of December.",
    ],
    works: [
      {
        slug: "ambrose-in-the-witnesses",
        title: "St. Ambrose in the Witnesses' Words",
        subtitle: "Socrates, Augustine, Sozomen and Theodoret",
        year: "c. 397 to 450",
        blurb:
          "Socrates on how he was chosen bishop of Milan, St. Augustine on the bishop who received him there and on the church of Milan in the days of Justina, and Sozomen and Theodoret on the emperor Theodosius kept from the church after Thessalonica. In the public-domain English of Pusey and of the Nicene and Post-Nicene Fathers.",
        topics: ["Episcopate", "Repentance", "Baptism"],
      },
      {
        slug: "on-the-duties-of-the-clergy",
        title: "On the Duties of the Clergy",
        subtitle: "Three books",
        year: "c. 391",
        blurb:
          "His three books to his clergy on duty, written as Cicero wrote his for his son, with the saints of Scripture for examples: what is seemly, what is useful, and how the two agree. In the public-domain English of 1896.",
        topics: ["Priesthood", "Virtue"],
      },
      {
        slug: "on-the-holy-spirit",
        title: "On the Holy Spirit",
        subtitle: "Three books to the Emperor Gratian",
        year: "381",
        blurb:
          "His three books to the Emperor Gratian: that the Holy Spirit is no creature but God, one with the Father and the Son in power and in working. In the public-domain English of 1896.",
        topics: ["Holy Spirit", "Trinity"],
      },
      {
        slug: "on-the-mysteries",
        title: "On the Mysteries",
        subtitle: "To the newly baptized",
        year: "c. 387",
        blurb:
          "His teaching to the newly baptized on the rites they have received: the font, the anointing and the Eucharist. In the public-domain English of 1896.",
        topics: ["Baptism", "Eucharist"],
      },
      {
        slug: "concerning-repentance",
        title: "Concerning Repentance",
        subtitle: "Two books against the Novatians",
        year: "c. 384",
        blurb:
          "His two books against the Novatians, who refused the Church's pardon to those who had fallen: that the Church has the power to loose, and that repentance stays open to the sinner. In the public-domain English of 1896.",
        topics: ["Repentance", "The Church"],
      },
    ],
  },
  {
    slug: "victorinus-of-pettau",
    iconUrl: "/saints/icons/victorinus-of-pettau.jpg",
    name: "St. Victorinus of Pettau",
    byname: "Victorinus the Martyr",
    epithet: "Bishop and martyr · Earliest Latin commentator",
    born: "Unknown (third century)",
    reposed: "c. 304 (martyred under Diocletian)",
    feastDays: ["November 2"],
    pronoun: "his",
    shortBio:
      "Bishop of Pettau in Pannonia and the earliest Latin writer to comment on the Scriptures, martyred in the persecution of Diocletian. His commentary on the Apocalypse is the oldest that survives, and the only patristic commentary on that book this library carries.",
    life: [
      "Little is known of his life beyond what St Jerome records: that he was bishop of Pettau in Pannonia, that he knew Greek better than Latin, and that he suffered martyrdom. The year of his birth is nowhere given, and the year of his death is placed about 304, in the persecution under Diocletian.",
      "He is the first Latin writer known to have written commentaries on the books of Scripture. Most are lost. What survives entire is his commentary on the Apocalypse, which makes him the earliest interpreter of that book whose work we can still read.",
      "His reading is millenarian in places, expecting a literal reign of a thousand years upon the earth. He writes before the Church had settled its mind on the question, and the later tradition did not follow him there. St Jerome, who valued him, revised the commentary to remove those passages, and both forms have come down to us.",
      "He is honored as a martyr, and his memory is kept on the second of November. He is included here because he speaks in this library, and a reader who meets him at the Apocalypse is entitled to know both what he was and where the Church did not follow him.",
    ],
    works: [
      // November's works (1.9, docs/1.9-build/notes/november-saints.md).
      {
        slug: "on-the-creation-of-the-world",
        title: "On the Creation of the World",
        subtitle: "The seven days of creation",
        year: "3rd century",
        blurb:
          "His meditation on the six days of creation and the seventh, and on the number seven in Scripture. A fragment, its gaps marked as the edition prints them. In the public-domain English of 1886.",
        topics: ["Creation", "Scripture"],
      },
    ],
  },
  {
    slug: "isidore-of-seville",
    iconUrl: "/saints/icons/isidore-of-seville.jpg",
    name: "St. Isidore of Seville",
    epithet: "Bishop of Seville · The last of the ancient Fathers",
    born: "c. 560 (Cartagena)",
    reposed: "4 April 636 (Seville)",
    feastDays: ["April 4"],
    pronoun: "his",
    shortBio:
      "Bishop of Seville in Visigothic Spain, who gathered what was left of ancient learning into the Etymologies and saved it for the centuries that followed. The Catena quotes him twice, and both citations are from that book and from his Sentences.",
    life: [
      "Isidore was born about the year 560 at Cartagena, into a family that gave Spain four saints: his brothers Leander and Fulgentius and his sister Florentina. Leander, whom he succeeded as bishop of Seville about 600, had already brought the Visigothic kings from Arianism to the Orthodox faith.",
      "He set himself to gather the learning of the ancient world before it was lost. The Etymologies, in twenty books, ranges over grammar, medicine, law, the earth, the animals, buildings, ships and much beside, quoting the authors he had and defining what things are by where their names come from. For centuries afterwards it was the reference book of the West.",
      "He also wrote the Sentences, three books on doctrine and the moral life drawn largely from St Augustine and St Gregory the Great, and presided at the Fourth Council of Toledo in 633, which ordered the founding of a school at every cathedral.",
      "He reposed at Seville on the fourth of April in the year 636, having spent his last days giving away what he owned. He is often called the last of the ancient Fathers of the West, standing at the point where the classical world ends and the Middle Ages begin.",
    ],
    works: [],
  },
  {
    slug: "peter-chrysologus",
    iconUrl: "/saints/icons/peter-chrysologus.jpg",
    name: "St. Peter Chrysologus",
    byname: "The Golden-Worded",
    epithet: "Bishop of Ravenna · Preacher of short sermons",
    born: "c. 380 (Imola)",
    reposed: "c. 450 (Imola)",
    feastDays: ["December 4"],
    pronoun: "his",
    shortBio:
      "Bishop of Ravenna when it was the seat of the Western emperors, called the Golden-Worded for his preaching. He kept his sermons deliberately short, saying that the hearers' attention was a thing to be spent carefully, and nearly two hundred of them survive.",
    life: [
      "Peter was born about the year 380 at Imola in Italy and was ordained deacon there. About 433 he was made bishop of Ravenna, which had become the residence of the Western emperors and so one of the chief sees of Italy.",
      "He was above all a preacher. The surviving sermons are brief by the standards of the age, and he says himself that he cut them short so that his hearers would not tire, preferring that they carry away a little with attention than a great deal without it. For the manner of them he was given the name Chrysologus, the golden-worded, an answer in the Latin West to Chrysostom in the East.",
      "He wrote to Eutyches, who had been condemned at Constantinople, urging him to submit to the judgement of the Church and to look to Rome; the letter survives and was read with approval at the Council of Chalcedon.",
      "He reposed about the year 450 at Imola, the town of his birth. His memory is kept on the fourth of December.",
    ],
    works: [],
  },
  {
    slug: "sergius-of-radonezh",
    iconUrl: "/saints/icons/sergius-of-radonezh.v2.jpg",
    name: "St. Sergius of Radonezh",
    byname: "Abbot of Russia, the Wonderworker",
    epithet: "Abbot of the Holy Trinity · Father of Russian monasticism",
    born: "c. 1314 (near Rostov)",
    reposed: "September 25, 1392 (Holy Trinity Monastery)",
    feastDays: ["September 25", "July 5"],
    pronoun: "his",
    shortBio:
      "The great abbot and wonderworker who renewed the monastic life of Rus and became the spiritual father of his whole people. From a cell in the forest of Radonezh grew the Monastery of the Holy Trinity, the heart of Russian monasticism, and from his disciples a host of monasteries across the north. He blessed the Grand Prince before the Battle of Kulikovo and is honored as the protector of the Russian land.",
    life: [
      "He was born about the year 1314 near Rostov and named Bartholomew. The tradition recounts that as a boy he could not learn to read, and grieved over it, until he met a mysterious elder at prayer in a field who blessed him and gave him a piece of blessed bread, and from that day the Scriptures were open to him. His parents, Cyril and Maria, are themselves honored as saints.",
      "When his parents had reposed, Bartholomew and his elder brother Stephen withdrew into the deep forest of Radonezh to live as hermits. They raised a cell and a little church, which they dedicated to the Holy Trinity. Stephen could not bear the hardship and departed, but Bartholomew remained alone, and was tonsured a monk with the name Sergius, enduring cold, hunger, and the assaults of the demons in solitude.",
      "In time others were drawn to him, and a brotherhood gathered, though he wished only to be the least among them. He would take no honor, labored with his own hands for the community, drew water and carried it for the brethren, and wore the poorest clothing, so that visitors could not tell the abbot from the servants. The monastery of the Holy Trinity grew up around him and became the mother of Russian monastic life; from it his disciples went out and founded monasteries through the forests of the north.",
      "His counsel was sought by princes and metropolitans. When the Grand Prince Demetrius went out to meet the Tatar host, he came first to Sergius for his blessing, and Sergius blessed him and sent with him two monks of his house, and foretold the victory that was won at Kulikovo in 1380, the first great turning of the Russian land against the yoke. Yet Sergius himself sought no part in worldly power, and once fled the offer of the highest see rather than leave his cell.",
      "He was granted a vision of the Mother of God, who came to him with the apostles and promised her protection over his house. He reposed on the twenty-fifth of September, 1392, having foretold the day. His relics were found incorrupt and remain at the Holy Trinity and St. Sergius Lavra, the heart of the Russian Church. The Church keeps his memory on the twenty-fifth of September and the uncovering of his relics on the fifth of July.",
    ],
    works: [],
    disciples: [
      {
        slug: "nikon-of-radonezh",
        relation: "Disciple, and hegumen after him",
        blurb:
          "A disciple of St. Sergius and hegumen of the Trinity Lavra. Building its stone church of the Holy Trinity after the invasion of Edigei, he found St. Sergius's relics and laid them in it (Mouravieff, 1842).",
      },
      {
        slug: "savva-of-storozhevsk",
        relation: "Disciple, founder of the monastery of Zvenigorod",
        blurb:
          "A pupil of St. Sergius who laid the foundation of the monastery of Zvenigorod; his relics were found in the days of the Patriarch Joseph of Moscow (Mouravieff, 1842).",
      },
    ],
  },
  {
    slug: "nicholas-cabasilas",
    name: "St. Nicholas Cabasilas",
    epithet: "Theologian of the Mysteries · Lay teacher of Thessalonica",
    born: "c. 1322 (Thessalonica)",
    reposed: "c. 1392",
    feastDays: ["June 20"],
    pronoun: "his",
    shortBio:
      "A layman of fourteenth-century Thessalonica and one of the most luminous theologians of the Church, the author of The Life in Christ and the Commentary on the Divine Liturgy. A friend of St. Gregory Palamas and a defender of the hesychasts, he taught that the whole of salvation is given to us through the Mysteries, and that the life of grace is nothing other than the life of Christ Himself living in the baptized.",
    life: [
      "Nicholas Cabasilas was born about the year 1322 in Thessalonica, into a distinguished family; his uncle Nilus Cabasilas was archbishop of that city. He received the finest education of his age in rhetoric, philosophy, and theology, and took a part in the public affairs of the late Byzantine state, standing close to the emperor without ever, so far as is known, receiving ordination or the monastic tonsure.",
      "He lived in the years of the great hesychast controversy, when St. Gregory Palamas defended the monks who taught that man may truly share in the uncreated light and energies of God. Cabasilas stood with Palamas and the Fathers of the councils of his century, and his own writings breathe the same teaching, that grace is a real participation in the divine life and not a created gift held at a distance.",
      "His two great works are without rival in their kind. The Commentary on the Divine Liturgy leads the reader step by step through the service, showing how the whole economy of salvation is set forth in it. The seven books of The Life in Christ unfold how that life is given and grown: in baptism we are born, in chrismation we are moved, in the Eucharist we are fed, until Christ is formed in us and we live no longer our own life but His.",
      "He withdrew in his later years to a life of prayer and study, and is thought to have reposed about the year 1392. His holiness and the soundness of his teaching were never forgotten, and the Church of Greece numbered him formally among the saints in the twentieth century.",
      "The Church keeps his memory on the twentieth of June, honoring Nicholas Cabasilas as a teacher of the Mysteries and a witness that the deepest theology of the Church may be uttered by a layman who lives in Christ.",
    ],
    works: [],
  },
  {
    slug: "silouan-the-athonite",
    name: "St. Silouan the Athonite",
    epithet: "Monk of Mount Athos · He who prayed for the whole world",
    born: "1866 (Tambov province, Russia)",
    reposed: "September 24, 1938 (Mount Athos)",
    feastDays: ["September 24"],
    pronoun: "his",
    shortBio:
      "A Russian peasant who became a monk of the Holy Mountain and one of the great teachers of prayer of the modern age, though he was nearly unlettered. Through long years of struggle and the words given him by the Lord, Keep thy mind in hell and despair not, he was brought to a deep humility and to a ceaseless prayer of love and tears for the whole world, even for the enemies of God.",
    life: [
      "He was born Simeon Antonov in 1866, a peasant of the Tambov province in Russia, of a family of farmers. He was a strong and capable young man, and not without the sins of youth, when the call of God turned his heart, and he set out for the Holy Mountain of Athos, entering the Russian Monastery of St. Panteleimon in 1892.",
      "There he gave himself to the common labors of the monastery and to prayer. But he was assailed by the demons and by a darkness of soul almost beyond bearing, until he was on the edge of despair. In that extremity the Lord appeared to his heart and gave him the word that became the rule of his whole life: Keep thy mind in hell, and despair not. By it he learned to hold himself worthy of condemnation and yet to trust wholly in the mercy of Christ, and the warfare was stilled.",
      "From that grace grew the great mark of his holiness, a love that wept and prayed for all men. He came to understand that to pray for the world, and even to pray with tears for the enemies of God that they too might be saved, is the very sign of the Spirit of Christ, and that he who does not love his enemies has not yet known God as he ought. He lived hidden in the work assigned him, keeper of the monastery storehouse, unremarkable to the eye.",
      "He was nearly without learning, but the words that came from his prayer were written down, and after his repose his disciple, the Archimandrite Sophrony, gathered his life and his writings into a book that has carried his teaching across the world. In it the unlettered monk speaks of humility, of the love of enemies, and of the grace and the loss of grace, with a depth that has fed bishops and scholars.",
      "He reposed on the Holy Mountain on the twenty-fourth of September, 1938. The Ecumenical Patriarchate numbered him among the saints in 1987, and the Church keeps his memory on the twenty-fourth of September, honoring Silouan the Athonite as a teacher of humility and of prayer for the whole world.",
    ],
    works: [],
  },
  {
    slug: "john-of-shanghai",
    name: "St. John of Shanghai and San Francisco",
    byname: "The Wonderworker",
    epithet: "Archbishop of Shanghai and San Francisco · Wonderworker of the diaspora",
    iconUrl: "/saints/icons/john-of-shanghai.jpg",
    born: "1896 (Kharkov province, Russia)",
    reposed: "July 2, 1966 (Seattle)",
    feastDays: ["July 2"],
    pronoun: "his",
    shortBio:
      "A bishop of the Russian emigration whose ascetic labors and miracles followed his scattered flock from China across the world to America. He slept little and never in a bed, prayed through the nights, gathered orphans, and was known in his own lifetime as a wonderworker and a fool for Christ. His incorrupt relics rest in San Francisco, and he is among the most beloved saints of recent times.",
    life: [
      "He was born Michael Maximovitch in 1896 in the Kharkov province of Russia, of a noble family, a frail and sickly child of deep piety. After the revolution his family fled abroad, and he completed his studies in the kingdom of Serbia, where he was tonsured a monk with the name John and ordained. In 1934 he was consecrated bishop and sent to Shanghai.",
      "In Shanghai he showed at once the measure of his life. He kept the whole cycle of services daily, never slept lying down but only in snatches in a chair or at prayer, went barefoot, and gave away whatever he had. He gathered the orphaned and abandoned children of the city into a home placed under the protection of St. Tikhon of Zadonsk, going out himself into the worst quarters to find them.",
      "When the communists came to power in China, he led his people out, first to a camp on the island of Tubabao in the Philippines, where the tradition recounts that he walked the camp blessing it against the typhoons that spared it. He labored without ceasing to resettle his flock, traveling even to Washington to plead their cause, and was then sent to Western Europe and at last to San Francisco.",
      "Everywhere he was followed by accounts of healing and of foreknowledge, and by the love of the poor and the mockery of the comfortable, for he kept the appearance of a fool for Christ. He honored the ancient saints of the West from before the schism and labored to restore their memory. In San Francisco he bore the sorrow of division in his flock with patience, falsely accused and vindicated.",
      "He reposed on the second of July, 1966, in Seattle, while visiting with the wonderworking Kursk Root Icon of the Mother of God, having foretold the nearness of his death. His body was found incorrupt, and he was glorified by the Russian Orthodox Church Abroad in 1994. His relics rest in the cathedral in San Francisco, and the Church keeps his memory on the second of July.",
    ],
    works: [
      {
        slug: "life-of-st-john",
        title: "The Life of St. John of Shanghai and San Francisco",
        subtitle: "In our own words, from the sources named under each part",
        year: "1896 to 1966",
        blurb:
          "His life from the province of Kharkov to San Francisco, told in our own words with the sources named under each part: his tonsure and his years at Bitola, Shanghai and its orphans, the refugees of Tubabao and his plea before the Senate, Western Europe, his repose in Seattle in 1966, and his glorification.",
        topics: ["Hagiography", "Bishopric", "Asceticism", "Emigration"],
      },
    ],
  },
  {
    slug: "porphyrios-of-kavsokalyvia",
    name: "St. Porphyrios of Kavsokalyvia",
    byname: "The Elder Porphyrios",
    epithet: "Elder of Athos and Athens · Seer of hearts",
    born: "1906 (Evia, Greece)",
    reposed: "December 2, 1991 (Mount Athos)",
    feastDays: ["December 2"],
    pronoun: "his",
    shortBio:
      "A Greek elder of our own time, granted from his youth a rare gift of grace by which he saw into hearts and across distances and discerned the hidden causes of sickness of body and soul. For decades a humble confessor at a clinic in Athens, he led countless people to Christ not by severity but by love and by the beauty of creation, and his counsels are gathered in the book Wounded by Love.",
    life: [
      "He was born Evangelos Bairaktaris in 1906 in a village of Evia, in Greece, to a poor and pious family, and had almost no schooling, for he was sent young to work. Drawn by the life of St. John the Hut-dweller, he ran away as a boy to the Holy Mountain of Athos and settled at the hermitage of Kavsokalyvia, giving himself to obedience and prayer under two simple and strict elders.",
      "While still young, the tradition recounts, he received from God the gift of grace and of insight, so that he perceived things distant and hidden and saw the state of souls. Illness forced him to leave the Holy Mountain, and he was ordained priest and served for a time in Evia, and then for over thirty years as a confessor at the chapel of a polyclinic in Athens, where the sick and the troubled of the city came to him.",
      "He used his gift not to astonish but to heal. He would name a person's illness or sin before it was spoken, not to shame but to open the way to repentance, and he sent many to the doctors as well as to confession, for he honored both. Above all he taught the love of Christ and the love of the beauty of the world, leading souls to God through joy rather than fear, and warning against a religion of anxiety and self-will.",
      "In his later years, worn out and nearly blind, he longed to return to the place of his repentance, and went back to his hermitage at Kavsokalyvia on Athos. There he prepared for death with great humility, asking forgiveness of all and dwelling on the words of the prayer that the will of God be done.",
      "He reposed at Kavsokalyvia on the second of December, 1991. His recorded counsels, gathered after his death, have been read across the world. The Ecumenical Patriarchate numbered him among the saints in 2013, and the Church keeps his memory on the second of December.",
    ],
    works: [],
  },
  {
    slug: "iakovos-of-evia",
    name: "St. Iakovos of Evia",
    byname: "The Elder Iakovos Tsalikis",
    epithet: "Abbot of the Monastery of St. David · Shepherd of Evia",
    born: "1920 (Livisi, Asia Minor)",
    reposed: "November 21, 1991 (Evia, Greece)",
    feastDays: ["November 22"],
    pronoun: "his",
    shortBio:
      "A humble abbot of the Monastery of St. David the Elder on the island of Evia, who served the divine services with the awareness of the angels and the saints present around him, and to whom God gave deep discernment, the casting out of demons, and a fatherly tenderness that drew the suffering of all Greece to his door.",
    life: [
      "He was born in 1920 in Livisi in Asia Minor, and as an infant his family was uprooted in the great exchange of populations and brought to Greece, where they lived in bitter poverty on the island of Evia. From childhood he was drawn to the Church and to prayer, mocked for it by some, and he passed through hunger, hard labor, and the sufferings of the war and occupation, carrying always a tender and forgiving heart.",
      "After his military service and the death of his mother he entered the ancient and half-ruined Monastery of St. David the Elder on Evia, and was tonsured and ordained. In time, against his own wish, he was made the abbot, and he labored to restore the monastery in poverty and to keep its services with exactness and awe.",
      "Those who knew him bore witness that he served the Liturgy as one who saw, that he spoke of the saints of the monastery as of living companions, and that he was given to see angels and the departed and to know the thoughts and burdens of those who came to him. Yet he hid these gifts under a constant self-reproach, calling himself the least and weeping for his own unworthiness.",
      "The suffering of all the region came to his door, and he received them with a fatherly love, casting out demons, comforting the despairing, and sending many back to life and to the Church. He bore his own long illnesses without complaint, and labored to the end for the souls entrusted to him.",
      "He reposed on the twenty-first of November, 1991, the feast of the Entry of the Mother of God into the Temple, whom he had loved. The Ecumenical Patriarchate numbered him among the saints in 2017, and the Church keeps his memory on the twenty-second of November.",
    ],
    works: [],
  },
  {
    slug: "sophrony-of-essex",
    name: "St. Sophrony of Essex",
    byname: "Sophrony Sakharov",
    epithet: "Disciple of St. Silouan · Founder of the monastery in Essex",
    born: "1896 (Moscow)",
    reposed: "July 11, 1993 (Essex, England)",
    feastDays: ["July 11"],
    pronoun: "his",
    shortBio:
      "A Russian painter who forsook his art for the knowledge of God, became on Mount Athos the disciple of St. Silouan and the keeper of his words, and at the last founded a monastery in England. His writings on the vision of the Uncreated Light, on the prayer that the will of God be done, and on the person made in the image of God have shaped Orthodox spiritual life across the West.",
    life: [
      "He was born Sergei Sakharov in Moscow in 1896 and grew up in a pious family, becoming a gifted painter. In his youth, seeking the absolute through art and for a time through the meditation of the East, he passed through a period far from the faith of his childhood, until the love of Christ and the dread of a merely impersonal absolute drew him back to the living and personal God.",
      "Leaving Russia in the years of revolution, he came at last to the Holy Mountain of Athos and entered the Monastery of St. Panteleimon in 1925. There he met the monk Silouan, and became his close disciple in the last years of the elder's life, and it was Sophrony who preserved and after Silouan's death made known his writings and his life. After his elder reposed, Sophrony withdrew to live as a hermit in the wilderness of Athos.",
      "Ill health and the care of disciples brought him from the Holy Mountain to France, and then in 1959 to England, where with a small brotherhood and sisterhood he founded the Monastery of St. John the Baptist at Tolleshunt Knights in Essex. There he served as spiritual father to monastics and to the many who came to him from every nation for some thirty years.",
      "From his own long experience he wrote of the prayer of Gethsemane and of the whole Adam, of the vision of the Uncreated Light, and of the way in which the human person, made in the image of the personal God, is called to bear the whole of mankind in love and prayer. His book on St. Silouan and his later writings have become, for many in the West, a door into the depths of the Orthodox tradition.",
      "He reposed in Essex on the eleventh of July, 1993. The Ecumenical Patriarchate numbered him among the saints in 2019, and the Church keeps his memory on the eleventh of July, honoring Sophrony of Essex, the disciple of St. Silouan.",
    ],
    works: [],
  },
  {
    slug: "quadratus-the-apologist",
    iconUrl: "/saints/icons/quadratus-the-apologist.v3.jpg",
    name: "St. Quadratus of Athens",
    byname: "The Apologist",
    epithet: "The earliest of the apologists · Bishop of Athens",
    born: "First to second century",
    reposed: "Second century (Athens)",
    feastDays: ["September 21"],
    pronoun: "his",
    shortBio:
      "Honored as the earliest of the Christian apologists, who presented a written defense of the faith to the Emperor Hadrian when the Church was being slandered and persecuted. Of his Apology a single passage survives, preserved by Eusebius, in which he points to the works of the Saviour, the healed and the raised who lived on into his own day, as proof that they were no illusion.",
    life: [
      "Quadratus lived in the generation that followed the Apostles, and the tradition of the Church numbers him among the men who had heard the apostolic preaching at its source. He is honored as a bishop of Athens, set over the church that the Apostle Paul had founded on the Areopagus.",
      "In his day the Christians were slandered by their pagan neighbors and harassed by the authorities, and the Emperor Hadrian, in the course of his travels through the East, came among them. To him Quadratus addressed a written defense of the faith, an Apology, the first of its kind of which the Church keeps any memory, setting the truth of the Gospel against the calumnies laid upon it.",
      "The work itself is lost, but the historian Eusebius preserved one passage of it, in which Quadratus answers those who said the wonders of Christ were illusions. The deeds of our Saviour, he wrote, were always present, for they were true: those who were healed and those who were raised from the dead were seen not only in the hour of their healing but afterward, and some of them survived even to our own times. So the living witnesses themselves stood against the lie.",
      "By this single surviving sentence Quadratus speaks across the centuries as the first of the apologists, the forerunner of Justin and the long line of those who gave the Church a reasoned defense before the powers of the world. Of the rest of his life little certain is recorded.",
      "The Church keeps his memory on the twenty-first of September, honoring Quadratus of Athens as the earliest of the apologists and a defender of the faith before the emperor.",
    ],
    works: [],
  },
  {
    slug: "cosmas-of-aetolia",
    iconUrl: "/saints/icons/cosmas-of-aetolia.jpg",
    name: "St. Cosmas of Aetolia",
    byname: "Equal-to-the-Apostles, the New Hieromartyr",
    epithet: "Preacher and teacher of the enslaved Greeks · Martyr",
    born: "c. 1714 (Aetolia, Greece)",
    reposed: "August 24, 1779 (Albania)",
    feastDays: ["August 24"],
    pronoun: "his",
    shortBio:
      "A monk of Mount Athos who became the great itinerant preacher of the Greek people under the Turkish yoke, traveling on foot through Greece and Albania to call the people back to faith, prayer, and learning, founding hundreds of schools, and crowning his labor with a martyr's death. He is honored as Equal-to-the-Apostles.",
    life: [
      "Cosmas was born about the year 1714 in a village of Aetolia in western Greece. He was schooled with difficulty in those poor and oppressed years, and came at last to the Holy Mountain of Athos, where he was tonsured a monk and was ordained priest, giving himself to study and to prayer.",
      "But a great compassion for his enslaved people drew him out of the quiet of the Mountain. Under the long Turkish domination the Greeks were sinking into ignorance, despair, and the loss of their faith, and Cosmas, with the blessing of the Patriarch, went out to preach. For some twenty years he traveled on foot through Greece, the islands, and Albania, preaching in the open air to vast crowds, setting up a great wooden cross and a stool from which he spoke.",
      "He called the people to repentance, to keep the Lord's Day, to honor the Church and the family, and above all to learn to read, that they might know the faith; and he founded with the people's own gifts some hundreds of schools, both lower and higher, knowing that a people without learning would not keep its soul. He spoke also many things that were taken as prophecy, of times to come for the nation.",
      "His preaching turned many from sin and strengthened the people in their faith, and so drew upon him the enmity of those whose interests it crossed. He was seized in Albania and, by the order of the authorities, put to death by hanging on the twenty-fourth of August, 1779, and his body was cast into a river.",
      "The Church honors him as Cosmas Equal-to-the-Apostles and a new hieromartyr, and keeps his memory on the twenty-fourth of August, a preacher who gave his people both the Gospel and the school, and his own life at the last.",
    ],
    works: [],
  },
  {
    slug: "nikodemos-the-hagiorite",
    iconUrl: "/saints/icons/nikodemos-the-hagiorite.v2.jpg",
    name: "St. Nikodemos the Hagiorite",
    byname: "Nikodemos of the Holy Mountain",
    epithet: "Compiler of the Philokalia · Teacher of the Church",
    born: "1749 (Naxos)",
    reposed: "July 14, 1809 (Mount Athos)",
    feastDays: ["July 14"],
    pronoun: "his",
    shortBio:
      "A monk of Mount Athos of immense learning and humility who gathered, edited, and gave to the Church a great library of its own treasures: the Philokalia of the neptic Fathers, the canonical Rudder, the Unseen Warfare, the Spiritual Exercises, and many lives and commentaries. Through his labors the inner tradition of prayer of the Eastern Church was preserved and spread.",
    life: [
      "He was born on the island of Naxos in 1749 and named Nicholas. Gifted with a remarkable memory and a love of learning, he was schooled at Smyrna, and as a young man came to the Holy Mountain of Athos, where he was tonsured a monk with the name Nikodemos and gave himself to the ascetic life and to unceasing study and writing.",
      "He lived in the time of the movement for the renewal of the inner life of prayer, the gathering of the Kollyvades Fathers, who labored to restore frequent communion and the hesychast tradition. With St. Macarius of Corinth he gathered from the libraries of Athos the writings of the Fathers on watchfulness and prayer of the heart, and edited them into the great anthology called the Philokalia, which has since fed the prayer of the whole Orthodox world.",
      "His labors did not cease there. He prepared the Rudder, the great collection of the canons of the Church with their interpretation; he adapted for Orthodox use the books known as the Unseen Warfare and the Spiritual Exercises; he wrote a handbook of confession, a work of Christian morality, commentaries on the Epistles and the canons of the feasts, and the lives and services of many saints. He worked in poverty and simplicity, often borrowing the books he needed, and gave everything to the Church and nothing to himself.",
      "Worn out by his unceasing toil, he reposed on the Holy Mountain on the fourteenth of July, 1809. So great was the esteem in which he was held that it was said the Mountain had lost its teacher.",
      "The Ecumenical Patriarchate numbered him among the saints in 1955, and the Church keeps his memory on the fourteenth of July, honoring Nikodemos the Hagiorite, through whose hands the treasures of the Fathers were given back to the Church.",
    ],
    works: [],
  },
  {
    slug: "theophan-the-recluse",
    iconUrl: "/saints/icons/theophan-the-recluse.v2.jpg",
    name: "St. Theophan the Recluse",
    byname: "Theophan the Recluse of Vysha",
    epithet: "Bishop and recluse · Teacher of the spiritual life",
    born: "1815 (Oryol province, Russia)",
    reposed: "January 6, 1894 (Vysha Hermitage)",
    feastDays: ["January 10"],
    pronoun: "his",
    shortBio:
      "A Russian bishop who laid down his see to enter a hermitage and live for twenty-eight years in seclusion, and who from that hiddenness became one of the great spiritual teachers of his nation. He rendered the Philokalia into Russian and poured out, in books and in thousands of letters, a clear and fatherly teaching on the life of prayer and the path of salvation.",
    life: [
      "He was born in 1815 in the Oryol province of Russia, the son of a priest, and baptized George. He was educated in the seminaries and at the Kiev Theological Academy, and was tonsured a monk with the name Theophan. He taught and governed in the schools of the Church, served on a mission to the Holy Land and at Constantinople, and was in time consecrated bishop, governing the sees of Tambov and then of Vladimir with zeal and gentleness.",
      "Yet his heart was set on a deeper stillness. In 1866, at the height of his powers, he asked to be released from the governance of his diocese, and withdrew to the Vysha Hermitage. After some years among the brethren he entered upon a strict reclusion, shutting himself in his cells, where he set up a small chapel and served the Liturgy alone, and saw almost no one for the last twenty-eight years of his life.",
      "But his seclusion was not idleness. He labored at the great rendering of the Philokalia into Russian, that the teaching of the Fathers on prayer might reach his own people; he wrote books that have become classics of the spiritual life, on the path to salvation and the ordering of the inner man; and he answered, in his own hand, the thousands of letters that came to him from every kind of person seeking counsel, so that his cell became a fountain of guidance for the whole land.",
      "He taught the prayer of the mind in the heart and the unseen warfare against the passions in a plain and practical way, suited to laypeople in the world as much as to monks, and warned against both coldness and delusion. He reposed quietly on the feast of Theophany, the sixth of January, 1894.",
      "The Russian Orthodox Church numbered him among the saints in 1988, and the Church keeps his memory on the tenth of January, honoring Theophan the Recluse, the bishop who hid himself away and so taught his whole people to pray.",
    ],
    works: [
      {
        slug: "way-of-a-pilgrim",
        title: "The Way of a Pilgrim",
        subtitle:
          "The anonymous Russian tale of the Jesus Prayer, in St. Theophan's recension",
        year: "1881",
        blurb:
          "The classic narrative of unceasing prayer: an anonymous wanderer crosses Russia learning to pray the Jesus Prayer from the Philokalia. Carried on St. Theophan's profile because he corrected the standard Russian recension and gave the Church its teaching on the prayer the pilgrim learns; the tale itself is anonymous.",
        topics: ["Jesus Prayer", "Prayer of the Heart", "Pilgrimage", "Philokalia"],
      },
    ],
  },
  {
    slug: "philoumenos-of-jacobs-well",
    name: "St. Philoumenos of Jacob's Well",
    byname: "The Hieromartyr of Jacob's Well",
    epithet: "Guardian of Jacob's Well · New hieromartyr",
    born: "1913 (Cyprus)",
    reposed: "November 29, 1979 (Nablus, the Holy Land)",
    feastDays: ["November 29"],
    pronoun: "his",
    shortBio:
      "A Cypriot monk of the Brotherhood of the Holy Sepulchre who served as the guardian of the shrine of Jacob's Well in Samaria, where the Lord spoke with the woman of Samaria. There, refusing to remove the crosses and icons of the holy place, he was murdered while he served the evening prayer, and is honored as a new hieromartyr; his relics were found incorrupt.",
    life: [
      "He was born in 1913 on the island of Cyprus and named Sophoklis, one of twin brothers who were drawn together to the monastic life, raised in piety and stirred by the lives of the saints. As young men the two went to the Holy Land and entered the Brotherhood of the Holy Sepulchre, and Sophoklis was tonsured with the name Philoumenos and in time ordained priest.",
      "After many years of service in the holy places, he was appointed guardian of the shrine of Jacob's Well near Nablus, the ancient Shechem in Samaria, the very well where, as the Gospel recounts, the Lord sat and spoke with the woman of Samaria and revealed Himself as the giver of living water. There Father Philoumenos kept the church and served the divine offices in a place of tension and danger.",
      "He was troubled by men who demanded that the crosses and the icons be taken away from the well, claiming the place for themselves, and who threatened him when he answered that it was a Christian shrine and had been so for centuries. He did not yield, and he did not flee.",
      "On the twenty-ninth of November, 1979, as he was serving the evening prayer in the church over the well, armed men fell upon him and murdered him with savage cruelty, and did violence to the holy things. So the guardian of the place of the living water was himself poured out as a martyr upon it.",
      "When his body was later taken up, it was found incorrupt. The Patriarchate of Jerusalem numbered him among the saints in 2009, and the Church keeps his memory on the twenty-ninth of November, honoring Philoumenos, the new hieromartyr of Jacob's Well.",
    ],
    works: [],
  },
  {
    slug: "gabriel-of-georgia",
    name: "St. Gabriel of Georgia",
    byname: "Gabriel the Fool-for-Christ and Confessor",
    epithet: "Fool for Christ and confessor · Wonderworker of Georgia",
    born: "1929 (Tbilisi)",
    reposed: "November 2, 1995 (Mtskheta)",
    feastDays: ["November 2"],
    pronoun: "his",
    shortBio:
      "A monk of Georgia who took up the hard folly of Christ in the years of Soviet atheism, building a church with his own hands from cast-off scraps, openly confessing the faith when it cost everything, and pouring out on all who came to him a fierce and tender love. Beaten, imprisoned, and held for a madman, he became after his repose one of the most beloved saints of the Georgian people.",
    life: [
      "He was born in 1929 in Tbilisi, in Soviet Georgia, and named Goderdzi. From childhood, in a land where the churches were being closed and the faith mocked, he was seized by the love of God, and against all the spirit of the age he gave himself to Christ, and in time was tonsured a monk with the name Gabriel.",
      "On a plot by his mother's house he labored for years to raise a church with his own hands, gathering the materials the world had thrown away, broken tiles and scraps of metal and stone and discarded icons, and building of them a strange and beautiful temple of many chapels, a sign in the midst of the atheist city that God was not dead.",
      "His confession was open and without fear. On a day of the great Soviet festival, when a vast portrait of the chief of the godless state was raised over the rejoicing crowds, Gabriel set fire to it before them all, crying out that one must worship God and not idols. He was seized and beaten almost to death, and was held thereafter for a madman and confined, the prison and the asylum becoming the price of his witness.",
      "He took up the folly of Christ, doing things that seemed senseless to the worldly but pierced the hearts of those who had eyes to see, hiding his great gifts of prayer, foresight, and love under the appearance of a beggar and a fool. He settled at last at the Samtavro convent in Mtskheta, the ancient holy city of Georgia, where the suffering and the searching came to him in crowds, and he received them with a love that burned and consoled.",
      "He reposed at Mtskheta on the second of November, 1995. The Georgian Orthodox Church numbered him among the saints in 2012, and his veneration has spread far beyond his own land. The Church keeps his memory on the second of November, honoring Gabriel, the fool for Christ and confessor of Georgia.",
    ],
    works: [],
  },

  // ---------------------------------------------------------------------
  // The August menologion. See docs/editorial/august-menologion.md for the
  // per-day inventory, the public-domain source behind each Life, and which
  // verbatim corpora are still pending an ingest run.
  // ---------------------------------------------------------------------

  {
    slug: "cyprian-of-carthage",
    iconUrl: "/saints/icons/cyprian-of-carthage.jpg",
    byname: "Bishop and Martyr of Carthage",
    name: "St. Cyprian of Carthage",
    epithet:
      "Rhetor · Bishop of Carthage · Martyr under Valerian · Father of the Latin Church",
    born: "c. 210 (Carthage, Roman Africa)",
    reposed: "September 14, 258 (beheaded at Carthage)",
    feastDays: ["August 31"],
    see: "Carthage",
    pronoun: "his",
    shortBio:
      "A wealthy teacher of rhetoric at Carthage who was baptized in middle life, sold his gardens for the poor, and was made bishop by the acclamation of the people two years later. He governed the African church through the Decian persecution, the schisms over the lapsed, and a plague in which he set the Christians of Carthage to nurse the pagans who had called for their deaths. He wrote On the Unity of the Church, quarreled hard with Rome and stayed in communion with it, and was beheaded under Valerian.",
    life: [
      "Thascius Caecilius Cyprianus was born at Carthage around the year 210, of a wealthy family, and taught rhetoric publicly in a city where that made a man's voice count. He was converted in middle life through an old presbyter named Caecilianus, was baptized around 246, sold his gardens and gave the price to the poor, and put away the pagan authors for the Scriptures and for Tertullian, whom he read every day.",
      "Around 248 the people of Carthage acclaimed him bishop against his own resistance and against the objection of five presbyters, who opposed him for the rest of his life. In 250 the Emperor Decius ordered every subject of the empire to sacrifice, and the lapse in Carthage was immediate and enormous. Cyprian withdrew into hiding and governed the church by letter for over a year, a decision attacked at the time and defended by him in writing, which is why so much of his correspondence survives.",
      "The question of the lapsed then split the Latin churches twice, once toward laxity under Novatus and Felicissimus at Carthage, and once toward rigor under Novatian at Rome. Against both, Cyprian wrote On the Lapsed and On the Unity of the Catholic Church, read at the Council of Carthage in 251: the sun with many rays and one light, the tree with many branches and one root, the spring with many streams and one source.",
      "When plague came into Carthage in 252 and the dead were left in the streets, he divided the city by districts and set the church to bury the dead and nurse the sick without asking whose they were, including the households that had been demanding their blood. He wrote On the Mortality in the middle of it, for Christians frightened of dying in a bed rather than gloriously under a sword.",
      "He and Stephen of Rome quarreled hard between 255 and 257 over whether a baptism given by heretics is a baptism, and neither yielded, and communion held. At the great council of eighty seven African bishops in 256 he said at the opening that no one among them set himself up as a bishop of bishops. The Church afterward followed neither man simply, and honors as a saint the man whose position it did not adopt whole.",
      "Valerian's edict against the clergy reached him in 257 and he was exiled to Curubis. From there he wrote to the African bishops that Sixtus of Rome had been taken in a cemetery on the sixth of August, 258, and beheaded, and that the persecution would come for him next. It did. He was tried by the proconsul Galerius Maximus at Carthage and beheaded on the fourteenth of September, 258, having ordered that twenty five gold pieces be given to the executioner. The Church keeps his memory on the thirty first of August.",
    ],
    works: [
      {
        slug: "the-bishop-of-carthage",
        title: "The Bishop of Carthage",
        subtitle: "A short Life, from his conversion to the sword",
        year: "c. 210 to 258",
        blurb:
          "The Life in brief: the rhetor's conversion, the reluctant election, the flight of 250 and the storm it raised, the two schisms, the plague, the quarrel with Rome, and the field of Sextus.",
        topics: ["Martyrdom", "The Church", "Repentance", "Persecution"],
      },
      {
        slug: "the-life-and-passion-of-cyprian",
        title: "The Life and Passion of Cyprian",
        subtitle: "By Pontius the Deacon, who was with him",
        year: "c. 259",
        blurb:
          "The deacon who followed him into exile writes down what the layfolk already had: the conversion, the election, the flight and its defense, the exile at Curubis, and the field of Sextus. The earliest surviving Christian biography of a bishop.",
        topics: ["Martyrdom", "Repentance", "The Church", "Courage"],
      },
      {
        slug: "on-the-unity-of-the-church",
        title: "On the Unity of the Church",
        subtitle: "Read at the Council of Carthage, 251",
        year: "251",
        blurb:
          "The treatise the whole later argument about what the Church is has to go through. Many rays and one light, many branches and one root, many streams and one source, and the coat of Christ that was not divided.",
        topics: ["The Church", "Unity", "Schism", "Baptism"],
      },
      {
        slug: "on-the-lords-prayer",
        title: "On the Lord's Prayer",
        subtitle: "The oldest Latin commentary on the Our Father",
        year: "c. 252",
        blurb:
          "Cyprian takes the prayer a phrase at a time and asks, of each one, what it commits the person praying it to. Tertullian set the pattern and Augustine inherited it, but this is the one the Latin Church learned it from.",
        topics: ["Prayer", "The Our Father", "Forgiveness", "Daily Bread"],
      },
      {
        slug: "on-the-mortality",
        title: "On the Mortality",
        subtitle: "Written in the plague at Carthage, 252",
        year: "c. 252",
        blurb:
          "Written with the dead in the streets of Carthage, for Christians who found they were afraid of dying in a bed and were ashamed of being afraid.",
        topics: ["Death", "Hope", "Fear", "Resurrection"],
      },
      {
        slug: "letters-on-the-baptism-of-heretics",
        title: "Letters on the Baptism of Heretics",
        subtitle: "The correspondence of 255 and 256, with Firmilian's letter",
        year: "255 to 256",
        blurb:
          "The seven letters of the dispute over whether those baptized outside the Church must be baptized when they come to it: the councils' letters to the Numidians and to Stephen of Rome, Cyprian to Quintus, Jubaianus, Pompey and Magnus, and Firmilian of Caesarea's answer to him. The Church honours his witness to her unity but did not make his rule her own.",
        topics: ["Baptism", "The Church", "Unity", "Councils"],
      },
    ],
  },

  {
    slug: "lawrence-the-archdeacon",
    iconUrl: "/saints/icons/lawrence-the-archdeacon.jpg",
    byname: "Lawrence of Rome",
    name: "St. Lawrence the Archdeacon",
    epithet: "Archdeacon of Rome · Martyr under Valerian",
    born: "unknown",
    reposed: "August 10, 258 (Rome)",
    feastDays: ["August 10"],
    pronoun: "his",
    shortBio:
      "Archdeacon of the church of Rome under Sixtus II, who held the alms of the city and knew by name everyone the Church was feeding. Ordered by the prefect to hand over the treasures of the Church, he gave everything away to the poor and then produced the poor themselves as the treasure. He was killed four days after his bishop, in August of 258, and buried on the Via Tiburtina, where Constantine built a basilica over the grave.",
    life: [
      "Lawrence was archdeacon of the Roman church under Sixtus the Second. The office carried the alms of the city: the money and goods given for the widows, orphans, prisoners and poor of a large congregation, kept in a chest and a register that the archdeacon held.",
      "In the summer of 258 Valerian's second edict ordered clergy executed on identification and the property of the Church confiscated. Sixtus was found presiding at the liturgy in the cemetery of Praetextatus on the sixth of August and killed there with four of his deacons. St. Ambrose, writing at Milan a century and a third later, gives the exchange between the bishop being led away and the deacon left behind, and the promise that he would follow in three days.",
      "The prefect wanted the money. Lawrence, so the tradition runs, asked for three days, spent them distributing everything to the poor, and came back on the third day with a crowd of the crippled, the blind, the widowed and the orphaned of the Roman church behind him, and said that these were the treasures of the Church.",
      "The tradition says he was bound on a gridiron over a slow fire and spoke from it, and the gridiron has been his emblem in East and West ever since. Historians note that the edict of 258 prescribed beheading for clergy and that Sixtus and his deacons were beheaded under it four days earlier, and that the fire may be the tradition's way of saying what the death meant. The Church has never made the manner of it an article of faith.",
      "He was buried on the tenth of August, 258, in the catacomb on the Via Tiburtina. Constantine raised a basilica over the grave within seventy years, and it stands there still. The Eastern Church keeps his memory on the tenth of August with Sixtus, among the martyrs of the undivided Church.",
    ],
    works: [
      {
        slug: "the-treasures-of-the-church",
        title: "The Treasures of the Church",
        subtitle:
          "A short Life of the archdeacon of Rome, and what the tradition says he answered",
        year: "258",
        blurb:
          "What a Roman deacon's office actually was, what the prefect asked for, what Lawrence produced, and what can and cannot be established about how he died.",
        topics: ["Martyrdom", "Almsgiving", "The Poor", "Diaconate"],
      },
    ],
  },

  {
    slug: "sixtus-of-rome",
    iconUrl: "/saints/icons/sixtus-of-rome.jpg",
    byname: "Sixtus II",
    name: "St. Sixtus, Pope of Rome",
    epithet: "Bishop of Rome · Peacemaker · Martyr under Valerian",
    born: "unknown",
    reposed: "August 6, 258 (killed at the altar, cemetery of Praetextatus, Rome)",
    feastDays: ["August 10"],
    see: "Rome",
    pronoun: "his",
    shortBio:
      "Bishop of Rome for about eleven months. He inherited the rebaptism quarrel that had nearly broken communion between Rome and the churches of Africa and Asia Minor, and he settled it by declining to press it, which is a small thing to have done and prevented a large disaster. Valerian's second edict found him presiding at the liturgy in a cemetery on the Appian Way, and he was killed in the chair with four of his deacons.",
    life: [
      "He became bishop of Rome at the end of August 257 and found the rebaptism controversy waiting for him. His predecessor Stephen had come close to breaking communion with Africa and with Asia Minor over whether converts from heresy must be baptized again, and the letters had grown hot enough that a schism was a live possibility.",
      "Sixtus let it cool. He neither surrendered Rome's position nor enforced it, and communion held. St. Cyprian of Carthage, who had been Stephen's opponent in the matter, wrote of him warmly, and Cyprian's deacon Pontius calls him a good and peaceable bishop.",
      "In the summer of 258 Valerian issued a second edict: clergy to be executed on identification rather than exiled, Christians of rank to lose their property and then their lives, and the cemetery assemblies outside the walls specifically forbidden.",
      "On the sixth of August, 258, Sixtus was seated in the chair teaching at the liturgy in the cemetery of Praetextatus on the Appian Way when the soldiers came in. He was killed there with four of his deacons, Januarius, Vincent, Magnus and Stephen, and two more were taken and killed the same day. The seventh deacon, Lawrence, was not with him and was killed four days later.",
      "Cyprian, in exile at Curubis, received the report and wrote it at once to the African bishops in the letter numbered eightieth in his collection, naming the day and adding that the persecution had reached the bishops and would reach him next. He was buried in the crypt of the popes in the cemetery of Callistus, where the pilgrims' graffiti are still on the plaster. The East keeps his memory on the tenth of August with Lawrence.",
    ],
    works: [
      {
        slug: "taken-in-the-cemetery",
        title: "Taken in the Cemetery",
        subtitle: "A short Life of Sixtus II, the peacemaker who was killed at the altar",
        year: "257 to 258",
        blurb:
          "Eleven months as bishop of Rome: the quarrel he refused to escalate, the edict that ended it, and the letter one martyr wrote about another five weeks before his own turn came.",
        topics: ["Martyrdom", "The Church", "Unity", "Persecution"],
      },
    ],
  },

  {
    slug: "maccabean-martyrs",
    iconUrl: "/saints/icons/maccabean-martyrs.jpg",
    byname: "The Seven Holy Youths and Solomonia",
    name: "The Holy Maccabean Martyrs",
    epithet:
      "Seven brothers, their mother Solomonia, and their teacher Eleazar · Martyrs under Antiochus Epiphanes",
    reposed: "c. 166 BC (Antioch, under Antiochus IV Epiphanes)",
    feastDays: ["August 1"],
    pronoun: "their",
    shortBio:
      "Seven brothers tortured to death in a single day in front of their mother, who watched all seven and encouraged each of them, and died last; with them the aged scribe Eleazar, who refused even to pretend to eat what the Law forbade, on the ground that the young would learn the pretense. They are the only saints in the calendar who died before the Nativity, and they died confessing the resurrection of the body.",
    life: [
      "Antiochus the Fourth, called Epiphanes, ruled the Seleucid empire from Antioch and set out to abolish the practice of the Jewish religion. From about 167 BC the Temple was rededicated to Olympian Zeus, sacrifice and circumcision and the Sabbath were forbidden on pain of death, and the copies of the Law were burned. It was not a punishment of crimes but an attempt to make a people stop being what it was.",
      "The second book of Maccabees records what happened when the policy met people who would not comply. Eleazar, a scribe of the first rank and ninety years old, was ordered to eat swine's flesh and refused, and refused as well the offer of friends to substitute lawful meat and let him pretend, because the young would learn from the pretense that a man may apostatize at ninety. He was beaten to death.",
      "Then seven brothers were taken with their mother and tortured one after another in the king's presence, each given the same choice and each refusing it. What sets the account apart from every other martyrdom in the Old Testament is that they argue: they say why they are choosing to die, and the reason they give is the resurrection of the body.",
      "Their mother spoke to each of them in their own language and told them she did not know how they came into her womb, that it was not she who gave them breath and life, and that the Creator who formed the beginning of man would give it back to them. She died last. St. Gregory the Theologian, preaching on their feast, says that they suffered for Christ before Christ suffered, and that no one should count them lesser for coming before the Cross.",
      "Scripture does not name them. The Menaion does: Abim, Antonius, Gurias, Eleazar, Eusebonus, Alimus and Marcellus, with their mother Solomonia and their teacher Eleazar. Their relics were venerated at Antioch by the fourth century, which is where Chrysostom preached on them. The Church keeps their memory on the first of August, the day the Dormition fast begins, and the placement is deliberate.",
    ],
    works: [
      {
        slug: "the-seven-and-their-mother",
        title: "The Seven and Their Mother",
        subtitle:
          "A short account of the Maccabean martyrs, and why the Church of Christ keeps their day",
        year: "c. 166 BC",
        blurb:
          "The persecution under Antiochus, the refusal of an old scribe to even pretend, seven deaths in one day, and the oldest sustained confession of the resurrection of the body in the Scriptures of Israel.",
        topics: ["Martyrdom", "Resurrection", "Fasting", "The Law"],
      },
    ],
  },

  {
    slug: "pimen-the-great",
    iconUrl: "/saints/icons/pimen-the-great.jpg",
    byname: "Abba Poemen",
    name: "St. Pimen the Great",
    epithet: "Father of Scetis · The most quoted elder of the desert",
    born: "c. 340 (Egypt)",
    reposed: "c. 450 (Terenuthis, Egypt)",
    feastDays: ["August 27"],
    pronoun: "his",
    shortBio:
      "An Egyptian monk who held no office, founded nothing, and wrote nothing, and who is nonetheless the most cited man in the whole literature of the desert: roughly a quarter of the alphabetical Sayings of the Desert Fathers are his. His name means shepherd. He is severe about judgment and gentle with the person judged, and he corrected the extremists of his own generation by telling monks to eat and to sleep.",
    life: [
      "He was born in Egypt around the middle of the fourth century and went out to the desert of Scetis as a young man with his brothers, Anoub the eldest and Paisios the youngest, and they lived as a small community under one roof, which is the setting of a great many of the stories about him.",
      "The tradition preserves the visit of their mother, who came out to the desert to see her sons and was not admitted, and to whom Poemen spoke through the closed door: that if she saw them here she would not see them there. She went away comforted, which is the detail that keeps the story from being merely hard.",
      "He was not an extremist, and the desert used him to correct its extremists. He is on record telling monks to eat, telling them to sleep, and telling a man who had fasted himself into a stupor that this was no achievement. His measure of a monk is what has happened to the heart, not what has happened to the stomach.",
      "Around the year 407 the Mazices came down on Scetis and destroyed it, and Poemen and Anoub led a small group to Terenuthis on the Nile and sheltered in an abandoned pagan temple. He lived on to great old age, and his cell became a place people traveled to with the questions monks actually have. The answers were written down by whoever was standing there, which is why the Sayings read like real conversation rather than a treatise.",
      "His themes are three, said a hundred ways: weep for your own sins and not your neighbor's; guard the thoughts at the point of entry rather than fighting them after they have settled; and let discernment rank above zeal, because a good thing done at the wrong measure is not a good thing. Through John Cassian, who visited Egypt in these very years, that teaching passed into the whole later hesychast tradition. The Church keeps his memory on the twenty seventh of August.",
    ],
    works: [
      {
        slug: "the-shepherd-of-scetis",
        title: "The Shepherd of Scetis",
        subtitle: "A short Life of Abba Poemen, the most quoted father of the desert",
        year: "c. 340 to c. 450",
        blurb:
          "The brothers at Scetis, the mother at the door, the sack of 407 and the flight to Terenuthis, and the three things he said over and over for sixty years.",
        topics: ["Humility", "Watchfulness", "Discernment", "Judging Others"],
      },
    ],
  },

  {
    slug: "herman-of-alaska",
    iconUrl: "/saints/icons/herman-of-alaska.jpg",
    byname: "Elder of Spruce Island",
    name: "St. Herman of Alaska",
    epithet:
      "Monk of Valaam · Wonderworker of All America · First saint glorified in North America",
    born: "c. 1756 (Russia)",
    reposed: "December 13, 1836 or 1837 (Spruce Island, Alaska)",
    feastDays: ["August 9", "December 13"],
    pronoun: "his",
    shortBio:
      "One of ten monks sent from Valaam across Siberia and the Pacific in 1794 to found the first Orthodox mission in North America. Within a decade the others were dead, recalled, or worn out, and he was the mission. He stayed forty three years, never took ordination, taught and fed the orphans of the epidemics, and spent four decades filing complaints against the Russian-American Company on behalf of the Aleut and Alutiiq people it was destroying.",
    life: [
      "He was born in Russia around 1756, of a merchant family, and entered monastic life young. He was at the Trinity-St. Sergius hermitage near Petersburg and then at Valaam on Lake Ladoga, where he was tonsured with the name Herman and lived about fifteen years, most of them in a forest cell at a distance from the monastery. He was never ordained. He remained a simple monk his whole life, which in the Russian tradition is a station and not a lack.",
      "In 1793 the Holy Synod assembled a mission for the new American colonies. Herman was chosen with nine others under the archimandrite Joasaph, and they crossed Siberia by land and the Pacific by sea and reached Kodiak Island on the twenty fourth of September, 1794, having traveled something close to eight thousand miles. Joasaph, consecrated bishop, went down with his ship in 1799, and by the early 1800s the mission was, in practice, Herman.",
      "The Russian-American Company held the trading monopoly and in practice the colony, and its treatment of the native people ran from exploitation to atrocity: forced hunting parties, hostages taken from villages, and a mortality its own records do not hide. Herman took the side of the Aleut and Alutiiq against the Company and never stopped, in writing, to the managers and over their heads to the imperial authorities. The chief manager Alexander Baranov regarded him as an intolerable nuisance. He had no rank, no office and no protection, and he kept filing for four decades, and some of it worked.",
      "After about 1811 he moved across the strait to Spruce Island, which he called New Valaam, and lived there in a forest cell for the rest of his life, keeping a garden, teaching, and gathering the orphans of the epidemics into what amounted to a school. The people of Kodiak held him for a saint while he was alive and did not particularly need Russia's permission for it.",
      "He reposed on Spruce Island in the winter of 1836 or 1837, having told those with him the day, asked for candles and for the Acts of the Apostles to be read, and died as they read. He was glorified on the ninth of August, 1970, the first canonization of a saint in North America. His memory is kept on the ninth of August, the day of the glorification, and the thirteenth of December, the day of his repose.",
    ],
    works: [
      {
        slug: "the-north-american-elder",
        title: "The North American Elder",
        subtitle: "A short Life of the monk of Spruce Island, first saint glorified in America",
        year: "c. 1756 to 1837",
        blurb:
          "Valaam, the eight thousand miles, the collapse of the mission, forty years of complaints against the fur company, and the cell on Spruce Island.",
        topics: ["Monasticism", "Mission", "Justice", "Poverty"],
      },
    ],
  },

  {
    slug: "tikhon-of-zadonsk",
    iconUrl: "/saints/icons/tikhon-of-zadonsk.jpg",
    byname: "Tikhon of Voronezh",
    name: "St. Tikhon of Zadonsk",
    epithet: "Bishop of Voronezh · Teacher of the Russian Church · Recluse of Zadonsk",
    born: "1724 (Korotsko, Novgorod region)",
    reposed: "August 13, 1783 (Zadonsk)",
    feastDays: ["August 13", "May 14"],
    see: "Voronezh",
    pronoun: "his",
    shortBio:
      "Born into a poverty so complete that his family nearly gave him away for food, he climbed the whole of the eighteenth-century Russian church ladder, reached a bishopric before forty, and then resigned it at forty three to live fourteen years as an ordinary monk at Zadonsk. Almost everything he wrote comes from those years, including On True Christianity and A Spiritual Treasury Gathered from the World.",
    life: [
      "He was born Timothy in the village of Korotsko in the Novgorod region in 1724, the youngest son of a village sacristan who died and left the family destitute. The poverty is not a pious flourish: the family came near to giving him away to a coachman for food, and he worked in the fields for bread as a boy.",
      "At sixteen he was taken into the Novgorod seminary on a state place, and he was very good at it. He stayed on to teach Greek, then rhetoric and philosophy, and in 1758 was tonsured a monk with the name Tikhon. Advancement came fast: rector, archimandrite, vicar bishop in 1761, and in February 1763 bishop of Voronezh.",
      "Voronezh was enormous, poor, thinly clergied, with a half-pagan folk festival still running in the town and priests who could barely read the service. He spent four and a half years on it, founded a seminary, wrote instructions the clergy could actually use, preached constantly, and shut down the festival by walking into it. Then his health broke and he asked to be released.",
      "From 1769 he lived at the monastery of the Nativity of the Theotokos at Zadonsk with no rank, wearing what the monks wore, refusing to be served, and asking to be treated as the last of the brotherhood. He suffered long stretches of what he called darkness, and wrote out of it rather than around it. He gave his pension away in small sums, in person, and went into the villages and the jails himself, and serfs who came to his door were let in.",
      "He died at Zadonsk on the thirteenth of August, 1783, in his sixtieth year. The Holy Synod glorified him in 1861 before a crowd the reports put in the hundreds of thousands. Dostoevsky read him closely and used him for the elder Zosima. The Church keeps his memory on the thirteenth of August and on the fourteenth of May, the uncovering of his relics.",
    ],
    works: [
      {
        slug: "the-bishop-who-resigned",
        title: "The Bishop Who Resigned",
        subtitle: "A short Life of St. Tikhon of Voronezh and Zadonsk",
        year: "1724 to 1783",
        blurb:
          "The destitute childhood, the fast climb, four and a half hard years at Voronezh, and the fourteen years at Zadonsk that produced everything he is read for.",
        topics: ["Humility", "Repentance", "Despondency", "Almsgiving"],
      },
    ],
  },

  {
    slug: "thaddeus-of-edessa",
    iconUrl: "/saints/icons/thaddeus-of-edessa.jpg",
    byname: "Addai, Apostle of the Seventy",
    name: "St. Thaddeus of Edessa",
    epithet: "One of the Seventy · Apostle of Edessa and Mesopotamia",
    reposed: "c. 44 (Beirut, Phoenicia)",
    feastDays: ["August 21", "January 4"],
    pronoun: "his",
    shortBio:
      "One of the Seventy whom Jesus sent out two by two. He came to Edessa, healed its king in the name of Jesus, and would take no gold for it.",
    life: [
      "Thaddeus, whom the Syriac churches call Addai, was a Jew from Edessa, a city beyond the Euphrates, today Urfa in Turkey. He came up to Jerusalem for a feast, heard John the Forerunner preach, and John baptized him in the Jordan. He stayed in the land. He saw the Savior and followed Him, and was one of the Seventy whom Jesus sent out two by two. The Apostle Jude, one of the Twelve, is called Thaddeus too, but he is another man. Some old books take the two for one.",
      "Eusebius, who wrote the first history of the Church early in the fourth century, tells what he found in the archives of Edessa: two letters, which he gives in Greek from the Syriac. King Abgar was ill, and no one could cure him. He had heard that Jesus heals without medicines or herbs, and he had made up his mind that such a healer must be God, or the Son of God. So he wrote to Him, asked Him to come, and offered Him a home in his small city, away from those who wished Him harm. The answer calls him blessed, because he believes without having seen. Jesus must first finish what He was sent to do. Then He will send one of His disciples, to heal the king and to bring life to him and to his people.",
      "The same records go on. After the Ascension the Apostle Thomas sent Thaddeus to Edessa. He stayed in the house of a man named Tobias, and healed every kind of sickness. The king sent for him, saw something wonderful in his face that nobody else could see, and bowed down before him. He told Thaddeus that he believed. Thaddeus laid his hand on him in the name of Jesus, and he was well. The next morning the king called the whole city together to hear who Jesus is. Then he offered gold and silver, and Thaddeus would not take it: “If we have forsaken that which was our own, how shall we take that which is another’s?”",
      "The Church tells one thing more. The king’s messenger, Ananias, was to bring back a likeness of Jesus, and could not make one. So the Lord washed His face and dried it with a cloth, and His image was left on the cloth. The old Greek Acts of Thaddeus tell it too. This is the Image Not Made by Hands, which Edessa kept and honored for centuries. In 944 it was brought to Constantinople, and the Church keeps the day of its coming on August 16.",
      "The letters are not in the Bible. Historians take both, the king’s and the answer, for a later writing of the church of Edessa. They do not doubt that the faith came there early: an old chronicle of the city tells that the flood of 201 destroyed the church of the Christians. From Edessa, the Church tells, Thaddeus went on to other cities, and he died in peace in Beirut in the year 44. Some say that he died in Edessa, and the Armenians remember him as a martyr in their own land. His day is August 21, and on January 4 the Church remembers him with all the Seventy.",
    ],
    works: [
      {
        slug: "the-mission-to-abgar",
        title: "The Mission to Abgar",
        subtitle: "A short Life of Thaddeus of the Seventy, apostle of Edessa",
        year: "1st century",
        blurb:
          "The two Thaddeuses distinguished, the letters Eusebius says he took from the Edessene archive, the healing of the king, and where the Image Not Made by Hands comes into it.",
        topics: ["Apostles", "Mission", "Icons", "Faith"],
      },
      {
        slug: "the-abgar-documents",
        title: "The Abgar Documents",
        subtitle: "Eusebius, Church History I.13, from the archive of Edessa",
        year: "c. 313",
        blurb:
          "Eusebius says he took these out of the public record office of Edessa and translated them from the Syriac: a king writing to Christ, a reply, and the mission of Thaddeus to the city. Printed as he printed it, for the reader to weigh.",
        topics: ["Apostles", "Mission", "Faith", "Healing"],
      },
    ],
  },

  {
    slug: "titus-of-crete",
    iconUrl: "/saints/icons/titus-of-crete.jpg",
    byname: "Titus of the Seventy",
    name: "St. Titus, Bishop of Crete",
    epithet: "Companion of the Apostle Paul · First bishop of Gortyna · One of the Seventy",
    reposed: "1st century (Gortyna, Crete)",
    feastDays: ["August 25", "January 4"],
    see: "Gortyna",
    pronoun: "his",
    shortBio:
      "A Greek converted through Paul and taken by him to Jerusalem as the living test case for whether a Gentile must become a Jew first. Paul trusted him with the two hardest assignments he had, the collection and Corinth, and left him in Crete to appoint presbyters in every city. The Epistle to Titus is the working brief for that job. He is the patron saint of Crete.",
    life: [
      "He was a Greek and a Gentile by birth, converted through Paul, who calls him his true child according to a common faith. When Paul went up to Jerusalem to lay his gospel before the pillars of the Church he took Titus with him, and the fact that Titus was not compelled to be circumcised is the point Paul makes when he tells the story in Galatians. The Church's decision that a Gentile need not first become a Jew was made with him standing there.",
      "Afterward he is the man Paul sends when a situation has gone wrong. When the correspondence with Corinth reached its worst it was Titus who went, Titus who got the church back, and Titus whose return Paul describes with visible relief. He was also given charge of the collection for the poor of Jerusalem, which meant carrying other people's money a long way, and Paul's language about the arrangements is that of a man who intends to make an accusation of embezzlement impossible.",
      "Paul left him in Crete, as the first chapter of the epistle says, to set in order the things that were lacking and to appoint presbyters in every city. The letter is short and unsentimental: qualifications for presbyters and bishops, a local reputation for lying that Paul quotes a Cretan poet about, and then the relation between what a Christian believes and how a Christian behaves in an ordinary household.",
      "He was later sent from Nicopolis to Dalmatia, which is the last thing the New Testament says of him. The tradition brings him back to Crete and keeps him there as bishop of Gortyna, the Roman capital of the island, into great old age, and says he died in peace in his nineties.",
      "The ruins of the basilica of St. Titus at Gortyna are still standing, and his head is venerated at Heraklion, returned from Venice in 1966 after seven centuries. St. John Chrysostom's six homilies on the epistle written to him are in this app in full. The Church keeps his memory on the twenty fifth of August.",
    ],
    works: [
      {
        slug: "left-behind-in-crete",
        title: "Left Behind in Crete",
        subtitle: "A short Life of Titus of the Seventy, first bishop of Gortyna",
        year: "1st century",
        blurb:
          "The uncircumcised Greek at the Jerusalem council, the man sent to Corinth when Corinth broke, and the brief Paul left him with on an island full of new converts and no structure.",
        topics: ["Apostles", "The Church", "Order", "Gentiles"],
      },
    ],
  },

  {
    slug: "euplus-of-catania",
    iconUrl: "/saints/icons/euplus-of-catania.jpg",
    byname: "Euplus the Deacon",
    name: "St. Euplus of Catania",
    epithet: "Deacon of Catania · Martyr under Diocletian",
    reposed: "August 12, 304 (beheaded at Catania, Sicily)",
    feastDays: ["August 11"],
    pronoun: "his",
    shortBio:
      "A deacon of Catania in Sicily who, in a persecution whose first edict ordered the Scriptures handed over and burned, walked to the governor's council chamber carrying the book of the Gospels and called out that he was a Christian. His Acts are among the small group of martyr records that historians of every confession treat as essentially what was said in the room.",
    life: [
      "The persecution Diocletian began in 303 opened not with executions but with a book confiscation: the churches to be demolished, the Scriptures to be handed over and burned. Clergy who complied were called traditores, the handers-over, and the word became a permanent insult.",
      "Euplus was a deacon of the church of Catania, on the eastern coast of Sicily under Etna. Nothing survives of his life before the trial, not his parents, not his age, not how long he had served. What survives is a transcript.",
      "In the spring of 304 he came to the governor's council chamber carrying the book of the Gospels, stood where he could be heard, and called out that he was a Christian and wished to die for it. The officers brought him in. The governor Calvisianus asked what he was carrying, whose it was, and whether he knew that possession of the books was itself the offense. He said he knew, and that he could not give them up and live. He was ordered to read from them, and did.",
      "He was tortured, questioned again, and would not sacrifice. The sentence, as the Acts record it, was that Euplus, having refused the gods and confessed the Christian superstition and having been found with the writings, should be beheaded. They hung the book around his neck and led him out with a herald announcing the charge in front, and he was beheaded on the twelfth of August, 304.",
      "The Eastern Church keeps his memory on the eleventh of August, the West on the twelfth. His relics were carried out of Sicily before the Arab conquest and are venerated at Trevico in southern Italy. He died holding a book.",
    ],
    works: [
      {
        slug: "the-deacon-with-the-book",
        title: "The Deacon With the Book",
        subtitle: "A short Life of Euplus of Catania, killed for owning the Gospels",
        year: "304",
        blurb:
          "The edict that came for the Scriptures first, a deacon who forced the issue at the courtroom door, and one of the dozen martyr records that read like a transcript rather than a composition.",
        topics: ["Martyrdom", "Scripture", "Confession", "Persecution"],
      },
    ],
  },

  {
    slug: "seven-sleepers-of-ephesus",
    iconUrl: "/saints/icons/seven-sleepers-of-ephesus.v2.jpg",
    byname: "The Seven Youths of Ephesus",
    name: "The Seven Sleepers of Ephesus",
    epithet:
      "Maximilian, Jamblichus, Martinian, John, Dionysius, Exacustodianus and Antoninus · Confessors under Decius",
    reposed: "sealed in the cave c. 250; the waking placed in the reign of Theodosius II, c. 446",
    feastDays: ["August 4", "October 22"],
    pronoun: "their",
    shortBio:
      "Seven young men of Ephesus who refused to sacrifice under Decius, hid in a cave above the city, and were sealed inside; and who, the tradition says, woke about two hundred years later in the reign of Theodosius the Second, at a moment when the Church was arguing over whether the body rises. The Church commemorates them as a sign rather than as a biography.",
    life: [
      "In the persecution under Decius, around the year 250, seven young men of Ephesus of good family confessed themselves Christians and would not sacrifice. They were stripped of rank and given time to reconsider, gave away what they had, and went up to a cave on the mountain above the city to pray. The emperor, returning, ordered the mouth of the cave sealed with stone.",
      "The tradition says they slept for close to two hundred years, and that in the reign of Theodosius the Second the stones were taken away by a landowner who wanted them for building. The seven woke believing they had slept a night. One went down into Ephesus to buy bread, keeping to the walls out of fear of the persecution, found crosses over the gates of a Christian city, and was arrested for treasure hunting when he offered a coin of Decius at a baker's stall.",
      "The bishop and the governor came up to the cave and the emperor himself came to Ephesus, and after they had told what happened they lay down again and died, and were buried where they were. The Menaion names them Maximilian, Jamblichus, Martinian, John, Dionysius, Exacustodianus, who is also called Constantine, and Antoninus.",
      "The reason the account was told and retold in exactly those decades is that a dispute over the resurrection of the body was live in the Church at the time, some teaching that the soul rises and the body does not. The waking was received as an answer given in fact rather than in argument: these bodies had been laid down and were standing up again.",
      "A cemetery and church of the Seven Sleepers on the slope above Ephesus are real, were excavated in the 1920s, and hold hundreds of graves and inscriptions dedicated to them from the fifth century onward. That the veneration existed at Ephesus in the fifth century is documented fact; the sleep itself is the tradition of the Church, held as tradition. Their memory is kept on the fourth of August and again on the twenty second of October, and in the hymns of the day they are not called wise or eloquent but sleepers, which is what the Church calls the dead.",
    ],
    works: [
      {
        slug: "the-sleepers-of-ephesus",
        title: "The Sleepers of Ephesus",
        subtitle:
          "A short account of the seven youths, and of the argument their waking settled",
        year: "c. 250 and c. 446",
        blurb:
          "The cave under Decius, the coin at the baker's stall, the fifth-century dispute over the resurrection of the body, and a clear line between what is documented and what is tradition.",
        topics: ["Resurrection", "Martyrdom", "Tradition", "Hope"],
      },
    ],
  },

  // ---------------------------------------------------------------------
  // August, batch 2. These are the commemorations whose tradition is firm
  // but whose surviving corpus is a Life and nothing else, and the Russian
  // and Greek saints whose own writings exist in English only under
  // copyright. They ship with a profile and no works rather than with a
  // padded reading page. Where a public-domain text turns up later, it is
  // added through scripts/ingest-august-works.mjs like any other.
  // ---------------------------------------------------------------------

  {
    slug: "basil-the-blessed",
    iconUrl: "/saints/icons/basil-the-blessed.jpg",
    byname: "Fool for Christ of Moscow",
    name: "St. Basil the Blessed",
    epithet: "Fool for Christ · Wonderworker of Moscow",
    born: "c. 1468 (Yelokhovo, near Moscow)",
    reposed: "August 2, 1557 (Moscow)",
    feastDays: ["August 2"],
    pronoun: "his",
    shortBio:
      "A shoemaker's apprentice who left the trade to walk the streets of Moscow naked in the winter for over sixty years, taking on the folly of Christ. He smashed goods in the market and was found to have been destroying spoiled food, wept at the doors of houses where people were feasting, and was the one man in Russia who could rebuke Ivan the Terrible to his face and be listened to.",
    life: [
      "He was born to peasants at Yelokhovo outside Moscow around 1468 and was apprenticed to a shoemaker. The tradition dates his change to the day a merchant ordered boots and Basil wept, because he had seen that the man would be dead before they were finished, which he was.",
      "From about the age of sixteen he lived on the streets of Moscow with nothing, through Russian winters, for the rest of his life. He took what the tradition calls the folly of Christ: behaving as a madman so that the honor due to holiness could not attach to him, and so that he could say things nobody else was free to say. He overturned market stalls and was found to have destroyed food that was spoiled or bread that was short weight. He threw stones at the houses of the devout and kissed the walls of the houses of the notorious, and explained, when pressed, that the demons stood outside the first and the angels wept outside the second.",
      "He rebuked the Tsar. Ivan the Fourth, who executed men for less, feared him and let him speak, and the accounts have Basil telling him to his face that he had been elsewhere in his mind during the liturgy. Ivan carried his coffin.",
      "He reposed on the second of August, 1557, and was buried at the church of the Trinity on the Moat, beside Red Square. The cathedral raised there over the graves of the Kazan campaign is known to the whole world by his name rather than its own, which is a fair summary of what Moscow thought of him.",
    ],
    works: [],
  },

  {
    slug: "dalmatus-of-constantinople",
    iconUrl: "/saints/icons/dalmatus-of-constantinople.jpg",
    byname: "Isaac, Dalmatus and Faustus",
    name: "Sts. Isaac, Dalmatus and Faustus",
    epithet: "Abbots of the Dalmatus monastery at Constantinople · Confessors",
    reposed: "Isaac c. 383; Dalmatus c. 440; Faustus 5th century",
    feastDays: ["August 3"],
    pronoun: "their",
    shortBio:
      "Three generations of one monastery. Isaac came out of the desert to stand in front of the Arian emperor Valens as he rode out to the Gothic war and tell him he would not come back, which he did not. Dalmatus, an officer of the imperial guard, gave up his commission to become his disciple and gave the house its name. Faustus was Dalmatus's son, who came with him.",
    life: [
      "Isaac was a monk of the East who came to Constantinople in the reign of Valens, when the Arians held the churches and the Orthodox were shut out of them. As the emperor rode out against the Goths in 378, Isaac took hold of his bridle in the road and told him to give the churches back to the Orthodox and he would prosper, and that if he would not, he would not return. Valens had him thrown into a pit and rode on to Adrianople, where the army was destroyed and he died in a burning farmhouse.",
      "Isaac was released, and under Theodosius he was honored and settled outside the walls, where a monastery gathered around him. He was present at the Second Ecumenical Council in 381.",
      "Dalmatus was an officer of the imperial guard under Theodosius. He left the service with his son Faustus, gave what he had to the poor, and entered Isaac's house, and succeeded him as its abbot. He kept a strict enclosure and left it once in forty eight years, in 431, when the Council of Ephesus had condemned Nestorius and the news was being suppressed at Constantinople. Dalmatus walked out of his monastery at the head of the monks of the city, went through the streets to the palace, and forced the matter into the open.",
      "The monastery kept his name for centuries afterward as the Dalmatian, and the Church keeps all three on the third of August.",
    ],
    works: [],
  },

  {
    slug: "anthony-the-roman",
    iconUrl: "/saints/icons/anthony-the-roman.jpg",
    byname: "Anthony of Novgorod",
    name: "St. Anthony the Roman",
    epithet: "Founder of the Nativity monastery at Novgorod",
    born: "c. 1067 (Rome)",
    reposed: "August 3, 1147 (Novgorod)",
    feastDays: ["August 3"],
    pronoun: "his",
    shortBio:
      "A wealthy Roman who gave his goods away, lived on a rock at the edge of the sea, and, in the account Novgorod has told for nine centuries, was carried on that rock up the Neva to Novgorod in the year 1106. He founded the monastery of the Nativity of the Theotokos there and was its abbot for forty years.",
    life: [
      "The Life says he was born at Rome about 1067 of wealthy Christian parents of the Greek rite, that he gave away what he inherited, put the rest into a barrel and cast it into the sea, and lived for a year on a rock on the shore in prayer.",
      "On the fifth of September, 1105, the tradition says, a storm broke the rock free and carried it, and Anthony on it, out to sea and north, and set it down on the bank of the Volkhov at Novgorod on the eighth of September, 1106. He knew neither the language nor the country. The barrel he had thrown into the sea at Rome was later drawn up in the nets of Novgorod fishermen and given to him, and he used what was in it to buy the land for a monastery.",
      "Bishop Nikita received him, and Anthony founded there the monastery of the Nativity of the Most Holy Theotokos, and was its abbot until his repose on the third of August, 1147. His relics were uncovered in 1597 and he was glorified the same year.",
      "The stone is still shown at the monastery church in Novgorod. The Church tells the account as the Life tells it, and it is one of the places where the Russian tradition is plainly aware that it is repeating something extraordinary and repeats it anyway.",
    ],
    works: [],
  },

  {
    slug: "eusignius-of-antioch",
    iconUrl: "/saints/icons/eusignius-of-antioch.jpg",
    byname: "The Soldier of a Hundred and Ten Years",
    name: "St. Eusignius of Antioch",
    epithet: "Soldier of the Roman armies · Martyr under Julian",
    born: "c. 252",
    reposed: "August 5, 362 (beheaded at Antioch)",
    feastDays: ["August 5"],
    pronoun: "his",
    shortBio:
      "A soldier who served sixty years in the Roman armies, who said he had seen the Cross in the sky over Constantine's camp with his own eyes, and who retired to Antioch and lived to a hundred and ten. When Julian the Apostate came through the city and began restoring the sacrifices, this very old man told him to his face what his own uncle had seen, and was beheaded for it.",
    life: [
      "He was born about the year 252 and spent sixty years under arms, serving under Constantius Chlorus and then under Constantine. The tradition has him among the soldiers who saw the sign of the Cross in the sky before the battle at the Milvian Bridge, and this is the whole point of the story that follows: by the reign of Julian he was the last man alive who could say he had been there.",
      "He retired to Antioch, where he was born, and lived in prayer and almsgiving into extreme old age. In 362 the Emperor Julian, who had been raised a Christian and had renounced it, came to Antioch to prepare his Persian campaign and to restore the old sacrifices.",
      "Eusignius, then a hundred and ten years old, was brought before him, or came before him, and told him about Constantine: the vision, the victory, the empire given to a man who had confessed Christ, and the folly of the nephew who was now trying to undo it. Julian had him beheaded on the fifth of August, 362. Julian himself was dead within the year, in Persia.",
    ],
    works: [],
  },

  {
    slug: "dometius-the-persian",
    iconUrl: "/saints/icons/dometius-the-persian.jpg",
    byname: "Dometius of Nisibis",
    name: "St. Dometius the Persian",
    epithet: "Convert from the Magi · Monk of Nisibis · Martyr under Julian",
    reposed: "c. 363 (stoned in a cave near Cyrrhus, Syria)",
    feastDays: ["August 7"],
    pronoun: "his",
    shortBio:
      "A Persian raised in the religion of the Magi who became a Christian, fled his own country for Nisibis on the Roman frontier, and became a monk. He lived at last in a cave in the mountains near Cyrrhus, healing those who came, and was stoned to death there with two of his disciples on the order of Julian the Apostate.",
    life: [
      "He was born in Persia in the reign of Constantine and brought up in the religion of the Magi. He was converted by a Christian named Uarus, was baptized, and had to leave the country for it. He crossed into the Roman empire and entered the monastery of Sergius at Nisibis, and was tonsured there.",
      "The respect he was given at Nisibis drove him out of it. He went on to a monastery near Cyrrhus in Syria under an archimandrite named Urbelus, was ordained deacon, and refused the priesthood, and when the pressure to take it continued he left for the mountains and lived in a cave.",
      "People found him there, as they always do. The sick were brought to him and were healed, and the country people around began to be baptized in numbers.",
      "In 362 or 363 the Emperor Julian passed through Syria on his way to the Persian war, heard that the population was going out to a hermit in the hills, and sent soldiers with orders to stop it. They found Dometius at prayer at the mouth of the cave with two disciples, and stoned all three where they stood.",
    ],
    works: [],
  },

  {
    slug: "or-of-the-thebaid",
    iconUrl: "/saints/icons/or-of-the-thebaid.jpg",
    byname: "Abba Or",
    name: "St. Or of the Thebaid",
    epithet: "Desert Father of the Thebaid · Father of a thousand monks",
    reposed: "c. 390 (the Thebaid, Egypt)",
    feastDays: ["August 7"],
    pronoun: "his",
    shortBio:
      "One of the great fathers of the Egyptian desert, described by Palladius and by the Historia Monachorum as an old man with a snow-white beard who governed about a thousand monks in the Thebaid and whose face, they say, was that of an angel. He had spent his first years alone in the deep desert eating herbs, and could not read until, the account says, he was given the Scriptures by heart.",
    life: [
      "Palladius, who traveled Egypt around the year 388 and wrote the Lausiac History from what he saw, gives him a chapter, and the anonymous Historia Monachorum in Aegypto, written by monks who made the same journey a few years later, gives him another. Both describe an extremely old man, very tall, with a completely white beard, presiding over a settlement of monks in the Thebaid.",
      "The account says he lived his early years alone in the further desert, eating wild herbs and roots, and that he could not read, and that after long prayer he was able to recite the Scriptures from memory when they were needed. Whatever a modern reader does with that, the men who wrote it down had gone to Egypt precisely to check what they had heard, and they wrote what the community told them.",
      "He came in from the deep desert and founded monasteries in the cultivated land at the desert's edge, and something close to a thousand monks were under him by the end. The travelers describe the brothers coming out to meet visitors singing, and the old man weeping when he received them.",
      "He reposed around 390. His memory is kept on the seventh of August. His words survive only in the two travel accounts and in a handful of sayings, and this app links him to the Lausiac History rather than to a corpus of his own, because he left none.",
    ],
    works: [],
  },

  {
    slug: "aemilian-of-cyzicus",
    iconUrl: "/saints/icons/aemilian-of-cyzicus.jpg",
    byname: "Aemilian the Confessor",
    name: "St. Aemilian, Bishop of Cyzicus",
    epithet: "Bishop of Cyzicus · Confessor for the holy icons",
    reposed: "c. 820 (in exile)",
    feastDays: ["August 8"],
    see: "Cyzicus",
    pronoun: "his",
    shortBio:
      "Bishop of Cyzicus in the second iconoclast crisis. Summoned to the palace with the other bishops in 815 and ordered to accept the removal of the icons, he was the one who answered first and answered plainly, that a matter of the faith of the Church is not settled in a palace, and he was deposed and exiled and died there.",
    life: [
      "The Emperor Leo the Fifth, called the Armenian, reopened the iconoclast persecution that the Seventh Ecumenical Council had closed a generation earlier. At the end of 814 he summoned the Patriarch Nikephoros and the bishops of the capital and its neighborhood and pressed them to accept the removal of the images.",
      "Aemilian of Cyzicus was among them, with Euthymius of Sardis, Michael of Synada, Theophylact of Nicomedia and Joseph of Thessalonica. The tradition records that when the emperor demanded an answer, Aemilian spoke first: that a question of the Church's faith is examined in the Church and not in a palace, and that if the emperor wished it discussed, he should leave the room.",
      "He was deposed and sent into exile with the rest and died there about the year 820. He is called the Confessor because he did not recant and was not killed, which is the office the word names.",
      "The Church keeps his memory on the eighth of August. The icons were restored for good in 843, twenty three years after he died in exile for them.",
    ],
    works: [],
  },

  {
    slug: "myron-of-crete",
    iconUrl: "/saints/icons/myron-of-crete.jpg",
    byname: "Myron the Wonderworker",
    name: "St. Myron, Bishop of Crete",
    epithet: "Farmer · Bishop of Crete · Wonderworker",
    reposed: "c. 350 (Crete)",
    feastDays: ["August 8"],
    see: "Crete",
    pronoun: "his",
    shortBio:
      "A Cretan farmer who worked his own land and gave most of what it produced away, and who was made bishop of the island for it. The story Crete has kept about him is the one where he caught thieves in his own threshing floor, found they could not lift the sacks they had filled, helped them load the grain onto their backs, and told them not to tell anyone.",
    life: [
      "He was a landowner and a farmer of Crete, married, of good reputation, who worked his fields himself and gave away most of the harvest, so that the poor of the district came to his threshing floor as a matter of course.",
      "One night he found men in the threshing floor filling sacks from his grain. The account says they were struck motionless and could not lift what they had taken. Myron helped them load it onto their shoulders, sent them off with it, and asked them to say nothing about it, and the thing came out later because they could not keep quiet.",
      "He was ordained and in time made bishop of the island, in the years after the peace of the Church, and served into very great old age. The other account Crete tells of him is the crossing of the river Triton in flood, which he is said to have commanded to stand still until his people had passed, and then given leave to run again.",
      "He reposed about the year 350, over a hundred years old. The Church keeps his memory on the eighth of August, and the town of Agios Myron in Crete carries his name.",
    ],
    works: [],
  },

  {
    slug: "theodore-and-vasily-of-the-caves",
    iconUrl: "/saints/icons/theodore-and-vasily-of-the-caves.jpg",
    byname: "Theodore and Vasily of the Kiev Caves",
    name: "Sts. Theodore and Vasily of the Kiev Caves",
    epithet: "Monks of the Caves · Martyrs for a treasure that was not theirs",
    reposed: "1098 (Kiev)",
    feastDays: ["August 11"],
    pronoun: "their",
    shortBio:
      "Two monks of the Kiev Caves, one a wealthy man who had given everything away and then found buried treasure in his own cell and was tormented by it, the other the friend who talked him into burying it again. A prince heard the story, wanted the money, and had them both tortured to death in a single night when they would not say where it was.",
    life: [
      "Theodore had come to the Caves monastery a rich man, had given his property away, and afterward was harassed by the thought that he had been rash and would be destitute in his old age. In digging in the cave that was his cell he uncovered a buried hoard of Varangian silver and gold, and the thought became unbearable.",
      "Vasily, his friend and neighbor in the caves, argued him out of it. Theodore buried the treasure again and would not afterward say where, and by the account he was given peace about it and never troubled by the thought again.",
      "The story got out. Prince Mstislav Svyatopolkovich had Theodore brought and questioned, and when he said he had genuinely forgotten the place, had him tortured. Vasily was brought and tortured with him for the same answer. In the night, in a rage and in drink, the prince shot Vasily with an arrow, and Vasily drew it out and said the prince would die by the same. Both monks were dead by morning.",
      "The prince was killed by an arrow the following year at Vladimir. The two are buried in the Near Caves at Kiev, and the Church keeps their memory on the eleventh of August.",
    ],
    works: [],
  },

  {
    slug: "photius-and-anicetus",
    iconUrl: "/saints/icons/photius-and-anicetus.jpg",
    byname: "Anicetus and Photius of Nicomedia",
    name: "Sts. Photius and Anicetus",
    epithet: "Martyrs of Nicomedia under Diocletian",
    reposed: "c. 305 (Nicomedia)",
    feastDays: ["August 12"],
    pronoun: "their",
    shortBio:
      "An uncle and his nephew. Anicetus was a magistrate of Nicomedia who, when Diocletian set up the instruments of torture in the public square and offered rewards for informers, walked out in front of the assembly and said he was a Christian. Photius, his nephew, came out of the crowd and embraced him, and the two were killed together after three years in prison.",
    life: [
      "Nicomedia was Diocletian's eastern capital and the place where the great persecution was published in 303. The tradition sets this account there: the emperor had the engines of torture displayed in the open and promised rewards to anyone who would give up Christians.",
      "Anicetus was a member of the city's governing class. He came forward himself, told the emperor that the display was a confession of weakness, and said that he was a Christian. He was tortured, and the accounts of what he survived are of the kind the martyrologies tell.",
      "His nephew Photius came out of the crowd, embraced him publicly, and refused the offer of his life. The two were held for three years and then killed together, thrown into a heated furnace in the year 305 or thereabouts.",
      "The Church keeps them on the twelfth of August. Their relics were later translated to Constantinople.",
    ],
    works: [],
  },

  {
    slug: "diomedes-the-physician",
    iconUrl: "/saints/icons/diomedes-the-physician.jpg",
    byname: "Diomedes of Tarsus",
    name: "St. Diomedes the Physician",
    epithet: "Physician of Tarsus · Unmercenary · Martyr under Diocletian",
    reposed: "c. 298 (Nicaea, Bithynia)",
    feastDays: ["August 16"],
    pronoun: "his",
    shortBio:
      "A physician of Tarsus in Cilicia who treated bodies for nothing and used the visit to speak about Christ, and who baptized a great many of the people he had healed. He was arrested under Diocletian and died on the road before the sentence could be carried out, and the soldiers beheaded the body anyway.",
    life: [
      "He was born at Tarsus in Cilicia, the Apostle Paul's city, was trained as a physician, and practiced without taking payment, which is why the Church numbers him among the Unmercenaries. He treated whoever came, and while he treated them he preached, and the accounts say that a large number of his patients were baptized.",
      "He moved to Nicaea in Bithynia and continued there. Under Diocletian he was denounced, and soldiers were sent from the emperor to bring him.",
      "They found him on the road outside the city. The account says he asked leave to pray, prayed, and died where he knelt. The soldiers, who had orders to produce him, cut off the head and carried it back, and were blinded on the road; when the emperor ordered the head returned to the body, their sight came back and they were baptized.",
      "The Church keeps his memory on the sixteenth of August, and he is commemorated in the Orthodox tradition among the holy physicians, with Cosmas and Damian, Panteleimon and Hermolaus.",
    ],
    works: [],
  },

  {
    slug: "myron-of-cyzicus",
    iconUrl: "/saints/icons/myron-of-cyzicus.jpg",
    byname: "Myron the Presbyter",
    name: "St. Myron of Cyzicus",
    epithet: "Presbyter of Achaia · Martyr under Decius",
    reposed: "c. 250",
    feastDays: ["August 17"],
    pronoun: "his",
    shortBio:
      "A presbyter of a good and wealthy family, gentle by disposition, who was serving the liturgy on the feast of the Nativity when soldiers came into the church to take his congregation. He went out and stood between them, and the persecution turned on him instead.",
    life: [
      "He was of a well-off family in Achaia and was ordained presbyter, and the accounts are unanimous that his character was mild, that he was generous with what he had, and that he was loved by his people.",
      "On the feast of the Nativity, in the persecution of Decius, the governor Antipater came into the church with soldiers to seize the congregation at the liturgy. Myron came out from the altar and put himself in front of them and rebuked the governor, and the soldiers took him instead.",
      "He was tortured over a long period and finally beheaded, about the year 250. The Church keeps his memory on the seventeenth of August.",
    ],
    works: [],
  },

  {
    slug: "floros-and-lauros",
    iconUrl: "/saints/icons/floros-and-lauros.jpg",
    byname: "The Stonemasons of Illyricum",
    name: "Sts. Floros and Lauros",
    epithet: "Twin brothers · Stonemasons · Martyrs of Illyricum",
    reposed: "2nd century (Ulpiana, Illyricum)",
    feastDays: ["August 18"],
    pronoun: "their",
    shortBio:
      "Twin brothers, stonemasons by trade, who were hired to build a pagan temple in Illyricum, spent their wages on the poor as they earned them, and when the building was finished set a cross in it, gathered the local Christians, and kept vigil in it all night. They were thrown alive into a dry well and covered over.",
    life: [
      "They were brothers, said to be twins, trained in stonecutting at Byzantium under two Christian masters who were themselves martyred. They moved on to Illyricum and worked there.",
      "The governor of the province hired them to build a temple. They took the wage and gave it away to the poor of the district as fast as it came in, and when the work was finished they set a cross in the completed building, called together the Christians of the place, and spent the night there in prayer.",
      "The account says that the son of the pagan priest had been injured on the site and was healed, and that the priest and his son were converted, and that the whole company of local Christians, some hundreds, were burned. Floros and Lauros were sent to the governor of the region, who had them thrown into a deep dry well and the mouth of it filled in.",
      "Their relics were found uncorrupted many years later and translated to Constantinople. In the Russian tradition they became, for reasons that belong to folk piety rather than to the Life, the patrons of horses, and the eighteenth of August was for centuries the day the horses were blessed.",
    ],
    works: [],
  },

  {
    slug: "andrew-stratelates",
    iconUrl: "/saints/icons/andrew-stratelates.jpg",
    byname: "Andrew the Commander",
    name: "St. Andrew Stratelates",
    epithet: "Roman commander in Syria · Martyr with 2,593 soldiers",
    reposed: "c. 300 (the Taurus mountains, Cilicia)",
    feastDays: ["August 19"],
    pronoun: "his",
    shortBio:
      "A Roman officer in Syria under Maximian who, sent against a much larger Persian force with a small command, told his men that the gods of the empire were nothing and that they should call on Christ, and won. He and the soldiers who had called on Christ with him were baptized, dismissed the service, and were hunted down and killed in the Cilician mountains.",
    life: [
      "Andrew held the rank of tribune in the Roman army in Syria in the reign of Maximian and was already a Christian in conviction, though not yet baptized. When a large Persian force crossed the frontier he was given a small command and sent against it.",
      "Before the engagement he told his soldiers that the gods whose names they were about to invoke did not exist, and that the God who made heaven and earth would help them if they called on Him. They did, and they broke the Persian force, and the victory was reported at once to the imperial court along with the manner of it.",
      "The governor Antiochus had him brought and questioned. Andrew would not sacrifice, nor would the soldiers with him. Rather than execute a decorated commander and a body of victorious troops openly, which the accounts say was thought too dangerous, they were released and then pursued.",
      "Andrew and the men with him went into the mountains of Cilicia, where they were baptized by the bishop of Tarsus, and were caught in a defile in the Taurus and killed to a man, the tradition numbering them two thousand five hundred and ninety three. A spring is said to have opened at the place. The Church keeps them on the nineteenth of August.",
    ],
    works: [],
  },

  {
    slug: "abraham-of-smolensk",
    iconUrl: "/saints/icons/abraham-of-smolensk.jpg",
    byname: "Abraham the Preacher",
    name: "St. Abraham of Smolensk",
    epithet: "Priest-monk of Smolensk · Preacher · Wonderworker",
    reposed: "c. 1221 (Smolensk)",
    feastDays: ["August 21"],
    pronoun: "his",
    shortBio:
      "A priest-monk of Smolensk who preached constantly, in a century when preaching in Rus was rare, and drew such crowds that the clergy of the city accused him of heresy and of leading the people astray. He was tried, forbidden to serve, and vindicated when a drought that had gripped the city broke on the day he was restored.",
    life: [
      "He was the only surviving child of a wealthy Smolensk family, born after twelve daughters, and when his parents died he gave the inheritance to the poor and the monasteries and entered the monastery of the Dormition outside Smolensk. He was tonsured and later ordained.",
      "What made him unusual was that he preached, and that he read: the Life written by his disciple Ephraim says he worked through the Fathers and taught out of them, and had icons painted of the Last Judgment and of the trial of the soul and preached on them. The city came out to hear him, and he heard confessions for hours a day.",
      "The clergy of Smolensk brought charges against him before the bishop, accusing him of false teaching, of reading forbidden books, and of drawing the people away. He was tried, and the charges failed, but he was silenced and confined to his monastery.",
      "A drought followed and would not break. The Life says the bishop was told to lift the ban, that he called Abraham back and asked his prayers, and that the rain came before he had reached his own monastery again. He was given the abbacy of the monastery of the Holy Cross and served there until his repose, about the year 1221. His Life by Ephraim is one of the best pieces of writing to survive from pre-Mongol Rus.",
    ],
    works: [],
  },

  {
    slug: "agathonicus-of-nicomedia",
    iconUrl: "/saints/icons/agathonicus-of-nicomedia.jpg",
    byname: "Agathonicus and companions",
    name: "St. Agathonicus of Nicomedia",
    epithet: "Martyr under Maximian · Killed at Selymbria",
    reposed: "c. 305 (Selymbria, Thrace)",
    feastDays: ["August 22"],
    pronoun: "his",
    shortBio:
      "A man of noble family at Nicomedia who converted a number of pagans, including some of the imperial household, and was taken with several companions when the persecution reached them. They were marched west toward the capital and killed on the road at Selymbria in Thrace.",
    life: [
      "He was of a distinguished Nicomedian family and used the standing it gave him to argue for the faith, and the accounts credit him with the conversion of a number of educated pagans, among them men connected to the court.",
      "The official Eutolmius, sent into the region against the Christians, took the ascetic Zoticus and his disciples, who were killed on the spot, and then arrested Agathonicus with his companions Princeps, Theoprepius, Acindynus and Severian.",
      "They were made to walk toward Byzantium in chains. Theoprepius and Acindynus could not keep up and were killed on the road, and Princeps died of the treatment. The rest reached Selymbria in Thrace, where Agathonicus was interrogated a final time and beheaded with the others, about the year 305.",
      "A church was built over the grave, and the Emperor Constantine is credited with enlarging it. The Church keeps his memory on the twenty second of August.",
    ],
    works: [],
  },

  {
    slug: "lupus-of-thessaloniki",
    iconUrl: "/saints/icons/lupus-of-thessaloniki.jpg",
    byname: "Lupus the Servant",
    name: "St. Lupus of Thessaloniki",
    epithet: "Servant of St. Demetrius · Martyr under Maximian",
    reposed: "c. 306 (Thessaloniki)",
    feastDays: ["August 23"],
    pronoun: "his",
    shortBio:
      "The servant of St. Demetrius of Thessaloniki, who was with him at the end. He dipped his master's ring and the hem of his garment in the blood, and the accounts say that everything he touched with them afterward was healed, until the authorities understood where it was coming from and took him too.",
    life: [
      "St. Demetrius of Thessaloniki was speared in the baths of the city in the persecution under Maximian. Lupus was his servant and was present.",
      "He took his master's ring and dipped it, and the hem of his own garment, in the blood. With them, the account says, he healed the sick of Thessaloniki in numbers, and the city knew about it quickly.",
      "The emperor was still in Thessaloniki. Lupus was arrested, and the tradition says the first attempts on him failed and that he asked for and received baptism before the end. He was beheaded, about the year 306.",
      "The Church keeps him on the twenty third of August, the day of the leavetaking of the Dormition. He is one of the small number of saints whose whole recorded story is his relation to another saint, and the Church has never regarded that as a lesser thing.",
    ],
    works: [],
  },

  {
    slug: "peter-of-moscow",
    iconUrl: "/saints/icons/peter-of-moscow.jpg",
    byname: "Peter the Wonderworker",
    name: "St. Peter, Metropolitan of Moscow",
    epithet: "Metropolitan of All Rus · The hierarch who moved the see to Moscow",
    born: "c. 1260 (Volhynia)",
    reposed: "December 21, 1326 (Moscow)",
    feastDays: ["August 24", "December 21"],
    see: "Kiev and All Rus",
    pronoun: "his",
    shortBio:
      "Metropolitan of all Rus in the years when the country was under the Horde and had no capital worth the name. He moved his residence to Moscow, then a minor town, and told its prince to build a stone cathedral to the Dormition and that the city would rise above all the others. He was buried in the wall of it before it was finished.",
    life: [
      "He was born in Volhynia about 1260, entered a monastery at twelve, was an icon painter, and founded a monastery on the river Rata. He was consecrated Metropolitan of Kiev and All Rus at Constantinople in 1308.",
      "His years in office were spent traveling a country that had been broken by the Mongol invasion and was quarreling with itself, and he was accused before the Patriarch by the party of Tver and cleared at a council at Pereyaslavl in 1311.",
      "He settled at last at Moscow, which was then a small principality of no particular standing, and worked with its prince Ivan Kalita. The Life records what he told him: to build a stone church to the Dormition of the Theotokos in the Kremlin, and that if he did, the city would be exalted above all the cities of Rus and the hierarchs would live in it. The cathedral was begun in 1326.",
      "Peter died on the twenty first of December of that year and was buried in the wall of the unfinished church, and Moscow became what he had said it would. He was glorified in 1339. The Church keeps the twenty fourth of August for the translation of his relics into the rebuilt Dormition Cathedral in 1479, and the twenty first of December for his repose.",
    ],
    works: [
      {
        slug: "life-of-peter-of-moscow",
        title: "St. Peter of Moscow in Mouravieff",
        subtitle: "How the see came to Moscow",
        year: "1838",
        blurb:
          "Mouravieff's chapter on the monk of Ratno made metropolitan of all Russia: the synod where he forgave his accuser, the khan's charter for the Church, and his word to the Great Prince John that Moscow would be glorious. In the public-domain English of 1842.",
        topics: ["Episcopate", "Humility"],
      },
    ],
  },

  {
    slug: "adrian-and-natalia",
    iconUrl: "/saints/icons/adrian-and-natalia.jpg",
    byname: "Adrian and Natalia of Nicomedia",
    name: "Sts. Adrian and Natalia",
    epithet: "Officer of the imperial court and his wife · Martyrs of Nicomedia",
    reposed: "c. 305 (Nicomedia)",
    feastDays: ["August 26"],
    pronoun: "their",
    shortBio:
      "The head of the imperial court's judicial office at Nicomedia, twenty eight years old and a pagan, who watched twenty three Christians being tortured, asked them what they expected to get for it, and put his own name on the register. His wife Natalia, a secret Christian, spent the weeks that followed getting into the prison in disguise to keep him from weakening.",
    life: [
      "Adrian was an officer of the court at Nicomedia under Maximian, in charge of the praetorium, and he was present when a group of twenty three Christians taken in a cave outside the city were brought in and tortured. He asked them what reward they were expecting, and the answer they gave him was the one from the Apostle: what eye has not seen, nor ear heard.",
      "He told the clerks to add his name to the list of the accused. He was twenty eight and had been married thirteen months.",
      "Natalia, his wife, was a Christian and had kept it from him. When the news came that he was in prison she came to the prison and got in, cut her hair and dressed as a man to keep getting in, and served the prisoners. When Adrian was released briefly to bring her word of the date, she shut the door in his face, believing he had recanted, until he explained.",
      "The end was brutal even by the standard of these accounts: the prisoners' limbs were broken on an anvil, and Natalia was there, and held her husband's hands to it. She carried away one of his hands and afterward crossed to Byzantium with the relics, where she died soon after. The Church keeps them both on the twenty sixth of August.",
    ],
    works: [],
  },

  {
    slug: "phanourios-the-newly-revealed",
    iconUrl: "/saints/icons/phanourios-the-newly-revealed.jpg",
    byname: "Phanourios of Rhodes",
    name: "St. Phanourios the Newly-Revealed",
    epithet: "Great-martyr · Made known by his icon at Rhodes",
    reposed: "date unknown",
    feastDays: ["August 27"],
    pronoun: "his",
    shortBio:
      "A martyr about whom nothing was known until his icon was dug out of a ruined church at Rhodes in the fifteenth century, with twelve scenes of his trial and death painted around him and his name written above. The Church accepted the icon as the record, and has venerated him ever since on the evidence of a painting.",
    life: [
      "The account is that in the years of the Frankish rule at Rhodes, workmen clearing rubble outside the walls uncovered the ruins of a church and, in it, a number of icons, all of them ruined by time except one, which was intact.",
      "It showed a young soldier holding a cross with a lighted candle set in it, and around him twelve scenes: standing before the judge, beaten, in prison, scraped, burned, thrown to the beasts, crushed under a stone, and at the last standing in the fire. His name was written on it, Phanourios, and the name itself means the one who reveals, or the one made manifest.",
      "The metropolitan of Rhodes, Nilus, took the icon as sufficient and asked leave of the Latin authorities to restore the church, which was given. No Life, no Acts and no date have ever been recovered. What the Church has of him is the icon and the twelve scenes on it.",
      "He is invoked for things that are lost, which is a play on his name that has become part of the tradition, and the loaf called the phanouropita is baked for his feast and given away, by custom in memory of his mother. The Church keeps his memory on the twenty seventh of August.",
    ],
    works: [],
  },

  {
    slug: "job-of-pochaev",
    iconUrl: "/saints/icons/job-of-pochaev.jpg",
    byname: "Job of Pochaev",
    name: "St. Job of Pochaev",
    epithet: "Abbot of Pochaev · Defender of Orthodoxy in Volhynia · Printer",
    born: "c. 1551 (Pokutia, Galicia)",
    reposed: "October 28, 1651 (Pochaev)",
    feastDays: ["August 28", "October 28"],
    pronoun: "his",
    shortBio:
      "Abbot of Pochaev in the century when the Union of Brest was being pressed on the Orthodox of the Polish-Lithuanian lands by law and by force. He held the monastery, ran its press, wrote against the Union, and defended the house through twenty years of litigation and armed raids. He lived past a hundred.",
    life: [
      "He was born John Zalizo in Galicia about 1551 and entered the monastery of the Transfiguration at Ugornitsy at twelve. He was tonsured, ordained, and became known well beyond his own house, and Prince Constantine of Ostrog, the great lay patron of the Orthodox in the Commonwealth, brought him to the Dubno monastery, where he was abbot for over twenty years.",
      "The Union of Brest was concluded in 1596 and the Orthodox of those lands lost their legal standing. Job left Dubno for the mountain at Pochaev in Volhynia, where there was a small brotherhood and the Pochaev icon of the Theotokos, and he was made abbot there against his wish.",
      "He built the monastery into the Orthodox stronghold of the region: a stone church, a press that printed Orthodox books when printing them was the point of the fight, and a school. He wrote against the Union himself. He also spent two decades in the courts, defending the monastery's lands against a neighboring lord who raided them and once carried off the monastery's property outright.",
      "He kept a severe personal rule through all of it and is said to have spent days at a time in a cave on the mountain. He reposed on the twenty eighth of October, 1651, at about a hundred years old. His relics were uncovered in 1659 and he was glorified. The Church keeps the twenty eighth of August for the uncovering of his relics and the twenty eighth of October for his repose.",
    ],
    works: [],
  },

  {
    slug: "alexander-of-svir",
    iconUrl: "/saints/icons/alexander-of-svir.jpg",
    byname: "Alexander of Svir",
    name: "St. Alexander of Svir",
    epithet: "Abbot of the Holy Trinity on the Svir · Seer of the Holy Trinity",
    born: "June 15, 1448 (Mandera, on the Oyat)",
    reposed: "August 30, 1533 (the Svir monastery)",
    feastDays: ["August 30", "April 17"],
    pronoun: "his",
    shortBio:
      "A monk of Valaam who went off alone into the forest between Lakes Ladoga and Onega and lived there seven years without seeing anyone. He is the only saint of the Russian Church to whom the tradition ascribes an appearance of the Holy Trinity as three men, as to Abraham at Mamre, and the monastery he founded on the river Svir became one of the great houses of the Russian north.",
    life: [
      "He was born Amos in 1448 in a village on the Oyat river, of peasant parents, and went north to Valaam at nineteen against their wishes. He was tonsured Alexander and spent about thirteen years there, part of it as a hermit on one of the islands.",
      "About 1485 he left for the mainland forest near the river Svir and lived alone in it for seven years, seeing no one, on what the forest gave. He was found by a hunter, and after that people began to come, and a brotherhood grew up around him that he did not want and did not refuse.",
      "The Life records that in the twenty third year of his life there, at prayer at night, a great light filled the place and three men came in to him in shining garments, and told him to build a church and gather a house in the name of the Father and the Son and the Holy Spirit. He asked in whose name the church was to be dedicated, and was told, in the name of the Trinity. Russian iconography has a distinct type for it, and it is unique in the Russian calendar.",
      "He was made abbot against his will by the archbishop of Novgorod, and remained the poorest and least-served man in his own monastery. He reposed on the thirtieth of August, 1533, aged eighty five. His relics were uncovered incorrupt in 1641, were seized by the Soviet authorities in 1918 and displayed as an exhibit, and were found again and returned to the monastery in 1998. The Church keeps his memory on the thirtieth of August and on the seventeenth of April.",
    ],
    works: [],
  },

  {
    slug: "patriarchs-alexander-john-paul",
    iconUrl: "/saints/icons/patriarchs-alexander-john-paul.jpg",
    byname: "Three Patriarchs of Constantinople",
    name: "Sts. Alexander, John and Paul the New",
    epithet: "Patriarchs of Constantinople · Commemorated together",
    reposed: "Alexander 340; John 595; Paul 784",
    feastDays: ["August 30"],
    see: "Constantinople",
    pronoun: "their",
    shortBio:
      "Three patriarchs of the capital, four centuries apart, kept on one day: Alexander, who was patriarch when Arius was to be received back into communion and prayed instead; John the Faster, who was the first to be called Ecumenical Patriarch and the most ascetic man ever to hold the office; and Paul the Fourth, who served under the iconoclasts, could not bear it, and resigned.",
    life: [
      "Alexander was bishop of Constantinople from 314 and represented the see at the First Ecumenical Council. In 336 the Emperor Constantine, persuaded that Arius had signed an acceptable confession, ordered that he be received back into communion in the church of the capital, and Alexander was to do it. He shut himself in and prayed that either he or Arius should be taken first. Arius died that day, on the way to the church. Alexander reposed in 340.",
      "John the Fourth, called the Faster, was patriarch from 582 to 595. He was famous for an austerity that was extreme even by the standard of the time, for giving away everything the see had, and for the penitential canons that circulate under his name. He was the first bishop of Constantinople to use the title Ecumenical Patriarch, which drew a sharp objection from St. Gregory the Great at Rome and became, centuries later, one of the standing points of dispute between the sees.",
      "Paul the Fourth, called the New, was made patriarch in 780 under the iconoclast regime and had to sign the customary undertaking against the icons in order to take office. It broke him. In 784 he left the patriarchate without warning, entered a monastery, and told the Empress Irene and the council that came to ask why, that the Church was in error and that a council must be called to restore the icons. He died a monk soon after. The council he demanded met at Nicaea in 787.",
      "The Church keeps the three of them together on the thirtieth of August.",
    ],
    works: [],
  },

  {
    slug: "stephen-the-protomartyr",
    iconUrl: "/saints/icons/stephen-the-protomartyr.jpg",
    byname: "The First Martyr",
    name: "St. Stephen the Protomartyr",
    epithet: "First of the Seven Deacons · First martyr of the Church · Archdeacon",
    reposed: "c. 34 (stoned outside Jerusalem)",
    feastDays: ["December 27", "August 2"],
    pronoun: "his",
    shortBio:
      "The first of the seven men the apostles laid hands on to serve the tables of the Jerusalem church, and the first Christian to be killed for the Name. His defense before the Sanhedrin is the longest speech in the Book of Acts, and Saul of Tarsus was standing there holding the coats.",
    life: [
      "The Greek-speaking widows of the Jerusalem church were being overlooked in the daily distribution, and the apostles would not leave the word of God to serve tables, so the assembly chose seven men of good report, full of the Spirit and of wisdom, and Stephen is named first among them. That is where the diaconate begins.",
      "The Acts says he did great wonders and signs among the people, and that men from the synagogue of the Freedmen disputed with him and were not able to resist the wisdom and the spirit by which he spoke. They brought false witnesses and charged him with speaking against the Temple and the Law, and the council looked at him, the text says, and saw his face as it had been the face of an angel.",
      "His answer is the seventh chapter of Acts: the whole history of Israel retold from Abraham forward as a history of God meeting His people outside the land and outside the Temple, and of the people refusing the ones He sent. It ends with the charge that they had betrayed and murdered the Righteous One, and they stopped their ears.",
      "They ran him out of the city and stoned him, and the witnesses laid their clothes at the feet of a young man named Saul. He saw the heavens opened and the Son of Man standing at the right hand of God, and he died praying for the men who were killing him, which is the second time in the New Testament that prayer is made and the first was from the Cross.",
      "His relics were found at Kaphar Gamala near Jerusalem in the year 415, an event the Church commemorates in its own right, and were translated to Constantinople and later to Rome. The Church keeps his memory on the twenty seventh of December, on the day after the Nativity, and again on the second of August for the translation of the relics.",
    ],
    works: [
      {
        slug: "the-martyrdom-of-stephen",
        title: "The Martyrdom of St. Stephen",
        subtitle: "In the Acts of the Apostles",
        year: "1st century",
        blurb:
          "The Acts of the Apostles from the choosing of the seven to his burial: his defense before the council and his stoning, in the King James Version.",
        topics: ["Scripture", "Martyrdom"],
      },
    ],
  },

  {
    slug: "prophet-micah",
    iconUrl: "/saints/icons/prophet-micah.jpg",
    byname: "Micah the Morasthite",
    name: "The Prophet Micah",
    epithet: "One of the Twelve Minor Prophets · Contemporary of Isaiah",
    reposed: "8th century BC (Judah)",
    feastDays: ["August 14"],
    pronoun: "his",
    shortBio:
      "A prophet of the small town of Moresheth in the Judean lowlands, who prophesied under Jotham, Ahaz and Hezekiah, in the years the northern kingdom fell to Assyria. He named Bethlehem as the birthplace of the Ruler whose goings forth have been from of old, seven hundred years before the Magi were sent there on the strength of it.",
    life: [
      "Micah was from Moresheth-Gath, a country town in the Judean lowlands rather than the capital, and the difference shows in his book: his anger is at what the landowners and the courts of Jerusalem were doing to the smallholders of places like his own, at judges who ruled for a bribe, priests who taught for hire, and prophets who prophesied for money.",
      "He prophesied in the reigns of Jotham, Ahaz and Hezekiah of Judah, the same decades as Isaiah at Jerusalem and Hosea in the north, and he saw Samaria fall to Assyria and Sennacherib's army come up into Judah.",
      "Two passages of his are among the best known in the prophets. The first is the word about Bethlehem Ephratha, little among the thousands of Judah, out of which shall come forth the One who is to be ruler in Israel, whose goings forth have been from of old, from everlasting: the verse the chief priests quoted to Herod when the Magi asked where the King was to be born. The second is the answer to the question of what the Lord requires, which is to do justly, to love mercy, and to walk humbly with God.",
      "The Book of Micah is in this app in full in the Brenton Septuagint. The Church commemorates him on the fourteenth of August, and he is not to be confused with the earlier Micah son of Imlah, who confronted Ahab and is commemorated on the fifth of January.",
    ],
    works: [],
  },

  {
    slug: "prophet-samuel",
    iconUrl: "/saints/icons/prophet-samuel.jpg",
    byname: "Samuel the Seer",
    name: "The Prophet Samuel",
    epithet: "Last of the Judges · The prophet who anointed Saul and David",
    reposed: "11th century BC (Ramah)",
    feastDays: ["August 20"],
    pronoun: "his",
    shortBio:
      "Asked of God by a barren woman and given back to Him, he grew up sleeping in the sanctuary at Shiloh and was called by name in the night while he was still a boy. He was the last of the judges of Israel, the prophet who anointed both its first king and its greatest, and the one who told Saul that obedience is better than sacrifice.",
    life: [
      "Hannah, childless and taunted for it, prayed at the sanctuary at Shiloh so intently that the priest Eli took her for drunk, and vowed that if she were given a son she would give him to the Lord for his whole life. Samuel was born, and she kept the vow and brought him to Shiloh when he was weaned, and her song of thanksgiving is the model the Church hears again in the Magnificat.",
      "The boy slept in the temple where the ark of God was, and the word of the Lord was rare in those days. He was called three times in the night and three times went to Eli, until Eli understood, and told him what to say. The word he was given was against Eli's own house.",
      "He judged Israel from Ramah and rode a circuit of the towns, and he was the last man to hold the country together without a king. When the people demanded a king so that they might be like the other nations, he warned them exactly what a king would take from them, and then anointed the one God chose, Saul the son of Kish.",
      "When Saul spared what he had been told to destroy and made an offering of it, Samuel gave him the answer that has been quoted against religious display ever since: that to obey is better than sacrifice, and to hearken than the fat of rams. He anointed David at Bethlehem while Saul still reigned, and he died at Ramah and all Israel mourned him.",
      "The books of Kingdoms that carry his story are in this app in full in the Brenton Septuagint. His relics were translated to Constantinople in 406. The Church keeps his memory on the twentieth of August.",
    ],
    works: [],
  },

  // The writers of the Old Testament readings the Church reads most (2.1, his word of 2026-12-12, "add moses
  // isaiah and solomon too"), so the Calendar's readings wear their icons (lib/calendar/readingWriters.ts). No
  // life of ours: the facts, and each Life in Scripture's own words (scripts/menologion/moses-isaiah-lives.mjs).
  {
    slug: "prophet-moses",
    iconUrl: "/saints/icons/prophet-moses.jpg",
    byname: "Moses the God-seer",
    name: "The Prophet Moses",
    epithet: "The Lawgiver",
    reposed: "1531 BC (the land of Moab)",
    feastDays: ["September 4"],
    pronoun: "his",
    shortBio:
      "Of the tribe of Levi, put by his mother in an ark by the river and taken up by the daughter of Pharao, who called him Moses. The Lord spoke to him from the bush that burned and was not consumed and sent him to bring Israel out of Egypt; he received the Law on mount Sina, and died in the land of Moab, within sight of the land of promise.",
    entrySource:
      "Exodus, Numbers and Deuteronomy, in Brenton's Septuagint (1851); the Gospel of St. Matthew and the Epistle to the Hebrews (King James Version)",
    life: [],
    works: [
      {
        slug: "life-of-moses",
        title: "The Life of the Prophet Moses",
        subtitle: "From the books of the Law, the Gospel and the Epistle to the Hebrews",
        year: "Before Christ to the 1st century",
        blurb:
          "His birth and his flight, his calling at the bush, the crossing of the sea, the forty days on the mountain and his glorified face, the Lord's word that He speaks with him mouth to mouth, and his death on the mount of Nabau; then the Transfiguration, where he appeared with Elias, and the faith of Moses in the Epistle to the Hebrews. In Brenton's Septuagint and the King James Version.",
        topics: ["Scripture", "Prophecy", "Faith"],
      },
    ],
  },

  {
    slug: "prophet-isaiah",
    iconUrl: "/saints/icons/prophet-isaiah.jpg",
    byname: "Esaias the son of Amos",
    name: "The Prophet Isaiah",
    epithet: "Prophet at Jerusalem",
    reposed: "8th century BC",
    feastDays: ["May 9"],
    pronoun: "his",
    shortBio:
      "Esaias the son of Amos, who prophesied at Jerusalem in the reigns of Ozias, Joatham, Achaz and Ezekias, kings of Juda. In the year king Ozias died he saw the Lord on a high throne among the seraphs, and one of them touched his lips with a coal from the altar; he gave king Achaz the sign of the virgin who shall conceive and bring forth a son, and stood with Ezekias when the Assyrians came against Jerusalem.",
    entrySource:
      "The Book of Isaiah and Sirach 48, in Brenton's Septuagint (1851); the Gospels of St. Luke and St. John (King James Version)",
    life: [],
    works: [
      {
        slug: "life-of-isaiah",
        title: "The Life of the Prophet Isaiah",
        subtitle: "From his own book, Sirach and the Gospels",
        year: "Before Christ to the 1st century",
        blurb:
          "The opening of his book, his vision of the Lord on His throne and the seraph's coal, the sign of the virgin given to Achaz, his word to Ezekias in the siege and the shadow turned back on the dial, Sirach's praise of him, and the Gospels' witness: the Lord reading his book at Nazareth, and St. John's word that he saw His glory. In Brenton's Septuagint and the King James Version.",
        topics: ["Scripture", "Prophecy", "Faith"],
      },
    ],
  },

  // Five more of the Old Testament's writers (2.1, his word of 2026-12-12, "add ezekiel jeremiah zechariah joel and
  // amos too"), the books of Lent's lessons that wore no icon. As Moses and Isaiah: the facts and each Life in
  // Scripture's own words (scripts/menologion/five-prophets-lives.mjs); icons cut from their read-aloud covers.
  {
    slug: "prophet-jeremiah",
    iconUrl: "/saints/icons/prophet-jeremiah.jpg",
    byname: "Jeremias the son of Chelcias",
    name: "The Prophet Jeremiah",
    epithet: "Prophet at Jerusalem in its fall",
    reposed: "6th century BC",
    feastDays: ["May 1"],
    pronoun: "his",
    shortBio:
      "Jeremias the son of Chelcias, of the priests in Anathoth in the land of Benjamin, appointed a prophet to the nations while he was still a child: “Before I formed thee in the belly, I knew thee.” He prophesied in the last years of Jerusalem, was cast into the dungeon and drawn out by Abdemelech the Ethiopian, lamented the city made desolate, and was carried down into Egypt with the remnant of Juda.",
    entrySource:
      "The books of Jeremiah and Lamentations and 2 Maccabees, in Brenton's Septuagint (1851); the Gospel of St. Matthew (King James Version)",
    life: [],
    works: [
      {
        slug: "life-of-jeremiah",
        title: "The Life of the Prophet Jeremiah",
        subtitle: "From his own books, the Maccabees and the Gospel",
        year: "Before Christ to the 1st century",
        blurb:
          "His calling while still a child, the word that was a burning fire flaming in his bones, the dungeon and Abdemelech who drew him out, his going down into Egypt with the remnant of Juda, his lamentation over Jerusalem, the tabernacle and the ark he hid in a cave of the mountain, and the vision of Judas Maccabeus, who saw him as one who prays much for the people; then the Gospel's word of Rachel weeping for her children. In Brenton's Septuagint and the King James Version.",
        topics: ["Scripture", "Prophecy", "Faith"],
      },
    ],
  },

  {
    slug: "prophet-ezekiel",
    iconUrl: "/saints/icons/prophet-ezekiel.jpg",
    byname: "Jezekiel the son of Buzi",
    name: "The Prophet Ezekiel",
    epithet: "Prophet among the captives in Babylon",
    reposed: "6th century BC",
    feastDays: ["July 21"],
    pronoun: "his",
    shortBio:
      "Jezekiel the priest, the son of Buzi, among the captives of Juda by the river of Chobar in the land of the Chaldeans, where the heavens were opened and he saw visions of God. He was given a volume to eat that was in his mouth as sweet as honey, was shown the valley of dry bones that the breath entered, and the outer gate of the sanctuary that is shut, for the Lord God of Israel shall enter by it.",
    entrySource:
      "The Book of Ezekiel and Sirach 49, in Brenton's Septuagint (1851)",
    life: [],
    works: [
      {
        slug: "life-of-ezekiel",
        title: "The Life of the Prophet Ezekiel",
        subtitle: "From his own book and Sirach",
        year: "Before Christ",
        blurb:
          "The heavens opened by the river of Chobar and the likeness of the glory of the Lord upon the throne, the volume he was given to eat, the valley of dry bones that the breath entered, the gate that is shut, and Sirach's word of the vision shown him upon the chariot of the cherubims. In Brenton's Septuagint.",
        topics: ["Scripture", "Prophecy", "Faith"],
      },
    ],
  },

  {
    slug: "prophet-zechariah",
    iconUrl: "/saints/icons/prophet-zechariah.jpg",
    byname: "Zechariah the Sickle-seer",
    name: "The Prophet Zechariah",
    epithet: "One of the Twelve Minor Prophets",
    feastDays: ["February 8"],
    pronoun: "his",
    shortBio:
      "Zacharias the son of Barachias, the son of Addo, who prophesied with Aggaeus in the second year of Darius, when the house of God at Jerusalem was begun again. He saw a flying sickle, and foretold the King coming to Sion, just, and a Saviour, meek and riding on an ass.",
    entrySource:
      "The books of Zechariah and Ezra, in Brenton's Septuagint (1851); the Gospel of St. Matthew (King James Version); his day, February 8, as the Orthodox Church in America's calendar keeps it",
    life: [],
    works: [
      {
        slug: "life-of-zechariah",
        title: "The Life of the Prophet Zechariah",
        subtitle: "From his own book, Ezra and the Gospel",
        year: "Before Christ to the 1st century",
        blurb:
          "The word of the Lord that came to him in the second year of Darius, his prophesying with Aggaeus when the house of God was begun again, the flying sickle he saw, and the King coming to Sion meek and riding on an ass, which the Gospel tells fulfilled. In Brenton's Septuagint and the King James Version.",
        topics: ["Scripture", "Prophecy", "Faith"],
      },
    ],
  },

  {
    slug: "prophet-joel",
    iconUrl: "/saints/icons/prophet-joel.jpg",
    byname: "Joel the son of Bathuel",
    name: "The Prophet Joel",
    epithet: "One of the Twelve Minor Prophets",
    reposed: "9th century BC",
    feastDays: ["October 19"],
    pronoun: "his",
    shortBio:
      "Joel the son of Bathuel, one of the Twelve, who called the people to turn to the Lord with all their heart, with fasting and weeping, and to rend their hearts and not their garments, and foretold that the Lord would pour out of His Spirit upon all flesh. On the day of Pentecost St. Peter declared it fulfilled.",
    entrySource:
      "The Book of Joel, in Brenton's Septuagint (1851); the Acts of the Apostles (King James Version)",
    life: [],
    works: [
      {
        slug: "life-of-joel",
        title: "The Life of the Prophet Joel",
        subtitle: "From his own book and the Acts",
        year: "Before Christ to the 1st century",
        blurb:
          "The word of the Lord that came to him, his call to turn to the Lord with fasting and to rend the heart and not the garments, the promise of the Spirit poured out upon all flesh, and St. Peter's sermon at Pentecost that names him. In Brenton's Septuagint and the King James Version.",
        topics: ["Scripture", "Prophecy", "Faith"],
      },
    ],
  },

  {
    slug: "prophet-amos",
    iconUrl: "/saints/icons/prophet-amos.jpg",
    byname: "Amos of Thecue",
    name: "The Prophet Amos",
    epithet: "One of the Twelve Minor Prophets",
    feastDays: ["June 15"],
    pronoun: "his",
    shortBio:
      "A herdman and gatherer of sycamore fruits of Thecue, whom the Lord took from the sheep to prophesy to Israel in the days of Ozias king of Juda and Jeroboam king of Israel. He called for judgment to roll down as water and righteousness as an impassable torrent, and foretold that the Lord would raise up the tabernacle of David that is fallen; St. James cited it at the council of the apostles in Jerusalem.",
    entrySource:
      "The Book of Amos, in Brenton's Septuagint (1851); the Acts of the Apostles (King James Version)",
    life: [],
    works: [
      {
        slug: "life-of-amos",
        title: "The Life of the Prophet Amos",
        subtitle: "From his own book and the Acts",
        year: "Before Christ to the 1st century",
        blurb:
          "The words that came to him out of Thecue, the herdman the Lord took from the sheep, his word against feasts without judgment, the tabernacle of David to be raised again, and St. James's word at the council in Jerusalem that cites it. In Brenton's Septuagint and the King James Version.",
        topics: ["Scripture", "Prophecy", "Faith"],
      },
    ],
  },

  {
    slug: "saint-george",
    iconUrl: "/saints/icons/saint-george.jpg",
    name: "St. George the Trophy-bearer",
    epithet: "Soldier of the Roman army · Great-martyr · Trophy-bearer",
    born: "c. 275 (Cappadocia)",
    reposed: "April 23, 303 (beheaded at Nicomedia)",
    feastDays: ["April 23"],
    pronoun: "his",
    shortBio:
      "An officer of the Roman army who refused to renounce Christ during the persecution under Diocletian and was beheaded at Nicomedia. He is counted among the great-martyrs and called the Trophy-bearer.",
    life: [
      "George was born in Cappadocia in the second half of the third century and rose to rank in the Roman army. When the persecution under Diocletian began he declared himself a Christian rather than conceal it, and was tortured and beheaded at Nicomedia on the twenty-third of April, 303.",
      "He is venerated as a great-martyr and titled the Trophy-bearer. His relics were taken to Lydda in Palestine, where a church was raised over them, and his feast is kept on the day of his death.",
      "In iconography he is shown as a young beardless soldier in armour, most often with a spear, and in the best known composition mounted and striking a serpent. The image filed here is the standing form: armour beneath a red cloak, an upright spear, a sword and shield at his side.",
    ],
    works: [],
  },

  // The stylites, the pillar-saints. See docs/editorial/stylites.md for the
  // sources behind each entry and for what is deliberately not claimed.
  {
    slug: "symeon-the-stylite",
    iconUrl: "/saints/icons/symeon-the-stylite.jpg",
    name: "St. Symeon the Stylite",
    epithet: "Pillar-saint · Ascetic of Syria · The Elder",
    byname: "The First of the Pillar-Saints",
    born: "c. 388 (Sisan, Syria)",
    reposed: "September 2, 459 (on his pillar, near Antioch)",
    feastDays: ["September 1"],
    pronoun: "his",
    shortBio:
      "The Syrian ascetic who withdrew to the top of a pillar and stayed there some thirty-six years, teaching and judging disputes from it. He is the first of the pillar-saints, and the whole stylite way is named after him.",
    life: [
      "Symeon was born about the year 388 at Sisan in Syria, the son of shepherds, and entered monastic life while still young. His austerity was severe enough that the community he first joined asked him to leave it, and he went on alone, living for a time enclosed and then on a small hill, where the crowds who came to him for prayer and counsel grew until he had no stillness left.",
      "In 423 he answered that crowd in a way nobody had answered it before: he built a pillar and lived on top of it. The first was low, a little more than nine feet high. He raised it more than once over the years, and the last stood, so far as the accounts allow us to say, over fifty feet from the ground. There was a railing at the top and no shelter. He remained there, through the heat and the winter rain of the Syrian uplands, for about thirty-six years.",
      "It was not a retreat from people. From the pillar he preached twice a day, settled quarrels, wrote to bishops and to emperors, and received a stream of visitors from as far as Gaul and Britain, so that the pillar became one of the best known places in the Christian East. Both those who admired him and those who doubted him agreed on the strangeness of it, and the bishops of Syria tested his obedience before they accepted the manner of his life.",
      "He died on his pillar on Friday the second of September, 459. His body was carried to Antioch, and a great church, the Qal'at Sim'an, was raised around the pillar itself, whose remains still stand. The Church keeps his memory on the first of September, the beginning of the church year, one day before the day of his death.",
      "After him the way of the pillar was taken up by others for centuries, in Syria, in Asia Minor, at Constantinople and later in the Russian lands. Daniel the Stylite, who knew him, carried it to the capital, and Symeon of the Wonderful Mountain took his name and his manner of life near Antioch a century later.",
    ],
    works: [],
  },

  {
    slug: "daniel-the-stylite",
    iconUrl: "/saints/icons/daniel-the-stylite.jpg",
    name: "St. Daniel the Stylite",
    epithet: "Pillar-saint · Ascetic of Constantinople",
    born: "Syria (fifth century)",
    reposed: "c. 493 (near Constantinople)",
    feastDays: ["December 11"],
    pronoun: "his",
    shortBio:
      "A Syrian who saw Symeon the Stylite on his pillar, took up the same life near Constantinople, and was consulted there by two emperors.",
    life: [
      "Daniel was a Syrian by birth and a monk from boyhood. He went to see Symeon the Stylite, who was then living on his pillar in the Syrian hills, and the visit settled the shape of the rest of his life.",
      "He established himself near Constantinople and took to a pillar of his own, within reach of the capital rather than in the desert. That nearness is what distinguishes him: the pillar stood where the business of the empire passed by it, and he was visited on it by both the Emperor Leo and the Emperor Zeno, who came for his counsel and his prayers.",
      "He is said to have kept the pillar for more than thirty years and to have come down from it only once, in a crisis of the city's affairs. He died about the year 493, and his memory is kept on the eleventh of December.",
    ],
    works: [],
  },

  {
    slug: "symeon-of-the-wonderful-mountain",
    iconUrl: "/saints/icons/symeon-of-the-wonderful-mountain.v2.jpg",
    name: "St. Symeon Stylites the Younger",
    epithet: "Pillar-saint · Ascetic of the Wonderful Mountain",
    byname: "Of the Wonderful Mountain",
    born: "521 (Antioch)",
    reposed:
      "May 24. The year is given as 596 in some accounts and 597 in others, and the difference is not resolved here.",
    feastDays: ["May 24"],
    pronoun: "his",
    shortBio:
      "Born at Antioch and on a pillar from childhood, he spent his life on the height south-west of the city that came to be called the Wonderful Mountain. He is the younger of the two great Symeons of the pillar.",
    life: [
      "Symeon was born at Antioch in 521. He took to the ascetic life extraordinarily early, and the accounts place him on a pillar while still a boy, which is the detail that sets him apart even among the stylites.",
      "He lived near Antioch, on the hill that took the name of the Wonderful Mountain, where a monastery grew up around his pillar. As with the elder Symeon, the pillar drew people rather than sealing him off from them, and he spent his life receiving those who climbed to it.",
      "The sources do not agree on the year of his death. The older reference works give 596 in one place and the twenty-fourth of May, 597, in another, and the calendar note carried in this app reads 596. The day is not in question and his memory is kept on the twenty-fourth of May. The year is left as the sources leave it.",
      "He is called the Younger to distinguish him from Symeon the Stylite, who lived a century before him and whose name and manner of life he took up.",
    ],
    works: [],
  },

  {
    slug: "alypius-the-stylite",
    iconUrl: "/saints/icons/alypius-the-stylite.jpg",
    name: "St. Alypius the Stylite",
    epithet: "Pillar-saint · Ascetic of Paphlagonia",
    reposed: "Seventh century (Adrianople in Paphlagonia)",
    feastDays: ["November 26"],
    pronoun: "his",
    shortBio:
      "A pillar-saint of Paphlagonia who stood upright on his pillar for fifty-three years, and when his legs would no longer hold him, spent his last fourteen years lying on his side upon it.",
    life: [
      "Alypius set up his pillar near Adrianople in Paphlagonia, in the north of Asia Minor, and lived on it for the rest of his life. A community gathered at the foot of it, as happened around several of the pillar-saints.",
      "The detail the tradition keeps about him is the endurance. He stood upright on the pillar for fifty-three years. When his legs at last failed him he did not come down, and spent the remaining fourteen years of his life lying on his side there.",
      "He is commemorated on the twenty-sixth of November. The calendar note carried in this app places his death in 640; the older reference works are less precise and say only that he belongs to the seventh century, so the year is not stated here as settled.",
    ],
    works: [],
  },

  // November's saints (1.9; docs/1.9-build/notes/november-saints.md and
  // docs/editorial/menologion-month.md). No life of ours: each page holds a
  // short entry of plain facts, `entrySource` naming where they are read, and,
  // where a witness wrote of the saint, the witness's own words as a work.
  // Held to that by lib/saints/__tests__/menologionMonth.test.ts.

  {
    slug: "cosmas-and-damian-of-asia",
    iconUrl: "/saints/icons/cosmas-and-damian-of-asia.jpg",
    name: "Sts. Cosmas and Damian of Asia",
    epithet: "Unmercenary physicians · Sons of St. Theodota",
    feastDays: ["November 1"],
    pronoun: "their",
    shortBio:
      "Brothers and physicians who took no fees for their healing, the sons of Theodota. The Greek Church keeps three pairs of brothers of these names, each on its own day; these are the pair of November 1, and, unlike the other two, they are not numbered among the martyrs.",
    entrySource:
      "A Dictionary of Christian Biography I (1877), under Cosmas and Damianus",
    life: [],
    works: [],
  },

  {
    slug: "theodota-mother-of-the-unmercenaries",
    name: "St. Theodota",
    epithet: "Mother of the Unmercenaries Cosmas and Damian of Asia",
    feastDays: ["November 1"],
    pronoun: "her",
    shortBio:
      "Named in the old sources only as the mother of Sts. Cosmas and Damian of Asia, the unmercenary physicians kept on the same day.",
    entrySource:
      "A Dictionary of Christian Biography I (1877), under Cosmas and Damianus; the Church's calendar, November 1",
    life: [],
    works: [],
  },

  {
    slug: "acindynus-and-companions",
    iconUrl: "/saints/icons/acindynus-and-companions.jpg",
    name: "Sts. Acindynus and Companions",
    epithet: "Martyrs of Persia · Acindynus, Pegasius, Aphthonius, Elpidephorus and Anempodistus",
    reposed: "4th century, under Sapor II (Persia)",
    feastDays: ["November 2"],
    pronoun: "their",
    shortBio:
      "Acindynus, Pegasius, Aphthonius, Elpidephorus and Anempodistus, Christians of Persia put to death under King Sapor II. Elpidephorus, a Persian of senatorial rank, was won to the faith by the constancy of Acindynus, Pegasius and Anempodistus, and was tortured and beheaded; the Greek account of their passion makes all or nearly all of them priests or clerics.",
    entrySource:
      "The Book of Saints (1921), under Acindynus, Pegasius, &c.; A Dictionary of Christian Biography II (1880), under Elpidephorus (1)",
    life: [],
    works: [],
  },

  {
    slug: "marcian-of-cyrrhus",
    name: "St. Marcian of Cyrrhus",
    epithet: "Hermit of the desert of Chalcis in Syria",
    born: "Cyrrhus in Syria",
    reposed: "c. 387 (the desert of Chalcis, Syria)",
    feastDays: ["November 2"],
    pronoun: "his",
    shortBio:
      "A hermit of the desert of Chalcis in Syria, a native of Cyrrhus, who left the imperial court for the desert. He died about 387 and, as he had asked, was buried in secret; his tomb was found later and became a place of pilgrimage. Theodoret wrote of him.",
    entrySource:
      "The Book of Saints (1921), under Marcian; A Dictionary of Christian Biography III (1882), under Marcianus (3)",
    life: [],
    works: [
      {
        slug: "life-of-marcian",
        title: "The Life of St. Marcian",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's Life of the patrician of Cyrus who left the court for a narrow cell in the desert of Chalcis, and the two disciples who lived beside him. In the public-domain English of 1815.",
        topics: ["Asceticism", "Desert"],
      },
    ],
  },

  {
    slug: "acepsimas-joseph-and-aithalas",
    iconUrl: "/saints/icons/acepsimas-joseph-and-aithalas.jpg",
    name: "Sts. Acepsimas, Joseph and Aithalas",
    epithet: "Martyrs of Persia under King Sapor",
    reposed: "4th century, in the persecution of Sapor II (Persia)",
    feastDays: ["November 3"],
    pronoun: "their",
    shortBio:
      "Acepsimas, a bishop in Persia, who died under torture by the Magi rather than worship the sun, in the persecution of King Sapor; Sozomen tells of him and of the presbyter Aithalas, whose arms were torn from his shoulders. The Church keeps Joseph's memory with theirs.",
    entrySource:
      "Sozomen, Ecclesiastical History II.13 (NPNF II 2, 1890); the Church's calendar, November 3",
    life: [],
    works: [
      {
        slug: "life-of-acepsimas",
        title: "The Martyrdom of Sts. Acepsimas and Aithalas",
        subtitle: "As Sozomen tells it",
        year: "c. 440",
        blurb:
          "Sozomen's account of the bishop Acepsimas and the presbyter Aithalas, tortured by the Magi under King Sapor for refusing to worship the sun. In the public-domain English of 1890.",
        topics: ["Martyrdom", "Persecution"],
      },
    ],
  },

  {
    slug: "joannicius-the-great",
    iconUrl: "/saints/icons/joannicius-the-great.jpg",
    name: "St. Joannicius the Great",
    epithet: "Hermit of Mount Olympus in Bithynia · Opponent of the iconoclasts",
    born: "Bithynia",
    reposed: "846 (Mount Antides, Bithynia)",
    feastDays: ["November 4"],
    pronoun: "his",
    shortBio:
      "A native of Bithynia who served as a soldier, then became a hermit near Mount Olympus, and an opponent of the iconoclasts. In old age he shut himself in a cell of the monastery of Mount Antides, and he died in 846.",
    entrySource:
      "The Book of Saints (1921), under Joannicius; Baring-Gould, The Lives of the Saints XIII (1897), S. Joannicus",
    life: [],
    works: [
      {
        slug: "life-of-joannicius",
        title: "The Life of St. Joannicius",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's Life of the Bithynian herdsman and soldier who left the army at forty for the monasteries of Mount Olympus. In the public-domain English of 1815.",
        topics: ["Repentance", "Monasticism"],
      },
    ],
  },

  {
    slug: "nicander-and-hermas",
    iconUrl: waits("/saints/icons/nicander-and-hermas.jpg"),
    name: "Sts. Nicander and Hermas",
    epithet: "Hieromartyrs of Myra in Lycia",
    reposed: "Date uncertain (Myra in Lycia)",
    feastDays: ["November 4"],
    pronoun: "their",
    shortBio:
      "Nicander, a bishop, and Hermas, a priest, who were put to death for the faith at Myra in Lycia. Their date is uncertain.",
    entrySource:
      "The Book of Saints (1921), under Nicander and Hermas",
    life: [],
    works: [],
  },

  {
    slug: "patrobas-hermas-linus-gaius-and-philologus",
    iconUrl: "/saints/icons/patrobas-hermas-linus-gaius-and-philologus.jpg",
    name: "Sts. Patrobas, Hermas and Companions",
    epithet: "Apostles of the Seventy · Patrobas, Hermas, Linus, Gaius and Philologus",
    reposed: "1st century",
    feastDays: ["November 5"],
    pronoun: "their",
    shortBio:
      "Patrobas, Hermas, Linus, Gaius and Philologus, five of the Seventy, whom St. Paul greets by name in his Epistle to the Romans and his Second Epistle to Timothy; of Linus, St. Irenaeus writes that the apostles committed to him the episcopate of the Church at Rome.",
    entrySource:
      "Romans 16:14-15 and 23, 2 Timothy 4:21 (King James Version); St. Irenaeus, Against Heresies III.3.3 (ANF 1, 1885)",
    life: [],
    works: [
      {
        slug: "their-names-in-scripture",
        title: "Their Names in Scripture",
        subtitle: "Where St. Paul names them, and St. Irenaeus and Eusebius on Linus",
        year: "1st to 4th century",
        blurb:
          "The verses of St. Paul's letters that greet them by name, and St. Irenaeus and Eusebius on Linus, the first bishop of the Church at Rome after the apostles.",
        topics: ["Scripture", "Mission", "Episcopate"],
      },
    ],
  },

  {
    slug: "galaction-and-episteme",
    iconUrl: waits("/saints/icons/galaction-and-episteme.v2.jpg", "/saints/icons/galaction-and-episteme.jpg"),
    name: "Sts. Galaction and Episteme",
    epithet: "Martyrs of Emesa · Husband and wife",
    reposed: "3rd century (Emesa in Phoenicia)",
    feastDays: ["November 5"],
    pronoun: "their",
    shortBio:
      "A husband and wife of Emesa in Phoenicia. Galaction baptized his wife Episteme; both entered monasteries, and both confessed the faith at Emesa and were martyred there, in the third century.",
    entrySource:
      "The Book of Saints (1921), under Galation (Galacteon) and Epistemis; A Dictionary of Christian Biography II (1880), under Galacteon",
    life: [],
    works: [],
  },

  {
    slug: "paul-the-confessor",
    iconUrl: "/saints/icons/paul-the-confessor.jpg",
    name: "St. Paul the Confessor",
    epithet: "Archbishop of Constantinople · Confessor against the Arians",
    reposed: "c. 350, strangled in exile (Cucusus in Cappadocia)",
    feastDays: ["November 6"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Bishop of Constantinople in the years of the Arian struggle, driven from his see again and again and as often restored, until he was strangled in exile at Cucusus in Cappadocia, as St. Athanasius and Socrates record.",
    entrySource:
      "Socrates, Ecclesiastical History II.6 to II.26 (NPNF II 2, 1890); St. Athanasius, History of the Arians 7 (NPNF II 4, 1892)",
    life: [],
    works: [
      {
        slug: "life-of-paul-the-confessor",
        title: "The Life of St. Paul the Confessor",
        subtitle: "From Socrates and St. Athanasius",
        year: "c. 357 to 440",
        blurb:
          "Socrates's chapters on his election, his exiles and his returns, and the Council of Sardica that restored him, with St. Athanasius on his death at Cucusus. In the public-domain English of 1890 and 1892.",
        topics: ["Arianism", "Martyrdom", "Episcopate", "Persecution"],
      },
    ],
  },

  {
    slug: "varlaam-of-khutyn",
    iconUrl: "/saints/icons/varlaam-of-khutyn.jpg",
    name: "St. Varlaam of Khutyn",
    epithet: "Founder of the Khutyn monastery · Novgorod",
    reposed: "12th century (Khutyn, near Novgorod)",
    feastDays: ["November 6"],
    pronoun: "his",
    shortBio:
      "Aleksa Mikhalevits, a monk of Novgorod under the name Varlaam, who in 1192 built the church of the Transfiguration of the Saviour at Khutyn, which Vladyka Gavrilo of Novgorod consecrated, and so founded the monastery there.",
    entrySource:
      "The Chronicle of Novgorod, A.D. 1192 (tr. 1914)",
    life: [],
    works: [
      {
        slug: "life-of-varlaam",
        title: "St. Varlaam in the Chronicle of Novgorod",
        subtitle: "The founding of Khutyn, 1192",
        year: "12th century",
        blurb:
          "The Chronicle of Novgorod's entry for 1192 on the monk Varlam and the church he built at Khutin. In the public-domain English of 1914.",
        topics: ["Monasticism"],
      },
    ],
  },

  {
    slug: "martyrs-of-melitene",
    iconUrl: "/saints/icons/martyrs-of-melitene.jpg",
    name: "The Thirty-three Martyrs of Melitene",
    epithet: "Hiero, Hesychius, Nicander and their companions",
    reposed: "Early 4th century, under Diocletian (Melitene in Armenia)",
    feastDays: ["November 7"],
    pronoun: "their",
    shortBio:
      "Thirty-three Christians of Armenia, Hiero, Hesychius and Nicander among them, who were martyred at Melitene in the persecution of Diocletian, in the first years of the fourth century.",
    entrySource:
      "The Book of Saints (1921), under Hiero, Nicander, Hesychius and Others; A Dictionary of Christian Biography III (1882), under Hesychius (16)",
    life: [],
    works: [],
  },

  {
    slug: "lazarus-of-galesion",
    iconUrl: waits("/saints/icons/lazarus-of-galesion.jpg"),
    name: "St. Lazarus of Mount Galesion",
    epithet: "The Wonderworker",
    reposed: "1053",
    feastDays: ["November 7"],
    pronoun: "his",
    shortBio:
      "A monk of Mount Galesion, called the Wonderworker, who reposed in 1053. The Church keeps his memory on November 7.",
    entrySource:
      "The Church's calendar, November 7",
    life: [],
    works: [],
  },

  {
    slug: "onesiphorus-and-porphyrius",
    iconUrl: waits("/saints/icons/onesiphorus-and-porphyrius.jpg"),
    name: "Sts. Onesiphorus and Porphyrius",
    epithet: "Martyrs of Ephesus",
    reposed: "Under Diocletian, 284 to 305 (Ephesus)",
    feastDays: ["November 9"],
    pronoun: "their",
    shortBio:
      "Two Christians of Ephesus, put to death for Christ when the emperor Diocletian persecuted the Church. They were beaten and burned, and in the end wild horses dragged them to their death over stony ground. Other Christians gathered up what was left of them and buried it with reverence.",
    entrySource:
      "The Orthodox Church in America, Lives of the Saints, November 9, whose facts are theirs and the words ours",
    life: [],
    works: [
      {
        slug: "onesiphorus-in-scripture",
        title: "St. Onesiphorus, the Friend of St. Paul",
        subtitle: "An older saint of the same name, in Scripture",
        year: "1st century",
        blurb:
          "Another man than the martyr of November 9: the Apostle Onesiphorus, one of the Seventy. St. Paul writes of him to Timothy. The Church keeps him on September 7 and December 8.",
        topics: ["Scripture", "Love"],
      },
    ],
  },

  {
    slug: "theodora-the-empress",
    iconUrl: "/saints/icons/theodora-the-empress.jpg",
    name: "St. Theodora the Empress",
    epithet: "Empress · Restorer of the holy icons",
    born: "Ebissa in Paphlagonia, about 812",
    reposed: "About 868",
    feastDays: ["February 11"],
    pronoun: "her",
    shortBio:
      "The daughter of Marinus of Ebissa, she was chosen in 830 as the wife of the Emperor Theophilus. Left a widow, and regent for her young son Michael III, she brought the long iconoclast persecution to its end, and the holy icons were restored in the churches of the East: the victory the Church keeps each year as the Triumph of Orthodoxy. She died about 868.",
    entrySource:
      "Agnes B. C. Dunbar, A Dictionary of Saintly Women II (1905), under Theodora (14), pp. 255 to 256; the Church's calendar, February 11",
    life: [],
    works: [],
  },

  // 2.0, the owner's word of 2026-12-04: "add the english didache to v2.0".
  // The Didache names no writer and comes down as the Teaching of the Twelve
  // Apostles, so it stands on their page, kept on June 30, the Synaxis of the
  // Twelve. Its sections carry no voice, so nothing claims a writer for it
  // (lib/seo/jsonld.ts), and the reading room shows no "By" (by: null).
  {
    slug: "the-twelve-apostles",
    iconUrl: "/saints/icons/the-twelve-apostles.jpg",
    name: "The Holy Twelve Apostles",
    epithet: "The Twelve chosen by the Lord",
    reposed: "1st century",
    feastDays: ["June 30"],
    pronoun: "their",
    shortBio:
      "The twelve whom the Lord chose from among His disciples and named apostles: Simon, whom He named Peter, and Andrew his brother; James and John; Philip and Bartholomew; Matthew and Thomas; James the son of Alphaeus; Simon called Zelotes; and Judas the brother of James. In the place of Judas Iscariot, who betrayed Him, Matthias was chosen by lot and numbered with the eleven.",
    entrySource:
      "Luke 6:13 to 16 and Acts 1:26 (King James Version); the Church's calendar, June 30",
    life: [],
    works: [
      {
        slug: "the-didache",
        title: "The Didache",
        subtitle: "The Teaching of the Lord to the Gentiles by the Twelve Apostles",
        year: "Late 1st or early 2nd century",
        blurb:
          "A short book of the early Church in sixteen chapters: the way of life and the way of death, baptism, fasting, prayer three times a day, the Eucharist, and how to receive apostles, prophets, bishops and deacons. Its writer is not known. Its one manuscript, dated 1056, was found at Constantinople and printed in 1883. In the English of J. B. Lightfoot (1891).",
        topics: ["Baptism", "Eucharist", "Fasting", "Prayer", "Church"],
      },
    ],
  },

  {
    slug: "matrona-of-constantinople",
    iconUrl: waits("/saints/icons/matrona-of-constantinople.v2.jpg", "/saints/icons/matrona-of-constantinople.jpg"),
    name: "St. Matrona of Constantinople",
    epithet: "Matrona of Perga · Nun",
    born: "Perga in Pamphylia",
    reposed: "5th century, at the age of a hundred",
    feastDays: ["November 9"],
    pronoun: "her",
    shortBio:
      "Born at Perga in Pamphylia, she married a nobleman named Domitian and moved with her household to Constantinople. She was received into the monastery of St. Bassianus under the name of Babylas, and after her husband's death she returned to Constantinople. She died in the fifth century, at the age of a hundred.",
    entrySource:
      "Agnes B. C. Dunbar, A Dictionary of Saintly Women II (1905), under Matrona (18); the Church's calendar, November 9",
    life: [],
    works: [],
  },

  {
    slug: "erastus-olympas-rodion-sosipater-quartus-and-tertius",
    iconUrl: "/saints/icons/erastus-olympas-rodion-sosipater-quartus-and-tertius.jpg",
    name: "Sts. Erastus, Olympas and Companions",
    epithet: "Apostles of the Seventy · Erastus, Olympas, Rodion, Sosipater, Quartus and Tertius",
    reposed: "1st century",
    feastDays: ["November 10"],
    pronoun: "their",
    shortBio:
      "Six of the Seventy, helpers of St. Paul whom the Acts and his letters name: Erastus, whom he sent into Macedonia; Tertius, who wrote the Epistle to the Romans; and Olympas, Rodion, Sosipater and Quartus, whom he greets or sends greeting from.",
    entrySource:
      "Acts 19:22, Romans 16:11 to 23 and 2 Timothy 4:20 (King James Version)",
    life: [],
    works: [
      {
        slug: "their-names-in-scripture",
        title: "Their Names in Scripture",
        subtitle: "Where the Acts and St. Paul name them",
        year: "1st century",
        blurb:
          "The verses of the Acts of the Apostles and of St. Paul's letters that name them.",
        topics: ["Scripture", "Mission"],
      },
    ],
  },

  {
    slug: "arsenius-of-cappadocia",
    name: "St. Arsenius of Cappadocia",
    epithet: "Priest of Pharasa · Wonderworker",
    born: "Pharasa in Cappadocia",
    reposed: "November 10, 1924 (Corfu)",
    feastDays: ["November 10"],
    pronoun: "his",
    shortBio:
      "A priest of Pharasa in Cappadocia, who led his parish to Greece in the exchange of populations between Greece and Turkey and died on Corfu on November 10, 1924. The Patriarchate of Constantinople glorified him in 1986; his relics are at the monastery of Souroti, near Thessalonica.",
    entrySource:
      "Ancient Faith Ministries, Saint of the Day, November 10; Wikipedia, Arsenios the Cappadocian",
    life: [],
    // 2.1, his word of 2026-12-19: the saints of St Paisios's life, linked both ways.
    disciples: [
      {
        slug: "paisios-the-athonite",
        relation: "Baptized by him at Farasa",
        blurb: "He baptized the infant Arsenios Eznepidis at Farasa in 1924, gave him his own name and foretold that he would be a monk; the child became St. Paisios the Athonite, who later wrote his Life.",
      },
    ],
    works: [],
  },

  {
    slug: "menas-of-egypt",
    iconUrl: "/saints/icons/menas-of-egypt.jpg",
    name: "St. Menas of Egypt",
    epithet: "Great-martyr · Egyptian soldier",
    reposed: "Between 296 and 304 (Cotyaeum in Phrygia)",
    feastDays: ["November 11"],
    pronoun: "his",
    shortBio:
      "An Egyptian, an officer of the imperial army in Asia Minor, who declared himself a Christian at Cotyaeum in Phrygia and was put to death there. His body was buried in Egypt, and a church was built over his grave.",
    entrySource:
      "The Book of Saints (1921), under Mennas; Baring-Gould, The Lives of the Saints XIII (1897), S. Mennas",
    life: [],
    works: [
      {
        slug: "martyrdom-of-menas",
        title: "The Martyrdom of St. Menas",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's account of the Egyptian soldier beheaded in Phrygia under Diocletian, probably about the year 304. In the public-domain English of 1815.",
        topics: ["Martyrdom"],
      },
    ],
  },

  {
    slug: "theodore-the-studite",
    iconUrl: "/saints/icons/theodore-the-studite.v2.jpg",
    name: "St. Theodore the Studite",
    epithet: "Abbot of the Studion · Confessor for the holy icons",
    born: "759",
    reposed: "November 11, 826 (the peninsula of St. Tryphon, Bithynia)",
    feastDays: ["November 11"],
    pronoun: "his",
    shortBio:
      "Abbot of the Studion in Constantinople, from which he takes his name. Born in 759, he was trained at Saccudium under his uncle Plato and succeeded him as abbot there in 794. When the emperor Leo the Armenian moved against the holy icons, Theodore led the monks' resistance. He was exiled four times, and died in exile on November 11, 826.",
    entrySource:
      "A Dictionary of Christian Biography IV (1887), under Theodorus (82) Studita; Baring-Gould, The Lives of the Saints XIII (1897), S. Theodore of the Studium",
    life: [],
    works: [],
  },

  {
    slug: "maximus-of-moscow",
    iconUrl: "/saints/icons/maximus-of-moscow.jpg",
    name: "Blessed Maximus of Moscow",
    epithet: "Fool for Christ",
    reposed: "1434 (Moscow)",
    feastDays: ["November 11"],
    pronoun: "his",
    shortBio:
      "Blessed Maximus, fool for Christ at Moscow, who reposed in 1434. The Church keeps his memory on November 11.",
    entrySource:
      "The Church's calendar, November 11",
    life: [],
    works: [],
  },

  {
    slug: "john-the-merciful",
    iconUrl: "/saints/icons/john-the-merciful.jpg",
    name: "St. John the Merciful",
    byname: "The Almoner",
    epithet: "Patriarch of Alexandria",
    born: "Amathus in Cyprus",
    reposed: "619 (Cyprus)",
    feastDays: ["November 12"],
    see: "Alexandria",
    pronoun: "his",
    shortBio:
      "Patriarch of Alexandria from about 608, known as the Almoner and the Merciful. He was born at Amathus in Cyprus, the son of Epiphanius, governor of the island, and he died in Cyprus, his native island, in 619.",
    entrySource:
      "The Book of Saints (1921), under John the Almoner; A Dictionary of Christian Biography III (1882), under Joannes (15)",
    life: [],
    works: [
      {
        slug: "life-of-john-the-merciful",
        title: "The Life of St. John the Merciful",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's Life of the widower of Amathus in Cyprus made patriarch of Alexandria about 608, named for his almsgiving, and of his poverty and his meekness. In the public-domain English of 1812.",
        topics: ["Almsgiving", "Mercy"],
      },
    ],
  },

  {
    slug: "nilus-of-sinai",
    iconUrl: "/saints/icons/nilus-of-sinai.jpg",
    name: "St. Nilus of Sinai",
    epithet: "Ascetic of Sinai · Once prefect of Constantinople",
    reposed: "c. 430 or later",
    feastDays: ["November 12"],
    pronoun: "his",
    shortBio:
      "An ascetic of Sinai, probably born in Galatia, who had been prefect of Constantinople. About 390 he left for Sinai with his son Theodulus. He died about 430 or later, and the emperor Justin II afterwards brought his body to Constantinople.",
    entrySource:
      "A Dictionary of Christian Biography IV (1887), under Nilus (3); The Book of Saints (1921), under Nilus; Baring-Gould, The Lives of the Saints XIII (1897), S. Nilus",
    life: [],
    works: [
      {
        slug: "life-of-nilus",
        title: "The Life of St. Nilus",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's Life of the prefect of Constantinople who left the world with his son Theodulus for the desert of Sinai, and of the works he left. In the public-domain English of 1815.",
        topics: ["Monasticism", "Desert"],
      },
    ],
  },

  {
    slug: "gurias-samonas-and-habib",
    iconUrl: "/saints/icons/gurias-samonas-and-habib.jpg",
    name: "Sts. Gurias, Samonas and Habib",
    epithet: "Martyrs and Confessors of Edessa",
    reposed: "4th century (Edessa)",
    feastDays: ["November 15"],
    pronoun: "their",
    shortBio:
      "Shamuna and Guria of Edessa, and Habib, a deacon of that city, who would not sacrifice to the gods and were put to death at Edessa in the persecutions of the early fourth century; the Acts of their trials and deaths are kept in Syriac and in Greek.",
    entrySource:
      "The Martyrdom of Shamuna, Guria and Habib, and the Martyrdom of Habib the Deacon (ANF 8, 1886)",
    life: [],
    works: [
      {
        slug: "acts-of-gurias-samonas-and-habib",
        title: "The Martyrdom of Sts. Gurias, Samonas and Habib",
        subtitle: "The Acts of the confessors of Edessa",
        year: "4th to 10th century",
        blurb:
          "The Acts of their trials before the governors of Edessa and of their deaths: Simeon Metaphrastes's account of the three, and the Syriac Martyrdom of Habib the Deacon. In the public-domain English of 1886.",
        topics: ["Martyrdom", "Persecution"],
      },
    ],
  },

  {
    slug: "gregory-the-wonderworker",
    iconUrl: "/saints/icons/gregory-the-wonderworker.jpg",
    name: "St. Gregory the Wonderworker",
    byname: "Thaumaturgus",
    epithet: "Bishop of Neocaesarea · Disciple of Origen",
    reposed: "3rd century (Neocaesarea in Pontus)",
    feastDays: ["November 17"],
    see: "Neocaesarea",
    pronoun: "his",
    shortBio:
      "Theodorus, afterwards called Gregory, of Pontus, who studied five years under Origen at Caesarea and became bishop of Neocaesarea, famous, St. Jerome writes, for the signs and wonders he worked as bishop; St. Basil numbers him with the apostles and prophets.",
    entrySource:
      "Eusebius, Church History VI.30 (NPNF II 1, 1890); St. Jerome, Lives of Illustrious Men 65 (NPNF II 3, 1892); St. Basil, On the Holy Spirit 74 (NPNF II 8, 1895)",
    life: [],
    works: [
      {
        slug: "life-of-gregory-the-wonderworker",
        title: "The Life of St. Gregory Thaumaturgus",
        subtitle: "From Eusebius, St. Jerome and St. Basil",
        year: "c. 325 to 392",
        blurb:
          "Eusebius on Origen's pupil and the bishop of Pontus, St. Jerome's chapter on him, and St. Basil's praise of the great Gregory in On the Holy Spirit. In the public-domain English of 1890 to 1895.",
        topics: ["Episcopate", "Tradition", "Miracles"],
      },
      {
        slug: "a-declaration-of-faith",
        title: "A Declaration of Faith",
        subtitle: "His creed of the Holy Trinity",
        year: "3rd century",
        blurb:
          "His short confession of one God the Father, one Lord, and one Holy Spirit, a perfect Trinity. In the public-domain English of 1886.",
        topics: ["Trinity", "Creed"],
      },
      {
        slug: "metaphrase-of-ecclesiastes",
        title: "A Metaphrase of the Book of Ecclesiastes",
        subtitle: "The Preacher's words, opened in his own",
        year: "3rd century",
        blurb:
          "The Book of Ecclesiastes, set out by him at length in plain words, chapter by chapter. In the public-domain English of 1886.",
        topics: ["Scripture", "Wisdom"],
      },
      {
        slug: "canonical-epistle",
        title: "The Canonical Epistle",
        subtitle: "On the Christians of Pontus after the barbarians' raids",
        year: "258 or 262",
        blurb:
          "His letter to a bishop on the Christians of Pontus after the raids of the barbarians: the captives, and those who took advantage of their neighbours' ruin. Canons I to X; the eleventh, which the edition judges a later addition, is left out. In the public-domain English of 1886.",
        topics: ["Repentance", "Church"],
      },
      {
        slug: "panegyric-to-origen",
        title: "The Oration and Panegyric Addressed to Origen",
        subtitle: "His farewell to his teacher at Caesarea",
        year: "c. 238",
        blurb:
          "His farewell oration to Origen, under whom he studied at Caesarea: how he came there, and all he was taught. In the public-domain English of 1886.",
        topics: ["Learning", "Philosophy"],
      },
    ],
  },

  {
    slug: "nikon-of-radonezh",
    iconUrl: "/saints/icons/nikon-of-radonezh.jpg",
    name: "St. Nikon of Radonezh",
    epithet: "Hegumen of the Trinity Lavra · Disciple of St. Sergius",
    reposed: "1426",
    feastDays: ["November 17"],
    pronoun: "his",
    shortBio:
      "A disciple of St. Sergius of Radonezh, and hegumen of the Trinity Lavra after him. Building its stone church of the Holy Trinity after the invasion of Edigei, he found St. Sergius's relics and laid them in it. His feast was among those confirmed by the council of 1551.",
    entrySource:
      "A. N. Mouravieff, A History of the Church of Russia, tr. R. W. Blackmore (1842), pp. 68 and 103-104; the Church's calendar, November 17",
    life: [],
    works: [],
  },

  {
    slug: "plato-and-romanus",
    iconUrl: waits("/saints/icons/plato-and-romanus.v2.jpg", "/saints/icons/plato-and-romanus.jpg"),
    name: "Sts. Plato and Romanus",
    epithet: "Martyrs",
    reposed: "Early 4th century, in the Great Persecution",
    feastDays: ["November 18"],
    pronoun: "their",
    shortBio:
      "Romanus, a deacon and exorcist of Caesarea in Palestine, who rebuked those sacrificing to the idols at Antioch, had his tongue cut out, and was strangled in the stocks in the first year of the Great Persecution, as Eusebius records; and Plato, a martyr whom the Church keeps on the same day.",
    entrySource:
      "Eusebius, The Martyrs of Palestine 2 (NPNF II 1, 1890); the Church's calendar, November 18",
    life: [],
    works: [
      {
        slug: "martyrdom-of-romanus",
        title: "The Martyrdom of St. Romanus",
        subtitle: "As Eusebius tells it",
        year: "c. 311",
        blurb:
          "Eusebius's chapter on Romanus, the deacon of Caesarea who rebuked those sacrificing at Antioch, lost his tongue, and was strangled in the stocks. In the public-domain English of 1890.",
        topics: ["Martyrdom", "Persecution"],
      },
    ],
  },

  {
    slug: "zacchaeus-and-alphaeus",
    name: "Sts. Zacchaeus and Alphaeus",
    epithet: "Martyrs of Caesarea in Palestine",
    reposed: "303 (Caesarea in Palestine)",
    feastDays: ["November 18"],
    pronoun: "their",
    shortBio:
      "The two whom Eusebius counts as crowned martyrs among all who suffered at Caesarea in the first months of the Great Persecution: after scourging, the rack and the stocks, they confessed one God and Christ Jesus as king, and were beheaded.",
    entrySource:
      "Eusebius, The Martyrs of Palestine 1 (NPNF II 1, 1890)",
    life: [],
    works: [
      {
        slug: "martyrdom-of-zacchaeus-and-alphaeus",
        title: "The Martyrdom of Sts. Zacchaeus and Alphaeus",
        subtitle: "As Eusebius tells it",
        year: "c. 311",
        blurb:
          "Eusebius on the first martyrs of Caesarea in the persecution of 303: the many who were broken, and the two who were beheaded for confessing one God and Christ Jesus as king. In the public-domain English of 1890.",
        topics: ["Martyrdom", "Persecution"],
      },
    ],
  },

  {
    slug: "prophet-obadiah",
    iconUrl: "/saints/icons/prophet-obadiah.jpg",
    name: "The Prophet Obadiah",
    byname: "Abdias",
    epithet: "One of the Twelve Minor Prophets",
    feastDays: ["November 19"],
    pronoun: "his",
    shortBio:
      "One of the Twelve, whose short prophecy against Edom, for its violence against his brother Jacob, ends with the word that the kingdom shall be the Lord's.",
    entrySource:
      "The Book of Obadiah, in Brenton's Septuagint (1851)",
    life: [],
    works: [
      {
        slug: "the-vision-of-obadiah",
        title: "The Vision of Obadiah",
        subtitle: "His prophecy, whole",
        year: "Before Christ",
        blurb:
          "The whole of his prophecy, twenty-one verses, as the Septuagint gives it in Brenton's English.",
        topics: ["Scripture", "Prophecy", "Repentance"],
      },
    ],
  },

  {
    slug: "barlaam-and-josaphat",
    iconUrl: "/saints/icons/barlaam-and-josaphat.jpg",
    name: "Sts. Barlaam and Josaphat of India",
    epithet: "Barlaam the monk · Josaphat (Ioasaph), son of King Abenner",
    feastDays: ["November 19"],
    pronoun: "their",
    shortBio:
      "Barlaam, a monk and priest of the wilderness of Senaar, and Ioasaph, son of Abenner, a king of India who persecuted the Christians. In the Greek book Barlaam and Ioasaph, Barlaam comes to the prince disguised as a merchant and teaches him the faith; Abenner too becomes a Christian before his death, and Ioasaph gives the throne to Barachias and goes into the desert.",
    entrySource:
      "Barlaam and Ioasaph, ascribed to St. John of Damascus, tr. G. R. Woodward and H. Mattingly (Loeb Classical Library, 1914)",
    life: [],
    works: [
      {
        slug: "barlaam-and-ioasaph",
        title: "Barlaam and Ioasaph",
        subtitle: "The edifying story of their lives",
        year: "8th to 11th century",
        blurb:
          "The book of their lives: how the monk Barlaam came to the king's son Ioasaph in the guise of a merchant and taught him the faith, and how the prince, his father won to Christ, left his kingdom for the desert. Nachor's speech in it is the Apology of Aristides. In the public-domain English of the 1914 Loeb.",
        topics: ["Monasticism", "Conversion", "Parables"],
      },
    ],
  },

  {
    slug: "proclus-of-constantinople",
    iconUrl: waits("/saints/icons/proclus-of-constantinople.v2.jpg", "/saints/icons/proclus-of-constantinople.jpg"),
    name: "St. Proclus of Constantinople",
    epithet: "Archbishop of Constantinople",
    reposed: "5th century (Constantinople)",
    feastDays: ["November 20"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "A reader from his youth and secretary to Atticus, bishop of Constantinople, ordained bishop of Cyzicus but refused by its people, and at last made Archbishop of Constantinople, where he brought home the body of St. John Chrysostom and laid it in the Church of the Apostles.",
    entrySource:
      "Socrates, Ecclesiastical History VII.28, 40, 41 and 45 (NPNF II 2, 1890)",
    life: [],
    works: [
      {
        slug: "life-of-proclus",
        title: "The Life of St. Proclus",
        subtitle: "As Socrates tells it",
        year: "c. 440",
        blurb:
          "Socrates's chapters on Proclus: his ordination to Cyzicus, his election at Constantinople, his gentleness, and the bringing home of St. John Chrysostom's body. In the public-domain English of 1890.",
        topics: ["Episcopate", "Unity"],
      },
    ],
  },

  {
    slug: "gregory-of-decapolis",
    iconUrl: "/saints/icons/gregory-of-decapolis.jpg",
    name: "St. Gregory of Decapolis",
    epithet: "Confessor under the iconoclasts",
    born: "Irenopolis, in the Decapolis of Isauria",
    reposed: "Soon after 820",
    feastDays: ["November 20"],
    pronoun: "his",
    shortBio:
      "A confessor of the ninth century who suffered in the iconoclast persecution, named from his birthplace, Irenopolis, one of the cities of the Isaurian Decapolis. He died soon after 820, the year of the emperor Leo V's death, and his pupil Joseph the Hymnographer built a monastery to hold his body.",
    entrySource:
      "A Dictionary of Christian Biography II (1880), under Gregorius Decapolites; The Book of Saints (1921), under Gregory Decapolites",
    life: [],
    works: [],
  },

  {
    slug: "philemon-and-apphia",
    iconUrl: "/saints/icons/philemon-and-apphia.jpg",
    name: "Sts. Philemon and Apphia",
    epithet: "Apostles of the Seventy",
    reposed: "1st century",
    feastDays: ["November 22"],
    pronoun: "their",
    shortBio:
      "Philemon, St. Paul's dearly beloved and fellowlabourer, to whom, with Apphia, Archippus and the church in his house, the Apostle wrote the letter asking him to receive Onesimus no longer as a servant, but as a brother beloved.",
    entrySource:
      "The Epistle to Philemon, and Colossians 4:9 and 17 (King James Version)",
    life: [],
    works: [
      {
        slug: "the-epistle-to-philemon",
        title: "The Epistle to Philemon",
        subtitle: "St. Paul's letter to Philemon, Apphia and Archippus",
        year: "1st century",
        blurb:
          "The whole of the letter written to them, and the two verses of the Epistle to the Colossians that name Onesimus and Archippus again.",
        topics: ["Scripture", "Love", "Repentance"],
      },
    ],
  },

  {
    slug: "michael-of-tver",
    iconUrl: "/saints/icons/michael-of-tver.jpg",
    name: "St. Michael of Tver",
    epithet: "Right-believing Prince · Martyr in the Horde",
    reposed: "1318, in the Horde (the Chronicle of Novgorod enters it under 1319)",
    feastDays: ["November 22"],
    pronoun: "his",
    shortBio:
      "Prince of Tver and Grand Prince, put to death in the Horde through the intrigues of Yuri of Moscow; the Church, Mouravieff writes, added him to the number of the saints as a martyr.",
    entrySource:
      "The Chronicle of Novgorod, A.D. 1319 (tr. 1914); A. N. Mouravieff, A History of the Church of Russia (tr. 1842)",
    life: [],
    works: [
      {
        slug: "life-of-michael-of-tver",
        title: "The Martyrdom of St. Michael of Tver",
        subtitle: "In the Chronicle of Novgorod and in Mouravieff",
        year: "14th to 19th century",
        blurb:
          "The Chronicle of Novgorod's notice of his death in the Horde, and Mouravieff on the martyrdom of the prince and the fall of his house. In the public-domain English of 1914 and 1842.",
        topics: ["Martyrdom"],
      },
    ],
  },

  {
    slug: "amphilochius-of-iconium",
    iconUrl: waits("/saints/icons/amphilochius-of-iconium.v2.jpg", "/saints/icons/amphilochius-of-iconium.jpg"),
    name: "St. Amphilochius of Iconium",
    epithet: "Bishop of Iconium",
    reposed: "Late 4th century (Iconium)",
    feastDays: ["November 23"],
    see: "Iconium",
    pronoun: "his",
    shortBio:
      "Bishop of Iconium, who taught the emperor Theodosius, by slighting his son before him, how the Son is to be honoured with the Father; St. Jerome heard him read his book On the Holy Spirit.",
    entrySource:
      "Theodoret, Ecclesiastical History V.16, and St. Jerome, Lives of Illustrious Men 133 (NPNF II 3, 1892)",
    life: [],
    works: [
      {
        slug: "life-of-amphilochius",
        title: "The Life of Amphilochius",
        subtitle: "From Theodoret and St. Jerome",
        year: "c. 392 to 450",
        blurb:
          "Theodoret's account of the bishop who would not greet the emperor's son as he greeted the emperor, and St. Jerome's note of his book On the Holy Spirit. In the public-domain English of 1892.",
        topics: ["Trinity", "Holy Spirit", "Arianism"],
      },
    ],
  },

  {
    slug: "alexander-nevsky",
    iconUrl: "/saints/icons/alexander-nevsky.jpg",
    name: "St. Alexander Nevsky",
    epithet: "Right-believing Prince · Of Novgorod and Vladimir",
    reposed: "November 14, 1263 (Gorodets)",
    feastDays: ["November 23"],
    pronoun: "his",
    shortBio:
      "Prince of Novgorod, who beat the Swedes on the Neva in 1240 and the Germans on the ice of Lake Chud in 1242, turned the papal legates away, and coming home from the Horde took the monastic habit and died the same night, November 14, 1263; he was buried at Vladimir on the day of St. Amphilochius.",
    entrySource:
      "The Chronicle of Novgorod, A.D. 1240, 1242 and 1263 (tr. 1914); A. N. Mouravieff, A History of the Church of Russia (tr. 1842)",
    life: [],
    works: [
      {
        slug: "life-of-alexander-nevsky",
        title: "St. Alexander Nevsky in the Chronicle of Novgorod",
        subtitle: "The Neva, the ice, and his last day, with Mouravieff",
        year: "13th to 19th century",
        blurb:
          "The Chronicle of Novgorod's entries for the battle on the Neva, the battle on the ice and his death, and Mouravieff on the legates he refused and the habit he took at the hour of death. In the public-domain English of 1914 and 1842.",
        topics: ["Faith", "Courage"],
      },
    ],
  },

  {
    slug: "clement-of-rome",
    iconUrl: "/saints/icons/clement-of-rome.jpg",
    name: "St. Clement of Rome",
    epithet: "Pope of Rome · Hieromartyr",
    reposed: "In the third year of Trajan",
    feastDays: ["November 24"],
    see: "Rome",
    pronoun: "his",
    shortBio:
      "The third bishop of Rome after the apostles, who had seen them and had their preaching still in his ears, St. Irenaeus writes; in his time the Church of Rome sent the Corinthians the letter that bears his name.",
    entrySource:
      "St. Irenaeus, Against Heresies III.3.3 (ANF 1, 1885); Eusebius, Church History III.15 and III.34 (NPNF II 1, 1890); St. Jerome, Lives of Illustrious Men 15 (NPNF II 3, 1892)",
    life: [],
    works: [
      {
        slug: "life-of-clement",
        title: "The Life of St. Clement of Rome",
        subtitle: "From St. Irenaeus, Eusebius and St. Jerome",
        year: "c. 180 to 392",
        blurb:
          "St. Irenaeus on the bishops of Rome and Clement's letter, Eusebius's chapters on his episcopate and his epistle, and St. Jerome's chapter on him. In the public-domain English of 1885 to 1892.",
        topics: ["Episcopate", "Tradition", "Unity"],
      },
      {
        slug: "first-epistle-to-the-corinthians",
        title: "The First Epistle to the Corinthians",
        subtitle: "The letter of the Church of Rome to the Church of Corinth",
        year: "c. 96",
        blurb:
          "The letter the Church of Rome sent to the Church of Corinth, when a few had risen against its presbyters, which the early Church knew as St. Clement's: a call to repentance, humility and peace, ending in a long prayer. In the public-domain English of 1885, completed in 1896 from a manuscript found after the first printing.",
        topics: ["Church", "Episcopate", "Humility", "Repentance", "Prayer"],
      },
    ],
  },

  {
    slug: "peter-of-alexandria",
    iconUrl: "/saints/icons/peter-of-alexandria.jpg",
    name: "St. Peter of Alexandria",
    epithet: "Archbishop of Alexandria · Hieromartyr",
    reposed: "311, beheaded (Alexandria)",
    feastDays: ["November 24"],
    see: "Alexandria",
    pronoun: "his",
    shortBio:
      "Bishop of Alexandria for twelve years, less than three of them before the Great Persecution, eminent, Eusebius writes, for his life and his study of the Scriptures; in the ninth year of the persecution he was beheaded, as if by the command of Maximinus.",
    entrySource:
      "Eusebius, Church History VII.32.31 and IX.6.2 (NPNF II 1, 1890); The Genuine Acts of Peter (ANF 6, 1886)",
    life: [],
    works: [
      {
        slug: "life-of-peter-of-alexandria",
        title: "The Life of St. Peter of Alexandria",
        subtitle: "Eusebius, and the Genuine Acts of his martyrdom",
        year: "c. 311 to 325, and after",
        blurb:
          "Eusebius's three notices of the bishop and martyr, and the Genuine Acts: his election, his strife with Meletius and Arius, his last night in prison and his death. In the public-domain English of 1886 and 1890.",
        topics: ["Martyrdom", "Episcopate", "Persecution"],
      },
      {
        slug: "the-canonical-epistle",
        title: "The Canonical Epistle",
        subtitle: "The canons on the lapsed, from his sermon on penitence",
        year: "306",
        blurb:
          "His fifteen canons on how those who fell away under the persecution are to be received back, from his sermon on penitence, written at the fourth Pascha of the persecution. In the public-domain English of 1886.",
        topics: ["Repentance", "Persecution"],
      },
    ],
  },

  {
    slug: "catherine-of-alexandria",
    iconUrl: "/saints/icons/catherine-of-alexandria.jpg",
    name: "St. Catherine of Alexandria",
    epithet: "Great-martyr · Virgin of Alexandria",
    reposed: "c. 307 to 310 (Alexandria)",
    feastDays: ["November 25"],
    pronoun: "her",
    shortBio:
      "A maiden of Alexandria, rich, noble and learned, who confessed Christ there under the emperor Maximinus and was put to death, by tradition in 310. In the eighth or ninth century her body was taken to the monastery on Mount Sinai, where it is venerated.",
    entrySource:
      "The Book of Saints (1921), under Catharine; A Dictionary of Christian Biography I (1877), under Catharine; Baring-Gould, The Lives of the Saints XIV (1897), S. Catharine",
    life: [],
    works: [
      {
        slug: "life-of-catherine",
        title: "The Life of St. Catherine",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's Life of the martyr of Alexandria under Maximinus II: what the Greek Menology and Eusebius say of her, and the carrying of her body to Sinai. In the public-domain English of 1815, with one sentence of his left out and shown.",
        topics: ["Martyrdom", "Wisdom"],
      },
    ],
  },

  {
    slug: "mercurius-of-caesarea",
    iconUrl: "/saints/icons/mercurius-of-caesarea.jpg",
    name: "St. Mercurius of Caesarea",
    epithet: "Great-martyr · Soldier",
    reposed: "250 (Caesarea in Cappadocia)",
    feastDays: ["November 25"],
    pronoun: "his",
    shortBio:
      "An Armenian soldier who had risen to high rank in the imperial army, and who refused to take part in an idolatrous rite under the edict of Decius. He was tortured and beheaded in 250. Some of his relics are venerated in southern Italy.",
    entrySource:
      "The Book of Saints (1921), under Mercurius; Baring-Gould, The Lives of the Saints XIV (1897), S. Mercurius",
    life: [],
    works: [],
  },

  {
    slug: "innocent-of-irkutsk",
    iconUrl: "/saints/icons/innocent-of-irkutsk.jpg",
    name: "St. Innocent of Irkutsk",
    epithet: "First Bishop of Irkutsk",
    reposed: "18th century (Irkutsk)",
    feastDays: ["November 26"],
    see: "Irkutsk",
    pronoun: "his",
    shortBio:
      "The first bishop of Irkutsk, named head of the spiritual mission to Peking, who laid there, Mouravieff writes, a good foundation for the Church, and was honoured for the holiness of his life and for the finding of his relics incorrupt.",
    entrySource:
      "A. N. Mouravieff, A History of the Church of Russia, pp. 280-281 (tr. 1842)",
    life: [],
    works: [
      {
        slug: "life-of-innocent-of-irkutsk",
        title: "St. Innocent of Irkutsk in Mouravieff",
        subtitle: "The first bishop of Irkutsk",
        year: "19th century",
        blurb:
          "Mouravieff's lines on the first bishop of Irkutsk, his holiness and the finding of his relics. In the public-domain English of 1842.",
        topics: ["Mission", "Episcopate"],
      },
    ],
  },

  {
    slug: "james-the-persian",
    iconUrl: "/saints/icons/james-the-persian.jpg",
    name: "St. James the Persian",
    byname: "Intercisus",
    epithet: "Great-martyr · The one cut in pieces",
    reposed: "November 27, 421 (Persia)",
    feastDays: ["November 27"],
    pronoun: "his",
    shortBio:
      "A Persian nobleman who fell away from the faith under King Yezdegird, returned to it, and was martyred under King Varanes. He is called Intercisus, the one cut in pieces, because he was dismembered alive. He died on November 27, 421.",
    entrySource:
      "The Book of Saints (1921), under James Intercisus; Baring-Gould, The Lives of the Saints XIV (1897), S. James Intercisus",
    life: [],
    works: [
      {
        slug: "martyrdom-of-james-the-persian",
        title: "The Martyrdom of St. James the Persian",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's account of the Persian noble who gave up the faith for the king's favour, came back to it at his mother's and his wife's letter, and was cut to pieces joint by joint in 421. In the public-domain English of 1815.",
        topics: ["Martyrdom", "Repentance"],
      },
    ],
  },

  {
    slug: "stephen-the-new",
    iconUrl: "/saints/icons/stephen-the-new.jpg",
    name: "St. Stephen the New",
    epithet: "Venerable-martyr · Confessor for the holy icons",
    reposed: "c. 764 (Constantinople)",
    feastDays: ["November 28"],
    pronoun: "his",
    shortBio:
      "A monk who defended the holy icons under the emperor Constantine Copronymus, and was put to death after torture: a mob in Constantinople killed him with a club and tore his body apart, about 764.",
    entrySource:
      "A Dictionary of Christian Biography IV (1887), under Stephanus (51); Baring-Gould, The Lives of the Saints XIV (1897), S. Stephen the Younger",
    life: [],
    works: [
      {
        slug: "martyrdom-of-stephen-the-new",
        title: "The Martyrdom of St. Stephen the New",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's account of the monk of Mount St. Auxentius, born at Constantinople in 714 and put to death under Constantine Copronymus in the persecution of the Iconoclasts. In the public-domain English of 1815, with one sentence of his left out and shown.",
        topics: ["Martyrdom", "Icons"],
      },
    ],
  },

  {
    slug: "irenarchus-and-the-seven-women",
    iconUrl: waits("/saints/icons/irenarchus-and-the-seven-women.jpg"),
    name: "St. Irenarchus and the Seven Women",
    epithet: "Martyrs of Sebaste",
    reposed: "c. 303 (Sebaste in Armenia)",
    feastDays: ["November 28"],
    pronoun: "their",
    shortBio:
      "At Sebaste in Armenia, in the persecution of Diocletian, seven Christian women died rather than offer incense. Irenarchus, whose office was to torture the martyrs, was won to Christ by their patience; he confessed Christ and was put to death with the priest Acacius.",
    entrySource:
      "The Book of Saints (1921), under Hirenarchus, Acacius and Others; A Dictionary of Christian Biography III (1882), under Irenarchus (1)",
    life: [],
    works: [],
  },

  {
    slug: "paramonus-and-the-370",
    iconUrl: waits("/saints/icons/paramonus-and-the-370.v2.jpg", "/saints/icons/paramonus-and-the-370.jpg"),
    name: "St. Paramonus and the 370 Martyrs",
    epithet: "Martyrs under Decius",
    reposed: "250, under Decius",
    feastDays: ["November 29"],
    pronoun: "their",
    shortBio:
      "Paramonus and his companions, martyrs honored especially by the Greeks, who are said to have died on one day in the persecution of Decius, in 250. Baring-Gould counts them three hundred and seventy; the Book of Saints, three hundred and seventy-five.",
    entrySource:
      "The Book of Saints (1921), under Paramon and Others; Baring-Gould, The Lives of the Saints XIV (1897), November 29",
    life: [],
    works: [],
  },

  {
    slug: "acacius-of-sinai",
    iconUrl: "/saints/icons/acacius-of-sinai.jpg",
    name: "St. Acacius of Sinai",
    epithet: "Monk of Sinai",
    reposed: "6th century (Sinai)",
    feastDays: ["November 29"],
    pronoun: "his",
    shortBio:
      "A monk of Sinai in the sixth century. St. John Climacus tells of his obedience to his elder in The Ladder. The Church keeps his memory on November 29.",
    entrySource:
      "St. John Climacus, The Ladder of Divine Ascent, Step 4; the Church's calendar, November 29",
    life: [],
    works: [],
  },

  {
    slug: "frumentius-of-axum",
    iconUrl: "/saints/icons/frumentius-of-axum.jpg",
    name: "St. Frumentius of Axum",
    epithet: "Enlightener of Abyssinia · Bishop of Auxumis",
    reposed: "4th century",
    feastDays: ["November 30"],
    see: "Axum",
    pronoun: "his",
    shortBio:
      "A youth of Tyre, taken captive with his brother Edesius and brought up at the court of the king of that land, who gathered the Christians there and was consecrated their bishop by St. Athanasius at Alexandria.",
    entrySource:
      "Socrates, Ecclesiastical History I.19 (NPNF II 2, 1890); St. Athanasius, Apology to Constantius 29 (NPNF II 4, 1892)",
    life: [],
    works: [
      {
        slug: "life-of-frumentius",
        title: "The Life of St. Frumentius",
        subtitle: "From Socrates and St. Athanasius",
        year: "c. 357 to 440",
        blurb:
          "Socrates's account of the captive youths of Tyre and the faith they brought to the far south, and St. Athanasius on the emperor's letter against Frumentius, Bishop of Auxumis. In the public-domain English of 1890 and 1892.",
        topics: ["Mission", "Episcopate"],
      },
    ],
  },

  // December's saints (1.9; docs/1.9-build/notes/december-saints.md and
  // docs/editorial/menologion-month.md), as November's: a short entry of plain
  // facts, `entrySource` naming where they are read, and, where a witness
  // wrote of the saint, the witness's own words as a work.

  {
    slug: "prophet-nahum",
    iconUrl: "/saints/icons/prophet-nahum.jpg",
    name: "The Prophet Nahum",
    byname: "Naum",
    epithet: "One of the Twelve Minor Prophets",
    feastDays: ["December 1"],
    pronoun: "his",
    shortBio:
      "One of the Twelve, called in his book the Elkesite, whose prophecy is the burden of Nineveh: the Lord's vengeance on His adversaries, and the fall of the Assyrian city, at whose report all that hear shall clap their hands.",
    entrySource:
      "The Book of Nahum, in Brenton's Septuagint (1851)",
    life: [],
    works: [
      {
        slug: "the-prophecy-of-nahum",
        title: "The Prophecy of Nahum",
        subtitle: "His prophecy, whole",
        year: "Before Christ",
        blurb:
          "The whole of his prophecy, three chapters, as the Septuagint gives it in Brenton's English.",
        topics: ["Scripture", "Prophecy", "Judgment"],
      },
    ],
  },

  {
    slug: "philaret-the-merciful",
    iconUrl: "/saints/icons/philaret-the-merciful.jpg",
    name: "St. Philaret the Merciful",
    byname: "Philaret of Amnia",
    epithet: "Righteous",
    reposed: "792",
    feastDays: ["December 1"],
    pronoun: "his",
    shortBio:
      "Philaret of Amnia, called the Merciful, whose repose the Church's calendar gives as 792. The Dictionary of Christian Biography, after the historian Zonaras, counts a St. Philaret in the family of Maria, whom the empress Irene chose in 788 as the bride of her son Constantine VI. No fuller account of him in public-domain English has been found.",
    entrySource:
      "A Dictionary of Christian Biography III (1882), under Maria (7); the Church's calendar, December 1",
    life: [],
    works: [],
  },

  {
    slug: "prophet-habakkuk",
    iconUrl: "/saints/icons/prophet-habakkuk.jpg",
    name: "The Prophet Habakkuk",
    byname: "Ambacum",
    epithet: "One of the Twelve Minor Prophets",
    feastDays: ["December 2"],
    pronoun: "his",
    shortBio:
      "One of the Twelve, who asks how long the Lord will not hearken while the ungodly prevail, hears that the Chaldeans are stirred up, and hears that “the just shall live by my faith”; his book ends with his prayer, with a song. In Bel and the Dragon an angel carries him to Babylon to bring Daniel his dinner in the lions' den.",
    entrySource:
      "The Book of Habakkuk and Bel and the Dragon 33 to 39, in Brenton's Septuagint (1851)",
    life: [],
    works: [
      {
        slug: "the-prophecy-of-habakkuk",
        title: "The Prophecy of Habakkuk",
        subtitle: "His prophecy, whole",
        year: "Before Christ",
        blurb:
          "The whole of his prophecy, three chapters ending with his prayer, as the Septuagint gives it in Brenton's English.",
        topics: ["Scripture", "Prophecy", "Faith"],
      },
    ],
  },

  {
    slug: "prophet-zephaniah",
    iconUrl: "/saints/icons/prophet-zephaniah.jpg",
    name: "The Prophet Zephaniah",
    byname: "Sophonias",
    epithet: "One of the Twelve Minor Prophets",
    feastDays: ["December 3"],
    pronoun: "his",
    shortBio:
      "One of the Twelve, the son of Chusi and of the line of Ezekias, to whom the word of the Lord came in the days of Josias, king of Juda. His prophecy is the great day of the Lord, a day of wrath on Juda and the nations, and the meek and lowly people the Lord will leave.",
    entrySource:
      "The Book of Zephaniah, in Brenton's Septuagint (1851)",
    life: [],
    works: [
      {
        slug: "the-prophecy-of-zephaniah",
        title: "The Prophecy of Zephaniah",
        subtitle: "His prophecy, whole",
        year: "Before Christ",
        blurb:
          "The whole of his prophecy, three chapters, as the Septuagint gives it in Brenton's English.",
        topics: ["Scripture", "Prophecy", "Repentance"],
      },
    ],
  },

  {
    slug: "savva-of-storozhevsk",
    iconUrl: "/saints/icons/savva-of-storozhevsk.jpg",
    name: "St. Savva of Storozhevsk",
    byname: "Sabba of Zvenigorod",
    epithet: "Disciple of St. Sergius · Founder of the monastery of Zvenigorod",
    reposed: "1407",
    feastDays: ["December 3"],
    pronoun: "his",
    shortBio:
      "A disciple of St. Sergius of Radonezh, who laid the foundation of the monastery of Zvenigorod. Mouravieff, who calls him Sabba, records that his relics were found in the days of the Patriarch Joseph of Moscow, and that the Tsar, in thanksgiving, soon afterwards called a synod. The calendar gives his repose as 1407.",
    entrySource:
      "A. N. Mouravieff, A History of the Church of Russia, tr. R. W. Blackmore (1842), pp. 62 and 200; the Church's calendar, December 3",
    life: [],
    works: [],
  },

  {
    slug: "barbara-the-great-martyr",
    iconUrl: "/saints/icons/barbara-the-great-martyr.jpg",
    name: "St. Barbara the Great-martyr",
    byname: "Barbara of Heliopolis",
    epithet: "Great-martyr · Virgin",
    reposed: "3rd or early 4th century",
    feastDays: ["December 4"],
    pronoun: "her",
    shortBio:
      "A virgin martyr of the third century, honoured in the East and the West, of whose life no reliable account survives. Some put her martyrdom at Nicomedia about 235, others at Heliopolis as late as 306, under Galerius. In her Acts her own father beheaded her, and a woman named Juliana suffered with her. All the Greek Menaea keep her.",
    entrySource:
      "The Book of Saints (1921), under Barbara; Baring-Gould, The Lives of the Saints XV (1898), December 4",
    life: [],
    works: [
      {
        slug: "martyrdom-of-barbara",
        title: "The Martyrdom of St. Barbara",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's short notice of the virgin martyr who suffered at Heliopolis under Galerius about the year 306, and of the acts he trusts and those he does not. In public-domain English.",
        topics: ["Martyrdom"],
      },
    ],
  },

  {
    slug: "sabbas-the-sanctified",
    iconUrl: "/saints/icons/sabbas-the-sanctified.jpg",
    name: "St. Sabbas the Sanctified",
    byname: "Sabas of Palestine",
    epithet: "Abbot · Founder of the Great Lavra",
    born: "About 439 (near Caesarea in Cappadocia)",
    reposed: "December 5, 531 or 532 (his laura)",
    feastDays: ["December 5"],
    pronoun: "his",
    shortBio:
      "A Cappadocian, born near Caesarea about 439, who became one of the most famous monks of Palestine. At thirty he went into the desert as an anchorite and lived in a cave; others joined him, and he built his monastery, the Laura of St. Sabas, on a rock above the Kidron, where it still stands. He reformed the monks' discipline, and died at his laura on December 5, 531 or 532.",
    entrySource:
      "A Dictionary of Christian Biography IV (1887), under Sabas (6); The Book of Saints (1921), under Sabbas; Baring-Gould, The Lives of the Saints XV (1898), December 5",
    life: [],
    works: [
      {
        slug: "life-of-sabbas",
        title: "The Life of St. Sabbas",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's Life of the Cappadocian born in 439 who learned the desert under St. Euthymius, founded his own laura in Palestine and was sent to the emperor Anastasius for the council of Chalcedon. In public-domain English.",
        topics: ["Monasticism", "Desert"],
      },
    ],
  },

  {
    slug: "nilus-of-stolobny",
    iconUrl: "/saints/icons/nilus-of-stolobny.jpg",
    name: "St. Nilus of Stolobny",
    byname: "Nilus of Stolben",
    epithet: "Hermit of Seliger · Wonderworker",
    reposed: "1554",
    feastDays: ["December 7"],
    pronoun: "his",
    shortBio:
      "One of the celebrated hermits of Russia, who, as Mouravieff writes, worked out his salvation in the district of Tver. The calendar calls him the wonderworker of Seliger and gives his repose as 1554.",
    entrySource:
      "A. N. Mouravieff, A History of the Church of Russia, tr. R. W. Blackmore (1842), p. 96; the Church's calendar, December 7",
    life: [],
    works: [],
  },

  {
    slug: "patapius-of-egypt",
    iconUrl: "/saints/icons/patapius-of-egypt.jpg",
    name: "St. Patapius of Egypt",
    byname: "Patapius of Thebes",
    epithet: "Hermit at Constantinople",
    reposed: "Before the 8th century (Constantinople)",
    feastDays: ["December 8"],
    pronoun: "his",
    // His fuller account (2.1): asked for by a reader; his word of 2026-12-19, "yes write St Patapius's fuller life".
    shortBio:
      "Born at Thebes in Egypt to a Christian family, he became an ascetic in the Egyptian desert, then fled the crowds for a cell by the wall of Constantinople, near Blachernae. The sick came to him there, for he had the gift of healing: a woman wasting from cancer was healed at his word when she confessed her faith. He was buried in the church of St. John the Baptist. St. Andrew of Crete wrote three homilies on him.",
    entrySource:
      "The Orthodox Church in America, Lives of the Saints, December 8 (Venerable Patapius of Thebes), whose facts are theirs and the words ours; A Dictionary of Christian Biography IV (1887), under Patapius; The Book of Saints (1921), under Patapius",
    life: [],
    works: [],
  },

  {
    slug: "sosthenes-apollos-cephas-and-tychicus",
    iconUrl: "/saints/icons/sosthenes-apollos-cephas-and-tychicus.jpg",
    name: "Sts. Sosthenes, Apollos, Cephas and Tychicus",
    epithet: "Apostles of the Seventy",
    reposed: "1st century",
    feastDays: ["December 8"],
    pronoun: "their",
    shortBio:
      "Four of the Seventy. Sosthenes, chief ruler of the synagogue at Corinth, was beaten before Gallio's judgment seat, and St. Paul names a brother Sosthenes with himself in First Corinthians. Apollos, a Jew of Alexandria mighty in the Scriptures, watered where Paul had planted. Tychicus of Asia, a beloved brother and faithful minister, Paul sent to Ephesus and Colossae. Cephas is one of the Seventy, not the apostle Peter.",
    entrySource:
      "Acts 18:17 to 19:1 and 20:4, 1 Corinthians 1:1 and 3:4-6, Ephesians 6:21-22 and Colossians 4:7-8 (King James Version); the Church's calendar, December 8",
    life: [],
    works: [
      {
        slug: "their-names-in-scripture",
        title: "Their Names in Scripture",
        subtitle: "Sosthenes, Apollos and Tychicus",
        year: "1st century",
        blurb:
          "Every verse of the Acts and of St. Paul's letters that names Sosthenes, Apollos or Tychicus, in the King James Version.",
        topics: ["Scripture", "Mission"],
      },
    ],
  },

  {
    slug: "menas-hermogenes-and-eugraphus",
    iconUrl: "/saints/icons/menas-hermogenes-and-eugraphus.jpg",
    name: "Sts. Menas, Hermogenes and Eugraphus",
    epithet: "Martyrs of Alexandria",
    reposed: "Early 4th century (Alexandria)",
    feastDays: ["December 10"],
    pronoun: "their",
    shortBio:
      "Martyrs at Alexandria, where all three were beheaded. The Book of Saints makes Menas an Athenian sent by Galerius to quell a revolt in Egypt, who with Eugraphus, his subordinate, made many converts, Hermogenes the imperial prefect among them; Baring-Gould makes Menas a senator of Alexandria and Eugraphus his servant. The Dictionary of Christian Biography puts their death under Maximin.",
    entrySource:
      "The Book of Saints (1921), under Mennas, Hermogenes and Eugraphus; A Dictionary of Christian Biography II (1880), under Eugraphus; Baring-Gould, The Lives of the Saints XV (1898), December 10",
    life: [],
    works: [],
  },

  {
    slug: "joasaph-of-belgorod",
    iconUrl: "/saints/icons/joasaph-of-belgorod.jpg",
    name: "St. Joasaph of Belgorod",
    epithet: "Bishop of Belgorod",
    reposed: "1754",
    feastDays: ["December 10"],
    see: "Belgorod",
    pronoun: "his",
    shortBio:
      "Bishop of Belgorod, who reposed in 1754, as the Church's calendar records. No account of his life in public-domain English has been found, so his page holds only what the calendar keeps.",
    entrySource:
      "The Church's calendar, December 10",
    life: [],
    works: [],
  },

  {
    slug: "luke-the-new-stylite",
    iconUrl: "/saints/icons/luke-the-new-stylite.jpg",
    name: "St. Luke the New Stylite",
    byname: "Luke of Chalcedon",
    epithet: "Stylite of Chalcedon",
    reposed: "979",
    feastDays: ["December 11"],
    pronoun: "his",
    shortBio:
      "A stylite of Chalcedon who reposed in 979, as the Church's calendar records. No account of his life in public-domain English has been found, so his page holds only what the calendar keeps.",
    entrySource:
      "The Church's calendar, December 11",
    life: [],
    works: [],
  },

  {
    slug: "eustratius-and-companions",
    iconUrl: "/saints/icons/eustratius-and-companions.v2.jpg",
    name: "Sts. Eustratius, Auxentius, Eugene, Mardarius and Orestes",
    epithet: "Martyrs of Sebaste in Armenia",
    reposed: "About 302, under Diocletian (Sebaste)",
    feastDays: ["December 13"],
    pronoun: "their",
    shortBio:
      "Five martyrs of Sebaste in Armenia, in the persecution of Diocletian, about 302; Eustratius was judged by the prefect Agricolaus. Eustratius was burned to death in a furnace and Orestes on a gridiron; the others were put to death in various ways. Their relics are venerated at Rome, in the church of St. Apollinaris.",
    entrySource:
      "The Book of Saints (1921), under Eustratius, Auxentius, Eugene, Mardarius and Orestes; A Dictionary of Christian Biography II (1880), under Eustratius (1)",
    life: [],
    works: [],
  },

  {
    slug: "lucia-of-syracuse",
    iconUrl: "/saints/icons/lucia-of-syracuse.jpg",
    name: "St. Lucia of Syracuse",
    byname: "Lucy",
    epithet: "Virgin-martyr of Sicily",
    reposed: "304, under Diocletian (Syracuse)",
    feastDays: ["December 13"],
    pronoun: "her",
    shortBio:
      "A virgin of Syracuse, one of the most famous martyrs of the great persecution under Diocletian, in 304. Her Acts relate that she had vowed herself to God, refused the pagan suitor her mother Eutychia wished her to marry, and was denounced by him to the governor Paschasius. The sources differ on her death: by a sword through the throat, or in prison under later tortures.",
    entrySource:
      "A Dictionary of Christian Biography III (1882), under Lucia (1); The Book of Saints (1921), under Lucy; Baring-Gould, The Lives of the Saints XV (1898), December 13",
    life: [],
    works: [
      {
        slug: "martyrdom-of-lucia",
        title: "The Martyrdom of St. Lucia",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's account of the virgin of Syracuse brought before the governor Paschasius in the persecution of Diocletian, with his thoughts on how a child's first habits are formed. In public-domain English.",
        topics: ["Martyrdom"],
      },
    ],
  },

  {
    slug: "thyrsus-leucius-and-callinicus",
    iconUrl: "/saints/icons/thyrsus-leucius-and-callinicus.jpg",
    name: "Sts. Thyrsus, Leucius and Callinicus",
    epithet: "Martyrs of Bithynia",
    reposed: "About 250, under Decius (Bithynia)",
    feastDays: ["December 14"],
    pronoun: "their",
    shortBio:
      "Martyrs of Bithynia in the reign of Decius, about 250, when Combritius, the governor, went round the province enforcing the edict against the Christians. Thyrsus, his arms and legs broken, died in prison; Leucius was hung up, torn with iron hooks and beheaded; Callinicus and others died by various deaths. The Greek Menaea keep them on December 14, the Roman calendar on January 28.",
    entrySource:
      "Baring-Gould, The Lives of the Saints I (1897), January 28; A Dictionary of Christian Biography III (1882), under Leucius (3)",
    life: [],
    works: [
      {
        slug: "martyrdom-of-thyrsus-leucius-and-callinicus",
        title: "The Martyrdom of Sts. Thyrsus, Leucius and Callinicus",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's short notice of the three put to death at Apollonia in Phrygia under Decius, and of the churches built in St. Thyrsus's name. In public-domain English.",
        topics: ["Martyrdom"],
      },
    ],
  },

  {
    slug: "philemon-apollonius-and-arrianus",
    iconUrl: "/saints/icons/philemon-apollonius-and-arrianus.jpg",
    name: "Sts. Philemon, Apollonius and Arrianus",
    epithet: "Martyrs of Egypt",
    reposed: "About 303, under Diocletian (Alexandria)",
    feastDays: ["December 14"],
    pronoun: "their",
    shortBio:
      "Christians of Egypt in the persecution of Diocletian. Apollonius, a deacon, converted Philemon, and the two were tortured together at Antinoe; their constancy converted Arrianus, the magistrate who tortured them, and the prefect at Alexandria had all three drowned, probably about 303. The Greeks keep them on December 14, the Latins on March 8.",
    entrySource:
      "The Book of Saints (1921), under Philemon and Apollonius; A Dictionary of Christian Biography IV (1887), under Philemon (1); Baring-Gould, The Lives of the Saints III (1897), March 8",
    life: [],
    works: [
      {
        slug: "martyrdom-of-apollonius-and-philemon",
        title: "The Martyrdom of Apollonius and Philemon",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's account of the anchorite taken at Antinoe and the famous musician who mocked him in his chains, then confessed Christ and died with him. In public-domain English.",
        topics: ["Martyrdom", "Repentance"],
      },
    ],
  },

  {
    slug: "eleutherius-of-illyria",
    iconUrl: "/saints/icons/eleutherius-of-illyria.jpg",
    name: "St. Eleutherius of Illyricum",
    byname: "Eleutherius and his mother Anthia",
    epithet: "Hieromartyr · Bishop of Illyricum",
    reposed: "2nd century, under Hadrian",
    feastDays: ["December 15"],
    see: "Illyricum",
    pronoun: "his",
    shortBio:
      "In his Acts, which Baring-Gould doubts, a bishop of Illyricum, son of the consul Eugenius and of Anthia, martyred with his mother in the reign of Hadrian; they were tortured and beheaded. Part of their relics was taken to Constantinople, where a church was built in their honour, and the Greeks keep them on December 15, the day the emperor Arcadius dedicated it in 400.",
    entrySource:
      "A Dictionary of Christian Biography II (1880), under Eleutherius (2); The Book of Saints (1921), under Eleutherius and Anthia; Baring-Gould, The Lives of the Saints IV (1897), April 18",
    life: [],
    works: [],
  },

  {
    slug: "stephen-of-surozh",
    iconUrl: "/saints/icons/stephen-of-surozh.jpg",
    name: "St. Stephen of Surozh",
    epithet: "Confessor · Archbishop of Surozh",
    reposed: "8th century",
    feastDays: ["December 15"],
    see: "Surozh",
    pronoun: "his",
    shortBio:
      "Archbishop of Surozh and a confessor, of the eighth century, as the Church's calendar records. No account of his life in public-domain English has been found, so his page holds only what the calendar keeps.",
    entrySource:
      "The Church's calendar, December 15",
    life: [],
    works: [],
  },

  {
    slug: "prophet-haggai",
    iconUrl: "/saints/icons/prophet-haggai.jpg",
    name: "The Prophet Haggai",
    byname: "Aggaeus",
    epithet: "One of the Twelve Minor Prophets",
    feastDays: ["December 16"],
    pronoun: "his",
    shortBio:
      "One of the Twelve, by whose hand the word of the Lord came in the second year of Darius the king to Zorobabel and to Jesus the high priest, while the people said the time was not come to build the house of the Lord. He called them to build it, and said its latter glory would be greater than the former.",
    entrySource:
      "The Book of Haggai, in Brenton's Septuagint (1851)",
    life: [],
    works: [
      {
        slug: "the-prophecy-of-haggai",
        title: "The Prophecy of Haggai",
        subtitle: "His prophecy, whole",
        year: "Before Christ",
        blurb:
          "The whole of his prophecy, two chapters, as the Septuagint gives it in Brenton's English.",
        topics: ["Scripture", "Prophecy", "The Temple"],
      },
    ],
  },

  {
    slug: "theophano-the-empress",
    iconUrl: "/saints/icons/theophano-the-empress.jpg",
    name: "St. Theophano the Empress",
    epithet: "Empress · Wife of Leo VI the Wise",
    reposed: "Late 9th century (Constantinople)",
    feastDays: ["December 16"],
    pronoun: "her",
    shortBio:
      "Daughter of Constantine Martiniake and Anna, and wife of the emperor Leo VI, the Wise; she was crowned by her father-in-law, Basil the Macedonian. She was charitable and devout, free of jealousy, and never remembered an injury. Miracles began a few days after her death, and Leo built a church in her honour. Dunbar gives her death as 882 or 892; the calendar, about 894.",
    entrySource:
      "Agnes B. C. Dunbar, A Dictionary of Saintly Women II (1905), under Theophano; the Church's calendar, December 16",
    life: [],
    works: [],
  },

  {
    slug: "prophet-daniel",
    iconUrl: "/saints/icons/prophet-daniel.jpg",
    name: "The Prophet Daniel and the Three Holy Youths",
    byname: "Daniel, Ananias, Azarias and Misael",
    epithet: "Prophet at Babylon · The three in the furnace",
    feastDays: ["December 17"],
    pronoun: "their",
    shortBio:
      "Daniel, Ananias, Azarias and Misael, of the children of Juda, whom Nabuchodonosor carried to Babylon and had taught the learning of the Chaldeans. The three would not worship the king's golden image and were cast into the burning fiery furnace, where the angel of the Lord came down to them; Daniel, a governor under Darius the Mede, was cast into the den of lions and delivered.",
    entrySource:
      "The Book of Daniel, in Brenton's Septuagint (1851)",
    life: [],
    works: [
      {
        slug: "the-book-of-daniel",
        title: "The Book of Daniel",
        subtitle: "His book, whole, with Susanna and Bel",
        year: "Before Christ",
        blurb:
          "The whole of his book, fourteen chapters with the Song of the Three Children, Susanna, and Bel and the Dragon, as the Septuagint gives it in Brenton's English.",
        topics: ["Scripture", "Prophecy", "Faith"],
      },
    ],
  },

  {
    slug: "sebastian-and-companions",
    iconUrl: waits("/saints/icons/sebastian-and-companions.v2.jpg", "/saints/icons/sebastian-and-companions.jpg"),
    name: "St. Sebastian and his Companions",
    byname: "Sebastian of Rome",
    epithet: "Martyrs of Rome under Diocletian",
    reposed: "Late 3rd century, under Diocletian (Rome)",
    feastDays: ["December 18"],
    pronoun: "their",
    shortBio:
      "A soldier of Milan, where he commanded the first cohort, martyred at Rome under Diocletian. Shot with arrows and left for dead, he was found alive and healed by a pious woman, Irene; arrested again, he was beaten to death with clubs in the Hippodrome, and the matron Lucina buried him in the catacombs. Among his companions was Nicostratus, whom he converted, and who was martyred too.",
    entrySource:
      "A Dictionary of Christian Biography IV (1887), under Sebastianus (2) and Nicostratus (2); Baring-Gould, The Lives of the Saints I (1897), January 20",
    life: [],
    works: [
      {
        slug: "martyrdom-of-sebastian",
        title: "The Martyrdom of St. Sebastian",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's account of the officer at Rome who strengthened the confessors in prison, was shot with arrows by Diocletian's archers, and when he lived was beaten to death. In public-domain English.",
        topics: ["Martyrdom", "Persecution"],
      },
    ],
  },

  {
    slug: "modestus-of-jerusalem",
    iconUrl: "/saints/icons/modestus-of-jerusalem.jpg",
    name: "St. Modestus of Jerusalem",
    epithet: "Patriarch of Jerusalem",
    reposed: "633 or 634 (Jerusalem)",
    feastDays: ["December 18"],
    see: "Jerusalem",
    pronoun: "his",
    shortBio:
      "Abbot of the monastery of St. Theodosius, consecrated to govern the see of Jerusalem after Chosroes sacked the city in 614 and carried the patriarch Zacharias into Persia. He gathered and buried the relics of the slain monks of St. Sabas, and restored the churches of the Holy Sepulchre, the Holy Cross and the Anastasis. He succeeded Zacharias on his death, in 633 by the Dictionary's reckoning, and held the see alone only nine months.",
    entrySource:
      "A Dictionary of Christian Biography III (1882), under Modestus (1)",
    life: [],
    works: [],
  },

  {
    slug: "boniface-of-tarsus",
    iconUrl: "/saints/icons/boniface-of-tarsus.jpg",
    name: "St. Boniface of Tarsus",
    epithet: "Martyr",
    reposed: "290 or 307 (Tarsus)",
    feastDays: ["December 19"],
    pronoun: "his",
    shortBio:
      "A Christian of Rome who went to Tarsus in Cilicia to recover the bodies of martyrs, and was himself tortured and beheaded there. His relics rest in the church dedicated to him on the Aventine in Rome, with those of St. Aglae, the woman joined to him before and after their conversion. The Greek Menaea keep him on December 19.",
    entrySource:
      "The Book of Saints (1921), under Boniface; Baring-Gould, The Lives of the Saints V (1898), May 14",
    life: [],
    works: [
      {
        slug: "martyrdom-of-boniface",
        title: "The Martyrdom of St. Boniface",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's account of the steward of the Roman lady Aglaë, a man of wine and debauchery, who went to Tarsus to bring back martyrs' relics and was martyred there himself. In public-domain English.",
        topics: ["Martyrdom", "Repentance"],
      },
    ],
  },

  {
    slug: "elias-of-murom",
    name: "St. Elias of Murom",
    epithet: "Monk of the Kiev Caves",
    reposed: "1188",
    feastDays: ["December 19"],
    pronoun: "his",
    shortBio:
      "A monk of the Kiev Caves, called in the calendar the warrior-monk, who reposed in 1188. No account of his life in public-domain English has been found, so his page holds only what the calendar keeps.",
    entrySource:
      "The Church's calendar, December 19",
    life: [],
    works: [],
  },

  {
    slug: "john-of-kronstadt",
    iconUrl: "/saints/icons/john-of-kronstadt.jpg",
    name: "St. John of Kronstadt",
    byname: "John Sergieff",
    epithet: "Priest of Kronstadt · Wonderworker",
    reposed: "1908",
    feastDays: ["December 20"],
    pronoun: "his",
    shortBio:
      "John Sergieff, a priest of Kronstadt, whose life, his translator wrote in 1897, was given to charity among the poor, the sick and the needy: great sums passed through his hands to the poor, and he stayed poor himself. He was with the emperor Alexander III at his last moments at Livadia. The Church's calendar names him wonderworker and pastor, and gives his repose as 1908.",
    entrySource:
      "My Life in Christ, tr. E. E. Goulaeff (London: Cassell, 1897), the dedication and the translator's preface; the Church's calendar, December 20",
    life: [],
    works: [
      {
        slug: "my-life-in-christ",
        title: "My Life in Christ",
        subtitle: "Extracts from his diary",
        year: "Dated entries 1862 to 1869",
        blurb:
          "The thoughts he noted down over many years in moments of prayer and of searching his own heart, gathered from his diary into one book: on faith and prayer, the Holy Mysteries, the saints, and the struggle with the passions. Whole, in the public-domain English of 1897.",
        topics: ["Prayer", "Faith", "Eucharist", "Repentance"],
      },
    ],
  },

  {
    slug: "juliana-of-nicomedia",
    iconUrl: "/saints/icons/juliana-of-nicomedia.jpg",
    name: "St. Juliana of Nicomedia",
    epithet: "Virgin-martyr",
    reposed: "304 or 306 (Nicomedia)",
    feastDays: ["December 21"],
    pronoun: "her",
    shortBio:
      "A virgin martyred in the persecution of Diocletian, said to have been beheaded at Nicomedia with a hundred and thirty other Christians, under Galerius. A Christian maiden of heathen parents, she would not marry the prefect Eleusius, being resolved not to marry a heathen. In the sixth century her relics were taken to Puteoli, near Naples. The Greeks keep her on December 21, the Latin martyrologies on February 16.",
    entrySource:
      "The Book of Saints (1921), under Juliana; A Dictionary of Christian Biography III (1882), under Juliana (3); Baring-Gould, The Lives of the Saints II (1897), February 16",
    life: [],
    works: [
      {
        slug: "martyrdom-of-juliana",
        title: "The Martyrdom of St. Juliana",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's short notice of the virgin beheaded at Nicomedia under Galerius Maximianus, and where her relics went. In public-domain English.",
        topics: ["Martyrdom"],
      },
    ],
  },

  {
    slug: "anastasia-the-pharmakolytria",
    iconUrl: "/saints/icons/anastasia-the-pharmakolytria.jpg",
    name: "St. Anastasia the Deliverer from Poisons",
    byname: "Anastasia Pharmakolytria",
    epithet: "Great-martyr",
    reposed: "304, under Diocletian",
    feastDays: ["December 22"],
    pronoun: "her",
    shortBio:
      "A martyr under Diocletian in 304, called the Deliverer from Poisons. She followed St. Chrysogonus into Illyria when he was taken there a prisoner, and was herself seized, tortured and burned alive on an island off the Gulf of Gaeta. Her relics were brought from Sirmium to Constantinople, by Pulcheria before 450 in one account, under the patriarch Gennadius in another.",
    entrySource:
      "A Dictionary of Christian Biography I (1877), under Anastasia; The Book of Saints (1921), under Anastasia; Baring-Gould, The Lives of the Saints XV (1898), December 25",
    life: [],
    works: [
      {
        slug: "martyrdom-of-anastasia",
        title: "The Martyrdom of St. Anastasia",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's notice of the Roman martyr burnt alive in 304, the church at Rome that bears her name, and the carrying of her relics to Constantinople. In public-domain English.",
        topics: ["Martyrdom"],
      },
    ],
  },

  {
    slug: "chrysogonus",
    iconUrl: waits("/saints/icons/chrysogonus.v2.jpg", "/saints/icons/chrysogonus.jpg"),
    name: "St. Chrysogonus",
    epithet: "Martyr · Teacher of St. Anastasia",
    reposed: "304, under Diocletian",
    feastDays: ["December 22"],
    pronoun: "his",
    shortBio:
      "A Roman priest, the spiritual guide of St. Anastasia in her care for the Christian prisoners, martyred in the persecution of Diocletian. The emperor had him brought before his own tribunal, at Nicomedia or, as others say, at Aquileia, and had him tortured and beheaded in 304. The Menology keeps him with St. Anastasia on December 22.",
    entrySource:
      "A Dictionary of Christian Biography I (1877), under Chrysogonus (4); The Book of Saints (1921), under Chrysogonus",
    life: [],
    works: [
      {
        slug: "martyrdom-of-chrysogonus",
        title: "The Martyrdom of Chrysogonus",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's short notice of the martyr taken at Rome and beheaded at Aquileia under Diocletian, and the church at Rome that keeps his name. In public-domain English.",
        topics: ["Martyrdom"],
      },
    ],
  },

  {
    slug: "ten-martyrs-of-crete",
    iconUrl: "/saints/icons/ten-martyrs-of-crete.v2.jpg",
    name: "The Ten Martyrs of Crete",
    epithet: "Theodulus, Saturninus, Euporus, Gelasius, Eunicianus, Zoticus, Cleomenes, Agathopodus, Basilides and Evaristus",
    reposed: "250, under Decius (Gortyna)",
    feastDays: ["December 23"],
    pronoun: "their",
    shortBio:
      "Theodulus, Saturninus, Euporus, Gelasius, Eunicianus, Zoticus, Cleomenes, Agathopodus, Basilides and Evaristus, called the Cretan Martyrs, who suffered in the persecution of Decius in 250 and were all beheaded at Gortyna. Basilides was a layman of Cydonia in Crete. Their relics were afterwards taken to Rome.",
    entrySource:
      "The Book of Saints (1921), under Theodulus, Saturninus, Euporus, &c., and under Basilides; Baring-Gould, The Lives of the Saints XV (1898), December 23",
    life: [],
    works: [
      {
        slug: "the-ten-martyrs-of-crete",
        title: "The Ten Martyrs of Crete",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's account of the ten Christians of Crete tortured and beheaded at Gortyna under Decius, and of the towns they came from. In public-domain English.",
        topics: ["Martyrdom", "Persecution"],
      },
    ],
  },

  {
    slug: "niphon-of-cyprus",
    iconUrl: waits("/saints/icons/niphon-of-cyprus.v2.jpg", "/saints/icons/niphon-of-cyprus.jpg"),
    name: "St. Niphon of Cyprus",
    epithet: "Bishop in Cyprus",
    reposed: "4th century",
    feastDays: ["December 23"],
    see: "Cyprus",
    pronoun: "his",
    shortBio:
      "A bishop in Cyprus of the fourth century, as the Church's calendar records. No account of his life in public-domain English has been found, so his page holds only what the calendar keeps.",
    entrySource:
      "The Church's calendar, December 23",
    life: [],
    works: [],
  },

  {
    slug: "eugenia-of-rome",
    iconUrl: "/saints/icons/eugenia-of-rome.jpg",
    name: "St. Eugenia",
    byname: "Eugenia of Rome",
    epithet: "Venerable-martyr",
    reposed: "3rd century",
    feastDays: ["December 24"],
    pronoun: "her",
    shortBio:
      "A martyr of the third century, of whom the sources tell two stories. In the Dictionary of Christian Biography she is the daughter of Philippus, whom Commodus made governor of Alexandria, and disguised herself as a man and entered a monastery until she was found out. In The Book of Saints she is a learned Roman maiden, converted by her slaves Protus and Hyacinth, and put to death in her prison at Rome under Valerian, on Christmas Day, 257.",
    entrySource:
      "A Dictionary of Christian Biography II (1880), under Eugenia (1); The Book of Saints (1921), under Eugenia",
    life: [],
    works: [
      {
        slug: "martyrdom-of-eugenia",
        title: "The Martyrdom of St. Eugenia",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's short notice of the virgin who suffered at Rome under Valerian, about the year 257. In public-domain English.",
        topics: ["Martyrdom"],
      },
    ],
  },

  {
    slug: "theodore-the-branded",
    iconUrl: "/saints/icons/theodore-the-branded.jpg",
    name: "St. Theodore the Branded",
    epithet: "Confessor · Monk of St. Sabbas",
    reposed: "840 or 842 (in prison)",
    feastDays: ["December 27"],
    pronoun: "his",
    shortBio:
      "A monk of the ninth century who, with his brother Theophanes, entered the monastery of St. Sabbas at Jerusalem. Under the iconoclast emperors of Constantinople the brothers stood for the faith and were imprisoned and banished again and again. Theodore died in prison; Theophanes survived the persecution and was made bishop of Nicaea.",
    entrySource:
      "The Book of Saints (1921), under Theodore and Theophanes; Baring-Gould, The Lives of the Saints XV (1898), December 27; the Church's calendar, December 27",
    life: [],
    works: [
      {
        slug: "life-of-theodore-the-branded",
        title: "The Life of St. Theodore the Branded",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's Life of the monk of St. Sabas's monastery who stood for the holy images under the Iconoclast emperors, and had verses cut into his face with his brother Theophanes. In public-domain English.",
        topics: ["Icons", "Persecution"],
      },
    ],
  },

  {
    slug: "martyrs-of-nicomedia",
    iconUrl: "/saints/icons/martyrs-of-nicomedia.v3.jpg",
    name: "The Twenty Thousand Martyrs of Nicomedia",
    epithet: "Burned at Nicomedia under Diocletian",
    reposed: "Early 4th century, under Diocletian (Nicomedia)",
    feastDays: ["December 28"],
    pronoun: "their",
    shortBio:
      "Christians of Nicomedia, the imperial residence, put to death at the beginning of Diocletian's persecution: Anthimus their bishop and many of his flock, under suspicion of setting fire to the palace. The Greeks reckon some twenty thousand, and the Roman Martyrology tells of the faithful gathered in their church for the Nativity, shut in by the emperor's order and burned when they would not offer incense.",
    entrySource:
      "Eusebius, Church History VIII.6 (NPNF II 1, 1890); A Dictionary of Christian Biography IV (1887), under Nicomedia, Martyrs of; The Book of Saints (1921), under Nicomedia (Martyrs of); Baring-Gould, The Lives of the Saints XV (1898), December 25",
    life: [],
    works: [
      {
        slug: "the-martyrs-of-nicomedia",
        title: "The Martyrs of Nicomedia",
        subtitle: "As Eusebius tells it",
        year: "c. 313 to 325",
        blurb:
          "Eusebius on the servants of the palace at Nicomedia, Peter, Dorotheus and Gorgonius, and on Anthimus the bishop and the multitude put to death with him at the beginning of the persecution. In the public-domain English of 1890.",
        topics: ["Martyrdom", "Persecution"],
      },
    ],
  },

  {
    slug: "holy-innocents",
    iconUrl: "/saints/icons/holy-innocents.v2.jpg",
    name: "The Holy Innocents",
    byname: "The children of Bethlehem",
    epithet: "Slain by Herod in Bethlehem",
    reposed: "At the birth of Christ (Bethlehem)",
    feastDays: ["December 29"],
    pronoun: "their",
    shortBio:
      "The children of Bethlehem and all its coasts, from two years old and under, whom Herod slew when he saw that he was mocked of the wise men, after Joseph had been warned in a dream to take the young Child and His mother into Egypt.",
    entrySource:
      "Matthew 2:13-18 (King James Version)",
    life: [],
    works: [
      {
        slug: "the-slaughter-of-the-innocents",
        title: "The Slaughter of the Innocents",
        subtitle: "In the Gospel of St. Matthew",
        year: "1st century",
        blurb:
          "St. Matthew's account of the flight into Egypt and of the children of Bethlehem whom Herod slew, in the King James Version.",
        topics: ["Scripture", "Martyrdom"],
      },
    ],
  },

  {
    slug: "marcellus-of-the-unsleeping-ones",
    iconUrl: "/saints/icons/marcellus-of-the-unsleeping-ones.jpg",
    name: "St. Marcellus of the Unsleeping Ones",
    byname: "Marcellus the Acoemete",
    epithet: "Abbot of the Acoemetae at Constantinople",
    reposed: "About 485 (Constantinople)",
    feastDays: ["December 29"],
    pronoun: "his",
    shortBio:
      "A native of Apamea in Syria, who gave his fortune to his younger brother and the poor and joined the Acoemetae, the Unsleeping Ones, monks named for singing the Office day and night without a break. He became their abbot at Constantinople, founded several other monasteries, and was one of nineteen Orthodox abbots who stood together against the heresy of Eutyches. He died about 485.",
    entrySource:
      "The Book of Saints (1921), under Marcellus, Abbot; A Dictionary of Christian Biography III (1882), under Marcellus (8)",
    life: [],
    works: [
      {
        slug: "life-of-marcellus",
        title: "The Life of St. Marcellus",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's Life of the abbot of the Acoemetes at Constantinople, whose choirs sang the office day and night without a pause; he died in 485 or 486. In public-domain English.",
        topics: ["Monasticism", "Prayer"],
      },
    ],
  },

  {
    slug: "anysia-of-thessaloniki",
    iconUrl: "/saints/icons/anysia-of-thessaloniki.v2.jpg",
    name: "St. Anysia of Thessaloniki",
    epithet: "Martyr",
    reposed: "December 30, 304 (Thessalonica)",
    feastDays: ["December 30"],
    pronoun: "her",
    shortBio:
      "A Christian woman of Thessalonica, of noble birth, put to death on December 30, 304, under Galerius, as she came into the city for the assembly of the faithful. The Book of Saints says she was arrested by order of Dulcitius, the governor; in Baring-Gould's account a heathen at the gate ran his sword into her side, and she bled to death on the spot, where the church of Thessalonica afterwards built an oratory.",
    entrySource:
      "The Book of Saints (1921), under Anysia; Baring-Gould, The Lives of the Saints XV (1898), December 30",
    life: [],
    works: [
      {
        slug: "martyrdom-of-anysia",
        title: "The Martyrdom of St. Anysia",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's account of the orphaned young woman of Thessalonica run through with a soldier's sword on her way to the assembly of the faithful, in 304. In public-domain English.",
        topics: ["Martyrdom"],
      },
    ],
  },

  {
    slug: "zoticus-the-orphanmaster",
    iconUrl: "/saints/icons/zoticus-the-orphanmaster.jpg",
    name: "St. Zoticus the Orphanmaster",
    epithet: "Priest · Servant of the poor",
    reposed: "4th century (Constantinople)",
    feastDays: ["December 30"],
    pronoun: "his",
    shortBio:
      "A priest of the fourth century, a Roman by birth, who went to Constantinople when Constantine moved the capital there, and set up hospitals and refuges for the poor among the new buildings of the city. The calendar calls him the Orphanmaster, servant of the poor.",
    entrySource:
      "The Book of Saints (1921), under Zoticus; the Church's calendar, December 30",
    life: [],
    works: [],
  },

  {
    slug: "melania-the-younger",
    iconUrl: "/saints/icons/melania-the-younger.jpg",
    name: "St. Melania the Younger",
    epithet: "Of Rome · Founder of monasteries in Palestine",
    born: "About 383 (Rome)",
    reposed: "439 or 440",
    feastDays: ["December 31"],
    pronoun: "her",
    shortBio:
      "Granddaughter of Melania the Elder, born at Rome about 383 and married at thirteen to Pinianus. When their two children died, the two sold all they had, gave it to the poor, and went to Palestine; at Bethlehem, with her mother Albina, she entered a convent and Pinianus became head of a monastery. She outlived him, and died on the last day of the year, in 439 or the year after.",
    entrySource:
      "A Dictionary of Christian Biography III (1882), under Melania (2); The Book of Saints (1921), under Melania the Younger and Pinianus; Baring-Gould, The Lives of the Saints XV (1898), December 31; Palladius, The Lausiac History LXI (tr. 1918)",
    life: [],
    works: [
      {
        slug: "life-of-melania-the-younger",
        title: "The Life of St. Melania the Younger",
        subtitle: "As Palladius tells it",
        year: "c. 420",
        blurb:
          "Palladius's chapter on the granddaughter of Melania the Elder: her marriage and her renunciation, the riches she gave away across the empire, her fasting, and the welcome she and Pinianus gave him at Rome. In the public-domain English of 1918.",
        topics: ["Almsgiving", "Asceticism", "Marriage"],
      },
    ],
  },

  {
    slug: "sylvester-of-rome",
    iconUrl: waits("/saints/icons/sylvester-of-rome.v2.jpg", "/saints/icons/sylvester-of-rome.jpg"),
    name: "St. Sylvester of Rome",
    byname: "Silvester",
    epithet: "Pope of Rome",
    reposed: "December 31, 335",
    feastDays: ["January 2"],
    see: "Rome",
    pronoun: "his",
    shortBio:
      "Bishop of Rome after Miltiades, from January 31, 314, to his death on December 31, 335: the years in which the persecutions ceased, Constantine was converted and the Council of Nicaea met. Invited to that council in 325, he declined to go on account of his age and sent two presbyters, Vitus and Vincentius, in his place. He was buried in the cemetery of St. Priscilla.",
    entrySource:
      "A Dictionary of Christian Biography IV (1887), under Silvester (1); The Book of Saints (1921), under Silvester",
    life: [],
    works: [
      {
        slug: "sylvester-in-the-book-of-the-popes",
        title: "St. Sylvester in the Book of the Popes",
        subtitle: "The Liber Pontificalis on his pontificate",
        year: "6th century",
        blurb:
          "The Book of the Popes on the Roman who held the see twenty-three years in the time of Constantine: its opening, with his exile and the emperor's baptism as the book tells them, and its close, with his ordinations and his burial on the Via Salaria. The thirty pages of churches and gifts between are left out. In the public-domain English of 1916.",
        topics: ["Episcopate", "Baptism"],
      },
    ],
  },

  {
    slug: "prophet-malachi",
    iconUrl: "/saints/icons/prophet-malachi.v3.jpg",
    name: "The Prophet Malachi",
    byname: "Malachias",
    epithet: "The last of the Twelve Minor Prophets",
    reposed: "5th century BC",
    feastDays: ["January 3"],
    pronoun: "his",
    shortBio:
      "The last of the prophets of the Old Testament, some four hundred years before Christ. His short book calls God's people back to Him, and promises the messenger who will go before the Lord. The Gospel of Mark opens with this promise.",
    life: [
      "Malachi is the last of the prophets of the Old Testament. He lived some four hundred years before Christ was born, when God's people had come home from Babylon. To the Fathers he is the seal of the prophets. His name means messenger, or angel, and the Church tells that he was called so for the goodness people saw in him.",
      "His book is short, and much of it is a conversation. God speaks, and His people answer back. He tells them that He has loved them, and they ask how. He asks where the honor is that is due to a father. The priests lay blind, lame and sick animals on His altar, and He tells them to try such a gift on their own ruler. Men leave the wives of their youth. Workers are cheated of their wages, and widows and orphans are wronged.",
      "And still He calls them: “Return to me, and I will return to you, saith the Lord Almighty.” He says that from the rising of the sun to its setting His name is great among the nations. He promises a messenger who will go before Him, and then the Lord Himself, who will come suddenly into His temple. For those who fear His name the Sun of righteousness will rise, with healing in His wings.",
      "Four hundred years later the Gospel of Mark opens with this promise of the messenger, and the Lord says that it was written of John the Baptist. Near the end of Malachi's book stands the promise of Elijah, who will turn the hearts of fathers to their children before the great day of the Lord. The Church hears in Malachi both the coming of Christ and the Last Judgment. She keeps his day on January 3, between the birth of Christ and His baptism.",
    ],
    works: [
      {
        slug: "the-prophecy-of-malachi",
        title: "The Prophecy of Malachi",
        subtitle: "His prophecy, whole",
        year: "Before Christ",
        blurb:
          "The whole of his prophecy, four chapters, as the Septuagint gives it in Brenton's English.",
        topics: ["Scripture", "Prophecy", "Priesthood"],
      },
    ],
  },

  {
    slug: "gordius-of-caesarea",
    iconUrl: waits("/saints/icons/gordius-of-caesarea.v2.jpg", "/saints/icons/gordius-of-caesarea.jpg"),
    name: "St. Gordius",
    byname: "Gordius of Caesarea",
    epithet: "Martyr · Centurion of Caesarea in Cappadocia",
    reposed: "Between 314 and 320 (Caesarea in Cappadocia)",
    feastDays: ["January 3"],
    pronoun: "his",
    shortBio:
      "A soldier of Caesarea in Cappadocia, a centurion, who left the army under the emperor Licinius, when Christians were removed from command, and withdrew into the desert. Coming back to the city on a feast of Mars, he proclaimed his faith before the crowd in the circus, and was seized, tortured and beheaded, in some year between 314 and 320. St. Basil preached a panegyric on him, reminding his hearers that some of them had seen him die.",
    entrySource:
      "The Book of Saints (1921), under Gordius; A Dictionary of Christian Biography II (1880), under Gordius (3)",
    life: [],
    works: [
      {
        slug: "martyrdom-of-gordius",
        title: "The Martyrdom of St. Gordius",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's short notice of the centurion of Caesarea in Cappadocia who came down from the desert to confess Christ before the crowd at the games of Mars, and of St. Basil's sermon on his feast. In public-domain English.",
        topics: ["Martyrdom", "Courage"],
      },
    ],
  },

  {
    slug: "prophet-micaiah",
    iconUrl: "/saints/icons/prophet-micaiah.jpg",
    name: "The Prophet Micaiah",
    byname: "Micah the First",
    epithet: "Son of Imlah · Prophet in the days of King Ahab",
    reposed: "9th century BC",
    feastDays: ["January 5"],
    pronoun: "his",
    shortBio:
      "Four hundred prophets promised King Ahab a victory. Micaiah alone told him the truth, and went to prison for it. What he had said came true.",
    life: [
      "Micaiah, the son of Imlah, was a prophet in the kingdom of Israel in the ninth century before Christ, when Ahab was king. The Church remembers him as a companion of the Prophet Elijah. He is not the Micah whose book stands in the Bible. That prophet came later, and his day is August 14.",
      "Ahab wanted to take a city back from the king of Syria, and Jehoshaphat, the king of Judah, was ready to fight at his side. But first he wanted to ask the Lord. Ahab called together about four hundred prophets, and they all promised him the victory. Was there no prophet of the Lord there? asked Jehoshaphat. There was one more, said Ahab, but he hated him: Micaiah never had anything good to say about him.",
      "The messenger who came for Micaiah advised him to speak as the others had spoken. He answered: “As the Lord lives, whatsoever the Lord shall say to me, that will I speak.” The two kings sat on their thrones at the gate of Samaria. When Micaiah came, he first said what the others had said, and Ahab did not believe him. Tell me the truth, said the king. Then he told what he had seen: all Israel scattered on the mountains, like a flock that has lost its shepherd. The shepherd was the king, and he would fall in this war. One of the other prophets struck Micaiah in the face. Ahab sent him to prison, on bread and water, until he himself should come home in peace. If you do, said Micaiah, then the Lord has not spoken through me.",
      "Ahab went into the battle dressed as somebody else. An arrow found him all the same, and by evening he was dead. The Bible says no more about Micaiah. The Church tells that he was set free after Ahab’s death, and that he died a martyr. An old book of the Church tells how. Ahab’s son Joram became king, and Micaiah told him, too, what he did wrong. Joram had him thrown from a cliff. His day is January 5.",
    ],
    works: [
      {
        slug: "micaiah-before-ahab",
        title: "Micaiah before Ahab",
        subtitle: "In the First Book of Kings",
        year: "Before Christ",
        blurb:
          "The chapter of the Kings in which he alone of the prophets tells the king the truth, and the word he spoke comes true at Remmath Galaad. As the Septuagint gives it, in Brenton's English (1851).",
        topics: ["Scripture", "Prophecy", "Courage"],
      },
    ],
  },

  {
    slug: "george-the-chozebite",
    iconUrl: waits("/saints/icons/george-the-chozebite.jpg"),
    name: "St. George the Chozebite",
    epithet: "Monk of Choziba",
    born: "6th century (Cyprus)",
    reposed: "7th century (Choziba)",
    feastDays: ["January 8"],
    pronoun: "his",
    shortBio:
      "A boy of Cyprus who ran away to be a monk, and lived at Choziba, above a gorge between Jerusalem and the Jordan, when the Persians took the holy city in 614. He dressed in rags and lived on scraps, and his disciple Antony wrote down what he had seen and heard.",
    life: [
      "George was born on Cyprus in the sixth century, to devout parents of modest means. His elder brother Heraclides had already gone to the Holy Land and become a monk near the Jordan. When both parents died, an uncle took the boy in, and wanted him to marry his only daughter. George longed for his brother's life. He left everything, slipped away from the island, prayed at the holy places in Jerusalem, and went down to the Jordan to find him.",
      "He was too young to have a beard, and by the rule of the Fathers such a boy was not kept in a laura, where each monk has his own cell. So Heraclides took him up to Choziba, the monastery of the Mother of God. There he was soon made a monk, and given to an old monk who was hard and quick to anger. One day the old man sent him for water, hid his robe while he was still in the stream, and then slapped him for being slow. At once the old man's hand withered. He fell down before the boy, asked his forgiveness, and begged him to pray. George took him by the hand, the two prayed at the tombs of the saints, and the hand was healed. From that day the old man was gentle. Everyone marveled, and George, afraid of growing proud, left in secret and went down to his brother.",
      "The brothers lived together for many years. They cooked nothing for themselves unless a guest came, drank no wine, and lived on what was left over from others. They had a palm tree that bore no fruit, and Heraclides wanted to cut it down. George pleaded for it, and from then on it bore more than all the others. A farmer of Jericho, who was dear to them, came one day with a basket of first fruits for them to bless. Under the fruit lay the body of his only son, a small child. Heraclides was troubled. George asked him to pray with him in faith: if God did not will it, they would tell the father that they were only sinners. They prayed with tears, and the child lived. They told his father to say nothing of it to anyone.",
      "Heraclides died at about seventy. George mourned for him and stayed on in their cell, loved by all, and was made a deacon. One day he opened his door and found a lion lying there. He nudged it with his foot and told it to make way. It growled like a friend, wagged its tail, and would not get up. So he reminded it of the psalm, that the Lord has broken the teeth of the lions, and told it to open its mouth and let him see. It opened wide, and he felt its teeth with his hand. Then the lion rose and went its way.",
      "When the abbot died, the laura was torn by a quarrel over who should follow him. George prayed to be shown where God wanted him to go, and in a vision he was told to return to Choziba, where he had become a monk. There he lived in the cells, until the Persians came. He sewed his clothes out of rags, and asked for the scraps that were wiped from the tables, greens or beans or bones. He ground them, shaped them into balls, and dried them in the sun, and that was his food.",
      "In 614 the Persians came against Jerusalem, and the monks fled and hid. Raiders whom Antony calls Saracens searched the gorge, and found George with many others. They killed an old monk, Stephen the Syrian, who was about a hundred, and led the rest away as captives. When they saw how poor and thin George was, and how reverent, God moved them. They gave him a basket full of bread and a jug of water, and let him go wherever he liked. He stayed by the Jordan until the army had passed with its captives, went up to the holy city, and in time came back to Choziba. From then on he lived in the monastery itself, with the brothers.",
      "Antony had become his disciple before the war. He had wanted to leave for another desert, and George told him that a monk looks for a way to live, and not for a place. Antony stayed. On his last evening George asked for him, but Antony was busy with guests. George sent him word not to be sad, but to finish his work: he would wait. It was near midnight when Antony came. The old man embraced and blessed him, turned to the east, and died in peace. Antony wrote down what he had seen and heard, and that is how we know it.",
      "The Orthodox Church in America remembers George as the abbot of Choziba, and has him born late in the sixth century. Antony never calls him abbot, and by his account George was past forty well before the Persians came, so he was born earlier. The Church keeps his day on January 8, and her verse for him says that he sowed with tears, and now reaps with gladness.",
    ],
    works: [],
  },

  {
    slug: "domnica-of-constantinople",
    iconUrl: "/saints/icons/domnica-of-constantinople.jpg",
    name: "St. Domnica of Constantinople",
    epithet: "Nun of Constantinople",
    reposed: "About 474",
    feastDays: ["January 8"],
    pronoun: "her",
    shortBio:
      "She came to Constantinople from Carthage, in the days of Theodosius the Great, was baptized there by Patriarch Nectarius, and lived as a nun into old age. She healed the sick, and because of her many in the city began to think of their souls.",
    life: [
      "Domnica came to Constantinople from Carthage, in the days of the emperor Theodosius the Great. There Patriarch Nectarius baptized her, and she entered a monastery of women.",
      "She lived a strict life there for many years, and God gave her great gifts. The Church tells that she healed the sick, had power over the forces of nature, and foretold what was to come. People of the great city who saw it began to care for their souls and for the life that does not end. She died in old age. The Church keeps her day on January 8.",
    ],
    works: [],
  },

  {
    slug: "polyeuctus-of-melitene",
    iconUrl: waits("/saints/icons/polyeuctus-of-melitene.v2.jpg", "/saints/icons/polyeuctus-of-melitene.jpg"),
    name: "St. Polyeuctus of Melitene",
    epithet: "Martyr · Soldier at Melitene",
    reposed: "Between 250 and 259 (Melitene)",
    feastDays: ["January 9"],
    pronoun: "his",
    shortBio:
      "A Roman soldier at Melitene, in the Armenia of that time, and the dearest friend of Nearchus, who was a Christian. He was not yet baptized when he tore up the emperor's order and broke the idols, and he was beheaded. The Church says that he was baptized in his own blood.",
    life: [
      "Polyeuctus was a soldier at Melitene, in the Armenia of that time, in the 250s. His dearest friend was a fellow soldier, Nearchus. They were not brothers by birth, but they loved each other as if they were. Nearchus was a Christian. Polyeuctus lived a good life, but he was not one yet.",
      "Then the emperor ordered everyone to sacrifice to the idols, and whoever refused was to die. Nearchus wept and would not say why. When his friend kept asking, he told him. It was not death that he feared. He feared that Polyeuctus would obey the order, and that they would be parted for ever. Then Polyeuctus told him what he had seen, and the Church tells it as a dream: Christ had come to him, taken his soiled cloak from him, and clothed him in one as bright as light.",
      "He was not yet baptized, and he asked whether Christ would receive him. Nearchus reminded him of the thief on the cross. So Polyeuctus went and tore up the emperor's order. When twelve idols were carried past him to the temple, he threw them to the ground and broke them.",
      "Felix, the man who had to enforce the order, was the father of his wife, Paulina. He wept, and urged Polyeuctus to obey. Paulina, the mother of his children, came running in tears, and he asked her to believe in Christ with him. He was beheaded, and his last words were for Nearchus: he said farewell, and asked his friend not to forget the joy that was theirs. He had never been baptized with water. The Church says that he was baptized in his own blood.",
      "He was the first martyr of Melitene. When the persecutions were over, a church was built there in his name, and in it the parents of St. Euthymius the Great prayed for a child. In the East and in the West he is honored as the patron of vows and treaties. The Church keeps his day on January 9.",
    ],
    works: [
      ...waitsForAWord({
        slug: "acts-of-polyeuctus",
        title: "The Acts of St. Polyeuctus",
        subtitle: "Read on his day, with the record of Nearchus, his friend",
        year: "3rd and 4th centuries",
        blurb:
          "A sermon for his day, and the old record that was read with it: the tears of his friend Nearchus, how Christ came to him, their talk of the thief on the cross, the idols he broke, and his last words. The whole of it, in the public-domain English of F. C. Conybeare (1896), made from the Armenian, and from the Greek where the Armenian breaks off.",
        topics: ["Martyrdom", "Love", "Persecution", "Baptism"],
      }),
      {
        slug: "martyrdom-of-polyeuctus",
        title: "The Martyrdom of St. Polyeuctus",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's short notice of the Roman officer of Melitene, won to Christ by his friend Nearchus, whom his wife's tears could not move, and of the churches and oaths kept in his name. In public-domain English.",
        topics: ["Martyrdom", "Persecution"],
      },
    ],
  },

  {
    slug: "philip-of-moscow",
    iconUrl: "/saints/icons/philip-of-moscow.jpg",
    name: "St. Philip, Metropolitan of Moscow",
    byname: "Philip Kolicheff",
    epithet: "Hieromartyr · Once abbot of Solovetsky",
    reposed: "December 23, 1569 (Tver)",
    feastDays: ["January 9"],
    see: "Moscow",
    pronoun: "his",
    shortBio:
      "Philip, of the noble family of Kolicheff, a monk and some time superior of the Solovetsky monastery, whom the Tsar John the Terrible, who had known him from childhood, made Metropolitan of Moscow; Mouravieff dates it 1565. He rebuked the Tsar openly for the innocent blood being shed, was deposed by a council of bishops, and was strangled in his cell in the Otroch monastery at Tver. His relics lie in the cathedral of the Assumption in Moscow.",
    entrySource:
      "A. N. Mouravieff, A History of the Church of Russia, tr. R. W. Blackmore (1842), pp. 114 to 118 and 167",
    life: [],
    works: [
      {
        slug: "life-of-philip-of-moscow",
        title: "St. Philip of Moscow in Mouravieff",
        subtitle: "His rebuke of the Tsar, and his martyrdom",
        year: "1838",
        blurb:
          "Mouravieff's pages on the hegumen of Solovetsky whom the Tsar John made Metropolitan of Moscow: his reproof from his chair on the day of his consecration, the Sunday he would not bless the Tsar in the cathedral, the sentence that deposed him, and his death in his cell at Tver. In the public-domain English of 1842.",
        topics: ["Episcopate", "Martyrdom", "Courage"],
      },
    ],
  },

  {
    slug: "dometian-of-melitene",
    iconUrl: "/saints/icons/dometian-of-melitene.jpg",
    name: "St. Dometian of Melitene",
    byname: "Domitian",
    epithet: "Bishop of Melitene",
    reposed: "601 (Constantinople)",
    feastDays: ["January 10"],
    see: "Melitene",
    pronoun: "his",
    shortBio:
      "Bishop of Melitene and metropolitan of Roman Armenia, a kinsman of the emperor Maurice, who was soon left a widower and gave himself to the Church. When Chosroes, king of Persia, fled from a rebel and sought the emperor's help, Maurice sent Domitian to attend him, in 589 or 590, and Chosroes was restored. He died at Constantinople on January 10 or 11, and his relics were afterwards taken to his own see; the calendar gives his repose as 601.",
    entrySource:
      "A Dictionary of Christian Biography I (1877), under Domitianus (15); Baring-Gould, The Lives of the Saints I (1897), January 10; the Church's calendar, January 10",
    life: [],
    works: [],
  },

  {
    slug: "theodosius-the-cenobiarch",
    iconUrl: waits("/saints/icons/theodosius-the-cenobiarch.v2.jpg", "/saints/icons/theodosius-the-cenobiarch.jpg"),
    name: "St. Theodosius the Cenobiarch",
    epithet: "Abbot · Father of monks who live together",
    born: "About 423 (Marissus in Cappadocia)",
    reposed: "January 11, 529",
    feastDays: ["January 11"],
    pronoun: "his",
    shortBio:
      "A Cappadocian with a beautiful voice, who lived for thirty years in a cave near Bethlehem, and then built a monastery where as many as seven hundred monks of many nations lived as one, with houses for strangers, for the sick and for the dying. He stood up for the Councils against an emperor, and died at a hundred and five.",
    life: [
      "Theodosius was born in Cappadocia in 423. His parents were devout. He had a beautiful voice, and read and sang in church. He prayed that God would show him the way, and set out for the Holy Land. On the road he visited St. Simeon the Stylite, who lived on top of a pillar. Simeon blessed him, and foretold that one day he would be a shepherd of others.",
      "He learned to live as a monk from an elder named Longinus. Later, afraid of being praised, he withdrew to a cave. The Church tells that the wise men spent a night in it when they came to worship the newborn Christ. For thirty years he stayed there, fasting and praying, and in all that time he did not eat bread. Others came to live as he did. At first he meant to take only six or seven, but he could not bring himself to turn anyone away, and in the end the cave could hold no more.",
      "He asked God to show him where to build. Then he put cold coals and incense into a censer and walked out into the desert, and at one place the coals caught fire by themselves. There he built a monastery. As many as seven hundred monks came to live in it, from many nations. They sang in their own tongues, Greek, Georgian and Armenian among them, and came together in the great church for Holy Communion. He was set over all the monks of Palestine who lived a common life, and that is what his name means: cenobiarch, the head of those who live together.",
      "He built a house for strangers, houses for the sick, and one for the dying. In a year of famine a great crowd came to the gate. He told his monks to let everyone in. They were upset, for they knew how little there was. But when they went to the bakery they found it full of bread.",
      "When the emperor Anastasius turned against the Fourth Ecumenical Council and pressed the Orthodox to follow him, he sent Theodosius a large gift of money. Theodosius gave all of it to the poor. Then the emperor sent him a statement of faith to sign, and Theodosius wrote back that he was ready to die for the faith of the Church. The emperor held back for a while, and then began again. So Theodosius, an old man of about ninety, went up to Jerusalem, stood before the people in church, and cried out: “If any one receives not the four general councils as the four gospels, let him be anathema.” The emperor punished him for it, by one account with prison, by another with banishment. But the emperor died soon after, and Theodosius came home.",
      "He was humble to the end. When two of his monks were at odds, he threw himself at their feet, and would not get up until they had made peace. He died in 529, at a hundred and five, and was buried in the cave where he had begun. The Church keeps his day on January 11.",
    ],
    works: [
      {
        slug: "life-of-theodosius",
        title: "The Life of St. Theodosius",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's Life of the Cappadocian born in 423 who founded the great community near Bethlehem with its houses for the sick, was set over the monks of Palestine beside St. Sabbas, and stood for the four councils against the emperor Anastasius. In public-domain English.",
        topics: ["Monasticism", "Desert", "Councils"],
      },
    ],
  },

  {
    slug: "tatiana-of-rome",
    iconUrl: "/saints/icons/tatiana-of-rome.jpg",
    name: "St. Tatiana of Rome",
    epithet: "Martyr · Deaconess of Rome",
    reposed: "Between 222 and 235 (Rome)",
    feastDays: ["January 12"],
    pronoun: "her",
    shortBio:
      "A deaconess of Rome, the daughter of a consul who was a Christian in secret. She prayed for the men who tortured her, and eight of them believed. She was beheaded in the reign of Alexander Severus, and her father was put to death with her.",
    life: [
      "Tatiana came from a Roman family of high rank. Her father was consul three times, and a Christian in secret. He brought his daughter up to love God and His Church. Once grown, she chose not to marry, but to belong to Christ alone, and she was made a deaconess. She prayed and fasted, cared for the sick, and helped those in need.",
      "Alexander Severus ruled Rome at sixteen, and the power lay with his regent Ulpian, who persecuted the Christians. Tatiana was taken to Apollo's temple and told to sacrifice. The Church tells that as she prayed the earth shook, and the idol broke to pieces. She was cruelly tortured, and through it she prayed that the Lord would open the hearts of the men who did it. Eight of them believed. They fell on their knees and asked her to forgive them, and they were put to death for Christ.",
      "The Church tells that angels healed her wounds in prison, that a hungry lion let loose on her only licked her feet, and that fire did not harm her. At last the temple of Zeus was made her prison. When its priests came on the third day, they found the idol broken on the floor, and Tatiana praising Christ with joy. She was beheaded, and her father was put to death with her, because he had taught her to love Christ.",
      "Her relics are kept today in the cathedral of St. Demetrius at Craiova, in Romania. The Church keeps her day on January 12.",
    ],
    works: [],
  },

  {
    slug: "hermylas-and-stratonicus",
    iconUrl: waits("/saints/icons/hermylas-and-stratonicus.v2.jpg", "/saints/icons/hermylas-and-stratonicus.jpg"),
    name: "Sts. Hermylas and Stratonicus",
    epithet: "Deacon and prison guard · Martyrs of Singidunum (Belgrade)",
    reposed: "Between 311 and 324 (the Danube at Singidunum)",
    feastDays: ["January 13"],
    pronoun: "their",
    shortBio:
      "Hermylas was a deacon at Singidunum, now Belgrade. Stratonicus was a guard at his prison, his friend, and a Christian in secret. When he wept at his friend's sufferings, he said that he was a Christian too, and the two were thrown into the Danube together.",
    life: [
      "Hermylas was a deacon at Singidunum, the city that is now Belgrade, early in the fourth century. The Church tells that he and his friend Stratonicus were Slavs. When the emperor Licinius persecuted the Christians, Hermylas was arrested and cruelly tortured, and he would not sacrifice to the idols. He said that he would worship only the true God.",
      "He prayed for strength to bear it. The Church tells that a voice answered him: in three days his sufferings would end, and his reward would be great. Even the men who tortured him fell down, afraid, and led him back to prison.",
      "One of the guards at the prison, Stratonicus, was his friend, and a Christian in secret. The next day he had to see Hermylas tortured again, and he could not help him. Tears ran down his face. Other soldiers saw it and told the emperor, who asked him whether Hermylas was his friend. He did not lie. He said that he was, and that he was a Christian too, for he feared only God, who made heaven and earth. He was beaten in his turn, and he begged Hermylas to pray to Christ for him.",
      "The day after, Hermylas was condemned to be drowned. Licinius asked Stratonicus whether he wished to die with him. He did, he answered, for friends who share misfortune must share the good things too, and nothing could be sweeter than to suffer for Christ. Their Acts tell that they went to the river with the song of the angels at Christ's birth: Glory to God in the highest, and on earth peace, good will toward men. They were put into one net and drowned in the Danube. Christians found their bodies on the bank on the third day, and laid them together in one place near the city.",
      "Later their heads were kept in Hagia Sophia, in Constantinople, where Anthony, a pilgrim from Russia, saw them in 1200. The Church keeps their day on January 13.",
    ],
    works: [],
  },

  {
    slug: "fathers-of-sinai-and-raithu",
    iconUrl: "/saints/icons/fathers-of-sinai-and-raithu.v2.jpg",
    name: "The Fathers Slain at Sinai and Raithu",
    epithet: "Monks and martyrs of Mount Sinai and Raithu",
    reposed: "273, about 373, or the 5th century, by differing accounts",
    feastDays: ["January 14"],
    pronoun: "their",
    shortBio:
      "Monks of Mount Sinai and of Raithu, near the Red Sea, slain in raids on their cells. The sources differ on when: The Book of Saints puts the massacre of forty monks on Sinai in 273; the Dictionary of Christian Biography puts the slaying of Paul, abbot of Raithu, with forty-three disciples about 373; Baring-Gould gives a raid on Sinai in the fifth century, told by St. Nilus, who saw it and whose son was carried off.",
    entrySource:
      "The Book of Saints (1921), under Isaias, Sabas and Others; A Dictionary of Christian Biography IV (1887), under Paulus (96) and (97); A Dictionary of Christian Biography I (1877), under Domnus (8); Baring-Gould, The Lives of the Saints I (1897), January 14",
    life: [],
    works: [
      {
        slug: "the-fathers-of-sinai-and-raithu",
        title: "The Fathers of Sinai and Raithu",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's short notice of the hermits slain at Sinai and Raithu, the first in 273, the second by Saracens in the fifth century, with the boy who asked to die clothed, as St. Nilus told it. In public-domain English.",
        topics: ["Martyrdom", "Desert"],
      },
    ],
  },

  {
    slug: "paul-of-thebes",
    iconUrl: "/saints/icons/paul-of-thebes.jpg",
    name: "St. Paul of Thebes",
    byname: "Paul the First Hermit",
    epithet: "Hermit of the Thebaid",
    reposed: "341 or 342 (the desert of the Thebaid)",
    feastDays: ["January 15"],
    pronoun: "his",
    shortBio:
      "An Egyptian of the Lower Thebaid who at about fifteen fled from the persecution of Decius into the desert and lived there as a hermit, fed and clothed by a palm tree: the first hermit, by St. Jerome's account. In Jerome's Life he was a hundred and thirteen when St. Antony came to him, and Antony buried him. The Book of Saints gives his death as 342; Baring-Gould and the calendar, 341.",
    entrySource:
      "The Book of Saints (1921), under Paul, the First Hermit; A Dictionary of Christian Biography IV (1887), under Paulus (73); Baring-Gould, The Lives of the Saints I (1897), January 15",
    life: [],
    works: [
      {
        slug: "life-of-paulus-the-first-hermit",
        title: "The Life of Paulus the First Hermit",
        subtitle: "Written by St. Jerome",
        year: "c. 375",
        blurb:
          "Jerome's answer to the question of who went into the desert first. He gives it to Paulus rather than to Antony, and tells of the raven that brought bread, the two lions that dug the grave, and the palm-leaf tunic Jerome says he would sooner have than the purple of kings. The same text as on St. Jerome's page, in the public-domain English of the Nicene and Post-Nicene Fathers (1893).",
        topics: ["Monasticism", "Desert Fathers", "Asceticism", "Providence"],
      },
    ],
  },

  {
    slug: "john-the-hut-dweller",
    iconUrl: "/saints/icons/john-the-hut-dweller.jpg",
    name: "St. John the Hut-Dweller",
    byname: "John the Calybite",
    epithet: "Of Constantinople · The beggar at his parents' gate",
    reposed: "About 450",
    feastDays: ["January 15"],
    pronoun: "his",
    shortBio:
      "A son of rich parents of Constantinople, who as a boy left home secretly to become a monk among the Acoemetae, the Sleepless Ones. After six years he came home disguised as a beggar and, unknown to his parents, lived on their charity in a little hut by their gate, from which he is called the Calybite, the hut-dweller. Three years later, dying, he made himself known to his mother. He lived in the fifth century.",
    entrySource:
      "The Book of Saints (1921), under John Chalybita; A Dictionary of Christian Biography III (1882), under Joannes (494) Calybita; Baring-Gould, The Lives of the Saints I (1897), January 15",
    life: [],
    works: [
      {
        slug: "life-of-john-the-hut-dweller",
        title: "The Life of St. John the Hut-Dweller",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's short notice of the rich man's son of Constantinople who came home from the monastery as a beggar and lived unknown in a hut by his parents' house until his death, and of where his relics went. In public-domain English.",
        topics: ["Humility", "Monasticism"],
      },
    ],
  },

  {
    slug: "euthymius-the-great",
    iconUrl: waits("/saints/icons/euthymius-the-great.v2.jpg", "/saints/icons/euthymius-the-great.jpg"),
    name: "St. Euthymius the Great",
    epithet: "Abbot in Palestine",
    born: "c. 377 (Melitene in Armenia)",
    reposed: "January 20, 473",
    feastDays: ["January 20"],
    pronoun: "his",
    shortBio:
      "A father of monks in the desert near Jerusalem. He wanted only quiet and prayer, and at God’s word he sent nobody away.",
    life: [
      "Euthymius was born about 377 in Melitene, a city of Armenia near the Euphrates. For many years Paul and Dionysia, his parents, had no child. They prayed for days in the church of the martyr Polyeuctus, and one night they were told to take heart: God was giving them a son, and with him good cheer to His Churches. So they named him Euthymius, which means good cheer. His father died three years later. His mother gave him to God, as Hannah had given Samuel, and the bishop of the city brought him up like his own child.",
      "He loved the Scriptures, and when he read there of a good man he wanted to live like him. He was made a priest against his will, and all the monasteries of the city were put in his care. But he longed for quiet. Each year after the Theophany he went up a lonely mountain nearby and stayed there through the fast. At twenty-nine he went for good. He told nobody, and set out for Jerusalem.",
      "He prayed at the holy places, and found an empty cell near the monks of Pharan, six miles from the city. He wove palm leaves, and shared what he earned with the poor. His neighbor Theoctistus became his friend, and the two were of one mind in everything. After five years, on their yearly walk into the desert, they came upon a deep gorge with a stream, and a large cave high in its side where wild animals had sheltered. They stayed there and ate the plants that grew beside it, and for a long time nobody knew. Then shepherds brought their flock to the water, looked up, saw two men above their heads and ran. The friends called to them kindly not to be afraid, for they were only men. From then on the shepherds’ village brought them food, and others came who wanted to live as they did. Euthymius left these in the care of Theoctistus, and kept to his prayer.",
      "Aspebetus was a chief of the Arabs under the king of Persia. When the king persecuted the Christians, he was ordered to guard the roads so that none could escape. He pitied them and helped them through, and then he had to flee himself. His son Terebon could not move his right side, and no doctor or magician had helped him. One night the boy prayed to the God who made all things, and promised to become a Christian. In a dream a gray monk with a long beard told him where to come. Euthymius prayed over him and made the sign of the cross, and he was well at once. The chief and his people asked to be baptized, and a small font was made in a corner of the cave. Aspebetus, now named Peter, became the first bishop of the Arab camps, and in 431 he sat with the bishops at the Council of Ephesus.",
      "After this the sick came from every side. He fled from the crowds and their praise, with his disciple Dometian, to the desert by the Dead Sea, and then to the caves where David had hidden from King Saul. At last he turned back, and stayed in a small cave on a quiet hill three miles from Theoctistus. He did not want a monastery. Whoever came was sent on to his friend, until the Lord told him in a dream to send nobody away. So a laura grew up around him, single cells with one church for all. Juvenal, the Bishop of Jerusalem, came to bless the church in 429.",
      "The laura was poor. One day some four hundred Armenians, on the road from Jerusalem to the Jordan, turned aside to rest there. Euthymius told Dometian to set a table for them. Dometian said that there was not food enough for the brothers that day. Euthymius sent him to the bread store to see. The door would hardly move. The brothers had to take it down, so much bread lay behind it, with wine and oil in plenty. In a year without rain crowds came to him with crosses, crying to the Lord for mercy. He said that he was a sinner, and needed mercy more than any of them. He asked them all to pray, went into the chapel and prayed on the ground with tears, and the rain came.",
      "In 451 the Council of Chalcedon confessed that our Lord Jesus Christ is one, truly God and truly man. Two bishops, once disciples of Euthymius, hurried to him with what it had written. He read it and said that it was right, and the whole desert heard of it. Soon a monk named Theodosius told Palestine that the Council divided Christ in two, and seized the bishop’s throne in Jerusalem. Nearly all the monks followed him, and so did Eudocia, an emperor’s widow. Euthymius would not, and withdrew into the desert. When Eudocia’s daughter and granddaughters were carried off as captives, she sent to St. Symeon the Stylite for advice. Why look for water so far away, he answered, when you have a spring beside you? You have Euthymius. She listened to him and accepted the Council, and a great many did the same.",
      "When he was eighty-two, St. Sabbas came to him, still a beardless boy, too young to live alone. Euthymius sent him to Theoctistus, and said that he would go very far. At ninety he buried Theoctistus, his friend. People remembered Euthymius as a gentle, cheerful man, a little short, with a thick beard down to his belt. At the end he told his monks that love is greater than every other virtue, and laid one last command on them: never to shut the door to anyone. He was ninety-seven when he died, on January 20, 473, and on the seventh day Dometian followed him. The Church calls him the Great.",
    ],
    works: [
      {
        slug: "life-of-euthymius",
        title: "The Life of St. Euthymius",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's Life of the priest of Melitene who founded his laura in the desert of Palestine, healed the son of an Arab chief and saw his people baptized, and turned the empress Eudocia back to the council of Chalcedon. In public-domain English.",
        topics: ["Monasticism", "Desert", "Prayer"],
      },
    ],
  },

  {
    slug: "apostle-timothy",
    iconUrl: waits("/saints/icons/apostle-timothy.v2.jpg", "/saints/icons/apostle-timothy.jpg"),
    name: "Holy Apostle Timothy",
    byname: "Timotheus",
    epithet: "Disciple of St. Paul · First bishop of Ephesus",
    reposed: "Between 93 and 97 (Ephesus)",
    feastDays: ["January 22"],
    born: "1st century (Lystra in Lycaonia)",
    see: "Ephesus",
    pronoun: "his",
    shortBio:
      "The young companion whom St. Paul loved as a son, and to whom he wrote two letters of the Bible. He was the first bishop of Ephesus, and died there for Christ.",
    life: [
      "Timothy lived in the first century, and came from Lystra, a town in today’s Turkey. His father was a Greek, and his mother Eunice a Jewish woman who came to believe in Christ. St. Paul wrote to him later that his faith had lived first in his grandmother Lois and in his mother, and that he had known the Scriptures from a child.",
      "When St. Paul and St. Barnabas came to Lystra, Paul healed a man who had never walked, and the people took the two for gods. Then Paul’s enemies came from other cities and won the people over. Paul was stoned, dragged out of the city and left for dead, and he got up again. Many in Lystra believed in Christ, and Timothy was among them, with his mother and his grandmother. When Paul came again, the Christians there spoke well of the young man, and Paul took him along on his journeys.",
      "For years Timothy was at Paul’s side, on land and at sea. Where Paul could not go himself, he sent him: to Thessalonica, where the Christians were suffering, and to Corinth. His name stands beside Paul’s at the beginning of six letters. He was young, and often ill. Paul asked the Corinthians to let no one look down on him, and told him to take a little wine for his stomach. To the Philippians he wrote that he had nobody else like him, and that Timothy had served with him as a son with his father.",
      "Then Paul begged him to stay in Ephesus, a great city that worshiped the goddess Diana, because some there had begun to teach another faith. Timothy was the first bishop of that city, as the historian Eusebius records. Two letters that Paul wrote to him are in the New Testament. The first tells him what a bishop must be like, how to care for widows, and to let nobody despise his youth.",
      "The second is a farewell. Paul wrote it in chains in Rome, and knew that his death was near. He remembered Timothy’s tears, and longed to see him. Others had gone, and only Luke was with him. He asked Timothy to come before winter, and to bring the cloak that he had left at Troas, and his books. The Bible does not say whether Timothy came in time. The Letter to the Hebrews says that he was set free, perhaps from prison.",
      "Timothy went on in Ephesus, and there he also learned from St. John the Theologian. The Church tells how he died. The city kept a feast for its idols. People put on masks, took up clubs, and shed blood in the streets, for they thought that it honored their gods. Timothy had often begged them to stop. On the day of the feast he ran into the middle of the street, and called them to know the true God. They beat him with clubs and stones. Christians carried him away, still breathing, and he died in peace outside the city. It was January 22, between the years 93 and 97.",
      "In the fourth century his relics were brought to Constantinople, and laid beside those of St. Andrew and St. Luke in the church named after the Apostles. The Church counts him among the Seventy, the Apostles beside the Twelve, and keeps his day on January 22. Priests in the Russian Church often wear a cross with Paul’s words to him on its back: “be thou an example of the believers, in word, in conversation, in charity, in spirit, in faith, in purity.” In this old English, conversation means the way one lives, and charity means love.",
    ],
    works: [
      {
        slug: "timothy-in-scripture",
        title: "St. Timothy in Scripture",
        subtitle: "Every verse that names him, and Eusebius",
        year: "1st century",
        blurb:
          "Every verse of the New Testament that names him, in the King James Version and in the order of the books, from his calling at Lystra to the letters St. Paul wrote him; and Eusebius on his being the first bishop of Ephesus. In public-domain English.",
        topics: ["Scripture", "Discipleship", "Episcopate"],
      },
    ],
  },

  {
    slug: "anastasius-the-persian",
    iconUrl: "/saints/icons/anastasius-the-persian.jpg",
    name: "St. Anastasius the Persian",
    byname: "Magundat",
    epithet: "Monk · Martyr in Persia",
    reposed: "628 (Barsaloe in Assyria)",
    feastDays: ["January 22"],
    pronoun: "his",
    shortBio:
      "A Persian named Magundat, son of a Magian, who left the Persian army and went to Jerusalem, where he was baptized Anastasius and became a monk near the city. After seven years he rebuked Persian soothsayers at Caesarea and was imprisoned; sent on to Chosroes, king of Persia, he was tortured and, in 628, strangled and beheaded at Barsaloe in Assyria, where some seventy other Christians died with him. His head was brought to Rome.",
    entrySource:
      "The Book of Saints (1921), under Anastasius (January 22); Baring-Gould, The Lives of the Saints I (1897), January 22",
    life: [],
    works: [
      {
        slug: "martyrdom-of-anastasius",
        title: "The Martyrdom of St. Anastasius",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's account of the Persian soldier, a Magian's son, who was baptized at Jerusalem, became a monk and was strangled at Barsaloe in 628 for confessing Christ before the officers of Chosroes. In public-domain English.",
        topics: ["Martyrdom", "Conversion"],
      },
    ],
  },

  {
    slug: "clement-of-ancyra",
    iconUrl: waits("/saints/icons/clement-of-ancyra.v2.jpg", "/saints/icons/clement-of-ancyra.jpg"),
    name: "St. Clement of Ancyra",
    epithet: "Hieromartyr · Bishop of Ancyra",
    reposed: "Between 303 and 312 (Ancyra)",
    feastDays: ["January 23"],
    born: "c. 258 (Ancyra)",
    see: "Ancyra in Galatia",
    pronoun: "his",
    shortBio:
      "An orphan who gathered hungry children from the road, and became bishop of Ancyra at twenty. The Church tells that he suffered twenty-eight years for Christ, and died at the altar.",
    life: [
      "Clement was bishop of Ancyra, which is today Ankara, the capital of Turkey, and died for Christ at the beginning of the fourth century. What is told of him comes from a long account in Greek, which St. Symeon the Metaphrast wrote from older ones. Historians have doubted much in it, and the years above all. This is what the Church tells.",
      "He was born about the year 258, into a noble family. His father was a pagan, and died when Clement was a baby. His mother was a Christian, and had to be father, mother and teacher to him. When he was about twelve she felt that her death was near. She told him that hard times were coming, and that he would be led before kings and governors because of Christ. She asked him for one favor: to stand firm. She kissed him, happy to be kissing a martyr, and died holding him.",
      "Another woman, whose name was Sophia, took him as her own son. She was rich, and had no children. Then a famine came over Galatia, and parents who had nothing to eat put their children out on the road. Clement gathered them up. Sophia paid for their food and clothes, and he taught them and led them to baptism. She who had been childless now had so many children that her house was like a city.",
      "Clement became a reader, a deacon and, at eighteen, a priest. At twenty he was made bishop. He still looked after the orphans himself, and people brought him their own children too. Soon the emperor Diocletian turned against the Christians, and Clement was accused of leading children to Christ. The governor offered him honors, then threatened him, and told him that he thought like a child because he lived with children. Clement answered that God hides His wisdom from the wise and shows it to children. He was tortured, and did not give in.",
      "After that he was led from prison to prison: to Rome, to Nicomedia, home to Ancyra, to Amasea, to Tarsus, and home again. In Rome so many came to him to be baptized that the prison became like a church. They were put to death for it, all but one, a Roman named Agathangelus. He hid on the ship that was taking Clement away, and from then on they suffered together. In Ancyra the children whom Clement had taught held on to his feet and would not leave him, and they were killed. The Church tells that all this lasted twenty-eight years. Old scholars count eighteen.",
      "Agathangelus was beheaded in Ancyra on November 5. Clement lay in chains until the feast of Theophany was near. Then Sophia, now an old woman, went into the prison with her servants and the boys and girls she was bringing up. They took off his chains. She dressed him in white, held him up as he walked, and led him to the church with many lights. He served the Liturgy, and told the frightened people to take heart: he and two others would still die, and then there would be peace. On a Sunday, January 23, soldiers broke in during the Liturgy and beheaded him at the altar, and the deacons Christopher and Chariton with him. Sophia lit many lights, and buried him beside Agathangelus.",
      "The year is not certain. The same scholars reckoned 304, or else 309. Two churches in Constantinople were named after him. The Church keeps the day of Clement and Agathangelus together, on January 23.",
    ],
    works: [
      {
        slug: "martyrdom-of-clement-of-ancyra",
        title: "The Martyrdom of St. Clement of Ancyra",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's short notice of the great martyr of Ancyra under Diocletian, of the two churches at Constantinople named for him, and of where his relics went. In public-domain English.",
        topics: ["Martyrdom"],
      },
    ],
  },

  {
    slug: "xenia-of-rome",
    iconUrl: "/saints/icons/xenia-of-rome.v3.jpg",
    name: "St. Xenia of Rome",
    epithet: "Founder of a monastery at Mylasa",
    born: "Rome",
    reposed: "5th century (Mylasa in Caria)",
    feastDays: ["January 24"],
    pronoun: "her",
    shortBio:
      "A rich Roman’s only daughter, who fled her own wedding with two servant women, called herself Xenia, the stranger, and founded a monastery in Mylasa. Who she was came out only after her death.",
    life: [
      "Xenia was a Roman who became a nun in Mylasa, today Milas in Turkey. She lived in the fifth century, and her name at baptism was Eusebia. Xenia, as she called herself, means stranger in Greek. Two old Greek Lives tell of her. The writer of the older one does not name himself, but says that it happened in his own time. She is not St. Xenia of St. Petersburg, of the eighteenth century, who has the same day.",
      "Her parents were rich Christians of high family, and she was their only child. They promised her to a nobleman of Rome, and the day was set. But she wanted to belong to Christ alone. She hid it from her parents, who could not have borne to hear it: all their hope was in her. Only two servant women, who had grown up with her, knew. They would rather die with her, they said, than reign without her. In secret she gave what she owned to the poor.",
      "When the wedding was near, the three put on men’s clothes, made the sign of the Cross and went out, weeping and glad at once. You are my sisters now, she told the two, and I will serve you. They sailed to Alexandria, and from there to the island of Cos, where they dressed as women again. If anyone asked her name, she told the two, they should say Xenia, for she was a stranger. She knew that her parents would be searching, and how hard it is to lose a child. What became of them is not told.",
      "She prayed for someone to guide them. An old monk came up from the harbor, and she begged him to guide them as the Apostle Paul had guided St. Thecla. He was a stranger there himself, he said, on his way home from the holy places. He led a small monastery of the Apostle Andrew in Mylasa, and his name was Paul. They went home with him.",
      "In Mylasa she built a house of prayer in honor of St. Stephen, and founded a monastery for women. Paul, who soon became bishop, persuaded her to become a deaconess. She ate little but bread, often prayed all night, and thought herself the least of all. Nobody ever saw her angry. She helped the poor, comforted the sad, and helped sinners to repent. People thought that she came from Cos, and as long as she lived nobody learned the truth.",
      "On the day she died, Paul and most of the people were away, keeping a saint’s day in a village. She thanked the sisters for their kindness to a stranger, sent word to Paul to remember her, and prayed that God would not part her from her two companions in His kingdom. She asked to be left alone, and at noon the two found that she had died praying. At that hour, the Church tells, a crown of stars with a cross in it was seen in the clear sky, and Paul told the people that Xenia had died. She was buried the next morning, and many sick people were healed.",
      "Soon afterward her two companions died too, and were buried at her feet. The second, as she lay dying, told the sisters who Xenia had been. The year is given as 450; the old Lives name none. The Church keeps her day, with her two companions, on January 24. A verse for that day plays on her name: Xenia, the stranger, came to be a guest in heaven.",
    ],
    works: [],
  },

  {
    slug: "xenophon-and-mary",
    iconUrl: "/saints/icons/xenophon-and-mary.jpg",
    name: "Sts. Xenophon and Mary",
    byname: "Xenophon, Mary, Arcadius and John",
    epithet: "With their sons Arcadius and John · Of Constantinople",
    reposed: "5th or 6th century",
    feastDays: ["January 26"],
    pronoun: "their",
    shortBio:
      "A senator of Constantinople and his wife, whose two sons were shipwrecked and mourned as drowned. The parents found them again in Jerusalem, both of them monks, and gave up all they had to live for God as their sons did.",
    life: [
      "Xenophon was a senator of Constantinople, and very rich. The Orthodox Church in America says that he lived in the fifth century. He did not think a man happy because he owned much. Happiness, for him, was to know God, and to hold to what God asks. His wife Mary came from a great family, and was of one mind with him. They had two sons, John and Arcadius. Most of what is told here comes from an old Life in the collection of St. Symeon the Metaphrast.",
      "The sons were studying in Beirut, which was known for its teachers of law, when their father fell so ill that he sent for them. He told them how he had tried to live. He had never been insolent to anyone, he had spoken ill of no one, and he had let no grudge stay in his heart. They were to care for orphans and widows, visit the sick, honor their mother, and look after the monks who lived in deserts and caves. They should treat young servants as their own children, and set the old ones free and feed them for life. His sons wept, and begged him to ask God for a longer life. He told them that God had shown him that very night that he would live. He got well, and sent his sons back to their books by ship.",
      "On the way a storm fell on them. The brothers prayed God to remember, not what they had done, but the good that their parents had done. The storm grew worse. The sailors jumped into the boat and were gone. Then the two held each other, and said farewell to their father, to their mother and to one another. They asked for one thing more: if they had to die, let one wave cover them both. The ship broke apart. Each got hold of a piece of it, and each came to land alive near Tyre, but not in the same place.",
      "Neither knew that the other lived. John remembered that his father used to call the life of monks a happy one that lacks nothing, and he became a monk in a monastery nearby. Arcadius, whose parents had fed so many, had to beg for bread in a village. He fell asleep, and in a dream his brother stood by him and asked why he mourned for one who was alive in Christ. Arcadius could not bear to go home alone and bring his parents such grief. He too chose the life that his father had always praised, and went to Jerusalem. There an old monk told him that his father, his mother and his brother were all alive, and that he would see them again. The old man made him a monk too.",
      "Two years passed at home without a letter. A servant was sent to ask, and heard that both sons had drowned. He came back and told nobody, until Mary made him swear to say the truth. She told him to be silent, thanked God, and said with Job: “the Lord gave, the Lord has taken away: as it seemed good to the Lord, so has it come to pass ...” In the evening her husband came home and asked for the letters, and she told him. Xenophon blessed the name of the Lord. He would not believe that God meant to crush them so, and they spent the whole night in prayer. At dawn both had the same dream: their sons stood before Christ, with crowns on their heads. God let them know that the two were alive, and in Jerusalem.",
      "They went there with gold for the poor, and searched the monasteries, and found no one who knew where their sons were. Near the Jordan they met the old monk who had received Arcadius. He called them by their names, and told them that their sons were alive and that they would see them. Then he went and sat down near Golgotha. John came there to pray, and after him Arcadius, both so thin from fasting that neither knew the other. The old man asked John who he was. John told of the ship and named his brother. Arcadius fell at the old man’s feet, and cried out that this was his brother. Within two days the old man brought both of them to their parents’ table. He told them to keep silent, and to let what happened show who they were. Xenophon looked at the two disciples and wished that his own sons might be like them. Then the old man asked Arcadius about his family, and the parents knew their sons.",
      "Father and mother asked the same old monk to make them monk and nun. He cut their hair with his own hand, and told them not to see each other again in this life. They sold all that they had and gave it to the poor, and set their servants free. Mary lived among holy women, and Xenophon far out in the desert. Their sons went into the desert with their teacher. God gave all four the gift of working wonders. The Church keeps their day together, on January 26.",
    ],
    works: [],
  },

  {
    slug: "cyrus-and-john",
    iconUrl: waits("/saints/icons/cyrus-and-john.v2.jpg", "/saints/icons/cyrus-and-john.jpg"),
    name: "Sts. Cyrus and John",
    epithet: "Unmercenaries · Martyrs of Alexandria",
    reposed: "January 31, c. 311 (near Alexandria)",
    feastDays: ["January 31", "June 28"],
    born: "Alexandria (Cyrus); Edessa (John)",
    pronoun: "their",
    shortBio:
      "A doctor of Alexandria who took no money, and a soldier who left everything and joined him. They went to a mother and her three girls, in prison for Christ, and died with them.",
    life: [
      "Cyrus was a doctor in Alexandria, the great city of Egypt, and took no money from the sick. For this the Church calls him and his companion John Unmercenaries; the Greek word means without silver. At a sickbed, the old Lives tell, he did not speak of Galen and Hippocrates, the famous doctors, but of the prophets and the apostles. He wanted to heal the soul as well, and through him many pagans came to believe in Christ.",
      "Then the emperor Diocletian began his great persecution. Cyrus was denounced, and the governor ordered him seized. He left the city, as the Lord had told His disciples to do when they are hunted, and went to Arabia, on the border of Egypt. There he put on the dress of a monk. He no longer used medicine, and healed by prayer alone.",
      "John was a soldier of rank from Edessa, today Urfa in Turkey. When the persecution began he gave up his riches and his position and went to Jerusalem. There he heard of Cyrus. He looked for him in Alexandria, found him in Arabia, and stayed to live the same life. St. Sophronius of Jerusalem marveled at these two: one had stretched out his hands to pray, the other to the bow and the spear; one had healed the sick, the other had wounded the healthy. Only Christ, he says, could make them one.",
      "At Canopus, near Alexandria, a Christian named Athanasia was arrested with her three daughters. Theoctiste was fifteen years old, Theodota thirteen and Eudoxia eleven. Cyrus was afraid for the girls, because they were so young, and because their mother might not bear to see them suffer. So he went to them, and John with him. They told the girls not to be afraid, and reminded them of the Lord’s promise to whoever holds out to the end.",
      "Syrianus, the governor, had the two men seized as well. He offered them honors if they would turn to the gods, and when they would not, he had them tortured before the eyes of the girls and their mother. None of the six gave way. Athanasia and her daughters were beheaded, and so were Cyrus and John. It was January 31, about the year 311. Christians laid them in the church of St. Mark, the women in one coffin and the two men in another.",
      "About a hundred years later the sick of that country, even Christians, were going to a pagan shrine at Menouthis for healing. St. Cyril, the bishop of Alexandria, wanted to give them the help of true martyrs. An angel, the Church tells, led him to Cyrus and John. In a short homily he says himself what he had learned for certain: when the holy virgins suffered, two men, a monk and a soldier, stood by them to give them courage, and laid down their own lives for Christ. Their bones lay together, and no one could tell the one from the other. So he took both to a church at Menouthis. Nothing was sold there, he said, for Christ had told those He sent to heal: “freely ye have received, freely give.”",
      "Many were healed there. One was St. Sophronius, whose doctors had told him that he would go blind, and in thanks he wrote down seventy of the miracles. The place took the name of Abba Cyrus, today Abukir. Later the relics were taken to Rome. When the sick are anointed, the priest names Cyrus and John in his prayer, and people who cannot sleep ask them for help. The Church keeps their day, with St. Athanasia and her daughters, on January 31, and the moving of their relics on June 28.",
    ],
    works: [
      {
        slug: "martyrdom-of-cyrus-and-john",
        title: "The Martyrdom of Sts. Cyrus and John",
        subtitle: "As Alban Butler tells it",
        year: "1756 to 1759",
        blurb:
          "Alban Butler's short notice of the physician of Alexandria and his companion John, who went to strengthen Athanasia and her three daughters in their torments, and were beheaded after them. In public-domain English.",
        topics: ["Martyrdom", "Courage"],
      },
    ],
  },

  // The saints of Constantinople's line (2.0; docs/plans/v2.0/lineage-saints.md,
  // the owner's word of 2026-12-06). Pages of the new standard: no life of ours,
  // a short entry of plain facts and `entrySource` naming where they are read.
  // Each opens from its row in the apostolic succession (lib/history/succession.ts, PAGES).
  // Marked for the clergy review: docs/editorial-standards.md, item 36.

  {
    slug: "apostle-stachys",
    iconUrl: "/saints/icons/apostle-stachys.jpg",
    name: "St. Stachys the Apostle",
    epithet: "Apostle of the Seventy · First Bishop of Byzantium, by tradition",
    reposed: "1st century",
    feastDays: ["October 31"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Greeted by St. Paul as \"Stachys my beloved\" (Romans 16:9), and kept among the Seventy on October 31 with Amplias, Urban and their companions. A tradition first written down in the fifth century, under the name of Dorotheus of Tyre, makes him the first bishop of Byzantium, ordained by the Apostle Andrew; the list of the see's bishops opens with him.",
    entrySource:
      "Romans 16:9 (King James Version); The Catholic Encyclopedia IV (1908), under Constantinople",
    life: [],
    works: [],
  },

  {
    slug: "apostle-onesimus",
    iconUrl: waits("/saints/icons/apostle-onesimus.v2.jpg", "/saints/icons/apostle-onesimus.jpg"),
    name: "St. Onesimus the Apostle",
    epithet: "Apostle of the Seventy · Bishop of Byzantium, by tradition",
    reposed: "1st century",
    feastDays: ["February 15"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "The servant of Philemon at Colossae who fled to Rome, was converted there by St. Paul, and was sent back with the Epistle to Philemon, \"not now as a servant, but above a servant, a brother beloved\" (Philemon 16). St. Paul calls him \"a faithful and beloved brother\" (Colossians 4:9). The list of Constantinople's bishops, after the see's tradition, names him the second, after St. Stachys.",
    entrySource:
      "The Epistle to Philemon and Colossians 4:9 (King James Version); Easton's Bible Dictionary (1897), under Onesimus",
    life: [],
    works: [],
  },

  {
    slug: "castinus-of-byzantium",
    name: "St. Castinus of Byzantium",
    epithet: "Bishop of Byzantium",
    feastDays: ["January 25"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Named in the list of the bishops of Byzantium as its bishop from 230 to 237, in the years before St. Metrophanes that the list keeps from the see's tradition. The list honours him as a saint and keeps his memory on January 25. The public-domain histories say nothing more of him.",
    entrySource:
      "The Ecumenical Patriarchate's list of the bishops of Constantinople",
    life: [],
    works: [],
  },

  {
    slug: "metrophanes-of-constantinople",
    iconUrl: "/saints/icons/metrophanes-of-constantinople.jpg",
    name: "St. Metrophanes of Constantinople",
    epithet: "Bishop of Byzantium",
    feastDays: ["June 4"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "The first bishop of Byzantium whom history knows, in the years before the city became Constantinople; the list of its bishops sets his episcopate from 306 to 314. In his time the see stood under the metropolitan of Heraclea in Thrace. The Church's calendar keeps him on June 4 as the first Patriarch of Constantinople and dates his repose to 325.",
    entrySource:
      "The Catholic Encyclopedia IV (1908), under Constantinople; the Church's calendar, June 4",
    life: [],
    works: [],
  },

  {
    slug: "arsacius-of-constantinople",
    iconUrl: waits("/saints/icons/arsacius-of-constantinople.jpg"),
    name: "St. Arsacius of Constantinople",
    epithet: "Archbishop · Brother of St. Nectarius",
    reposed: "November 11, 405 (Constantinople)",
    feastDays: ["October 11"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Brother of St. Nectarius and archpresbyter of Constantinople under St. John Chrysostom, against whom he witnessed at the Synod of the Oak. He was consecrated archbishop on June 27, 404, past his eightieth year, after Chrysostom had been driven out, and the people, holding to their exiled bishop, kept away from his churches. He died on November 11, 405.",
    entrySource:
      "Socrates, Ecclesiastical History VI.20 (NPNF II 2, 1890); A Dictionary of Christian Biography and Literature (1911), under Arsacius",
    life: [],
    works: [],
  },

  {
    slug: "atticus-of-constantinople",
    iconUrl: waits("/saints/icons/atticus-of-constantinople.jpg"),
    name: "St. Atticus of Constantinople",
    epithet: "Archbishop",
    born: "Sebastia in Armenia",
    reposed: "October 10, 425 (Constantinople)",
    feastDays: ["January 8"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "A native of Sebastia in Armenia who followed an ascetic life from his youth, made archbishop of Constantinople in 406. To heal the division left by St. John Chrysostom's exile, he had Chrysostom's name read again with the departed bishops in the prayers, and he gave alms to the poor of his own city and of the cities around it. He died on October 10, 425, in the twenty-first year of his episcopate.",
    entrySource:
      "Socrates, Ecclesiastical History VI.20 and VII.25 (NPNF II 2, 1890)",
    life: [],
    works: [],
  },

  {
    slug: "sisinnius-of-constantinople",
    name: "St. Sisinnius of Constantinople",
    epithet: "Archbishop",
    reposed: "December 24, 427 (Constantinople)",
    feastDays: ["October 11"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "A presbyter of Elaea, a village across the harbour from Constantinople, chosen archbishop at the people's wish for his piety and his care of the poor, and ordained on February 28, 426. Socrates remembers him for his temperance, his integrity of life and his kindness to the poor. He died on December 24, 427, not two full years after.",
    entrySource:
      "Socrates, Ecclesiastical History VII.26 and VII.28 (NPNF II 2, 1890)",
    life: [],
    works: [],
  },

  {
    slug: "maximian-of-constantinople",
    iconUrl: waits("/saints/icons/maximian-of-constantinople.jpg"),
    name: "St. Maximian of Constantinople",
    epithet: "Archbishop",
    reposed: "April 12, 434 (Constantinople)",
    feastDays: ["April 21"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "A presbyter who had lived an ascetic life, held holy because he had built tombs at his own cost for the burial of the devout. He was made archbishop of Constantinople about four months after the deposition of Nestorius in 431, governed the church in peace for two years and five months, and died on Holy Thursday, April 12, 434.",
    entrySource:
      "Socrates, Ecclesiastical History VII.35 and VII.40 (NPNF II 2, 1890)",
    life: [],
    works: [],
  },

  {
    slug: "flavian-of-constantinople",
    iconUrl: waits("/saints/icons/flavian-of-constantinople.jpg"),
    name: "St. Flavian of Constantinople",
    epithet: "Archbishop · Confessor",
    reposed: "August 11, 449 (Hypaepa in Lydia)",
    feastDays: ["February 16"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Keeper of the sacred vessels of the great church, chosen archbishop of Constantinople after St. Proclus. At his synod of November 8, 448, the archimandrite Eutyches was accused of false teaching. At the council of Ephesus in 449 Flavian was set upon and cruelly used, and he died of it at Hypaepa in Lydia on August 11, 449. The empress Pulcheria later brought his body to Constantinople in great honour.",
    entrySource:
      "A Dictionary of Christian Biography and Literature (1911), under Flavianus (8)",
    life: [],
    works: [],
  },

  {
    slug: "gennadius-of-constantinople",
    iconUrl: waits("/saints/icons/gennadius-of-constantinople.jpg"),
    name: "St. Gennadius of Constantinople",
    epithet: "Patriarch",
    reposed: "471 (Constantinople)",
    feastDays: ["November 17"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Successor of St. Anatolius in 458. He held a council of eighty-one bishops whose letter against simony survives, and at the emperor Leo's wish ordained St. Daniel the Stylite priest at the foot of his pillar. He would make no one a cleric who had not learned the Psalter by heart, and he wrote on Scripture; fragments of his commentaries remain. He held the see until 471.",
    entrySource:
      "The Catholic Encyclopedia VI (1909), under St. Gennadius I",
    life: [],
    works: [],
  },

  {
    slug: "macedonius-ii-of-constantinople",
    name: "St. Macedonius II of Constantinople",
    epithet: "Patriarch · Confessor",
    reposed: "c. 517 (Gangra, in exile)",
    feastDays: ["April 25"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Made patriarch of Constantinople in 495, he confirmed the Council of Chalcedon in writing at a council of his own and held to it against every effort of the emperor Anastasius; when an assassin was hired against him, he had the man given food each month. In 511 Anastasius had him carried off by night into exile at Euchaita in Pontus. He died in exile about 517, at Gangra.",
    entrySource:
      "A Dictionary of Christian Biography and Literature (1911), under Macedonius II",
    life: [],
    works: [],
  },

  {
    slug: "john-ii-of-constantinople",
    name: "St. John II of Constantinople",
    epithet: "Patriarch · The Cappadocian",
    reposed: "January 19, 520 (Constantinople)",
    feastDays: ["August 25"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Presbyter and chancellor of the church of Constantinople, made patriarch in 517. When the orthodox Justin came to the throne in 518, the people in the cathedral cried out for hours for the Council of Chalcedon; the four councils were put in the diptychs, and in 519 John made peace with Pope Hormisdas, ending a schism of thirty-four years between East and West. He died on January 19, 520.",
    entrySource:
      "A Dictionary of Christian Biography and Literature (1911), under Joannes II, Cappadox",
    life: [],
    works: [],
  },

  {
    slug: "epiphanius-of-constantinople",
    name: "St. Epiphanius of Constantinople",
    epithet: "Patriarch",
    reposed: "June 5, 535 (Constantinople)",
    feastDays: ["August 25"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "In charge of the catechumens of Constantinople, he was elected patriarch on February 25, 520, and his synod wrote of him to Pope Hormisdas as holding the right faith and caring as a father for orphans. He kept the peace with Rome that his predecessor John had made, and accepted the decrees of Chalcedon. He died on June 5, 535, after fourteen years and three months as patriarch.",
    entrySource:
      "A Dictionary of Christian Biography and Literature (1911), under Epiphanius, patriarch of Constantinople",
    life: [],
    works: [],
  },

  {
    slug: "menas-of-constantinople",
    iconUrl: "/saints/icons/menas-of-constantinople.jpg",
    name: "St. Menas of Constantinople",
    epithet: "Patriarch",
    reposed: "August 5, 552 (Constantinople)",
    feastDays: ["August 25"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Superior of the great house of St. Samson at Constantinople, elected to the see in 536 on the deposition of Anthimus and consecrated by Pope Agapetus, then in the city. Known for his learning and integrity, he presided on May 2, 536, over the council that condemned Anthimus and Severus of Antioch. He died on August 5, 552, just before the Fifth Ecumenical Council.",
    entrySource:
      "A Dictionary of Christian Biography and Literature (1911), under Mennas",
    life: [],
    works: [],
  },

  {
    slug: "john-scholasticus-of-constantinople",
    name: "St. John Scholasticus of Constantinople",
    epithet: "Patriarch · The Lawyer",
    born: "Sirimis, near Antioch",
    reposed: "August 31, 577 (Constantinople)",
    feastDays: ["February 21"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Born at Sirimis near Antioch, a lawyer of Antioch who was ordained there and became known for his collection of the canons of the councils, arranged by their matter under fifty heads. He was made patriarch of Constantinople on April 12, 565, crowned the emperor Justin II that November, and died on August 31, 577.",
    entrySource:
      "A Dictionary of Christian Biography and Literature (1911), under Joannes III, Scholasticus",
    life: [],
    works: [],
  },

  {
    slug: "cyriacus-of-constantinople",
    name: "St. Cyriacus of Constantinople",
    epithet: "Patriarch",
    reposed: "606 (Constantinople)",
    feastDays: ["October 27"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Presbyter and steward of the great church of Constantinople, made patriarch in 595. Pope Gregory the Great held him in personal regard, though he pressed him in vain to give up the title of ecumenical patriarch. Cyriacus withstood the emperor Phocas when he tried to drag the empress Constantia and her daughters from their sanctuary in a church. He died in 606 and was buried in the church of the Holy Apostles.",
    entrySource:
      "A Dictionary of Christian Biography and Literature (1911), under Cyriacus (19)",
    life: [],
    works: [],
  },

  {
    slug: "thomas-i-of-constantinople",
    name: "St. Thomas I of Constantinople",
    epithet: "Patriarch",
    reposed: "March 20, 610 (Constantinople)",
    feastDays: ["March 21"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "A deacon and treasurer to the patriarch, consecrated patriarch of Constantinople on January 23, 607. He died on March 20, 610.",
    entrySource:
      "A Dictionary of Christian Biography IV (1887), under Thomas (15)",
    life: [],
    works: [],
  },

  {
    slug: "thomas-ii-of-constantinople",
    name: "St. Thomas II of Constantinople",
    epithet: "Patriarch",
    reposed: "669 (Constantinople)",
    feastDays: ["November 15"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "A deacon and keeper of the records of the church of Constantinople, he succeeded Peter as patriarch and died in 669, after an episcopate of two years and seven months.",
    entrySource:
      "A Dictionary of Christian Biography IV (1887), under Thomas (16)",
    life: [],
    works: [],
  },


  {
    slug: "constantine-i-of-constantinople",
    name: "St. Constantine I of Constantinople",
    epithet: "Patriarch",
    reposed: "677 (Constantinople)",
    feastDays: ["August 9"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "He succeeded John V as patriarch of Constantinople in 674 and held the see until his death in 677, when Theodore I followed him.",
    entrySource:
      "A Dictionary of Christian Biography I (1877), under Constantinus I",
    life: [],
    works: [],
  },

  {
    slug: "theodore-i-of-constantinople",
    iconUrl: waits("/saints/icons/theodore-i-of-constantinople.jpg"),
    name: "St. Theodore I of Constantinople",
    epithet: "Patriarch",
    reposed: "687 (Constantinople)",
    feastDays: ["December 27"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Syncellus and keeper of the ornaments of the cathedral, he succeeded Constantine I as patriarch of Constantinople in 676 or 677. Soon after 678 he was deposed or resigned, for a cause unknown, and George I held the see through the Sixth Ecumenical Council. On George's death Theodore was restored, and he held the see until his death in 687.",
    entrySource:
      "A Dictionary of Christian Biography IV (1887), under Theodorus (12)",
    life: [],
    works: [],
  },


  {
    slug: "patriarchs-john-and-george",
    name: "Sts. John V and George I",
    epithet: "Patriarchs of Constantinople · Commemorated together",
    reposed: "John 673 or 675; George c. 683",
    feastDays: ["August 18"],
    see: "Constantinople",
    pronoun: "their",
    shortBio:
      "Two patriarchs of Constantinople kept together on August 18. John V held the see from 669 to 673 or 675; a letter of his was read at the Sixth Ecumenical Council, which names him \"of blessed memory\". George I, chancellor of the church of the Theotokos in the Sphoracium, was patriarch from 678 to about 683, and at the council's eighth session, on March 7, 681, he accepted the faith set out in Pope Agatho's letters.",
    entrySource:
      "A Dictionary of Christian Biography III (1882), under Joannes (127), and II (1880), under Georgius (19); the Church's calendar, August 18",
    life: [],
    works: [],
  },
  {
    slug: "paul-iii-of-constantinople",
    name: "St. Paul III of Constantinople",
    epithet: "Patriarch",
    reposed: "693 (Constantinople)",
    feastDays: ["September 2"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "A layman who had been one of the secretaries of the Sixth Ecumenical Council, elected patriarch of Constantinople on the death of Theodore I in 686. He presided at the council in the Trullo of the palace, summoned by the emperor Justinian II, most probably in 692, which passed a hundred and two canons on the Church's practice. He died in 693, after six years and eight months.",
    entrySource:
      "A Dictionary of Christian Biography IV (1887), under Paulus (20)",
    life: [],
    works: [],
  },

  {
    slug: "callinicus-i-of-constantinople",
    name: "St. Callinicus I of Constantinople",
    epithet: "Patriarch",
    feastDays: ["August 23"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Presbyter and treasurer of the church of Blachernae, patriarch of Constantinople from 692 or 693. When the emperor Justinian II asked him for a prayer for pulling down a church of the Theotokos to make room for a fountain, he answered that he had prayers for laying a church's foundations but none for pulling one down. On Justinian's return to the throne in 705 he was blinded and banished to Rome.",
    entrySource:
      "A Dictionary of Christian Biography I (1877), under Callinicus (2)",
    life: [],
    works: [],
  },

  {
    slug: "cyrus-of-constantinople",
    name: "St. Cyrus of Constantinople",
    epithet: "Patriarch",
    feastDays: ["January 8"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "A recluse at Amastris who had foretold to Justinian II his return to the throne, made patriarch of Constantinople in 705. He took part in receiving Pope Constantine on his visit to the city. When the monothelite emperor Philippicus Bardanes came to the throne in 711, he deposed Cyrus and confined him in the monastery of Chora, which Cyrus had founded.",
    entrySource:
      "A Dictionary of Christian Biography I (1877), under Cyrus (5)",
    life: [],
    works: [],
  },

  {
    slug: "germanus-of-constantinople",
    iconUrl: "/saints/icons/germanus-of-constantinople.jpg",
    name: "St. Germanus of Constantinople",
    epithet: "Patriarch · Confessor of the Holy Icons",
    born: "Constantinople",
    reposed: "733 or 740",
    feastDays: ["May 12"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Son of the patrician Justinian, a cleric of the cathedral of Constantinople and then bishop of Cyzicus, raised to the patriarchal see in 715. In 730 the emperor summoned him before a council to sign a decree forbidding the holy images; he refused, and was forced to resign. He withdrew to his family's house, where he died some years later at a great age. Some of his writings survive.",
    entrySource:
      "The Catholic Encyclopedia VI (1909), under St. Germanus I",
    life: [],
    works: [],
  },

  {
    slug: "nicephorus-of-constantinople",
    iconUrl: "/saints/icons/nicephorus-of-constantinople.jpg",
    name: "St. Nicephorus of Constantinople",
    epithet: "Patriarch · Confessor of the Holy Icons",
    born: "c. 758 (Constantinople)",
    reposed: "June 2, 829 (the Bosporus, in exile)",
    feastDays: ["June 2"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Son of an imperial secretary banished for honouring the holy images, he was himself an imperial secretary, and represented the empress Irene at the Seventh Ecumenical Council in 787. Made patriarch while still a layman, he was consecrated on Easter Sunday, April 12, 806. When Leo V renewed the war on the images he would not yield; in March 815 he was exiled to his monastery on the Bosporus, and died there on June 2, 829.",
    entrySource:
      "The Catholic Encyclopedia XI (1911), under St. Nicephorus",
    life: [],
    works: [],
  },

  {
    slug: "methodius-of-constantinople",
    iconUrl: "/saints/icons/methodius-of-constantinople.jpg",
    name: "St. Methodius of Constantinople",
    epithet: "Patriarch · Confessor of the Holy Icons",
    born: "Syracuse, Sicily",
    reposed: "June 14, 846 (Constantinople)",
    feastDays: ["June 14"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Born at Syracuse, he became a monk at Constantinople and stood with the defenders of the holy images. On his return from Rome in 821 he was scourged and shut up for seven years in a tomb on the island of Antigoni. Made patriarch in 842, after the death of the emperor Theophilus, he brought the images back to the churches in solemn procession: the first Feast of Orthodoxy, kept since on the first Sunday of Lent.",
    entrySource:
      "The Catholic Encyclopedia X (1911), under Methodius I",
    life: [],
    works: [],
  },

  {
    slug: "ignatius-of-constantinople",
    iconUrl: "/saints/icons/ignatius-of-constantinople.jpg",
    name: "St. Ignatius of Constantinople",
    epithet: "Patriarch",
    born: "c. 799 (Constantinople)",
    reposed: "October 23, 877 (Constantinople)",
    feastDays: ["October 23"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "A son of the emperor Michael I, named Nicetas, he was shut in a monastery when his father was deposed in 813, embraced the monastic life there and became an abbot. He was made patriarch on the death of St. Methodius. For rebuking the Caesar Bardas he was exiled in 858, and Photius was made patriarch; the emperor Basil I recalled him on November 23, 867, and he held the see until his death on October 23, 877.",
    entrySource:
      "The Catholic Encyclopedia VII (1910), under St. Ignatius of Constantinople",
    life: [],
    works: [],
  },

  {
    slug: "stephen-i-of-constantinople",
    iconUrl: "/saints/icons/stephen-i-of-constantinople.jpg",
    name: "St. Stephen I of Constantinople",
    epithet: "Patriarch",
    reposed: "893 (Constantinople)",
    feastDays: ["May 18"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "A younger brother of the emperor Leo VI, made patriarch of Constantinople in 886 when Photius was removed from the see, and patriarch until his death in 893.",
    entrySource:
      "The Catholic Encyclopedia XII (1911), under Photius of Constantinople",
    life: [],
    works: [],
  },

  {
    slug: "antony-kauleas-of-constantinople",
    iconUrl: waits("/saints/icons/antony-kauleas-of-constantinople.jpg"),
    name: "St. Antony Kauleas of Constantinople",
    epithet: "Patriarch",
    feastDays: ["February 12"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Patriarch of Constantinople from 893 to 901, in the reign of the emperor Leo VI. Adrian Fortescue writes that in these years a reconciliation of the Churches of Constantinople and Rome was made by Pope John IX and the patriarch Antony.",
    entrySource:
      "Adrian Fortescue, The Orthodox Eastern Church (1907), chapter 3; the Ecumenical Patriarchate's list of the bishops of Constantinople",
    life: [],
    works: [],
  },

  {
    slug: "nicholas-mystikos-of-constantinople",
    iconUrl: "/saints/icons/nicholas-mystikos-of-constantinople.jpg",
    name: "St. Nicholas Mystikos of Constantinople",
    epithet: "Patriarch",
    reposed: "925 (Constantinople)",
    feastDays: ["May 16"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Patriarch of Constantinople from 901. He baptized the emperor Leo VI's son Constantine only on Leo's promise to part from the child's mother, and when Leo married her, a fourth marriage that the law forbade, Nicholas opposed it; Leo deposed him in 907 and set Euthymius in his place. Restored in 912, he sat on the council of regency for the young Constantine VII. The schism over the fourth marriage was healed in 920. He died in 925.",
    entrySource:
      "George Finlay, History of the Byzantine Empire from 716 to 1057 (1853); Smith, A Dictionary of Greek and Roman Biography and Mythology (1849), under Romanus I Lecapenus",
    life: [],
    works: [],
  },

  {
    slug: "euthymius-of-constantinople",
    iconUrl: "/saints/icons/euthymius-of-constantinople.jpg",
    name: "St. Euthymius of Constantinople",
    epithet: "Patriarch",
    feastDays: ["August 5"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Syncellus of the church of Constantinople, made patriarch by the emperor Leo VI in 907 in place of St. Nicholas Mystikos, who had opposed the emperor's fourth marriage; George Finlay calls him mild. When Nicholas was restored in 912, Euthymius left the see, and Nicholas in time consented to union with Euthymius's party.",
    entrySource:
      "George Finlay, History of the Byzantine Empire from 716 to 1057 (1853)",
    life: [],
    works: [],
  },

  {
    slug: "stephen-ii-of-constantinople",
    name: "St. Stephen II of Constantinople",
    epithet: "Patriarch",
    reposed: "928 (Constantinople)",
    feastDays: ["July 18"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Archbishop of Amasia, made patriarch of Constantinople in 925 after St. Nicholas Mystikos. He died after a patriarchate of three years, in 928, and Tryphon followed him.",
    entrySource:
      "George Finlay, History of the Byzantine Empire from 716 to 1057 (1853)",
    life: [],
    works: [],
  },

  {
    slug: "tryphon-of-constantinople",
    name: "St. Tryphon of Constantinople",
    epithet: "Patriarch",
    feastDays: ["April 19"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Made patriarch of Constantinople in 928, to hold the see, George Finlay writes, until Theophylact, the son of the emperor Romanus I, was old enough to be ordained. He was put out of the see in 931, a year before Theophylact was installed.",
    entrySource:
      "George Finlay, History of the Byzantine Empire from 716 to 1057 (1853)",
    life: [],
    works: [],
  },

  {
    slug: "polyeuctus-of-constantinople",
    iconUrl: "/saints/icons/polyeuctus-of-constantinople.jpg",
    name: "St. Polyeuctus of Constantinople",
    epithet: "Patriarch",
    reposed: "970 (Constantinople)",
    feastDays: ["February 5"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Patriarch of Constantinople from 956. He crowned the emperor Nicephorus Phocas in St. Sophia on August 16, 963, and after Nicephorus was murdered he required of John Tzimiskes, before he would crown him, that he banish the empress Theophano. Polyeuctus died about three months after that coronation.",
    entrySource:
      "George Finlay, History of the Byzantine Empire from 716 to 1057 (1853); Smith, A Dictionary of Greek and Roman Biography and Mythology (1849), under Joannes I Zimisces",
    life: [],
    works: [],
  },

  {
    slug: "nicholas-chrysoberges-of-constantinople",
    name: "St. Nicholas Chrysoberges of Constantinople",
    epithet: "Patriarch",
    feastDays: ["December 16"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Patriarch of Constantinople from 984 to 996, in the reign of the emperor Basil II. A poem on fasting is ascribed to him, written, it is thought, before he came to the patriarchal throne.",
    entrySource:
      "Smith, A Dictionary of Greek and Roman Biography and Mythology I (1844), under Chrysoberges; the Ecumenical Patriarchate's list of the bishops of Constantinople",
    life: [],
    works: [],
  },

  {
    slug: "sergius-ii-of-constantinople",
    name: "St. Sergius II of Constantinople",
    epithet: "Patriarch",
    feastDays: ["April 12"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Patriarch of Constantinople from 999 to 1019, in the reign of the emperor Basil II. The list of the see's bishops honours him as a saint and keeps his memory on April 12; the public-domain histories say little more of him.",
    entrySource:
      "The Ecumenical Patriarchate's list of the bishops of Constantinople",
    life: [],
    works: [],
  },

  {
    slug: "eustathius-of-constantinople",
    name: "St. Eustathius of Constantinople",
    epithet: "Patriarch",
    feastDays: ["May 31"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Patriarch of Constantinople from 1020 to 1025, in the last years of the emperor Basil II. The list of the see's bishops honours him as a saint and keeps his memory on May 31; the public-domain histories say little more of him.",
    entrySource:
      "The Ecumenical Patriarchate's list of the bishops of Constantinople",
    life: [],
    works: [],
  },

  {
    slug: "constantine-leichoudes-of-constantinople",
    name: "St. Constantine Leichoudes of Constantinople",
    epithet: "Patriarch",
    feastDays: ["July 29"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Patriarch of Constantinople from 1059 to 1063, after Michael Cerularius. The list of the see's bishops honours him as a saint and keeps his memory on July 29; the public-domain histories say little more of him.",
    entrySource:
      "The Ecumenical Patriarchate's list of the bishops of Constantinople",
    life: [],
    works: [],
  },

  {
    slug: "john-xiphilinos-of-constantinople",
    name: "St. John Xiphilinos of Constantinople",
    epithet: "Patriarch",
    reposed: "1075 (Constantinople)",
    feastDays: ["August 30"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "A teacher of law at Constantinople, under whom Michael Psellus learned jurisprudence, he withdrew in 1054 to the monastery of Olympus in Bithynia, where Psellus followed him. He was patriarch of Constantinople from 1064 to 1075 and was known as a preacher; Psellus preached his panegyric in 1075.",
    entrySource:
      "The Catholic Encyclopedia XII (1911), under Michael Psellus; The Encyclopaedia Britannica XXVIII (1911), under Xiphilinus, Joannes",
    life: [],
    works: [],
  },

  {
    slug: "cosmas-i-of-constantinople",
    name: "St. Cosmas I of Constantinople",
    epithet: "Patriarch",
    feastDays: ["January 2"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Patriarch of Constantinople from 1075 to 1081, named Cosmas of Jerusalem in the list of the see's bishops. The list honours him as a saint and keeps his memory on January 2; the public-domain histories say little more of him.",
    entrySource:
      "The Ecumenical Patriarchate's list of the bishops of Constantinople",
    life: [],
    works: [],
  },

  {
    slug: "leo-styppes-of-constantinople",
    name: "St. Leo Styppes of Constantinople",
    epithet: "Patriarch",
    feastDays: ["November 12"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Patriarch of Constantinople from 1134 to 1143, in the reign of the emperor John II Comnenus. The list of the see's bishops honours him as a saint and keeps his memory on November 12; the public-domain histories say little more of him.",
    entrySource:
      "The Ecumenical Patriarchate's list of the bishops of Constantinople",
    life: [],
    works: [],
  },

  {
    slug: "arsenius-autoreianos-of-constantinople",
    name: "St. Arsenius Autoreianos of Constantinople",
    epithet: "Patriarch · Confessor",
    reposed: "1273 (Proconnesus, in exile)",
    feastDays: ["October 28"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "A monk of Nicaea, abbot of his monastery without holy orders, called from a monastery on Lake Apollonias in Bithynia to be patriarch in 1255. After the recovery of Constantinople in 1261, when Michael Palaeologus blinded the boy emperor John IV, Arsenius excommunicated him. Michael deposed him in May 1264 and exiled him to the monastery of St. Nicholas on Proconnesus, where he died in 1273.",
    entrySource:
      "The Catholic Encyclopedia I (1907), under Arsenius Autorianos",
    life: [],
    works: [],
  },

  {
    slug: "joseph-i-of-constantinople",
    name: "St. Joseph I of Constantinople",
    epithet: "Patriarch",
    reposed: "1283 (Constantinople)",
    feastDays: ["October 30"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Made patriarch after St. Arsenius, he absolved the emperor Michael VIII in 1267 from Arsenius's excommunication. He opposed the union with Rome that Michael pursued and was deposed, John Bekkos being named in his place. Restored in 1282, he had, George Finlay writes, a short period of triumph, and died in 1283.",
    entrySource:
      "George Finlay, History of the Byzantine and Greek Empires from 1057 to 1453 (1854); The Catholic Encyclopedia I (1907), under Arsenius Autorianos",
    life: [],
    works: [],
  },

  {
    slug: "athanasius-i-of-constantinople",
    name: "St. Athanasius I of Constantinople",
    epithet: "Patriarch",
    feastDays: ["October 28"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "A hermit of the strictest rule, raised to the patriarchal throne in 1289, George Finlay writes, that he might reform the Church. Bishops and nobles, monks and ladies of the court rose against his reforms, and he was forced to resign after four years. He was patriarch a second time from 1304 to 1310.",
    entrySource:
      "George Finlay, History of the Byzantine and Greek Empires from 1057 to 1453 (1854); the Ecumenical Patriarchate's list of the bishops of Constantinople",
    life: [],
    works: [],
  },

  {
    slug: "callistus-i-of-constantinople",
    iconUrl: "/saints/icons/callistus-i-of-constantinople.jpg",
    name: "St. Callistus I of Constantinople",
    epithet: "Patriarch",
    reposed: "1363",
    feastDays: ["June 20"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "A monk of Mount Athos, made patriarch of Constantinople by the emperor John Cantacuzenus. When the emperor asked him to crown his son Matthew, he refused and withdrew to a monastery, and Philotheus was put in his place. Restored when John Palaeologus gained the throne, he died soon after, on an embassy to the Serbian court.",
    entrySource:
      "Smith, A Dictionary of Greek and Roman Biography and Mythology I (1844), under Callistus (3); George Finlay, History of the Byzantine and Greek Empires from 1057 to 1453 (1854)",
    life: [],
    works: [],
  },

  {
    slug: "philotheus-kokkinos-of-constantinople",
    name: "St. Philotheus Kokkinos of Constantinople",
    epithet: "Patriarch",
    feastDays: ["October 11"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "A monk who became archbishop of Heraclea, made patriarch of Constantinople when St. Callistus would not crown Matthew Cantacuzenus, and patriarch again from Callistus's death into the 1370s. Among his many writings are a defence of his friend St. Gregory Palamas, an encomium of the Three Hierarchs, and an order of the Liturgy and of the ordination of a deacon.",
    entrySource:
      "Smith, A Dictionary of Greek and Roman Biography and Mythology III (1849), under Philotheus (2)",
    life: [],
    works: [],
  },

  {
    slug: "dionysius-i-of-constantinople",
    name: "St. Dionysius I of Constantinople",
    epithet: "Patriarch",
    feastDays: ["November 23"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Patriarch of Constantinople from 1467 to 1471 and again from 1488 to 1490, in the first years of the see under Ottoman rule. The list of the see's bishops honours him as a saint and keeps his memory on November 23; the public-domain histories say little more of him.",
    entrySource:
      "The Ecumenical Patriarchate's list of the bishops of Constantinople",
    life: [],
    works: [],
  },

  {
    slug: "niphon-ii-of-constantinople",
    iconUrl: "/saints/icons/niphon-ii-of-constantinople.jpg",
    name: "St. Niphon II of Constantinople",
    epithet: "Patriarch",
    feastDays: ["August 11"],
    see: "Constantinople",
    pronoun: "his",
    shortBio:
      "Patriarch of Constantinople three times, from 1486 to 1488, from 1497 to 1498, and in 1502. The list of the see's bishops honours him as a saint and keeps his memory on August 11; the public-domain histories in English say little more of him.",
    entrySource:
      "The Ecumenical Patriarchate's list of the bishops of Constantinople",
    life: [],
    works: [],
  },

  // The saints readers asked for (2.1; his yes of 2026-12-13 to the list in
  // docs/plans/v2.1/SCOPE.md, item A1, from his Community tags).
  {
    slug: "christopher-of-lycia",
    iconUrl: "/saints/icons/christopher-of-lycia.jpg",
    name: "St. Christopher of Lycia",
    epithet: "Martyr",
    reposed: "250 (Lycia)",
    feastDays: ["May 9"],
    pronoun: "his",
    shortBio:
      "A convert to Christianity, baptised by St. Babylas of Antioch, and put to death for the faith in the persecution ordered by the Emperor Decius in 250. He suffered somewhere in the province of Lycia in Asia Minor. He was a popular saint in the Middle Ages, and many legends grew up around his memory.",
    entrySource: "The Book of Saints (1921), under Christopher; the Church's calendar, May 9",
    life: [],
    works: [],
  },

  {
    slug: "ludmila-of-bohemia",
    iconUrl: "/saints/icons/ludmila-of-bohemia.jpg",
    name: "St. Ludmila of Bohemia",
    epithet: "Duchess of Bohemia",
    born: "c. 860 (Mielnik)",
    reposed: "September 15, 921 (Tetin, near Beraun)",
    feastDays: ["September 16"],
    pronoun: "her",
    shortBio:
      "Wife of Boriwoi, the first Christian Duke of Bohemia, baptized with him, probably by St. Methodius, in 871. Her grandson St. Wenceslas lived with her at Tetin. Jealous of her influence over him, his mother Drahomira had two noblemen murder her in 921; she is said to have been strangled with her veil. Her remains were later taken to the church of St. George at Prague, and she is venerated as one of the patrons of Bohemia.",
    entrySource:
      "The Catholic Encyclopedia IX (1910), under St. Ludmilla; the Church's calendar, September 16",
    life: [],
    works: [],
  },

  {
    slug: "wenceslas-of-bohemia",
    iconUrl: "/saints/icons/wenceslas-of-bohemia.jpg",
    name: "St. Wenceslas of Bohemia",
    epithet: "Prince of Bohemia",
    born: "c. 903",
    reposed: "September 28, 935 (Alt-Bunzlau)",
    feastDays: ["September 28"],
    pronoun: "his",
    shortBio:
      "Duke of Bohemia, the son of Duke Wratislaw, given a good Christian education by his grandmother, St. Ludmila. When his mother Drahomira, ruling as regent, opposed Christianity, the people urged him to take up the government. At her instigation he was murdered by his brother Boleslaw in 935, and buried where he fell; three years later Boleslaw, repenting of the deed, had his body taken to the Church of St. Vitus in Prague.",
    entrySource:
      "The Catholic Encyclopedia XV (1912), under St. Wenceslaus; the Church's calendar, September 28",
    life: [],
    works: [],
  },

  {
    slug: "ivan-of-bohemia",
    byname: "John the Hermit",
    name: "St. Ivan of Bohemia",
    epithet: "Hermit",
    reposed: "845 or 904 (Bohemia)",
    feastDays: ["June 24"],
    pronoun: "his",
    shortBio:
      "A holy hermit in Bohemia who preferred his solitary cell to the position offered him at court. St. Ludmila, Duchess of Bohemia, saw to it that he was reverently buried near his hermitage. The Book of Saints gives the year of his death as 845; the Church's calendar, which keeps him as John the Hermit of Bohemia, gives 904.",
    entrySource:
      "The Book of Saints (1921), under Ivan; the Church's calendar, June 24, as the Russian Orthodox Church keeps it (St. John the Hermit, of Bohemia, 904)",
    life: [],
    works: [],
  },

  {
    slug: "dionysius-the-areopagite",
    iconUrl: "/saints/icons/dionysius-the-areopagite.jpg",
    name: "St. Dionysius the Areopagite",
    epithet: "First bishop of Athens",
    reposed: "1st century",
    feastDays: ["October 3"],
    see: "Athens",
    pronoun: "his",
    shortBio:
      "One of the men of Athens who believed when St. Paul preached there on Mars' hill (Acts 17:34). Dionysius, bishop of Corinth in the second century, records that he was the first bishop of the church at Athens. A Greek tradition holds that he was burned alive under Domitian.",
    entrySource:
      "The Acts of the Apostles 17 (King James Version); Eusebius, Church History III.4 and IV.23 (NPNF II 1, 1890); The Book of Saints (1921), under Dionysius (October 9); the Church's calendar, October 3",
    life: [],
    works: [
      {
        slug: "life-of-dionysius-the-areopagite",
        title: "The Life of St. Dionysius the Areopagite",
        subtitle: "From the Acts of the Apostles, and Eusebius with Dionysius of Corinth",
        year: "1st to 4th century",
        blurb:
          "St. Paul's words on Mars' hill and the few who believed, Dionysius the Areopagite among them, in the Acts of the Apostles; and from Eusebius's Church History, that he was the first bishop of Athens, as Dionysius of Corinth wrote in the second century. In the King James Version and the Nicene and Post-Nicene Fathers (1890).",
        topics: ["Scripture", "Mission", "Episcopate"],
      },
    ],
  },

  {
    slug: "symeon-of-thessalonica",
    iconUrl: "/saints/icons/symeon-of-thessalonica.jpg",
    name: "St. Symeon of Thessalonica",
    epithet: "Archbishop of Thessalonica",
    reposed: "Probably 1428",
    feastDays: ["September 15"],
    see: "Thessalonica",
    pronoun: "his",
    shortBio:
      "Archbishop of Thessalonica in the early fifteenth century. He held the see before 1423, when the Venetians bought the city from the Despot Andronikos Palaiologos, and he stayed loyal to them against the efforts of Sultan Murad II to have the Greeks surrender it to the Turks. His writings on the faith and on the rites and mysteries of the Church, with his defence of the hesychasts, were used and even copied by many later writers.",
    entrySource:
      "The New Schaff-Herzog Encyclopedia of Religious Knowledge X (1911), under Simeon of Thessalonica; the Church's calendar, September 15",
    life: [],
    works: [],
  },

  {
    slug: "athanasius-of-brest",
    iconUrl: "/saints/icons/athanasius-of-brest.jpg",
    name: "St. Athanasius of Brest",
    epithet: "Abbot of Brest",
    born: "c. 1597",
    reposed: "September 5, 1648 (Brest)",
    feastDays: ["September 5"],
    pronoun: "his",
    shortBio:
      "Athanasius Philippovich, born about 1597 into a pious Belorussian family, was tonsured at the Monastery of the Holy Spirit in Vilna in 1627 and ordained hieromonk in 1632. As abbot of the Simeonov monastery at Brest from 1638 to 1648 he contended for Orthodoxy against the Union, suffered abuse and was three times imprisoned. Condemned to death at last, he died a martyr on the night of September 4 to 5, 1648.",
    entrySource: "The Orthodox Church in America, Lives of the Saints, September 5",
    life: [],
    works: [],
  },

  {
    slug: "ignatius-brianchaninov",
    iconUrl: "/saints/icons/ignatius-brianchaninov.jpg",
    name: "St. Ignatius Brianchaninov",
    epithet: "Bishop of the Caucasus",
    born: "February 6, 1807 (Vologda province)",
    reposed: "April 30, 1867 (the Nicholas-Babaev Monastery)",
    feastDays: ["April 30"],
    see: "The Caucasus and Stavropol",
    pronoun: "his",
    shortBio:
      "Born Demetrios Brianchaninov in 1807 in the province of Vologda and sent to the school of military engineers at St. Petersburg, he took his discharge in 1827 and was tonsured Ignatius in 1831. From 1834 he was superior of the St. Sergius Hermitage near St. Petersburg, and in 1857 he was consecrated Bishop of the Caucasus. He retired in 1861 to the Nicholas-Babaev Monastery, where he reposed in 1867. He was glorified in 1988.",
    entrySource: "The Orthodox Church in America, Lives of the Saints, April 30",
    life: [],
    works: [],
  },

  {
    slug: "innocent-of-kherson",
    iconUrl: "/saints/icons/innocent-of-kherson.jpg",
    name: "St. Innocent of Kherson",
    epithet: "Archbishop of Kherson",
    born: "December 27, 1800 (Elets)",
    reposed: "1857 (Odesa)",
    feastDays: ["May 25"],
    see: "Kherson and Tavriia",
    pronoun: "his",
    shortBio:
      "Ivan Borisov, born at Elets in the province of Orel in 1800, studied at the Kyiv Theological Academy and was its rector from 1830 to 1836. He was bishop of Chyhyryn from 1836, archbishop of Kharkiv from 1843 and of Kherson and Tavriia from 1847, and was famous as a preacher; his sermons and other works were published in twelve volumes in 1901. He died at Odesa in 1857.",
    entrySource:
      "The Encyclopedia of Ukraine I (1984), under Borisov, Innokentii; the Church's calendar, May 25, as the Russian Orthodox Church keeps it (St. Innocent (Borisov), archbishop of Kherson, 1857)",
    life: [],
    works: [],
  },

  {
    slug: "philaret-of-moscow",
    iconUrl: "/saints/icons/philaret-of-moscow.jpg",
    name: "St. Philaret of Moscow",
    epithet: "Metropolitan of Moscow",
    born: "1782 (Kolomna)",
    reposed: "November 19, 1867 (Moscow)",
    feastDays: ["November 19"],
    see: "Moscow",
    pronoun: "his",
    shortBio:
      "Vasily Drozdov, born at Kolomna in 1782 and educated at the seminaries of Kolomna and the Lavra of St. Sergius, became a monk as Philaret, was translated to Moscow as its archbishop in 1821, became its Metropolitan in 1826, and held the see until he died. He was counted one of the leading preachers of his time, took a prominent part in preparing a Russian translation of the Bible, and wrote the Christian Catechism of 1823.",
    entrySource:
      "The New Schaff-Herzog Encyclopedia of Religious Knowledge IX (1911), under Philaret; the Orthodox Church in America, Lives of the Saints, November 19",
    life: [],
    works: [],
  },

  {
    slug: "optina-elders",
    name: "The Holy Elders of Optina",
    epithet: "Synaxis",
    reposed: "1841 to 1938",
    feastDays: ["October 11"],
    pronoun: "their",
    shortBio:
      "The fourteen elders of the Optina Monastery, whom the Church remembers together on October 11, each with the year of his repose: Leonid (1841), Makarios (1860), Moses (1862), Anthony (1865), Hilarion (1873), Ambrose (1891), Anatole I (1894), Isaac I (1894), Joseph (1911), Barsanuphios (1913), Anatole II (1922), Nektarios (1928), Nikon (1931) and Isaac II (1938).",
    entrySource:
      "The Orthodox Church in America, Lives of the Saints, October 11 (the Synaxis of the Venerable Fathers of Optina)",
    life: [],
    works: [],
  },

  {
    // 2.1, a reader's review asked for the archangels as patrons; his word of 2026-12-19.
    slug: "archangel-gabriel",
    iconUrl: "/saints/icons/archangels-synaxis.jpg",
    name: "The Holy Archangel Gabriel",
    byname: "Herald of the Annunciation",
    epithet: "Archangel · Messenger of God's Mysteries",
    feastDays: ["March 26", "July 13", "November 8"],
    pronoun: "his",
    shortBio:
      "His name means the strength of God. In the Scriptures he explains Daniel's visions, announces to Zacharias the birth of the Forerunner, and brings the Virgin Mary the good tidings that she will bear the Son of God. The Church keeps his own synaxis on March 26, the day after the Annunciation, and on July 13, and honors him with all the bodiless powers on November 8.",
    entrySource:
      "Daniel 8:16 and 9:21, Luke 1:19 and 1:26 (the app's Bible); The Orthodox Church in America, Lives of the Saints, November 8 (the Synaxis of the Archangel Michael and the other Bodiless Powers), whose facts are theirs and the words ours",
    life: [],
    works: [],
  },

  {
    // 2.1, a reader's review asked for the archangels as patrons; his word of 2026-12-19.
    slug: "archangel-raphael",
    iconUrl: "/saints/icons/archangels-synaxis.jpg",
    name: "The Holy Archangel Raphael",
    byname: "Healer of God's People",
    epithet: "Archangel · Healer",
    feastDays: ["November 8"],
    pronoun: "his",
    shortBio:
      "His name means the healing of God. In the Book of Tobit he travels with the young Tobias in the guise of a kinsman, drives away the demon that troubled Sara, and heals the blindness of Tobit; then he reveals himself as one of the seven holy angels who present the prayers of the saints before the glory of the Holy One. The Church honors him with all the bodiless powers on November 8.",
    entrySource:
      "Tobit 3:17, 5 to 12 and 12:15 (the app's Bible); The Orthodox Church in America, Lives of the Saints, November 8 (the Synaxis of the Archangel Michael and the other Bodiless Powers), whose facts are theirs and the words ours",
    life: [],
    works: [],
  },

  {
    // 2.1, a reader's review asked for the archangels as patrons; his word of 2026-12-19.
    slug: "archangel-uriel",
    iconUrl: "/saints/icons/archangels-synaxis.jpg",
    name: "The Holy Archangel Uriel",
    byname: "The Light of God",
    epithet: "Archangel · Enlightener",
    feastDays: ["November 8"],
    pronoun: "his",
    shortBio:
      "His name means the fire, or light, of God. In the Second Book of Esdras he is the angel sent to Ezra, who answers his questions about the ways of God and bids him fast and pray. The faithful ask his prayers for the enlightening of darkened minds, and the Church honors him with all the bodiless powers on November 8.",
    entrySource:
      "2 Esdras 4:1 and 5:20 (the app's Bible); The Orthodox Church in America, Lives of the Saints, November 8 (the Synaxis of the Archangel Michael and the other Bodiless Powers), whose facts are theirs and the words ours",
    life: [],
    works: [],
  },

  {
    // 2.1, a reader's review asked for the archangels as patrons; his word of 2026-12-19.
    slug: "archangel-selaphiel",
    iconUrl: "/saints/icons/archangels-synaxis.jpg",
    name: "The Holy Archangel Selaphiel",
    byname: "The Prayer of God",
    epithet: "Archangel · Of Prayer",
    feastDays: ["November 8"],
    pronoun: "his",
    shortBio:
      "His name means the prayer of God. Holy Tradition names him among the seven archangels as the one who prays to God for mankind and stirs people to prayer, and icons show him with his hands folded on his breast and his eyes cast down. The Church honors him with all the bodiless powers on November 8.",
    entrySource:
      "The Orthodox Church in America, Lives of the Saints, November 8 (the Synaxis of the Archangel Michael and the other Bodiless Powers), whose facts are theirs and the words ours",
    life: [],
    works: [],
  },

  {
    // 2.1, a reader's review asked for the archangels as patrons; his word of 2026-12-19.
    slug: "archangel-jegudiel",
    iconUrl: "/saints/icons/archangels-synaxis.jpg",
    name: "The Holy Archangel Jegudiel",
    byname: "The Glorifying of God",
    epithet: "Archangel · Of Labor for God's Glory",
    feastDays: ["November 8"],
    pronoun: "his",
    shortBio:
      "His name means the glorifying of God. Holy Tradition names him among the seven archangels as the one who encourages those who labor for the glory of God and intercedes for the reward of their efforts; icons show him holding a golden crown and a scourge of three thongs. The Church honors him with all the bodiless powers on November 8.",
    entrySource:
      "The Orthodox Church in America, Lives of the Saints, November 8 (the Synaxis of the Archangel Michael and the other Bodiless Powers), whose facts are theirs and the words ours",
    life: [],
    works: [],
  },

  {
    // 2.1, a reader's review asked for the archangels as patrons; his word of 2026-12-19.
    slug: "archangel-barachiel",
    iconUrl: "/saints/icons/archangels-synaxis.jpg",
    name: "The Holy Archangel Barachiel",
    byname: "The Blessing of God",
    epithet: "Archangel · Of God's Blessings",
    feastDays: ["November 8"],
    pronoun: "his",
    shortBio:
      "His name means the blessing of God. Holy Tradition names him among the seven archangels as the one who brings God's blessings for good deeds and asks God's mercy on people; icons show him with a white rose on his breast. The Church honors him with all the bodiless powers on November 8.",
    entrySource:
      "The Orthodox Church in America, Lives of the Saints, November 8 (the Synaxis of the Archangel Michael and the other Bodiless Powers), whose facts are theirs and the words ours",
    life: [],
    works: [],
  },

  {
    // 2.1, a reader's review asked for the archangels as patrons; his word of 2026-12-19.
    slug: "archangel-jeremiel",
    iconUrl: "/saints/icons/archangels-synaxis.jpg",
    name: "The Holy Archangel Jeremiel",
    byname: "The Raising Up to God",
    epithet: "Archangel",
    feastDays: ["November 8"],
    pronoun: "his",
    shortBio:
      "His name means the raising up to God. He is counted among the archangels where his memory is kept, and some versions of the Second Book of Esdras name him where others name Uriel; icons show him holding a pair of scales. The Church honors him with all the bodiless powers on November 8.",
    entrySource:
      "The Orthodox Church in America, Lives of the Saints, November 8 (the Synaxis of the Archangel Michael and the other Bodiless Powers), whose facts are theirs and the words ours",
    life: [],
    works: [],
  },

  {
    // 2.1, his word of 2026-12-19: the Theosis study quoted him and linked a page that did not exist.
    slug: "theophilus-of-antioch",
    iconUrl: "/saints/icons/theophilus-of-antioch.jpg",
    name: "St. Theophilus of Antioch",
    byname: "Bishop of Antioch",
    epithet: "Bishop of Antioch · Apologist",
    born: "Born a pagan, perhaps about 115",
    reposed: "c. 181 or 188 (Antioch)",
    // No day of his in a calendar we can read (the OCA's, OrthodoxWiki's page, the Roman Martyrology of 1916): none given until the owner names one.
    feastDays: [],
    pronoun: "his",
    shortBio:
      "Born a pagan, he came to Christ through the careful study of the Holy Scriptures, and in 168 became bishop of Antioch, the sixth after the Apostles. Of his writings only his three books To Autolycus survive, a defense of the faith written for a pagan friend, in which the name Trinity first appears in Christian writing. He died about 181 or 188.",
    entrySource:
      "The Ante-Nicene Fathers, vol. 2 (1885), Introductory Note to Theophilus of Antioch, after Eusebius, Church History IV.20; To Autolycus II.15",
    life: [],
    works: [],
  },

  {
    // Asked for by a reader (2026-12-18); his word the same evening: add him.
    slug: "john-kochurov",
    name: "St. John Kochurov",
    byname: "John of Tsarskoye Selo",
    epithet: "Priest-martyr · Missionary priest in Chicago",
    born: "1871 (Bigildino-Surki, Ryazan province)",
    reposed: "October 31, 1917 (Tsarskoye Selo)",
    feastDays: ["October 31"],
    pronoun: "his",
    shortBio:
      "A village priest's son of Ryazan who asked to serve as a missionary in America, and from 1895 shepherded the Orthodox of Chicago and of Streator, Illinois, raising Chicago's Holy Trinity Church, which St. Tikhon consecrated in 1903. Back in Russia from 1907, he taught and served in Narva, and from 1916 at St. Catherine's Cathedral in Tsarskoye Selo, where on October 31, 1917, a mob seized him in his home and shot him outside the town, the first priest martyred in the Russian revolution.",
    entrySource: "The Orthodox Church in America, Lives of the Saints, October 31 (Priestmartyr John Kochurov); the facts are theirs and the words are ours",
    life: [],
    works: [],
  },

  // Ten great saints the library lacked, at his yes of 2026-12-18 to all six suggestions, this one the fifth
  // (docs/plans/v2.1/suggestions/round-1.md). Their feasts, their sources and who was left out:
  // docs/plans/saints/README.md.
  {
    slug: "demetrius-of-thessalonica",
    iconUrl: "/saints/icons/demetrius-of-thessalonica.jpg",
    name: "St. Demetrius of Thessalonica",
    epithet: "Great-martyr · The Myrrh-streaming",
    reposed: "c. 306 (Thessalonica)",
    feastDays: ["October 26"],
    pronoun: "his",
    shortBio:
      "A Christian of Thessalonica who, as the Church tells it, taught the faith openly and was imprisoned when the emperor Maximian Galerius came to the city. The young Nestor, with Demetrius's blessing, overcame the emperor's champion, Lyaeus, in the arena; for this, Nestor was put to death, and soldiers ran Demetrius through with spears in his prison, about 306. A church was built over his grave, and from the fragrant myrrh found there he is called the Myrrh-streaming.",
    entrySource:
      "The Orthodox Church in America, Lives of the Saints, October 26 (Demetrios the Myrrh-gusher of Thessaloniki), whose facts are theirs and the words ours; Hapgood, Service Book (1906), pp. 342 and 608-609; Baring-Gould, The Lives of the Saints XI (1898), October 8",
    life: [],
    works: [
      {
        slug: "martyrdom-of-demetrius",
        title: "The Martyrdom of St. Demetrius",
        subtitle: "As Baring-Gould and Hapgood tell it, with his hymn",
        year: "1898 and 1906",
        blurb:
          "Baring-Gould's account of the martyr of Thessalonica, from the oldest of his Passions; Isabel Hapgood's note on him and St. Nestor; and the Church's hymn to him. In the public-domain English of 1898 and 1906.",
        topics: ["Martyrdom", "Persecution", "Hymnography"],
      },
    ],
  },

  {
    slug: "panteleimon-the-healer",
    iconUrl: "/saints/icons/panteleimon-the-healer.jpg",
    name: "St. Panteleimon the Healer",
    epithet: "Great-martyr · Unmercenary · Physician of Nicomedia",
    reposed: "c. 305 (Nicomedia)",
    feastDays: ["July 27"],
    pronoun: "his",
    shortBio:
      "A physician of Nicomedia, born Pantoleon of a pagan father and a Christian mother, St. Euboula, he was taught the faith and baptized by the priest St. Hermolaus. Pantoleon took no payment from the sick and healed them in Christ's name, until other physicians denounced him to the emperor Maximian, who had him tortured and beheaded about 305. The Church calls him Panteleimon, “all-merciful,” and asks his prayers in the Anointing of the Sick.",
    entrySource:
      "The Orthodox Church in America, Lives of the Saints, July 27, whose facts are theirs and the words ours; Hapgood, Service Book (1906), pp. 73, 342, 346 and 609; for the year, the Russian Church's calendar at Pravoslavie.ru, July 27",
    life: [],
    works: [
      {
        slug: "panteleimon-in-the-witnesses",
        title: "The Church and Hymn of St. Panteleimon",
        subtitle: "From Procopius and the Church's Service Book",
        year: "c. 560 and 1906",
        blurb:
          "Isabel Hapgood's note on the physician of Nicomedia and his martyrdom; Procopius on the church of his name on the Bosphorus, which Justinian built anew; and the Church's hymn to him. In the public-domain English of 1888 and 1906.",
        topics: ["Martyrdom", "Healing", "Hymnography"],
      },
    ],
  },

  {
    slug: "john-climacus",
    iconUrl: "/saints/icons/john-climacus.jpg",
    name: "St. John Climacus",
    byname: "Of the Ladder",
    epithet: "Abbot of Mount Sinai · Author of The Ladder",
    reposed: "6th or 7th century",
    feastDays: ["March 30", "Fourth Sunday of Great Lent"],
    pronoun: "his",
    shortBio:
      "He came to Mount Sinai at sixteen and lived nineteen years in obedience to his elder, Abba Martyrius, then forty as a hermit at Thola; in old age he was chosen abbot of Sinai. At the request of St. John, abbot of Raithu, he wrote The Ladder, thirty steps that begin with renouncing the world and end with love; from the book he is called Climacus. The Church also keeps his memory on the fourth Sunday of Great Lent.",
    entrySource:
      "The Orthodox Church in America, Lives of the Saints, March 30, whose facts are theirs and the words ours; the Church of Greece (Apostoliki Diakonia), calendar of feasts, March 30; A Dictionary of Christian Biography III (1882), under Joannes (504), surnamed Climacus",
    life: [],
    works: [
      {
        slug: "hymns-to-john-climacus",
        title: "Hymns to St. John Climacus",
        subtitle: "For March 30 and his Sunday of Great Lent",
        year: "Byzantine, traditional",
        blurb:
          "The Church's apolytikion and kontakion to him, for March 30 and the fourth Sunday of Great Lent, in the public-domain English of The Divine Liturgy of St John Chrysostom, Greek and English (1914) and of G. V. Shann's Euchology (1891).",
        topics: ["Hymnography", "Liturgy", "Asceticism", "Tears"],
      },
    ],
  },

  {
    slug: "macrina-the-younger",
    iconUrl: waits("/saints/icons/macrina-the-younger.jpg"),
    name: "St. Macrina the Younger",
    epithet: "Abbess in Pontus · Sister of St. Basil the Great",
    reposed: "379 or 380 (Pontus)",
    feastDays: ["July 19"],
    pronoun: "her",
    shortBio:
      "The eldest of ten children, and sister of St. Basil the Great, St. Gregory of Nyssa and St. Peter of Sebaste. When her betrothed died, she would marry no one else. She drew St. Basil to the ascetic life, brought up St. Peter, and with her mother, St. Emmelia, made their household in Pontus a monastery. St. Gregory was with her when she reposed, some months after St. Basil; he buried her with their parents and wrote her Life.",
    entrySource:
      "St. Gregory of Nyssa, The Life of St. Macrina, tr. W. K. Lowther Clarke (1916), with the translator's introduction; the Orthodox Church in America, Lives of the Saints, January 9 and July 19, whose facts are theirs and the words ours; A Dictionary of Christian Biography III (1882), under Macrina (2)",
    life: [],
    works: [
      {
        slug: "life-of-macrina",
        title: "The Life of St. Macrina",
        subtitle: "Written by her brother, St. Gregory of Nyssa",
        year: "c. 380",
        blurb:
          "A letter to the monk Olympius on her childhood and betrothal, the life of prayer and work she led with her mother and their household, which St. Gregory calls philosophy, and their last two days together, to her dying prayer and her burial. The whole Life, in the public-domain English of W. K. Lowther Clarke (1916).",
        topics: ["Monasticism", "Virginity", "Asceticism", "Death"],
      },
    ],
  },

  {
    slug: "joachim-and-anna",
    iconUrl: "/saints/icons/joachim-and-anna.jpg",
    name: "Sts. Joachim and Anna",
    byname: "The Ancestors of God",
    epithet: "Ancestors of God · Parents of the Theotokos",
    reposed: "Before the Annunciation, by tradition",
    feastDays: ["September 9", "July 25"],
    pronoun: "their",
    shortBio:
      "Joachim and Anna are the parents of the Theotokos. The Gospels do not name them; by the tradition of the Church, Joachim was of the line of David and Anna a priest's daughter, they were childless into old age, and in answer to their prayer a daughter was born to them, Mary, whom they offered to God in the Temple. The Church keeps their feast on September 9, and the repose of St. Anna on July 25.",
    entrySource:
      "The Orthodox Church in America, Lives of the Saints, September 9 and July 25, whose facts are theirs and the words ours; St. John of Damascus, Sermon I on the Dormition, tr. Mary H. Allies (1898), and An Exact Exposition of the Orthodox Faith IV.14, tr. S. D. F. Salmond (NPNF II 9, 1899)",
    life: [],
    works: [
      {
        slug: "life-of-joachim-and-anna",
        title: "The Life of Sts. Joachim and Anna",
        subtitle: "From St. John of Damascus, with their hymns",
        year: "8th century",
        blurb:
          "St. John of Damascus on Joachim, who kept watch over his thoughts, on Anna, who was barren and prayed, and on the birth of their daughter, with the Church's hymns for September 9 and July 25. In the public-domain English of 1898, 1899 and 1914.",
        topics: ["Theotokos", "Marriage", "Prayer", "Feasts"],
      },
    ],
  },

  {
    slug: "olga-of-kiev",
    iconUrl: "/saints/icons/olga-of-kiev.jpg",
    name: "St. Olga of Kiev",
    byname: "Equal-to-the-Apostles",
    epithet: "Equal-to-the-Apostles · Princess of Kiev · Grandmother of St. Vladimir",
    born: "Tradition: near Pskov",
    reposed: "July 11, 969 (Kiev)",
    feastDays: ["July 11"],
    pronoun: "her",
    shortBio:
      "The wife of Prince Igor of Kiev, she governed for their young son Svyatoslav after Igor was killed in 945. She was baptized with the name Helena, at Constantinople according to the Russian Primary Chronicle, and urged her son to be baptized, but he refused. She reposed on July 11, 969, and a priest buried her; under her grandson, St. Vladimir, her relics were moved to the church of the Mother of God that he built at Kiev.",
    entrySource:
      "The Orthodox Church in America, Lives of the Saints, July 11, whose facts are theirs and the words ours; The Russian Primary Chronicle, s.a. 6453 to 6477 (945 to 969), tr. S. H. Cross (1930)",
    life: [],
    works: [
      {
        slug: "life-of-olga-of-kiev",
        title: "The Life of St. Olga of Kiev",
        subtitle: "Passages from the Russian Primary Chronicle",
        year: "Early 12th century",
        blurb:
          "The Russian Primary Chronicle on her baptism at Constantinople, the son who would not be baptized, her repose in 969, and its praise of her. In the public-domain English of 1930.",
        topics: ["Baptism", "Conversion", "Wisdom"],
      },
    ],
  },

  {
    slug: "vladimir-of-kiev",
    iconUrl: "/saints/icons/vladimir-of-kiev.jpg",
    name: "St. Vladimir of Kiev",
    byname: "Equal-to-the-Apostles",
    epithet: "Equal-to-the-Apostles · Great Prince of Kiev · Enlightener of Rus",
    reposed: "July 15, 1015 (Berestovo, near Kiev)",
    feastDays: ["July 15"],
    pronoun: "his",
    shortBio:
      "Grandson of St. Olga, he became prince of Kiev about 980 and set up idols there. Baptized about 988 with the name Basil, at ancient Kherson in the Crimea according to the Russian Primary Chronicle, he had the people of Kiev baptized in the Dnieper, built a church of the Mother of God, and sent food through the city to the poor and sick. He died on July 15, 1015, at Berestovo near Kiev, and was buried in that church.",
    entrySource:
      "The Orthodox Church in America, Lives of the Saints, July 15, whose facts are theirs and the words ours; The Russian Primary Chronicle, s.a. 6486 to 6523 (978 to 1015), tr. S. H. Cross (1930)",
    life: [],
    works: [
      {
        slug: "life-of-vladimir-of-kiev",
        title: "The Life of St. Vladimir of Kiev",
        subtitle: "Passages from the Russian Primary Chronicle",
        year: "Early 12th century",
        blurb:
          "The Russian Primary Chronicle on what his envoys saw at Constantinople, his baptism at Kherson and the baptism of Kiev, his church and his alms, his death in 1015, and its praise of him. In the public-domain English of 1930.",
        topics: ["Baptism", "Conversion", "Mission", "Almsgiving"],
      },
    ],
  },

  {
    slug: "andrew-of-crete",
    iconUrl: "/saints/icons/andrew-of-crete.jpg",
    name: "St. Andrew of Crete",
    epithet: "Archbishop of Crete · Author of the Great Canon",
    born: "Damascus",
    reposed: "8th century (Lesbos)",
    feastDays: ["July 4"],
    see: "Gortyna",
    pronoun: "his",
    shortBio:
      "Born at Damascus in the seventh century, he went to Jerusalem as a boy and became a monk. The patriarchate there, whose secretary he was, sent him to Constantinople on the business of the Sixth Ecumenical Council. He became a deacon of Hagia Sophia, then bishop of Gortyna in Crete. He wrote the Great Canon of Repentance, sung in the first and fifth weeks of Great Lent, and many other hymns. He reposed on Lesbos, returning to Crete from Constantinople.",
    entrySource:
      "The Orthodox Church in America, Lives of the Saints, July 4, whose facts are theirs and the words ours; A Dictionary of Christian Biography I (1877), under Andreas Cretensis; The Catholic Encyclopedia I (1907), under St. Andrew of Crete",
    life: [],
    works: [
      {
        slug: "great-canon-and-other-hymns",
        title: "From the Great Canon and Other Hymns",
        subtitle: "For Great Lent and the Nativity of Christ",
        year: "Late 7th or early 8th century",
        blurb:
          "The irmoi that open the odes of his Great Canon of Repentance, most of the eighth ode of its first part, and his four hymns for the Praises of Christmas Day. In the public-domain English of G. V. Shann (1891), H. J. W. Tillyard (1923) and R. F. Littledale (1863).",
        topics: ["Repentance", "Lent", "Hymnography", "Nativity"],
      },
    ],
  },

  {
    slug: "charalampus-of-magnesia",
    iconUrl: "/saints/icons/charalampus-of-magnesia.jpg",
    name: "St. Charalampus of Magnesia",
    epithet: "Hieromartyr · Wonderworker",
    reposed: "c. 202, under Septimius Severus",
    feastDays: ["February 10"],
    pronoun: "his",
    shortBio:
      "A priest of Magnesia by the Greek tradition, its bishop by the Russian, tried in great old age under Septimius Severus for preaching Christ. Two soldiers, Porphyrius and Baptus, and three women who saw his tortures confessed Christ and were martyred; he was condemned to the sword about 202. Part of his skull is kept at the Monastery of St. Stephen, Meteora, and his day also recalls how Zakynthos, after asking his prayers, was delivered from the plague in 1728.",
    entrySource:
      "The Orthodox Church in America, Lives of the Saints, February 10, whose facts are theirs and the words ours; the Church of Greece (Apostoliki Diakonia), calendar of feasts, February 10; for the year, the Russian Church's calendar at Pravoslavie.ru, February 10",
    life: [],
    works: [],
  },

  {
    slug: "blaise-of-sebaste",
    iconUrl: "/saints/icons/blaise-of-sebaste.jpg",
    name: "St. Blaise of Sebaste",
    epithet: "Hieromartyr · Bishop of Sebaste in Armenia",
    reposed: "c. 316, under Licinius",
    feastDays: ["February 11"],
    see: "Sebaste in Armenia",
    pronoun: "his",
    shortBio:
      "Bishop of Sebaste in Armenia, and before that, by the Greek account, a physician who took no payment. In the persecution under Licinius he hid in a cave, where wild beasts came for his blessing, until the governor's servants found him; he was tortured and beheaded about 316, and two boys and seven women were martyred with him. The Church asks his prayers for the health of animals, and the West keeps his memory on February 3.",
    entrySource:
      "The Orthodox Church in America, Lives of the Saints, February 11, whose facts are theirs and the words ours; the Church of Greece (Apostoliki Diakonia), calendar of feasts, February 11; A Dictionary of Christian Biography I (1877), under Blasius",
    life: [],
    works: [],
  },
  {
    slug: "vincent-of-zaragoza",
    iconUrl: waits("/saints/icons/vincent-of-zaragoza.jpg"),
    name: "St. Vincent of Zaragoza",
    epithet: "Deacon and Martyr · The voice of his bishop",
    reposed: "304 (Valencia)",
    feastDays: ["November 11"],
    pronoun: "his",
    shortBio:
      "A deacon of Zaragoza in Spain. His bishop could not speak easily, and Vincent answered the judge for them both. He was tortured and shut in a dark cell. He sang there, and the guards came to believe in Christ.",
    life: [
      "Vincent was a deacon, a helper of the bishop at the altar, in the city of Zaragoza in Spain. His bishop, Valerius, had taught him. Valerius could not speak easily. So he gave Vincent the work of teaching the people, and he himself gave his time to prayer. This is told in an old account of Vincent’s death, called his Passion. The Spanish poet Prudentius sang of him too, in a long hymn of about the year 400. Valerius is also named, beside St. Hosius of Cordova, among the bishops of a council at Elvira, near Granada.",
      "In the days of the Emperor Diocletian, who persecuted the Christians, a governor named Dacian came to Zaragoza. He had Valerius and Vincent led to Valencia in heavy chains, and left them hungry in prison. When he sent for them, he was startled to see how strong they were. He spoke to the bishop first, and Valerius was silent. Vincent asked his bishop if he might answer. Valerius said that he had long ago given him the care of God’s word, and that now he gave him the answer for their faith. Vincent told the judge that they were Christians, and the servants of the one true God.",
      "Dacian sent the bishop into exile and kept Vincent to be tortured. He was stretched on a rack and torn, and he did not give way. Dacian grew so angry that he had his own men beaten. Then he changed his voice and asked Vincent to have pity on his own youth. Vincent said that he feared this false kindness more than the pain. An iron bed was set over a fire for him, and he went up to it by himself.",
      "After that he was thrown into a cell where no light came. Broken pots were spread on the floor, so that he could not lie down without being hurt, and nobody was left there to talk to him. The Church tells that the cell filled with light, that the sharp pieces became like soft flowers, and that angels were with him. Vincent sang. The guards looked in through the cracks of the door, and they came to believe in Christ.",
      "Dacian said that Vincent had won. He had him laid on a soft bed, so that he would heal and could be tortured again. The Christians of the city came in to him. They kissed his feet, dried his wounds, and caught his blood in cloths, to keep at home as something holy. On that bed he died. In another telling he died in the fire.",
      "Dacian would not let him be buried. The Church tells that a raven kept the birds and a wolf away from his body. Dacian had it sunk in the sea with a millstone, and the sea brought it back. An old widow named Ionica was shown in a dream where it lay in the sand. Later it was laid under the altar of a church outside Valencia. Vincent died in 304. About a hundred years after, St. Augustine preached on his day in Africa, and asked what land of the Empire did not keep it with joy. The Church keeps his day on November 11. The Church of Greece names him on January 22 too.",
    ],
    works: [
      {
        slug: "martyrdom-of-vincent",
        title: "The Martyrdom of St. Vincent",
        subtitle: "Told by Ælfric of Eynsham",
        year: "About 1000",
        blurb:
          "A young deacon of Spain answers the judge for his silent bishop, smiles on the rack, and sings psalms while light fills his dark prison. An English monk tells it about the year 1000. In the public-domain English of 1900.",
        topics: ["Martyrdom", "Courage", "Persecution", "Diaconate"],
      },
    ],
  },
  {
    slug: "fructuosus-of-tarragona",
    name: "St. Fructuosus of Tarragona",
    epithet: "Hieromartyr · Bishop of Tarragona · With the Deacons Augurius and Eulogius",
    reposed: "21 January 259 (Tarragona)",
    feastDays: ["January 21"],
    see: "Tarragona",
    pronoun: "his",
    shortBio:
      "Bishop of Tarragona in Spain, burned for Christ in 259, and the deacons Augurius and Eulogius with him. When a friend asked to be remembered, he said that he had to keep in mind the whole Church, from East to West.",
    life: [
      "Fructuosus was Bishop of Tarragona, a city on the east coast of Spain. Augurius and Eulogius were his deacons, the helpers of a bishop at the altar. The Christians of the city wrote down what happened, with the names of the soldiers and the words of the trial. St. Augustine knew this account, and used it when he preached on their day in Africa.",
      "In 259 Valerian and Gallienus were emperors, and they had ordered that the gods of Rome be worshiped. On Sunday, January 16, soldiers came to the bishop’s house. He had already gone to his bedroom. He heard their feet, got up and went out to meet them. They told him that the governor was calling him and his deacons. He asked only for leave to put on his shoes. The three were put in prison. The Christians came to comfort him, and begged him not to forget them. On the second day he baptized a man named Rogatian there.",
      "On Friday they stood before the governor, Aemilian. Fructuosus said that he was a Christian, and that he worshiped the one God, the Maker of heaven and earth. Augurius said that he worshiped God the Almighty. The governor asked Eulogius if he worshiped Fructuosus. Eulogius said no, he worshiped the God of Fructuosus. Then the governor asked Fructuosus if he was a bishop. He said that he was. The governor answered that he had been one, and ordered the three to be burned alive.",
      "They were led to the amphitheater, the open theater where people were put to death. Many were sad for Fructuosus on the way, since not only the Christians but the pagans of the city loved him. Friends held out to him a cup of spiced wine. He would not drink, for it was a day of fasting, and the hour to end the fast had not come. Augustalis, who read the Scriptures aloud in his church, was in tears and begged to take off his shoes for him. Fructuosus said that he would do it himself. Then a Christian named Felix took his right hand and begged to be remembered. Fructuosus answered in a loud voice, for all to hear, that he had to keep in mind the whole Church, spread from East to West.",
      "At the gate he told his people that they would still have a shepherd, and that the love and the promise of the Lord could not fail them. What they saw now was only the weakness of one hour. The fire was lit. When it had burned through the ropes on their hands, the three knelt down, held out their arms like the Cross, and prayed until they died.",
      "The Church tells that two Christians of the governor’s own house, Babylas and Mygdonius, saw the three go up to heaven with crowns on their heads. They called the governor, but he could not see it. That night the people came and put out the last of the fire with wine. They gathered the ashes, and each kept some out of love. Fructuosus appeared to them and told them to bring it all together and bury it in one place. Fructuosus and his deacons died on January 21, 259, and the Church keeps their day on January 21.",
    ],
    works: [
      {
        slug: "acts-of-fructuosus",
        title: "The Acts of St. Fructuosus",
        subtitle: "And of Augurius and Eulogius, his deacons",
        year: "After 259",
        blurb:
          "How the bishop of Tarragona in Spain and his two deacons were arrested, questioned and burned for their faith in 259. A Christian whose name is not known wrote it down. St. Augustine knew these Acts. In the public-domain English of 1927.",
        topics: ["Martyrdom", "Persecution", "Courage"],
      },
    ],
  },
  {
    slug: "hermenegild",
    name: "St. Hermenegild of Spain",
    epithet: "Martyr · Prince of the Goths",
    reposed: "585 or 586 (Spain)",
    feastDays: ["November 1"],
    pronoun: "his",
    shortBio:
      "The elder son of the king of the Goths in Spain. He left the Arian faith and rose against his father. In prison, on the night of Pascha, he refused communion from an Arian bishop, and he was killed.",
    life: [
      "In the sixth century the Goths ruled Spain, and Leovigild was their king. Hermenegild was the elder of his two sons. The king and his people were Arians. They believed that the Son of God was made, and that He is not God as the Father is.",
      "Hermenegild married Ingund, the daughter of a king of the Franks. She was not an Arian. A bishop of that time, Gregory of Tours, in what is now France, tells that the queen of the Goths tried to have her baptized a second time, as an Arian. The queen was Hermenegild’s stepmother and Ingund’s own grandmother. Ingund said that one baptism was enough, and the queen beat her and had her thrown into a pool. Then the king gave the young couple a city to rule. There Hermenegild left the Arians and came to the Orthodox faith. Gregory of Tours says that Ingund led him to it. St. Gregory the Great says that it was St. Leander, Bishop of Seville.",
      "Then came a war. Gregory of Tours says that the king looked for a way to destroy his son. Hermenegild saw this, rose against him, and joined the army of the Emperor in Constantinople, which was then at war in Spain. Two writers who lived in Spain, John of Biclaro and St. Isidore of Seville, blame him for it and call him a rebel. His father shut him up in Seville with an army around it. He also paid the Emperor’s general to give his son no help. When all was lost, Hermenegild fled into a church. His brother swore to him that nobody would shame him. Then the king came in, and Hermenegild fell at his feet. His father kissed him, led him to the camp, took away his royal clothes and sent him into exile.",
      "St. Gregory the Great had the rest from people who came from Spain, and he wrote it down some years later. He does not speak of the war. He tells that Hermenegild lay in prison with irons on his neck and hands. He wore a shirt of rough hair and prayed to God to comfort him. On the night of Pascha his father sent an Arian bishop to give him communion. If he took it, he would have his father’s love again. Hermenegild would not take it, and he rebuked the bishop. In his anger the king sent men to the prison, and they killed his son with an axe.",
      "St. Gregory tells that singing was heard in the night beside his body, and that some said they saw lamps burning there. The king was sorry. He knew that his son’s faith was true, but he feared his people. When he was dying, he asked St. Leander to do for his other son, Reccared, what he had done for Hermenegild. Reccared became king. He left the Arians, and the people of the Goths came with him. St. Gregory says that it would not have happened if Hermenegild had not died for the truth. One grain fell into the earth, and a great harvest came up.",
      "John of Biclaro says only that a man named Sisbert killed him in Tarragona, and not why. Hermenegild died in 585 or 586. The Church keeps his day on November 1.",
    ],
    works: [
      {
        slug: "gregory-on-hermenegild",
        title: "St. Gregory on St. Hermenegild",
        subtitle: "A chapter of the Dialogues",
        year: "593",
        blurb:
          "At Pascha a young king in Spain would not take communion from an Arian bishop, for the Arians said that the Son of God was created. He was killed for it, and his brother then led the whole people to the faith of the Church. In the English of 1608.",
        topics: ["Martyrdom", "Arianism", "Conversion"],
      },
    ],
  },
  {
    slug: "leander-of-seville",
    name: "St. Leander of Seville",
    epithet: "Bishop of Seville · Brother of St. Isidore · Friend of St. Gregory the Great",
    reposed: "c. 600",
    feastDays: ["February 27"],
    see: "Seville",
    pronoun: "his",
    shortBio:
      "Bishop of Seville and brother of St. Isidore. He was driven into exile for the faith, and became a close friend of St. Gregory the Great. Through him the Goths of Spain left the Arian faith for the Orthodox.",
    life: [
      "Leander was the son of a man named Severian, from the land of Cartagena in the southeast of Spain. He was a monk, and then he was made Bishop of Seville. His brother St. Isidore, who was bishop there after him, wrote a short chapter about him. He says that Leander spoke gently, had a fine mind, and was known to all for his life and his teaching.",
      "The Goths who ruled Spain were Arians. They believed that the Son of God was made, and that He is not God as the Father is. St. Gregory the Great tells that the king’s son, Hermenegild, came to the Orthodox faith through Leander. The king, Leovigild, persecuted Leander. In exile Leander wrote two books against the teaching of the Arians.",
      "He was once sent to Constantinople, which is Istanbul in Turkey today, on a matter that touched the faith of the Goths. There he met Gregory, who was not yet Pope, but the envoy of the Church of Rome. They became friends. Gregory told him all that troubled him about himself, and how long he had put off becoming a monk. Many of Gregory’s monks had come with him. They asked him to explain the Book of Job to them, and Leander pressed him to do it. So Gregory began his great work on Job, and later he wrote to Leander that he had written it for him.",
      "St. Gregory tells that the king had Hermenegild killed in prison, because he would not take communion from an Arian bishop. Later the king was sorry. He knew that his son’s faith was true, but he feared his own people. When he was dying, he asked Leander to guide his other son, Reccared. Reccared became king and left the Arians, and his people came with him. In 589, at a council of bishops in Toledo, the Goths were joined to the Church. John of Biclaro, who lived in Spain then, says that most of the council’s work was done by Leander and an abbot named Eutropius. St. Isidore says that it was Leander’s faith and hard work that brought them back.",
      "Three letters of St. Gregory to Leander are still read. In one of them Gregory has not been Pope for long, and he is weary. He says that he is steering an old and rotten ship through a storm, and asks Leander to hold out to him the hand of his prayer. In another he writes that both of them have gout, a sickness that gives great pain in the joints. With that letter he sent a pallium, a band that a bishop wears over his shoulders at the Liturgy. He said that he would not tell Leander how to live, because Leander’s life had gone ahead of his words.",
      "Leander wrote a book for his sister Florentina on how a nun should live. He wrote prayers for all the Psalms and sweet music for the services, and a letter to a brother of his, saying that nobody should fear death. He died about the year 600, while Reccared was king. The Church keeps his day on February 27. The Orthodox bishops of Spain and Portugal keep him on March 13.",
    ],
    works: [
      ...waitsForAWord({
        slug: "letters-of-gregory-to-leander",
        title: "Letters to St. Leander",
        subtitle: "From St. Gregory the Great, his friend",
        year: "591 to 599",
        blurb:
          "Three letters of St. Gregory the Great to his friend St. Leander, and the long one that opens his book on Job. He tells how they met in Constantinople, and asks for his prayers. In the public-domain English of 1844 to 1898.",
        topics: ["Brotherhood", "Prayer", "Episcopate", "Scripture"],
      }),
    ],
  },
  {
    slug: "eulalia-of-barcelona",
    name: "St. Eulalia of Barcelona",
    epithet: "Virgin Martyr · A girl of Barcelona",
    reposed: "c. 304 (Barcelona)",
    feastDays: ["August 22"],
    pronoun: "her",
    shortBio:
      "A girl of Barcelona who left home at the first cockcrow, told nobody, and walked to the city to tell the judge that he was wrong to persecute the Christians. She died under torture, and snow fell and covered her.",
    life: [
      "Eulalia was a girl of Barcelona, in Spain. Her story stands in an old account kept in the monastery of Silos. Nobody knows who wrote it. It says that she lived with her parents on a small farm outside the city. She had gathered other girls around her, and every day they sang hymns to God in a little room apart. Her parents loved her dearly, for she was humble, and wise beyond her years.",
      "In the days of the Emperor Diocletian a judge named Dacian came to the city. He offered sacrifice to the gods, and he had the Christians sought out so that they would do the same. When Eulalia heard of it she was glad, and thanked Christ that what she longed for was near. Her friends wondered at this, for she always told them what was in her heart. This time she told nobody, not even her parents. At the first cockcrow, when all were asleep, she left the house. She walked alone to the city.",
      "Dacian was sitting on the judge’s seat in the open square. Eulalia pushed through the crowd. She told him that God is above him and above his emperors, and that he was wrong to force people to sacrifice to other gods. He was astonished, and asked who she was. She said that she was Eulalia, a servant of the Lord Jesus Christ. He had her beaten. Then he told her to say that she had not known how great a judge’s power was, and she would be forgiven. Eulalia said that she could not lie, that the power of any man ends, as the man himself does, and that only the power of Christ has no end.",
      "She was tortured, and she prayed all the while. When burning torches were held to her, the fire turned back on the men who held them, and they fell down in fear. She asked Christ to take her to Himself, and she died. The Church tells that a white dove flew up from her mouth. Dacian left her body hanging on a cross, with guards around it. Then snow came down and covered her.",
      "Many people came to see it. Her parents and her friends ran there too, weeping and glad at once. On the third night some Christians took her body away, and the guards did not notice. They wrapped it in linen with spices. One of them, Felix, had stood firm with her in the faith. He said to her that she had won the crown before him. The old account says that she smiled. Then they sang a psalm and buried her.",
      "Little is sure about her. Mérida, in the west of Spain, has a martyr of the same name, kept on December 10, whose story is much like hers. Many scholars think that there was only one Eulalia. The Church honors both. About the year 656 a man named Quiricus, perhaps the Bishop of Barcelona, wrote a hymn about her and gave the place of her tomb to monks. In 877, after the people had fasted for three days, her body was found. Eulalia died about 304. The Church keeps her day on August 22. The Orthodox bishops of Spain and Portugal keep her on February 12.",
    ],
    works: [],
  },
  {
    slug: "pacian-of-barcelona",
    name: "St. Pacian of Barcelona",
    epithet: "Bishop of Barcelona · Teacher of baptism and repentance",
    reposed: "Between 379 and 392",
    feastDays: ["March 9"],
    see: "Barcelona",
    pronoun: "his",
    shortBio:
      "Bishop of Barcelona in the fourth century. Against people who said that the Church could not forgive grave sins after baptism, he wrote that she can. He said that Christian was his name, and Catholic his surname.",
    life: [
      "Pacian was Bishop of Barcelona, in Spain, in the fourth century. St. Jerome wrote about him soon after his death, in a book on the writers of the Church. He says that Pacian’s speech was pure and that his life was as good as his speech. Pacian had been married. The Church of Greece tells that his wife died, and that he then gave himself to the Church. They had a son, Dexter, who rose to one of the highest posts in the Empire and was a Christian. It was Dexter who asked St. Jerome to write that book.",
      "Three letters of Pacian are left, with a call to repentance and a sermon on baptism. The letters are to a man named Sympronian, who belonged to the followers of Novatian. These people said that the Church could not forgive someone who had sinned gravely after baptism. Sympronian also asked why Christians were called Catholic, since nobody had that name in the time of the Apostles.",
      "Pacian answered him as a brother. He wrote that Christian was his name, and Catholic his surname. His name said what he was. His surname showed which people he belonged to, now that so many groups called themselves Christian. The word is Greek. Pacian wrote that it means one everywhere, or, as others say, obedient in all that God commands. It is the word of the Creed: one, holy, catholic, and apostolic Church. Many people use it now as the name of one Church, but Pacian meant the whole Church of Christ, one in every land.",
      "On forgiveness he wrote that he wished nobody would ever need it after baptism. But medicine is for the sick, he said, and it was God Himself who gave this one. Nobody should be so hard as to forbid it. He also wrote a book against a wild pagan feast of the New Year. The feast was called The Deer, and so was the book. It is lost. He said himself that it had gone badly. It seemed to him that by blaming the feast he had taught people how to keep it.",
      "His call to repentance ends with the sheep that was lost. The Shepherd carries it home on His shoulders, and it is not heavy to Him, and the angels are glad over one sinner who comes back. In his sermon on baptism he speaks above all to those who are about to be baptized. He tells them that he does not want to show off with fine words, but to be understood. Death came to all people from Adam, he says, and life comes from Christ to all who are born again in Him.",
      "Pacian died very old, while Theodosius was emperor, by the year 392. The Church of Greece gives the year 390. The Church keeps his day on March 9.",
    ],
    works: [
      ...waitsForAWord({
        slug: "discourse-on-baptism",
        title: "Discourse on Baptism",
        subtitle: "To the faithful and the catechumens",
        year: "Before 392",
        blurb:
          "St. Pacian, bishop of Barcelona, tells those about to be baptized what man was before, what Christ did for him, how we are born again of Christ and the Church, and why we are washed only once. In the public-domain English of 1844.",
        topics: ["Baptism", "Christ", "The Church"],
      }),
      ...waitsForAWord({
        slug: "exhortation-to-repentance",
        title: "Exhortation to Repentance",
        subtitle: "On confessing, and coming home to the Father",
        year: "Before 392",
        blurb:
          "St. Pacian asks those who hide their sins to confess, as the sick show a wound to the doctor. He tells of David and Daniel, warns while there is time, and ends with heaven's joy over one who returns. In the public-domain English of 1844.",
        topics: ["Repentance", "Forgiveness", "Mercy"],
      }),
      ...waitsForAWord({
        slug: "letters-to-sympronian",
        title: "Letters to Sympronian",
        subtitle: "Three letters on the Church and on pardon",
        year: "Before 392",
        blurb:
          "Three letters to a man who held that the Church may not forgive grave sins. St. Pacian answers that Christ gave her that power, and says what Catholic meant for the one undivided Church: \"Christian is my name, but Catholic my surname.\"",
        topics: ["The Church", "Repentance", "Forgiveness", "Unity"],
      }),
    ],
  },
  {
    slug: "eulogius-of-cordoba",
    name: "St. Eulogius of Córdoba",
    epithet: "Hieromartyr · Priest of Córdoba · With St. Leocritia",
    reposed: "11 March 859 (Córdoba)",
    feastDays: ["March 11"],
    pronoun: "his",
    shortBio:
      "A priest of Córdoba under Muslim rule. He wrote down the lives of the martyrs of his city and defended them when other Christians did not. He hid Leocritia, a girl baptized in secret, and both were beheaded in 859.",
    life: [
      "Eulogius was a priest of Córdoba, in the south of Spain, in the ninth century. Muslim rulers held the city then, and the Christians kept their faith and paid a tax. He came from a noble Christian family and was a teacher. Once he traveled north to the monasteries near Pamplona, and brought home rare books, such as St. Augustine’s City of God. Alvar, his friend since their school days, wrote his life.",
      "In 850 hard years began. By law, whoever spoke against Muhammad, the prophet of the Muslims, was put to death, and so was a Muslim who became a Christian. Some Christians were accused of this. Others went to the judge of their own will and broke that law. They were beheaded. A bishop named Reccafred took the side of the rulers and had many priests of Córdoba locked up. In 852 a council of bishops there forbade anyone to offer himself to death.",
      "Eulogius stood by the martyrs. In 851 he was locked up too. Two young women, Flora and Mary, were prisoners then, and he wrote to give them courage. They were beheaded on November 24, and five days later he was set free. Some said that these were no true martyrs: they had gone to death by themselves, and the men who killed them also worshiped one God. Eulogius wrote down their lives and defended them.",
      "Later the bishops near Toledo chose Eulogius as their archbishop, but he was kept from going. In Córdoba lived Leocritia, a girl from a noble Muslim family. A woman of her family had taught her about Christ when she was small, and she was baptized in secret. When she began to show her faith, her parents beat her day and night. She dressed as if for a family wedding and fled to Eulogius and his sister Anulo. He hid her in one house after another, and at night he prayed for her on the floor of his church. One night she came to see Anulo, whom she loved, and could not leave before it was light. Somebody told the judge.",
      "Soldiers took them both. The judge asked Eulogius in anger why he had kept the girl. He said that a priest may not turn away anyone who asks for the light of faith, and that he would gladly teach the judge too. The judge called for the whip, and Eulogius then spoke against Islam. At the king’s council a man who knew him well begged him to say one word to save his life, and to keep his faith afterward where he liked. Eulogius smiled. He said that if the man knew what waits for the faithful, he would give up his own high place. Then he began to tell them of the Gospel, and they ordered his death.",
      "On the way a servant of the palace struck him on the cheek. Eulogius turned the other one, and the man struck that too. Eulogius knelt, made the sign of the cross and was beheaded, on March 11, 859. Leocritia was promised many things if she would turn back. She would not, and four days later she was beheaded. The Church keeps their day on March 11. The Orthodox bishops of Spain and Portugal keep Leocritia on March 15.",
    ],
    works: [],
  },
  {
    slug: "martin-of-braga",
    name: "St. Martin of Braga",
    epithet: "Archbishop of Braga · Teacher of the Suevi",
    reposed: "c. 580 (Braga)",
    feastDays: ["March 20"],
    see: "Braga",
    pronoun: "his",
    shortBio:
      "A man from the land that is now Hungary, who went to the Holy Land and then by sea to the far west of Europe. There he taught the Suevi the faith of the Church and became Archbishop of Braga.",
    life: [
      "Martin was Archbishop of Braga, in the north of Portugal today, in the sixth century. He was born in Pannonia, about where Hungary is now. Long before him St. Martin of Tours, the bishop whose name he had, was born there too. The younger Martin traveled to the holy places of the East and learned Greek. St. Gregory of Tours, who lived at the same time, writes that nobody of his day knew more.",
      "In the far west a people called the Suevi ruled Galicia, the north-west corner of Spain, and the land around Braga. They were Arians: they believed that the Son of God was made, and that He is not God as the Father is. Gregory tells how this changed. King Chararic had a son whom no doctor could help. The king had heard of the miracles at the tomb of St. Martin of Tours, in France. He asked what that Martin had believed, and was told that he had held the Son to be equal to the Father. So he sent the weight of his son in gold and silver to the tomb.",
      "His son did not get well. Then the king saw that his own faith stood in the way. He built a church in that saint’s honor, and promised to believe what the priests taught if his son was healed. He sent his men to the tomb again. They laid a rich cloth on it, prayed there all night, and took the cloth home as a relic, a holy thing from the saint. On the day when they reached Galicia, another ship brought the younger Martin from the East. The king’s son came out to meet the relic, and he was well. The king and his whole house took the faith of the Church. This was about 550.",
      "Martin taught them. At Dumio, just outside Braga, where the king now lived, he founded a monastery, the chief of several. He was its abbot, and then its bishop as well. Some years later, under King Theodemir, the whole people left the Arian faith, and St. Isidore of Seville writes that this was Martin’s work. Afterward he became Archbishop of Braga, and in 572 he led a council of bishops there.",
      "He put Greek books into Latin: rules of the church councils of the East, and sayings of the monks of Egypt, to comfort and teach his people. King Miro often wrote and asked him for advice. So Martin sent him a small book of his own, a rule for a good life. It is about four virtues: prudence, courage, self-control and justice. It was not about high things that only a few can keep, he wrote. Ordinary people too could live by it with their own good sense, even without knowing the Scriptures.",
      "He was a bishop for about thirty years. He wrote the words for his own tomb, and in them he speaks to St. Martin of Tours. He says that he is that saint’s servant, the same in name but not in worth, and rests there in the peace of Christ. He died about 580, and his people mourned him deeply. Most of his relics are in the cathedral of Braga. The Orthodox bishops of Spain and Portugal keep his day on March 20.",
    ],
    works: [],
  },
  {
    slug: "isaac-of-cordoba",
    name: "St. Isaac of Córdoba",
    epithet: "Monk and Martyr · A clerk of Córdoba",
    born: "c. 825 (Córdoba)",
    reposed: "3 June 851 (Córdoba)",
    feastDays: ["June 3"],
    pronoun: "his",
    shortBio:
      "A young Christian with a good post in Córdoba under Muslim rule, who left it to be a monk. Three years later he stood before the judge of the city, spoke for Christ and against Muhammad, and was beheaded.",
    life: [
      "Isaac was born in Córdoba, in the south of Spain, about 825. Muslim rulers held the city then. His parents were Christians, noble and rich, and they brought him up with great love. He learned to speak and write Arabic very well. That was the language of the rulers, and so he was given a public post as a clerk.",
      "Then, all at once, he gave it up. His heart burned for God, and he wanted to be a monk. Seven miles north of the city, among steep rocks and thick woods, stood the monastery of Tábanos. A kinsman of his, Jeremiah, and Jeremiah’s wife Elizabeth had built it with their own money. They lived there themselves, with their children and nearly all their family. Elizabeth’s brother Martin was the abbot. Isaac lived under him for three years.",
      "In 851 he went down to the city and stood before the Muslim judge. St. Eulogius of Córdoba, a priest of the same city who wrote of him, says that God had moved him to do it. By law, whoever spoke against Muhammad, the prophet of the Muslims, was put to death. The year before, the priest Perfectus had been beheaded for this. His death, Eulogius says, brought many monks down from the hills to speak too. Isaac asked the judge to explain his faith to him, as if he wished to take it up. The judge gladly did. Then Isaac answered in Arabic that it was not true, and spoke hard words against Muhammad. He asked why learned men like the judge did not turn to the Gospel of Christ.",
      "The judge was so shaken that he wept and could hardly speak. He struck Isaac in the face. Isaac asked him how he dared to strike a face made in the image of God, and said that he would have to answer for it. The judge’s own advisers told him that he had done wrong. Their law said that a man who must die should not be insulted as well. The judge asked Isaac whether he was drunk or out of his mind. Isaac said that he was neither. He burned for what is right, and so he had told them the truth. If he had to die for it, he would die gladly. He gave them the Lord’s word, that those who are persecuted for what is right are blessed, for the Kingdom of Heaven is theirs.",
      "He was put in prison, and the king was told. The king ordered that anyone who spoke in this way must die. Isaac was beheaded on June 3, 851, when he was about twenty-six. His body was hung head down on a post across the river, where the whole city could see it. Within days others did as he had done, and were killed too. His kinsman Jeremiah was one of them. Their bodies were burned together with Isaac’s, and the ashes were thrown into the river.",
      "Many more followed after them. Not all the Christians of Córdoba thought it right to go to the judge like this. Eulogius stood by those who did, and wrote down their lives. He was beheaded himself in 859. The Church of Greece and the Orthodox bishops of Spain and Portugal keep Isaac’s day on June 3.",
    ],
    works: [],
  },
  {
    slug: "melania-the-elder",
    name: "St. Melania the Elder",
    epithet: "Founder of a monastery in Jerusalem · Of a Spanish family in Rome",
    born: "c. 340",
    reposed: "c. 410 (Jerusalem)",
    feastDays: ["June 8"],
    pronoun: "her",
    shortBio:
      "A rich Roman lady of a Spanish family, left a widow at twenty-two. She gave her wealth to monks, exiles and the poor, and founded a monastery in Jerusalem. St. Melania the Younger was her granddaughter.",
    life: [
      "Melania was a Roman lady of the fourth century. Her family came from Spain, and a man of it had been consul, one of the highest offices in Rome. She was born about 340, married, and was a widow at twenty-two. Her husband was not yet buried when two of her three sons died too. St. Jerome, who lived at the same time, writes that she did not weep. She threw herself at the feet of Christ and said that He had taken a heavy load from her, and that now she could serve Him more freely.",
      "She told nobody what she meant to do, because they would have stopped her. She had a guardian named for the son who was left, put all she could on a ship, and sailed to Alexandria, in Egypt. There she sold it. In the desert she brought three hundred pounds of silver to Pambo, a holy monk. He blessed her and went on weaving palm leaves. She waited for him to praise her, and at last she told him how much it was. He said that God, to whom she had given it, weighs the mountains and did not need to be told. She told this herself to Palladius, the monk who wrote about her. For half a year she visited the holy fathers of the desert.",
      "Then the Emperor Valens began to persecute the Orthodox, and many bishops, priests and monks of Egypt were driven out to Palestine. Melania went after them and fed them with her own money. They were not allowed to have servants. So in the evening she put on the cloak of a slave and brought them their food herself. The governor there put her in prison, hoping to get money from her. She sent him word whose daughter she was, and that now she was the servant of Christ. He asked her pardon, and let her go on.",
      "When those men were free to go home, she built a monastery in Jerusalem, and lived there for twenty-seven years with about fifty nuns. Rufinus, a learned man from Aquileia in Italy, worked beside her. At their own cost they took in all who came there to pray. They also brought back to the Church about four hundred monks who had gone apart from it. For thirty-seven years Melania gave to churches, strangers and people in prison. She read the books of the Fathers far into the night, each one seven or eight times.",
      "Her son grew up in Rome and had a daughter, who was named after her. This is St. Melania the Younger, whose day is December 31. When the grandmother was about sixty, she heard that the young woman and her husband Pinianus wished to leave their riches and live for God. She sailed back to Italy to strengthen them. The senators and their wives tried to stop her, afraid that their own families would do the same. Palladius says that she fought with them as with wild beasts.",
      "After this she went home to Jerusalem and gave away the last of what she had. She left money for her monastery. Within forty days she died, about 410. The Church of Greece and the Orthodox bishops of Spain and Portugal keep her day on June 8.",
    ],
    works: [
      {
        slug: "palladius-on-melania",
        title: "Palladius on St. Melania",
        subtitle: "From the Paradise of the Holy Fathers",
        year: "About 420",
        blurb:
          "Palladius, who traveled with her, tells how a rich young widow left Rome for the desert, fed the exiled fathers, kept an open house in Jerusalem for twenty-seven years, and read every book seven or eight times. In the public-domain English of 1907.",
        topics: ["Monasticism", "Almsgiving", "Hospitality", "Desert Fathers"],
      },
    ],
  },
  {
    slug: "emilian-of-cogolla",
    name: "St. Emilian of Cogolla",
    byname: "San Millán",
    epithet: "Hermit and Priest · Shepherd of La Rioja",
    born: "c. 474",
    reposed: "574",
    feastDays: ["November 12"],
    pronoun: "his",
    shortBio:
      "A shepherd of northern Spain who lived forty years alone in the mountains. A bishop made him a priest against his will, and then took the church from him, because he gave its goods to the poor.",
    life: [
      "Emilian was a shepherd in La Rioja, in the north of Spain, in the sixth century. In Spanish he is called San Millán. In the hills he played a cithara, an instrument with strings, to stay awake beside his sheep. St. Braulio, Bishop of Zaragoza, wrote his life some sixty-six years after his death. He had it from four people who had known him: three priests, and a holy woman named Potamia.",
      "When Emilian was about twenty, he fell asleep among his sheep. While he slept, God touched his heart, and he woke thinking of the life of heaven. He left the fields. He had heard of a hermit named Felix, a man who lived alone to pray in the fort of Bilibio. Emilian went to him to learn, for nobody, Braulio says, finds the way to the blessed life without a teacher. Then he settled near the village of Vergegio. So many people came to see him that he climbed up into the high, wild mountains.",
      "There he lived alone for forty years, in cold, wind and rain. He had hardly learned the Psalms by heart as far as the eighth, and yet, Braulio writes, he was wiser than the philosophers. In the end almost everybody knew of him. Didymus, Bishop of Tarazona, wanted to make him a priest. To Emilian it was like leaving heaven for the world. He ran away, but at last he obeyed, and was given the church of Vergegio.",
      "He gave the goods of the church to the poor as fast as he could. Some of his clergy told the bishop that he was wasting them. The bishop was angry, and envied him too. He scolded Emilian and took the church from him. Emilian stayed calm. He lived the rest of his life at his own chapel, and people brought their sick to him. Once in Lent, when he let nobody in, a lame woman came on a cart and asked only to kiss his staff. She kissed it, stood up and walked.",
      "Once, with nothing left for the beggars, he cut off his sleeves and gave them with his cloak. Two thieves took the horse that he rode to church. Soon each of them lost an eye, and they brought the horse back and asked to be forgiven. He was sorry that he had ever owned one. He sold it at once and gave the money to the poor. He did not heal their eyes, so that, Braulio thinks, they would stop stealing.",
      "When he was about a hundred years old, God showed him that his end was near. In Lent he also saw that nearby Cantabria would fall. At Pascha he called its leading men together, spoke of their killings and thefts, and told them to repent. One of them, Abundantius, said that the old man had lost his wits. Not long after, King Leovigild of the Goths took their land by the sword, and Abundantius was killed. When Emilian felt death coming, he sent for the priest Asellus, who lived with him, and died beside him in 574. He was buried in his chapel. The village of San Millán de la Cogolla grew up around a monastery there. The Orthodox bishops of Spain and Portugal keep his day on November 12.",
    ],
    works: [],
  },
  {
    slug: "leocadia-of-toledo",
    name: "St. Leocadia of Toledo",
    epithet: "Virgin Martyr · She died in prison for Christ",
    reposed: "c. 304 (Toledo)",
    feastDays: ["December 9"],
    pronoun: "her",
    shortBio:
      "A Christian of Toledo in Spain, from a noble family, who would not leave Christ for the gods of Rome. She was chained in a prison to wait for torture, and she died there after she had prayed.",
    life: [
      "Leocadia was a Christian of Toledo, in the middle of Spain, about the year 304. In those years the Emperor Diocletian had Christians hunted and killed. What we are told of her stands in an old account of her death. It was written long afterward, near the year 600, so nobody can say how much of it happened just as it is told.",
      "The account says that her family was very noble. She had promised herself to Christ and did not marry, and by day and by night she did not stop praying. A governor named Dacian was going from city to city in Spain to find the Christians. When he came to Toledo, he had Leocadia brought before him. He asked her how a woman of such high birth could leave the gods for some Christ.",
      "She answered him without fear. Nothing that he said, she told him, would turn her away from Christ. She had given herself to Him whole, and He had bought us free with His own precious Blood. Dacian was furious. He had her chained and shut up in prison, and thought about how he would torture her. Then he went on to other cities.",
      "In the city of Mérida he had St. Eulalia beaten and burned to death. The news of his cruelty came to Toledo and reached Leocadia in her prison. She knelt down where she was and prayed. When her prayer was finished, she gave her soul to the Lord and died. Nobody had killed her with a sword. So the old books often call her a confessor: someone who suffered for Christ and did not deny Him, and yet was not put to death. But St. Cyprian of Carthage had written that those who die in prison for Christ are martyrs too, and the Orthodox bishops of Spain and Portugal call her a martyr.",
      "Some three hundred years later, in 618, King Sisebut built a church over her tomb in Toledo, and in 633 the bishops of Spain met in it for a great council. Long after, her relics were carried north, first to Oviedo, and then to the abbey of Saint-Ghislain, in Belgium today. They came home to Toledo on April 26, 1587. The Orthodox bishops of Spain and Portugal keep her day on December 9, and on October 29 the day her church in Toledo was consecrated.",
    ],
    works: [],
  },
  {
    slug: "acisclus-and-victoria",
    name: "Sts. Acisclus and Victoria of Córdoba",
    epithet: "Martyrs of Córdoba",
    reposed: "3rd century or c. 304 (Córdoba)",
    feastDays: ["November 18"],
    pronoun: "their",
    shortBio:
      "Two martyrs of Córdoba in Spain. Acisclus was known far away by the year 400, and his tomb stood in a church of the city. Victoria is named beside him in later books.",
    life: [
      "Acisclus was a Christian of Córdoba, in the south of Spain, who was killed for his faith. It was in the third century, or at the start of the fourth. By about the year 400 people knew of him far from his city. In that time Prudentius, a Christian poet of Spain, wrote a hymn on the martyrs of Zaragoza. In it the cities go out to meet Christ on the last day, each with its martyrs as a gift, and Córdoba brings Acisclus and others.",
      "His tomb was in a church in Córdoba. In the middle of the sixth century Agila, King of the Goths, made war on the city. To show his scorn for the faith of its people, he defiled the tomb with the blood of enemies and of animals. Then he lost the battle, his son and all his treasure. St. Isidore of Seville, who tells of it, says that this was his punishment.",
      "Victoria is honored together with Acisclus, and in 2018 the Russian Orthodox Church named her among the saints of Spain and Portugal. But the oldest carved stones and books name Acisclus and say nothing of her. Her name comes only in later books. The story of the two was also written late, perhaps in the tenth century.",
      "The story says that they had both praised God since they were small. The governor, Dion, ordered the Christians to offer sacrifice to the gods. A man named Urbanus told him that these two called the gods nothing but stones. Dion told Acisclus to think how young he was, so that he would not die. Acisclus answered that he thought of Christ, who had formed him from the clay of the earth. To Victoria the governor said that he pitied her like a daughter, but that he would have her tortured if she did not worship the gods. She told him to do what he had said. They were shut up in the deepest part of the prison, and four angels brought them food.",
      "Then, the story goes on, they were thrown into a burning furnace. Those who kept the fire heard many voices inside, singing the song of the angels at Christmas, Glory to God in the highest. Acisclus and Victoria came out unhurt. They were thrown into the river with great stones tied to their necks, and they walked on the water and prayed. Victoria was cruelly tortured and put back in prison. Women of the city came there to comfort her, and seven of them came to believe in Christ.",
      "In the end Victoria was killed with arrows, and Acisclus was beheaded in the amphitheater, the open theater where people were put to death. A Christian woman named Minitiana buried them both with honor. She laid Acisclus in her own house, and Victoria beside the river gate. The story puts their death on November 17. An old list of martyrs, from about the sixth century, has Acisclus on November 18, and says that roses were gathered in Córdoba on that day. The Orthodox bishops of Spain and Portugal have the first day in their Russian list and the second in their Spanish one.",
    ],
    works: [],
  },
  {
    slug: "daniel-dunila",
    name: "St. Daniel the Confessor",
    byname: "Dunila",
    epithet: "Monk and Confessor · Once the ruler of an island near Cádiz",
    reposed: "Mid-10th century (Egypt)",
    feastDays: ["December 17"],
    pronoun: "his",
    shortBio:
      "The lord of an island near Cádiz, who left his riches to see Jerusalem. He was made a monk in Rome and called Stephen in the Holy Land. In Egypt he was told to deny Christ. He would not, and he died of the torture.",
    life: [
      "In the tenth century a man whom the Church calls Daniel ruled an island in the ocean near Cádiz, in the south of Spain. His own name was most likely Dunila, an old name of the Goths, who had once ruled Spain. His family was noble and Christian. He had children, and a wife who was like him in heart. An old book of saints of the Church of Constantinople tells his story. It says that he was very rich, like Job in the Bible, and did not lack goodness either.",
      "A longing came to him to leave everything, live for God alone, and see Jerusalem. He did not say so to his wife and children. He told them only that he wished to pray in Rome, at the tombs of the Apostles Peter and Paul. He put his son in his place as ruler, and set out with fifty servants. In Rome he asked Pope Agapetus to make him a monk. The Pope spoke against it at first, but in the end he agreed. He cut Daniel’s hair and beard, and dressed him in the rough clothes of a monk. Daniel sent forty-five of his servants home. The book does not say how his wife and children took the news.",
      "Alberic, who ruled Rome in those days, treated him badly, and it was hard for Daniel to get away. He went on to Constantinople, which is Istanbul in Turkey today. The Emperors Constantine and Romanus heard who he had been, and wondered at what he had become. They took him in like a brother, and he often ate at their table. They offered him gold and silver and fine clothes. He called them blessed for their giving, and took nothing. He wanted only one thing, to reach Jerusalem and bow down at the tomb of Christ.",
      "There he had his wish. Patriarch Christodulus gave him the Great Schema, the clothes of the highest rank of monks, and with it a new name, Stephen. He went round all the holy places, bowed down at each, and gave thanks to God. Some people there mocked and insulted him badly when they saw his cut hair and beard. He wrote of it himself in a letter to the emperors.",
      "He also wished to see the place in Egypt where the Mother of God had lived with the child Jesus and with Joseph. On the way, near Tiberias, in Israel today, he was seized with two priests who traveled with him. The book does not say why. For six months they were held, and suffered hunger and thirst. Then they were sent to the emir, the Muslim ruler of Egypt. He had Daniel put in heavy chains, and tried to force him to deny Christ. Daniel would not give way. He said openly, again and again, that he believed in our Lord Jesus Christ, and he was tortured many times.",
      "At last he fell ill from the torture and died, around the middle of the tenth century. The book says that God had let him know beforehand that his end was near. It calls him a confessor, one who suffered for Christ and did not deny Him. The Orthodox Church in America calls him a martyr as well. His day is December 17.",
    ],
    works: [],
  },
];

export function getSaint(slug: string): Saint | null {
 return SAINTS.find((s) => s.slug === slug) ?? null;
}

export function getWork(
 saintSlug: string,
 workSlug: string,
): { saint: Saint; work: Work } | null {
 const saint = getSaint(saintSlug);
 if (!saint) return null;
 const work = saint.works.find((w) => w.slug === workSlug);
 if (!work) return null;
 return { saint, work };
}

/**
 * Derives the century of the saint's death (or birth as fallback).
 * Returns e.g. 4 for the 4th century, 19 for the 19th century.
 */
export function centuryFor(saint: Saint): number | null {
 const dateStr = saint.reposed || saint.born || "";
 // Years are 3-4 digits in our corpus; skip day numbers like "2".
 const matches = dateStr.match(/\b\d{3,4}\b/g);
 if (!matches || matches.length === 0) return null;
 // Use the last (rightmost) 3-4 digit number, that's the year in dates like "May 2, 373".
 const year = parseInt(matches[matches.length - 1], 10);
 return Math.ceil(year / 100);
}

export function centuryLabel(c: number): string {
 const j = c % 10, k = c % 100;
 const ord =
 k >= 11 && k <= 13 ? "th" :
 j === 1 ? "st" :
 j === 2 ? "nd" :
 j === 3 ? "rd" : "th";
 return `${c}${ord} c.`;
}
