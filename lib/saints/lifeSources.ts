/**
 * Where a life of ours is read from, paragraph by paragraph (1.9, St. Xenia's
 * profile, the owner's word of 2026-11-13: "a full on refining on saint Xenia
 * of Petersburg's profile"; docs/1.9-build/BRAINSTORM.md).
 *
 * An older saint's page carries a life in our own words, marked for the
 * clergy review (lib/saints/month.ts). Where such a life is rewritten from
 * named sources, each of its English paragraphs names here the books its facts
 * are read from, and the page lists those books under the life
 * (components/saints/SaintLife.tsx), in the order the life first leans on
 * them. A quotation inside the life is still held by lib/saints/lifeQuotes.ts,
 * and only a public-domain text may stand behind one: the other books are
 * read for facts, told in our words, never copied.
 *
 * `at` is where each was read, for the review; it is never shown or fetched.
 * Held by lib/saints/__tests__/lifeSources.test.ts.
 *
 * A page whose life stands here has no `entrySource`: that line is for the
 * pages that tell no life of ours (lib/saints/month.ts).
 *
 * No imports: the saint's page reads it cheaply, as it reads lifeQuotes.ts.
 */

export type LifeSourceBook = {
  /** As the line under the life names it. */
  name: string;
  /** Public domain, so its own words may be quoted (lib/saints/lifeQuotes.ts). */
  publicDomain: boolean;
  /** Where it was read, for the review. Never shown, never fetched. */
  at: string;
};

export const LIFE_SOURCE_BOOKS = {
  // The oldest Life of her we found in print, drawn from the city police
  // gazette's accounts of 1847 and the memories of an old woman whose aunt had
  // known her; it copies the words on her gravestone (her 26, 45 and 71 years).
  bulgakovsky: {
    name: "D. G. Bulgakovsky, The Servant of God Xenia, or Andrei Feodorovich the Holy Fool (St. Petersburg, 1890; 2nd edition 1891), in Russian",
    publicDomain: true,
    at: "https://azbyka.ru/otechnik/Dmitrij-Bulgakovskij/raba-bozhija-ksenija-ili-yurodivyj-andrej-fedorovich/",
  },
  // The oldest account of her we found: a history of the cemetery, pages 194
  // and 195, read on the page images.
  opatovich: {
    name: "S. I. Opatovich, The Smolensk Cemetery in St. Petersburg, Russkaya Starina VIII (1873), in Russian",
    publicDomain: true,
    at: "https://archive.org/details/russkajastarinag41873t8kn8avgust46/page/n75",
  },
  // "The year of her death is also unknown, but she probably died before 1777."
  sambikin: {
    name: "Archbishop Dimitry (Sambikin), Menologion of the Saints, January (Kamenets-Podolsk, 1896), in Russian",
    publicDomain: true,
    at: "https://azbyka.ru/otechnik/Dimitrij_Sambikin/mesjatseslov-janvar/#0_110",
  },
  // Page 510: born about 1732, died about 1803, widowed about 1758.
  rbs: {
    name: "Russian Biographical Dictionary, volume Knappe to Kuechelbecker (St. Petersburg, 1903), in Russian",
    publicDomain: true,
    at: "https://archive.org/details/russkijbiograficheskijslovart9knap39/page/510",
  },
  azbyka: {
    name: "Azbyka.ru, Blessed Xenia of Petersburg, the Life for January 24, in Russian",
    publicDomain: false,
    at: "https://azbyka.ru/days/sv-ksenija-peterburgskaja",
  },
  oca: {
    name: "The Orthodox Church in America, Lives of the Saints, Blessed Xenia of St. Petersburg, January 24",
    publicDomain: false,
    at: "https://www.oca.org/saints/lives/2021/01/24/100297-blessed-xenia-of-st-petersburg",
  },
  htc: {
    name: "Holy Trinity Church, Lives of the Saints, St. Xenia of Petersburg, January 24",
    publicDomain: false,
    at: "https://www.holytrinityorthodox.com/iconoftheday/los/January/24-10.htm",
  },
  mileant: {
    name: "Bishop Alexander (Mileant), Blessed Xenia of St. Petersburg (Holy Protection Russian Orthodox Church, Los Angeles, 2000)",
    publicDomain: false,
    at: "https://fatheralexander.org/booklets/english/saints/xenia_petersburg.htm (the same English: https://orthochristian.com/44559.html)",
  },
  acrod: {
    name: "The American Carpatho-Russian Orthodox Diocese, St. Xenia of St. Petersburg, Russia",
    publicDomain: false,
    at: "https://www.acrod.org/orthodox-christianity/articles/saints/st-xenia-petersburg",
  },
  mayer: {
    name: "Olga Mayer, The Mind Can't Explain Foolishness for Christ (OrthoChristian.com)",
    publicDomain: false,
    at: "https://orthochristian.com/150722.html",
  },
  // The history her foretellings stand in: the Empress Elizabeth's death on
  // January 5, 1762 (the new calendar), and Ivan VI's life and death.
  eb1911: {
    name: "Encyclopaedia Britannica, 11th edition (1911), Elizabeth Petrovna and Ivan VI",
    publicDomain: true,
    at: "https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Elizabeth_Petrovna and https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Ivan",
  },
  // January's saints whose pages told no life (N52, January 2, 2027): what each was read from.
  malachi: {
    name: "The Book of Malachi, in Brenton's Septuagint (1851)",
    publicDomain: true,
    at: "https://purifyapp.net/bible/malachi/1",
  },
  gospels: {
    name: "The Gospels of St. Matthew (11:10) and St. Mark (1:2), King James Version",
    publicDomain: true,
    at: "https://purifyapp.net/bible/mark/1",
  },
  choziba: {
    name: "Antony of Choziba, his disciple, The Life of St. George of Choziba (Analecta Bollandiana VII, 1888), in Greek",
    publicDomain: true,
    at: "https://archive.org/details/AnalectaBollandiana1887_424/page/n104",
  },
  polyeuctus: {
    name: "The Acts of St. Polyeuctus, translated from the Armenian by F. C. Conybeare (1896)",
    publicDomain: true,
    at: "https://archive.org/details/thearmenianapolo00conyuoft",
  },
  butler0111: {
    name: "Alban Butler, The Lives of the Saints I (1812), January 11",
    publicDomain: true,
    at: "https://purifyapp.net/saints/theodosius-the-cenobiarch/life-of-theodosius",
  },
  oca0103: {
    name: "The Orthodox Church in America, Lives of the Saints, January 3",
    publicDomain: false,
    at: "https://www.oca.org/saints/all-lives/2027/01/03",
  },
  kings: {
    name: "The First Book of Kings, which the Orthodox Bible calls the Third, chapter 22, in Brenton's Septuagint (1851)",
    publicDomain: true,
    at: "https://purifyapp.net/bible/1-kings/22",
  },
  oca0105: {
    name: "The Orthodox Church in America, Lives of the Saints, January 5",
    publicDomain: false,
    at: "https://www.oca.org/saints/all-lives/2027/01/05",
  },
  oca0814: {
    name: "The Orthodox Church in America, Lives of the Saints, August 14",
    publicDomain: false,
    at: "https://www.oca.org/saints/all-lives/2027/08/14",
  },
  oca0108: {
    name: "The Orthodox Church in America, Lives of the Saints, January 8",
    publicDomain: false,
    at: "https://www.oca.org/saints/all-lives/2027/01/08",
  },
  oca0109: {
    name: "The Orthodox Church in America, Lives of the Saints, January 9",
    publicDomain: false,
    at: "https://www.oca.org/saints/all-lives/2027/01/09",
  },
  oca0111: {
    name: "The Orthodox Church in America, Lives of the Saints, January 11",
    publicDomain: false,
    at: "https://www.oca.org/saints/all-lives/2027/01/11",
  },
  oca0112: {
    name: "The Orthodox Church in America, Lives of the Saints, January 12",
    publicDomain: false,
    at: "https://www.oca.org/saints/all-lives/2027/01/12",
  },
  oca0113: {
    name: "The Orthodox Church in America, Lives of the Saints, January 13",
    publicDomain: false,
    at: "https://www.oca.org/saints/all-lives/2027/01/13",
  },
  // Greek and Latin, columns 553 to 566, read on the printed leaves, 276 to 282 in this scan. Another (pg-114) lacks columns 559 and 560.
  metaphrast0113: {
    name: "The Martyrdom of Sts. Hermylus and Stratonicus, in the collection of St. Symeon the Metaphrast (Migne, Patrologia Graeca 114), in Greek",
    publicDomain: true,
    at: "https://archive.org/details/bim_early-english-books-1641-1700_patrologiae-cursus-completus-_1864_114",
  },
  oca0104: {
    name: "The Orthodox Church in America, Lives of the Saints, January 4",
    publicDomain: false,
    at: "https://www.oca.org/saints/all-lives/2027/01/04",
  },
  oca0816: {
    name: "The Orthodox Church in America, Lives of the Saints, August 16",
    publicDomain: false,
    at: "https://www.oca.org/saints/all-lives/2027/08/16",
  },
  oca0821: {
    name: "The Orthodox Church in America, Lives of the Saints, August 21",
    publicDomain: false,
    at: "https://www.oca.org/saints/all-lives/2027/08/21",
  },
  actsOfThaddaeus: {
    name: "The Acts of the Holy Apostle Thaddaeus, translated by Alexander Walker (Ante-Nicene Fathers, Volume 8, 1886)",
    publicDomain: true,
    at: "https://www.ccel.org/ccel/schaff/anf08.vii.xxxvi.html",
  },
  // Addai is his name there. The king's messenger does paint the portrait in it, "with choice paints" (page 5), and there is no cloth.
  addai: {
    name: "The Doctrine of Addai, the Apostle, translated from the Syriac by George Phillips (1876)",
    publicDomain: true,
    at: "https://archive.org/details/doctrineofaddaia00phil",
  },
  oca0118: {
    name: "The Orthodox Church in America, Lives of the Saints, January 18",
    publicDomain: false,
    at: "https://www.oca.org/saints/all-lives/2027/01/18",
  },
  oca0502: {
    name: "The Orthodox Church in America, Lives of the Saints, May 2",
    publicDomain: false,
    at: "https://www.oca.org/saints/all-lives/2027/05/02",
  },
  // His years in exile: the table in the Chronicon Acephalum's notes, and the Prolegomena, sections 5 to 10.
  robertson: {
    name: "Archibald Robertson, Prolegomena and introductions to St. Athanasius: Select Works and Letters (Nicene and Post-Nicene Fathers, Series 2, Volume 4, 1892)",
    publicDomain: true,
    at: "https://www.ccel.org/ccel/schaff/npnf204.html",
  },
  socrates: {
    name: "Socrates, Church History, translated by A. C. Zenos (Nicene and Post-Nicene Fathers, Series 2, Volume 2, 1890)",
    publicDomain: true,
    at: "https://www.ccel.org/ccel/schaff/npnf202.html",
  },
  theodoret: {
    name: "Theodoret, Church History, translated by Blomfield Jackson (Nicene and Post-Nicene Fathers, Series 2, Volume 3, 1892)",
    publicDomain: true,
    at: "https://www.ccel.org/ccel/schaff/npnf203.html",
  },
  // "For man had not been deified if joined to a creature, or unless the Son were very God."
  discourses: {
    name: "St. Athanasius, Four Discourses Against the Arians II, chapter 70",
    publicDomain: true,
    at: "https://purifyapp.net/saints/athanasius-the-great/four-discourses-against-the-arians",
  },
  lifeOfAntony: {
    name: "St. Athanasius, Life of Antony, chapter 69",
    publicDomain: true,
    at: "https://purifyapp.net/saints/athanasius-the-great/life-of-antony",
  },
  // "The renewal of creation has been the work of the self-same Word that made it at the beginning" (1); "life may be engendered in it also" (44).
  onTheIncarnation: {
    name: "St. Athanasius, On the Incarnation, chapters 1 and 44",
    publicDomain: true,
    at: "https://purifyapp.net/saints/athanasius-the-great/on-the-incarnation",
  },
  // "Athanasius contra mundum", and the page of Hooker it comes from: Lecture VII, page 279.
  stanley: {
    name: "A. P. Stanley, Lectures on the History of the Eastern Church (1861), Lecture VII",
    publicDomain: true,
    at: "https://archive.org/details/lecturesonhistor00stan_1",
  },
  confessions: {
    name: "St. Augustine, Confessions, Book VIII",
    publicDomain: true,
    at: "https://purifyapp.net/saints/augustine-of-hippo/confessions",
  },
  oca0119: {
    name: "The Orthodox Church in America, Lives of the Saints, January 19",
    publicDomain: false,
    at: "https://www.oca.org/saints/all-lives/2027/01/19",
  },
  palladius17: {
    name: "Palladius, The Lausiac History, chapter 17, translated by W. K. Lowther Clarke (1918)",
    publicDomain: true,
    at: "https://archive.org/details/lausiachistoryof00palluoft",
  },
  // Macarius of Egypt, 1: how he was slandered (columns 257 to 260); 19: how to pray (columns 269 and 270).
  migne65: {
    name: "The Sayings of the Fathers (Migne, Patrologia Graeca 65), in Greek",
    publicDomain: true,
    at: "https://archive.org/details/bim_early-english-books-1641-1700_patrologiae-cursus-completus-_1858_65",
  },
  paradise: {
    name: "The Paradise of the Holy Fathers, Volume 2, translated from the Syriac by E. A. Wallis Budge (1907)",
    publicDomain: true,
    at: "https://archive.org/details/paradiseorgarden02anan",
  },
  oca0121: {
    name: "The Orthodox Church in America, Lives of the Saints, January 21",
    publicDomain: false,
    at: "https://www.oca.org/saints/all-lives/2027/01/21",
  },
  // Columns 67 to 110, by its chapters: 2 to 6 his youth, the palace and the monastery; 18 the ship.
  maximuslife: {
    name: "The Life of St. Maximus the Confessor, by a writer who is not named (Migne, Patrologia Graeca 90, columns 67 to 110), in Greek",
    publicDomain: true,
    at: "https://archive.org/details/bim_early-english-books-1641-1700_patrologiae-cursus-completus-_1860_90",
  },
  // His two hearings, columns 109 to 130: 1 the false charge, 6 the evening question, 8 the peace, 13 his age.
  maximustrial: {
    name: "The record of the trial of St. Maximus (Migne, Patrologia Graeca 90, columns 109 to 130), in Greek",
    publicDomain: true,
    at: "https://archive.org/details/bim_early-english-books-1641-1700_patrologiae-cursus-completus-_1860_90",
  },
  // Columns 135 to 172: 2 and 16 to 18 the bishop, 25 to 29 the offer, 33 the sentence.
  maximusexile: {
    name: "The record of the talks of St. Maximus in exile, with the sentence of 662 (Migne, Patrologia Graeca 90, columns 135 to 172), in Greek",
    publicDomain: true,
    at: "https://archive.org/details/bim_early-english-books-1641-1700_patrologiae-cursus-completus-_1860_90",
  },
  // Columns 171 to 178: 2 the bed of twigs, 4 the day foretold, 5 the lights.
  anastasiusletter: {
    name: "Anastasius, who was exiled with St. Maximus, Letter to Theodosius of Gangra (Migne, Patrologia Graeca 90, columns 171 to 178), in Latin",
    publicDomain: true,
    at: "https://archive.org/details/bim_early-english-books-1641-1700_patrologiae-cursus-completus-_1860_90",
  },
  // Column 287 who was present, 325 Adam’s will.
  maximuspyrrhus: {
    name: "St. Maximus the Confessor, The Dispute with Pyrrhus (Migne, Patrologia Graeca 91, columns 287 to 354), in Greek",
    publicDomain: true,
    at: "https://archive.org/details/bim_early-english-books-1641-1700_1860_91",
  },
  // The prayer before the Cross, column 65.
  maximuscup: {
    name: "St. Maximus the Confessor, On the words “Father, if it be possible, let the cup pass from me” (Migne, Patrologia Graeca 91, columns 65 to 70), in Greek",
    publicDomain: true,
    at: "https://archive.org/details/bim_early-english-books-1641-1700_1860_91",
  },
  matthew26: {
    name: "The Gospel of St. Matthew (26:39), King James Version",
    publicDomain: true,
    at: "https://purifyapp.net/bible/matthew/26",
  },
  definition681: {
    name: "The Definition of the Sixth Ecumenical Council, translated by Henry R. Percival (1900)",
    publicDomain: true,
    at: "https://purifyapp.net/councils/third-constantinople/the-definition-of-faith",
  },
  // His Life by Cyril of Scythopolis, as St. Symeon worked it over: columns 595 to 734, by its chapters.
  metaphrast0120: {
    name: "The Life of St. Euthymius, in the collection of St. Symeon the Metaphrast (Migne, Patrologia Graeca 114), in Greek",
    publicDomain: true,
    at: "https://archive.org/details/bim_early-english-books-1641-1700_patrologiae-cursus-completus-_1864_114",
  },
  oca0120: {
    name: "The Orthodox Church in America, Lives of the Saints, January 20",
    publicDomain: false,
    at: "https://www.oca.org/saints/all-lives/2027/01/20",
  },
  // His Church History I.13, and McGiffert's note there on the letters.
  eusebius: {
    name: "Eusebius, Church History I, chapter 13, translated, with notes, by A. C. McGiffert (Nicene and Post-Nicene Fathers, Series 2, Volume 1, 1890)",
    publicDomain: true,
    at: "https://www.ccel.org/ccel/schaff/npnf201.iii.vi.xiii.html",
  },
  // Its eighth entry: the flood of November 201, which destroyed "the temple of the church of the Christians".
  chronicleOfEdessa: {
    name: "The Chronicle of Edessa, translated from the Syriac (The Journal of Sacred Literature, 1864)",
    publicDomain: true,
    at: "https://www.tertullian.org/fathers/chronicle_of_edessa.htm",
  },
  oca0122: {
    name: "The Orthodox Church in America, Lives of the Saints, January 22",
    publicDomain: false,
    at: "https://www.oca.org/saints/all-lives/2027/01/22",
  },
  // Acts 16:1-3, 17:14-15, 18:5, 19:22 and 20:4; 1 Corinthians 4:17 and 16:10-11; Philippians 2:19-22; 1 Thessalonians 3:1-6; Hebrews 13:23; and the heads of six letters.
  timothyscripture: {
    name: "Every verse of Scripture that names St. Timothy, King James Version",
    publicDomain: true,
    at: "https://purifyapp.net/saints/apostle-timothy/timothy-in-scripture",
  },
  // 1:4-5 the tears and the two women; 1:16-17 the chain, in Rome; 3:15 the Scriptures from a child; 4:6-13 and 4:21 the farewell.
  timothysecond: {
    name: "The Second Letter of St. Paul to Timothy, King James Version",
    publicDomain: true,
    at: "https://purifyapp.net/bible/2-timothy/4",
  },
  // The lame man, the gods, the stones; the goddess of Ephesus.
  actspaul: {
    name: "The Acts of the Apostles (14:8-20 and 19:35), King James Version",
    publicDomain: true,
    at: "https://purifyapp.net/bible/acts/14",
  },
  // 1:3 Ephesus; 3:1-7 a bishop; 4:12 his youth; 5:3-16 the widows; 5:23 the wine.
  timothyfirst: {
    name: "The First Letter of St. Paul to Timothy, King James Version",
    publicDomain: true,
    at: "https://purifyapp.net/bible/1-timothy/4",
  },
  // Its section 6: “so it is recorded, was the first to receive the episcopate of the parish in Ephesus”.
  eusebius3: {
    name: "Eusebius, Church History III.4, translated by Arthur Cushman McGiffert (1890)",
    publicDomain: true,
    at: "https://purifyapp.net/saints/apostle-timothy/timothy-in-scripture",
  },
  // Its numbers 4 to 6 and 8: St. John, the feast, his words, the hill, the day, and the emperor Nerva.
  timothyacts: {
    name: "The Acts of St. Timothy, under the name of Polycrates, bishop of Ephesus (Migne, Patrologia Graeca 5, columns 1363 to 1366), in Latin",
    publicDomain: true,
    at: "https://archive.org/details/patrologiae_cursus_completus_gr_vol_005_ignatius_et_al",
  },
  // Columns 761 to 774, by its numbers: 6 St. John, 9 and 10 the feast and his death, 11 the relics.
  metaphrast0122: {
    name: "The Life of St. Timothy, in the collection of St. Symeon the Metaphrast (Migne, Patrologia Graeca 114), in Greek",
    publicDomain: true,
    at: "https://archive.org/details/bim_early-english-books-1641-1700_patrologiae-cursus-completus-_1864_114",
  },
  // January 5, page 85: Joram, Ahab’s son, has him thrown from the cliff.
  menologion: {
    name: "The Menologion of the Emperor Basil II, about the year 1000 (Urbino, 1727), January 5, in Greek",
    publicDomain: true,
    at: "https://archive.org/details/bub_gb_nOmkHy194oUC/page/n96/mode/1up",
  },
  oca0123: {
    name: "The Orthodox Church in America, Lives of the Saints, January 23",
    publicDomain: false,
    at: "https://www.oca.org/saints/all-lives/2027/01/23",
  },
  // Columns 815 to 894, by its numbers: 2 to 8 his parents, 9 to 13 Sophia, the famine and his office, 14 to 18 the governor, 32 and 33 the prison at Rome, 38 and 39 the ship, 60 the children, 68 and 91 the twenty-eight years, 84 Agathangelus, 86 to 90 the end.
  metaphrast0123: {
    name: "The Life of St. Clement of Ancyra, in the collection of St. Symeon the Metaphrast (Migne, Patrologia Graeca 114), in Greek",
    publicDomain: true,
    at: "https://archive.org/details/bim_early-english-books-1641-1700_patrologiae-cursus-completus-_1864_114",
  },
  // Columns 811 to 814, by its numbers: 2 and 3 the years, 4 Agathangelus, 7 where the Life comes from and what Baronius thought of it.
  bollandists0123: {
    name: "The Bollandists’ preface to the Life of St. Clement of Ancyra (Migne, Patrologia Graeca 114), in Latin",
    publicDomain: true,
    at: "https://archive.org/details/bim_early-english-books-1641-1700_patrologiae-cursus-completus-_1864_114",
  },
  // The doubt about his Acts, and his two churches in Constantinople.
  butler0123: {
    name: "Alban Butler, The Lives of the Saints I (1812), January 23",
    publicDomain: true,
    at: "https://purifyapp.net/saints/clement-of-ancyra/martyrdom-of-clement-of-ancyra",
  },
  oca0124: {
    name: "The Orthodox Church in America, Lives of the Saints, January 24",
    publicDomain: false,
    at: "https://www.oca.org/saints/all-lives/2027/01/24",
  },
  // Pages 212 to 216, by its numbers: 1 the writer’s own times, 2 to 5 the match and the flight, 6 and 7 Alexandria and Cos, 8 Paul, 9 to 11 Mylasa, 12 to 15 her last day, 16 to 19 the crown of stars and the burial, 20 the two companions. The preface (5) puts her in the fifth century.
  bollandists0124: {
    name: "The older Life of St. Xenia, by an unnamed writer, with the Bollandists’ preface (Acta Sanctorum, January III), in Latin",
    publicDomain: true,
    at: "https://archive.org/details/actasanctorumquo0003unse",
  },
  // Columns 981 to 1000, by its numbers: 1 to 3 her family and the flight, 4 Cos, her name, and her thought of her parents, 8 to 10 the deaconess, her fasting and her gentleness, 11 and 12 her last words and her prayer, 17 the secret, and her name from baptism.
  metaphrast0124: {
    name: "The Life of St. Xenia, in the collection of St. Symeon the Metaphrast (Migne, Patrologia Graeca 114), in Greek",
    publicDomain: true,
    at: "https://archive.org/details/bim_early-english-books-1641-1700_patrologiae-cursus-completus-_1864_114",
  },
  // Page 407: the verses of her day, and her two companions with her.
  nikodemos0124: {
    name: "St. Nikodemos of the Holy Mountain, Synaxarist I, January 24, in Greek",
    publicDomain: true,
    at: "https://archive.org/details/synaxariststndde01nikouoft",
  },
  oca0126: {
    name: "The Orthodox Church in America, Lives of the Saints, January 26",
    publicDomain: false,
    at: "https://www.oca.org/saints/all-lives/2027/01/26",
  },
  // Columns 1013 to 1044, by its numbers: 7 to 9 the storm, 16 to 19 the news and the night, 20 to 28 how they met, 29 to 31 what the parents did.
  metaphrast0126: {
    name: "The Life of Sts. Xenophon and Mary, in the collection of St. Symeon the Metaphrast (Migne, Patrologia Graeca 114), in Greek and Latin",
    publicDomain: true,
    at: "https://archive.org/details/bim_early-english-books-1641-1700_patrologiae-cursus-completus-_1864_114",
  },
  passionOfVincent: {
    name: "The Passion of St. Vincent the Deacon (in Latin), in Ruinart, Acts of the Martyrs (1859), pages 400 to 406",
    publicDomain: true,
    at: "https://archive.org/details/actamartyrumpthe00ruin/page/n419",
  },
  prudentiusVincent: {
    name: "Prudentius, The Crowns of the Martyrs, Hymn V (in Latin), edited by Albert Dressel (1860), pages 350 to 371",
    publicDomain: true,
    at: "https://archive.org/details/aureliiprudenti01prudgoog/page/n428",
  },
  elvira: {
    name: "C. J. Hefele, A History of the Christian Councils, to A.D. 325, translated by William R. Clark, second edition (1872), page 132",
    publicDomain: true,
    at: "https://archive.org/details/historyofcouncil00hefeuoft/page/n149",
  },
  oca1111: {
    name: "The Orthodox Church in America, Lives of the Saints, November 11",
    publicDomain: false,
    at: "https://www.oca.org/saints/all-lives/2027/11/11",
  },
  augustine276: {
    name: "St. Augustine, Sermon 276, on the feast of the Martyr Vincent (in Latin)",
    publicDomain: true,
    at: "https://www.augustinus.it/latino/discorsi/discorso_389_testo.htm",
  },
  greece0122: {
    name: "The Church of Greece (Apostoliki Diakonia), The Lives of the Saints, January 22 (in Greek)",
    publicDomain: false,
    at: "https://apostoliki-diakonia.gr/eortologio/january/22-january/",
  },
  actsOfFructuosus: {
    name: "Acts of SS. Fructuosus and his Deacons, in Some Authentic Acts of the Early Martyrs, translated by E. C. E. Owen (1927), pages 100 to 104",
    publicDomain: true,
    at: "https://archive.org/details/owen-1927-authentic-acts-of-the-early-martyrs/page/n101",
  },
  fructuosusBaringGould: {
    name: "S. Baring-Gould, The Lives of the Saints, volume 1 (1914), pages 312 to 315",
    publicDomain: true,
    at: "https://archive.org/details/livesofsaintswit01bariuoft/page/n391",
  },
  augustine273: {
    name: "St. Augustine, Sermon 273, on the feast of the Martyrs Fructuosus, Augurius and Eulogius (in Latin)",
    publicDomain: true,
    at: "https://www.augustinus.it/latino/discorsi/discorso_386_testo.htm",
  },
  gregoryDialogues3: {
    name: "St. Gregory the Great, Dialogues, Book III, chapter 31, translated by P. W. (1608), edited by Edmund G. Gardner (1911), pages 155 to 157",
    publicDomain: true,
    at: "https://archive.org/details/dialoguesofsaint00greg/page/n220",
  },
  gregoryOfTours5: {
    name: "Gregory of Tours, History of the Franks, Book V, chapter 38 (in Latin)",
    publicDomain: true,
    at: "https://www.thelatinlibrary.com/gregorytours/gregorytours5.shtml",
  },
  johnOfBiclaro: {
    name: "John of Biclaro, Chronicle (in Latin), in Enrique Flórez, España Sagrada, volume 6, pages 381 to 387",
    publicDomain: true,
    at: "https://archive.org/details/espaasagradath06fluoft/page/n449",
  },
  isidoreGoths: {
    name: "St. Isidore of Seville, History of the Goths, chapter 49 (in Latin), Migne, Patrologia Latina 83, column 1071",
    publicDomain: true,
    at: "https://archive.org/details/patrologiae83unknuoft/page/n541",
  },
  oca1101: {
    name: "The Orthodox Church in America, Lives of the Saints, November 1",
    publicDomain: false,
    at: "https://www.oca.org/saints/all-lives/2027/11/01",
  },
  isidoreFamousMen: {
    name: "St. Isidore of Seville, On Famous Men, chapter 41 (in Latin), Migne, Patrologia Latina 83, columns 1103 and 1104",
    publicDomain: true,
    at: "https://archive.org/details/patrologiae83unknuoft/page/n557",
  },
  moralsEpistle: {
    name: "St. Gregory the Great, The Epistle to Leander, in Morals on the Book of Job, volume 1, A Library of Fathers 18 (1844), pages 1 to 11",
    publicDomain: true,
    at: "https://archive.org/details/moralsonbookofjo18greg/page/n18",
  },
  gregoryLetter1043: {
    name: "St. Gregory the Great, Letters, Book I, letter 43, translated by James Barmby, Nicene and Post-Nicene Fathers, second series, volume 12 (1895)",
    publicDomain: true,
    at: "https://www.newadvent.org/fathers/360201043.htm",
  },
  gregoryLetter5049: {
    name: "St. Gregory the Great, Letters, Book V, letter 49, translated by James Barmby, Nicene and Post-Nicene Fathers, second series, volume 12 (1895)",
    publicDomain: true,
    at: "https://www.newadvent.org/fathers/360205049.htm",
  },
  gregoryLetter9121: {
    name: "St. Gregory the Great, Letters, Book IX, letter 121, translated by James Barmby, Nicene and Post-Nicene Fathers, second series, volume 13 (1898)",
    publicDomain: true,
    at: "https://www.newadvent.org/fathers/360209121.htm",
  },
  oca0227: {
    name: "The Orthodox Church in America, Lives of the Saints, February 27",
    publicDomain: false,
    at: "https://www.oca.org/saints/all-lives/2027/02/27",
  },
  greece0227: {
    name: "The Church of Greece (Apostoliki Diakonia), The Lives of the Saints, February 27 (in Greek)",
    publicDomain: false,
    at: "https://apostoliki-diakonia.gr/eortologio/february/27-february/",
  },
  spainSaints: {
    name: "The Orthodox bishops of Spain and Portugal, The Saints of Spain and Portugal (in Spanish)",
    publicDomain: false,
    at: "https://orthodoxspain.com/es/santos-hispanicos",
  },
  eulaliaActs: {
    name: "The Acts of St. Eulalia of Barcelona, from a manuscript of Silos (in Latin), in Enrique Flórez, España Sagrada, volume 29, pages 371 to 375",
    publicDomain: true,
    at: "https://archive.org/details/espaasagradate29madr/page/n394",
  },
  oca0822: {
    name: "The Orthodox Church in America, Lives of the Saints, August 22",
    publicDomain: false,
    at: "https://www.oca.org/saints/all-lives/2027/08/22",
  },
  florez29: {
    name: "Enrique Flórez, España Sagrada, volume 29 (in Spanish), pages 138, 187 and 287",
    publicDomain: true,
    at: "https://archive.org/details/espaasagradate29madr/page/n157",
  },
  eulaliaBaringGould: {
    name: "S. Baring-Gould, The Lives of the Saints, volume 2 (1914), pages 276 to 278",
    publicDomain: true,
    at: "https://archive.org/details/livesofsaintswit02bariuoft/page/n317",
  },
  spainSaintsRu: {
    name: "The Synaxis of the Saints of Spain and Portugal, with notes (in Russian)",
    publicDomain: false,
    at: "https://orthodoxspain.com/sobor-svyatyix,-v-zemle-ispanskoj-i-portugalskoj-prosiyavshix",
  },
  jeromeFamousMen: {
    name: "St. Jerome, On Famous Men, the preface and chapters 106 and 132, translated by Ernest Cushing Richardson, Nicene and Post-Nicene Fathers, second series, volume 3 (1892)",
    publicDomain: true,
    at: "https://www.newadvent.org/fathers/2708.htm",
  },
  pacianWorks: {
    name: "The Extant Works of St. Pacian, translated by C. H. Collyns, A Library of Fathers 17 (1844), pages 317 to 384",
    publicDomain: true,
    at: "https://archive.org/details/epistlesofscypri00cypruoft/page/n354",
  },
  greece0309: {
    name: "The Church of Greece (Apostoliki Diakonia), The Lives of the Saints, March 9 (in Greek)",
    publicDomain: false,
    at: "https://apostoliki-diakonia.gr/eortologio/march/9-march/",
  },
  alvarLife: {
    name: "Alvar of Córdoba, The Life of St. Eulogius (in Latin), Migne, Patrologia Latina 115, columns 705 to 720",
    publicDomain: true,
    at: "https://archive.org/details/patrologiaecur115mign/page/n356",
  },
  butler0311: {
    name: "Alban Butler, The Lives of the Saints, March (1842), pages 140 to 143",
    publicDomain: true,
    at: "https://archive.org/details/livesoffathersma03butl/page/n143",
  },
  haines: {
    name: "C. R. Haines, Christianity and Islam in Spain (1889), pages 34 and 40 to 54",
    publicDomain: true,
    at: "https://archive.org/details/christianityandi00hainuoft/page/n63",
  },
  eulogiusBaringGould: {
    name: "S. Baring-Gould, The Lives of the Saints, volume 3 (1914), pages 218 to 220",
    publicDomain: true,
    at: "https://archive.org/details/livesofsaintswit03bariuoft/page/n257",
  },
  greece0311: {
    name: "The Church of Greece (Apostoliki Diakonia), The Lives of the Saints, March 11 (in Greek)",
    publicDomain: false,
    at: "https://apostoliki-diakonia.gr/eortologio/march/11-march/",
  },
} as const satisfies Record<string, LifeSourceBook>;

export type LifeSourceKey = keyof typeof LIFE_SOURCE_BOOKS;

/** For each saint whose life is listed: the sources of each English paragraph, in order. */
export const LIFE_SOURCES: Readonly<Record<string, readonly (readonly LifeSourceKey[])[]>> = {
  "xenia-of-petersburg": [
    // Her time, her father's name, the years of her birth, her husband.
    ["opatovich", "bulgakovsky", "rbs", "azbyka", "htc", "oca", "acrod"],
    // His sudden death, unprepared, and her grief.
    ["oca", "htc", "opatovich", "bulgakovsky"],
    // Her goods to the poor, her house to Paraskeva Antonova, her relatives' petition.
    ["azbyka", "oca", "mileant", "acrod"],
    // His clothes and his name; taken for mad.
    ["azbyka", "bulgakovsky", "opatovich", "htc", "oca"],
    // The eight years away, and St. Theodore of Sanaxar.
    ["htc", "oca"],
    // Homeless on the Petersburg Side, mocked, and her one anger.
    ["azbyka", "bulgakovsky", "opatovich", "htc", "oca"],
    // The red and the green, the frost, the tsar on horseback.
    ["bulgakovsky", "azbyka", "oca", "mileant"],
    // Her nights in the field.
    ["azbyka", "bulgakovsky", "htc", "oca"],
    // The bricks of the Smolensk church.
    ["bulgakovsky", "azbyka", "oca", "mileant", "acrod"],
    // Mothers, the sick, the traders and the cab drivers.
    ["bulgakovsky", "opatovich", "azbyka", "htc", "oca", "mileant"],
    // The blini, and the two calendars.
    ["bulgakovsky", "opatovich", "sambikin", "mileant", "acrod", "eb1911"],
    // Ivan VI, and "Blood, blood, blood!".
    ["bulgakovsky", "mileant", "acrod", "eb1911"],
    // Okhta, the nettle, and Paraskeva's son.
    ["bulgakovsky", "azbyka", "mileant"],
    // Her repose, her grave, and the words on its stone.
    ["bulgakovsky", "opatovich", "sambikin", "rbs", "oca", "htc", "azbyka", "acrod", "mileant"],
    // The earth of the grave, the chapels, the closed years and the notes.
    ["opatovich", "oca", "htc", "bulgakovsky", "azbyka", "mayer", "acrod"],
    // Her help after death.
    ["bulgakovsky", "mileant", "htc", "oca"],
    // Her glorification and her day.
    ["htc", "azbyka", "acrod"],
  ],
  // January (N52): the facts from the books named, the words ours.
  "prophet-malachi": [
    ["oca0103", "malachi"],
    ["malachi"],
    ["malachi"],
    ["malachi", "gospels", "oca0103"],
  ],
  "george-the-chozebite": [
    ["choziba", "oca0108"],
    ["choziba"],
    ["choziba"],
    ["choziba"],
    ["choziba"],
    ["choziba"],
    ["choziba", "oca0108"],
    ["oca0108", "choziba"],
  ],
  "domnica-of-constantinople": [
    ["oca0108"],
    ["oca0108"],
  ],
  "polyeuctus-of-melitene": [
    ["oca0109", "polyeuctus"],
    ["polyeuctus", "oca0109"],
    ["polyeuctus", "oca0109"],
    ["polyeuctus", "oca0109"],
    ["oca0109"],
  ],
  "theodosius-the-cenobiarch": [
    ["oca0111", "butler0111"],
    ["butler0111", "oca0111"],
    ["oca0111", "butler0111"],
    ["oca0111", "butler0111"],
    ["butler0111", "oca0111"],
    ["butler0111", "oca0111"],
  ],
  "tatiana-of-rome": [
    ["oca0112"],
    ["oca0112"],
    ["oca0112"],
    ["oca0112"],
  ],
  "hermylas-and-stratonicus": [
    ["oca0113"],
    ["oca0113"],
    ["metaphrast0113", "oca0113"],
    ["metaphrast0113", "oca0113"],
    ["oca0113"],
  ],
  "athanasius-the-great": [
    ["oca0502", "socrates"],
    ["robertson", "onTheIncarnation"],
    ["oca0118", "oca0502", "socrates", "discourses"],
    ["oca0502", "robertson"],
    ["robertson", "socrates", "theodoret"],
    ["robertson", "lifeOfAntony", "oca0502", "confessions"],
    ["stanley", "socrates", "robertson", "oca0118", "oca0502"],
  ],
  "macarius-the-great": [
    ["oca0119", "palladius17"],
    ["oca0119", "migne65"],
    ["paradise", "oca0119"],
    ["palladius17", "oca0119"],
    ["palladius17"],
    ["paradise", "oca0119"],
    ["socrates", "oca0119"],
    ["oca0119", "migne65", "palladius17"],
  ],
  "maximus-the-confessor": [
    ["oca0121", "maximuslife"],
    ["oca0121", "maximustrial", "maximuspyrrhus", "maximuscup", "matthew26"],
    ["oca0121", "maximuslife", "maximustrial"],
    ["maximusexile", "maximustrial", "oca0121"],
    ["oca0121", "maximusexile", "anastasiusletter"],
    ["oca0123", "definition681", "oca0121"],
  ],
  "euthymius-the-great": [
    ["metaphrast0120", "oca0120"],
    ["metaphrast0120", "oca0120"],
    ["metaphrast0120", "oca0120"],
    ["metaphrast0120", "oca0120"],
    ["oca0120", "metaphrast0120"],
    ["metaphrast0120", "oca0120"],
    ["metaphrast0120", "oca0120"],
    ["oca0120", "metaphrast0120"],
  ],
  "thaddeus-of-edessa": [
    ["oca0821", "addai", "eusebius", "actsOfThaddaeus"],
    ["eusebius"],
    ["eusebius"],
    ["oca0816", "actsOfThaddaeus"],
    ["eusebius", "chronicleOfEdessa", "oca0821", "oca0104"],
  ],
  "apostle-timothy": [
    ["oca0122", "timothyscripture", "timothysecond"],
    ["actspaul", "oca0122", "timothyscripture"],
    ["timothyscripture", "timothyfirst", "oca0122"],
    ["timothyfirst", "actspaul", "eusebius3", "oca0122"],
    ["timothysecond", "timothyscripture"],
    ["oca0122", "timothyacts", "metaphrast0122"],
    ["oca0122", "metaphrast0122", "timothyfirst"],
  ],
  "prophet-micaiah": [
    ["kings", "oca0105", "oca0814"],
    ["kings"],
    ["kings"],
    ["kings", "oca0105", "menologion"],
  ],
  "clement-of-ancyra": [
    ["metaphrast0123", "bollandists0123", "butler0123"],
    ["oca0123", "metaphrast0123"],
    ["oca0123", "metaphrast0123"],
    ["oca0123", "metaphrast0123"],
    ["oca0123", "metaphrast0123", "bollandists0123"],
    ["metaphrast0123", "oca0123"],
    ["bollandists0123", "butler0123", "oca0123"],
  ],
  "xenia-of-rome": [
    ["bollandists0124", "metaphrast0124", "oca0124"],
    ["bollandists0124", "metaphrast0124", "oca0124"],
    ["bollandists0124", "metaphrast0124"],
    ["bollandists0124", "oca0124"],
    ["bollandists0124", "oca0124", "metaphrast0124"],
    ["bollandists0124", "metaphrast0124", "oca0124"],
    ["bollandists0124", "oca0124", "nikodemos0124"],
  ],
  "xenophon-and-mary": [
    ["oca0126", "metaphrast0126"],
    ["metaphrast0126"],
    ["oca0126", "metaphrast0126"],
    ["oca0126", "metaphrast0126"],
    ["oca0126", "metaphrast0126"],
    ["oca0126", "metaphrast0126"],
    ["oca0126", "metaphrast0126"],
  ],
  "vincent-of-zaragoza": [
    ["passionOfVincent", "elvira", "prudentiusVincent"],
    ["passionOfVincent", "prudentiusVincent", "oca1111"],
    ["passionOfVincent", "prudentiusVincent"],
    ["prudentiusVincent", "passionOfVincent"],
    ["passionOfVincent", "prudentiusVincent", "oca1111"],
    ["passionOfVincent", "prudentiusVincent", "oca1111", "augustine276", "greece0122"],
  ],
  "fructuosus-of-tarragona": [
    ["actsOfFructuosus", "augustine273"],
    ["actsOfFructuosus"],
    ["actsOfFructuosus", "oca0121"],
    ["actsOfFructuosus", "fructuosusBaringGould", "augustine273"],
    ["actsOfFructuosus"],
    ["actsOfFructuosus", "oca0121"],
  ],
  "hermenegild": [
    ["gregoryDialogues3", "gregoryOfTours5"],
    ["gregoryOfTours5", "gregoryDialogues3"],
    ["gregoryOfTours5", "johnOfBiclaro", "isidoreGoths"],
    ["gregoryDialogues3"],
    ["gregoryDialogues3"],
    ["johnOfBiclaro", "oca1101"],
  ],
  "eulalia-of-barcelona": [
    ["eulaliaActs"],
    ["eulaliaActs", "oca0822"],
    ["eulaliaActs"],
    ["eulaliaActs", "oca0822"],
    ["eulaliaActs", "oca0822"],
    ["florez29", "eulaliaBaringGould", "spainSaintsRu", "oca0822", "spainSaints"],
  ],
  "eulogius-of-cordoba": [
    ["alvarLife", "butler0311"],
    ["haines", "butler0311", "eulogiusBaringGould"],
    ["alvarLife", "haines", "butler0311", "eulogiusBaringGould"],
    ["alvarLife"],
    ["alvarLife"],
    ["alvarLife", "haines", "eulogiusBaringGould", "greece0311"],
  ],
  "leander-of-seville": [
    ["isidoreFamousMen", "oca0227"],
    ["gregoryDialogues3", "isidoreFamousMen"],
    ["moralsEpistle", "gregoryLetter1043"],
    ["gregoryDialogues3", "isidoreFamousMen", "moralsEpistle", "johnOfBiclaro"],
    ["gregoryLetter1043", "gregoryLetter5049", "gregoryLetter9121"],
    ["isidoreFamousMen", "oca0227", "greece0227", "spainSaints"],
  ],
  "pacian-of-barcelona": [
    ["jeromeFamousMen", "greece0309"],
    ["pacianWorks"],
    ["pacianWorks"],
    ["pacianWorks", "jeromeFamousMen"],
    ["pacianWorks"],
    ["jeromeFamousMen", "greece0309"],
  ],
};

/** The books a saint's life is read from, named in the order the life first leans on them: the line under it. Empty for a life not listed. */
export function lifeSourcesOf(slug: string): string[] {
  const rows = LIFE_SOURCES[slug];
  if (!rows) return [];
  return [...new Set(rows.flat())].map((k) => LIFE_SOURCE_BOOKS[k].name);
}
