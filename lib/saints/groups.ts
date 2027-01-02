// Thematic grouping of the saints corpus, layered on top of the data in
// `saints.ts` so the index screen can offer a "by kind" filter alongside the
// existing "by century" one. Kept in a separate module — keyed by slug — so the
// large SAINTS array stays untouched and the editorial assignments are easy to
// scan and amend in one place.
//
// A saint may belong to several groups (e.g. a Cappadocian is also a Church
// Father and a Hierarch). The Theotokos is pinned at the top of the index as
// the most perfect of the saints and is also tagged "women" so she appears when
// that filter is chosen.

export type SaintGroupId =
  | "apostles"
  | "equals-to-apostles"
  | "apostolic-fathers"
  | "cappadocians"
  | "church-fathers"
  | "hierarchs"
  | "desert-monastics"
  | "stylites"
  | "council-fathers"
  | "martyrs"
  | "wonderworkers"
  | "women"
  | "rulers"
  | "angels";

/**
 * `labelKey` is where the message catalogs hold the group's name, so the
 * screen that draws it can say it in the reader's language
 * (components/saints/SaintsBrowser.tsx). The English `label` beside it is the
 * fallback and what the tests read, and it has to stay the same, letter for
 * letter, as en.json under that key
 * (lib/i18n/__tests__/smallLabels.test.ts holds the two together). The blurbs
 * have no keys yet.
 */
export const SAINT_GROUPS: { id: SaintGroupId; label: string; labelKey: string; blurb: string }[] =
  [
    {
      id: "apostles",
      label: "Apostles",
      labelKey: "saints.group.apostles",
      blurb:
        "The Twelve, Paul, and Matthias, sent out by Christ Himself, and the Seventy He sent ahead of Him two by two.",
    },
    {
      id: "equals-to-apostles",
      label: "Equals to the Apostles",
      labelKey: "saints.group.equalsToApostles",
      blurb: "Those whose missionary labors rank with the Apostles' own.",
    },
    {
      id: "apostolic-fathers",
      label: "Apostolic Fathers",
      labelKey: "saints.group.apostolicFathers",
      blurb: "The first generation taught directly by the Apostles.",
    },
    {
      id: "cappadocians",
      label: "Cappadocian Fathers",
      labelKey: "saints.group.cappadocians",
      blurb: "Basil the Great and the two Gregories.",
    },
    {
      id: "church-fathers",
      label: "Church Fathers",
      labelKey: "saints.group.churchFathers",
      blurb: "The great teachers and theologians of the Church.",
    },
    {
      id: "hierarchs",
      label: "Hierarchs",
      labelKey: "saints.group.hierarchs",
      blurb: "Bishops, patriarchs, and popes who shepherded the Church.",
    },
    {
      id: "desert-monastics",
      label: "Desert & Monastics",
      labelKey: "saints.group.desertMonastics",
      blurb: "Ascetics, hermits, abbots, and elders of the monastic life.",
    },
    {
      id: "stylites",
      label: "Stylites",
      labelKey: "saints.group.stylites",
      blurb:
        "The pillar-saints, who kept their ascetic life on top of a pillar in full view of the world.",
    },
    {
      id: "council-fathers",
      label: "Fathers of the Councils",
      labelKey: "saints.group.councilFathers",
      blurb: "Those who convened, presided at, or defended the seven Councils.",
    },
    {
      id: "martyrs",
      label: "Martyrs",
      labelKey: "saints.group.martyrs",
      blurb: "Witnesses who sealed the Faith with their blood.",
    },
    {
      id: "wonderworkers",
      label: "Wonderworkers",
      labelKey: "saints.group.wonderworkers",
      blurb: "Saints renowned for miracles in life and after repose.",
    },
    {
      id: "women",
      label: "Holy Women",
      labelKey: "saints.group.women",
      blurb: "The Theotokos, myrrhbearers, martyrs, and ascetic mothers.",
    },
    {
      id: "rulers",
      label: "Holy Rulers",
      labelKey: "saints.group.rulers",
      blurb: "Emperors and empresses who served the Church.",
    },
    {
      id: "angels",
      label: "The Bodiless Hosts",
      labelKey: "saints.group.angels",
      blurb: "The holy angels and archangels.",
    },
  ];

export const SAINT_GROUP_LABELS: Record<SaintGroupId, string> =
  Object.fromEntries(SAINT_GROUPS.map((g) => [g.id, g.label])) as Record<
    SaintGroupId,
    string
  >;

// Per-saint group membership, keyed by the saint's `slug`. Edit here to retag.
export const SAINT_GROUP_MEMBERSHIP: Record<string, SaintGroupId[]> = {
  theotokos: ["women"],

  // Apostles (the Twelve, Paul, Matthias)
  "apostle-peter": ["apostles"],
  "apostle-andrew": ["apostles"],
  "apostle-john": ["apostles"],
  "apostle-james-zebedee": ["apostles", "martyrs"],
  "apostle-philip": ["apostles"],
  "apostle-bartholomew": ["apostles"],
  "apostle-matthew": ["apostles"],
  "apostle-thomas": ["apostles"],
  "apostle-james-alphaeus": ["apostles"],
  "apostle-jude": ["apostles"],
  "apostle-simon-zealot": ["apostles"],
  "apostle-matthias": ["apostles"],
  "apostle-paul": ["apostles"],
  // The Twelve together, whose page carries the Didache (2.0, 2026-12-04).
  "the-twelve-apostles": ["apostles"],

  // Equals-to-the-Apostles & enlighteners
  "mary-magdalene": ["equals-to-apostles", "women"],
  "constantine-the-great": ["equals-to-apostles", "rulers", "council-fathers"],
  "cyril-and-methodius": ["equals-to-apostles"],
  "nikon-metanoeite": ["equals-to-apostles"],

  // Apostolic Fathers & their disciples
  "ignatius-of-antioch": ["apostolic-fathers", "martyrs", "hierarchs"],
  "polycarp-of-smyrna": ["apostolic-fathers", "martyrs", "hierarchs"],
  "papias-of-hierapolis": ["apostolic-fathers", "hierarchs"],
  "prochorus-the-deacon": ["apostolic-fathers", "hierarchs"],
  "anianus-of-alexandria": ["apostolic-fathers", "hierarchs"],
  "irenaeus-of-lyons": ["apostolic-fathers", "church-fathers", "hierarchs"],

  // Cappadocian Fathers
  "basil-the-great": ["cappadocians", "church-fathers", "hierarchs"],
  "gregory-theologian": [
    "cappadocians",
    "church-fathers",
    "hierarchs",
    "council-fathers",
  ],
  "gregory-of-nyssa": [
    "cappadocians",
    "church-fathers",
    "hierarchs",
    "council-fathers",
  ],

  // Church Fathers / theologians & hierarchs
  "athanasius-the-great": ["church-fathers", "hierarchs", "council-fathers"],
  "john-chrysostom": ["church-fathers", "hierarchs"],
  "john-of-damascus": ["church-fathers", "desert-monastics"],
  "cyril-of-alexandria": ["church-fathers", "hierarchs", "council-fathers"],
  "augustine-of-hippo": ["church-fathers", "hierarchs"],
  "maximus-the-confessor": ["church-fathers", "desert-monastics"],
  "symeon-the-new-theologian": ["church-fathers", "desert-monastics"],
  "cyril-of-jerusalem": ["church-fathers", "hierarchs", "council-fathers"],
  "epiphanius-of-salamis": ["church-fathers", "hierarchs"],
  "gregory-palamas": ["church-fathers", "hierarchs"],
  "theophylact-of-ohrid": ["church-fathers", "hierarchs"],
  "ephraim-the-syrian": ["church-fathers", "desert-monastics"],
  "justin-martyr": ["church-fathers", "martyrs"],
  "isaac-the-syrian": ["church-fathers", "desert-monastics"],
  "mark-of-ephesus": ["church-fathers", "hierarchs"],
  "photius-the-great": ["church-fathers", "hierarchs"],

  // Desert & monastic saints
  "anthony-the-great": ["desert-monastics"],
  "arsenius-the-great": ["desert-monastics"],
  "mary-of-egypt": ["desert-monastics", "women"],
  "isidora-of-tabenna": ["desert-monastics", "women"],
  "pachomius-the-great": ["desert-monastics"],
  "ammon-of-nitria": ["desert-monastics"],
  "hilarion-the-great": ["desert-monastics", "wonderworkers"],
  "macarius-the-great": ["desert-monastics", "wonderworkers"],
  "paisios-the-athonite": ["desert-monastics"],
  "seraphim-of-sarov": ["desert-monastics", "wonderworkers"],
  "olympias-the-deaconess": ["women"],

  // Hierarchs of the Councils & later wonderworkers
  "nicholas-the-wonderworker": ["hierarchs", "wonderworkers", "council-fathers"],
  "spyridon-of-trimythous": ["hierarchs", "wonderworkers", "council-fathers"],
  "nektarios-of-aegina": ["hierarchs", "wonderworkers"],
  "alexander-of-alexandria": ["hierarchs", "council-fathers"],
  "hosius-of-cordova": ["hierarchs", "council-fathers"],
  "eustathius-of-antioch": ["hierarchs", "council-fathers"],
  "meletius-of-antioch": ["hierarchs", "council-fathers"],
  "nectarius-of-constantinople": ["hierarchs", "council-fathers"],
  "leo-the-great": ["church-fathers", "hierarchs", "council-fathers"],
  "celestine-of-rome": ["hierarchs", "council-fathers"],
  "memnon-of-ephesus": ["hierarchs", "council-fathers"],
  "juvenal-of-jerusalem": ["hierarchs", "council-fathers"],
  "anatolius-of-constantinople": ["hierarchs", "council-fathers"],
  "eutychius-of-constantinople": ["hierarchs", "council-fathers"],
  "agatho-of-rome": ["hierarchs", "wonderworkers", "council-fathers"],
  "sophronius-of-jerusalem": ["church-fathers", "hierarchs", "council-fathers"],
  "martin-the-confessor": ["hierarchs", "martyrs", "council-fathers"],
  "tarasius-of-constantinople": ["hierarchs", "council-fathers"],
  "adrian-of-rome": ["hierarchs", "council-fathers"],

  // Martyrs
  "marina-the-great-martyr": ["martyrs", "women"],
  "hermione-of-ephesus": ["martyrs", "women"],
  "florian-of-lorch": ["martyrs"],

  // Holy rulers
  "theodosius-the-great": ["rulers", "council-fathers"],
  "marcian-the-emperor": ["rulers", "council-fathers"],
  "pulcheria-the-empress": ["rulers", "women", "council-fathers"],
  "justinian-the-great": ["rulers", "council-fathers"],
  "irene-the-empress": ["rulers", "women", "council-fathers"],

  // The Bodiless Hosts
  "archangel-michael": ["angels"],

  // The August menologion (see docs/editorial/august-menologion.md)
  "cyprian-of-carthage": ["church-fathers", "hierarchs", "martyrs"],
  "lawrence-the-archdeacon": ["martyrs"],
  "sixtus-of-rome": ["hierarchs", "martyrs"],
  "maccabean-martyrs": ["martyrs", "women"],
  "pimen-the-great": ["desert-monastics"],
  "herman-of-alaska": ["desert-monastics", "wonderworkers"],
  "tikhon-of-zadonsk": ["hierarchs", "church-fathers"],
  "thaddeus-of-edessa": ["apostles"],
  "titus-of-crete": ["apostles", "hierarchs"],
  "euplus-of-catania": ["martyrs"],
  "seven-sleepers-of-ephesus": ["martyrs"],

  // August, batch 2
  "basil-the-blessed": ["wonderworkers"],
  "dalmatus-of-constantinople": ["desert-monastics", "council-fathers"],
  "anthony-the-roman": ["desert-monastics", "wonderworkers"],
  "eusignius-of-antioch": ["martyrs"],
  "dometius-the-persian": ["desert-monastics", "martyrs"],
  "or-of-the-thebaid": ["desert-monastics"],
  "aemilian-of-cyzicus": ["hierarchs"],
  "myron-of-crete": ["hierarchs", "wonderworkers"],
  "theodore-and-vasily-of-the-caves": ["desert-monastics", "martyrs"],
  "photius-and-anicetus": ["martyrs"],
  "diomedes-the-physician": ["martyrs", "wonderworkers"],
  "myron-of-cyzicus": ["martyrs"],
  "floros-and-lauros": ["martyrs"],
  "andrew-stratelates": ["martyrs"],
  "abraham-of-smolensk": ["desert-monastics", "wonderworkers"],
  "agathonicus-of-nicomedia": ["martyrs"],
  "lupus-of-thessaloniki": ["martyrs"],
  "peter-of-moscow": ["hierarchs", "wonderworkers"],
  "adrian-and-natalia": ["martyrs", "women"],
  "phanourios-the-newly-revealed": ["martyrs"],
  "job-of-pochaev": ["desert-monastics", "wonderworkers"],
  "alexander-of-svir": ["desert-monastics", "wonderworkers"],
  "patriarchs-alexander-john-paul": ["hierarchs", "council-fathers"],

  // The pillar-saints (see docs/editorial/stylites.md). Also desert-monastics,
  // because a reader filtering for the ascetic life should find them there too.
  "symeon-the-stylite": ["stylites", "desert-monastics", "wonderworkers"],
  "daniel-the-stylite": ["stylites", "desert-monastics"],
  "symeon-of-the-wonderful-mountain": ["stylites", "desert-monastics"],
  "alypius-the-stylite": ["stylites", "desert-monastics"],

  // November (1.9, docs/1.9-build/notes/november-saints.md): every line of
  // the calendar's November with a page.
  "cosmas-and-damian-of-asia": ["wonderworkers"],
  "theodota-mother-of-the-unmercenaries": ["women"],
  "acindynus-and-companions": ["martyrs"],
  "marcian-of-cyrrhus": ["desert-monastics"],
  "acepsimas-joseph-and-aithalas": ["martyrs", "hierarchs"],
  "joannicius-the-great": ["desert-monastics"],
  "nicander-and-hermas": ["martyrs", "hierarchs"],
  "galaction-and-episteme": ["martyrs", "women"],
  "patrobas-hermas-linus-gaius-and-philologus": ["apostles"],
  "paul-the-confessor": ["hierarchs"],
  "varlaam-of-khutyn": ["desert-monastics"],
  "martyrs-of-melitene": ["martyrs"],
  "lazarus-of-galesion": ["desert-monastics", "wonderworkers"],
  "onesiphorus-and-porphyrius": ["apostles", "martyrs"],
  "theodora-the-empress": ["women", "rulers"],
  "matrona-of-constantinople": ["women", "desert-monastics"],
  "erastus-olympas-rodion-sosipater-quartus-and-tertius": ["apostles"],
  "arsenius-of-cappadocia": ["wonderworkers"],
  "menas-of-egypt": ["martyrs", "wonderworkers"],
  "theodore-the-studite": ["desert-monastics"],
  "maximus-of-moscow": ["wonderworkers"],
  "john-the-merciful": ["hierarchs"],
  "nilus-of-sinai": ["desert-monastics"],
  "gurias-samonas-and-habib": ["martyrs"],
  "gregory-the-wonderworker": ["hierarchs", "wonderworkers", "church-fathers"],
  "nikon-of-radonezh": ["desert-monastics"],
  "plato-and-romanus": ["martyrs"],
  "zacchaeus-and-alphaeus": ["martyrs"],
  "barlaam-and-josaphat": ["desert-monastics"],
  "gregory-of-decapolis": ["desert-monastics"],
  "proclus-of-constantinople": ["hierarchs"],
  "philemon-and-apphia": ["apostles"],
  "michael-of-tver": ["rulers", "martyrs"],
  "amphilochius-of-iconium": ["hierarchs"],
  "alexander-nevsky": ["rulers"],
  "clement-of-rome": ["apostolic-fathers", "hierarchs", "martyrs"],
  "peter-of-alexandria": ["hierarchs", "martyrs"],
  "catherine-of-alexandria": ["martyrs", "women"],
  "mercurius-of-caesarea": ["martyrs"],
  "innocent-of-irkutsk": ["hierarchs", "wonderworkers"],
  "james-the-persian": ["martyrs"],
  "stephen-the-new": ["martyrs", "desert-monastics"],
  "irenarchus-and-the-seven-women": ["martyrs", "women"],
  "paramonus-and-the-370": ["martyrs"],
  "acacius-of-sinai": ["desert-monastics"],
  "frumentius-of-axum": ["equals-to-apostles", "hierarchs"],

  // December (1.9, docs/1.9-build/notes/december-saints.md), and two pages
  // that were here before it and had no group: St. Ambrose and St. Stephen.
  "ambrose-of-milan": ["church-fathers", "hierarchs"],
  "stephen-the-protomartyr": ["martyrs"],
  "savva-of-storozhevsk": ["desert-monastics"],
  "barbara-the-great-martyr": ["martyrs", "women"],
  "sabbas-the-sanctified": ["desert-monastics"],
  "nilus-of-stolobny": ["desert-monastics", "wonderworkers"],
  "patapius-of-egypt": ["desert-monastics"],
  "sosthenes-apollos-cephas-and-tychicus": ["apostles"],
  "menas-hermogenes-and-eugraphus": ["martyrs"],
  "joasaph-of-belgorod": ["hierarchs"],
  "luke-the-new-stylite": ["stylites", "desert-monastics"],
  "eustratius-and-companions": ["martyrs"],
  "lucia-of-syracuse": ["martyrs", "women"],
  "thyrsus-leucius-and-callinicus": ["martyrs"],
  "philemon-apollonius-and-arrianus": ["martyrs"],
  "eleutherius-of-illyria": ["martyrs", "hierarchs"],
  "stephen-of-surozh": ["hierarchs"],
  "theophano-the-empress": ["rulers", "women"],
  "sebastian-and-companions": ["martyrs"],
  "modestus-of-jerusalem": ["hierarchs"],
  "boniface-of-tarsus": ["martyrs"],
  "elias-of-murom": ["desert-monastics"],
  "john-of-kronstadt": ["wonderworkers"],
  "juliana-of-nicomedia": ["martyrs", "women"],
  "anastasia-the-pharmakolytria": ["martyrs", "women"],
  "chrysogonus": ["martyrs"],
  "ten-martyrs-of-crete": ["martyrs"],
  "niphon-of-cyprus": ["hierarchs"],
  "eugenia-of-rome": ["martyrs", "women"],
  "theodore-the-branded": ["desert-monastics"],
  "martyrs-of-nicomedia": ["martyrs"],
  "holy-innocents": ["martyrs"],
  "marcellus-of-the-unsleeping-ones": ["desert-monastics"],
  "anysia-of-thessaloniki": ["martyrs", "women"],
  "melania-the-younger": ["women", "desert-monastics"],

  // January (1.9). The prophets have no group, as December's; St George the
  // Chozebite has none either, since his page holds only the calendar's line.
  "sylvester-of-rome": ["hierarchs"],
  "gordius-of-caesarea": ["martyrs"],
  "domnica-of-constantinople": ["women"],
  "polyeuctus-of-melitene": ["martyrs"],
  "philip-of-moscow": ["hierarchs", "martyrs"],
  "dometian-of-melitene": ["hierarchs"],
  "theodosius-the-cenobiarch": ["desert-monastics"],
  "tatiana-of-rome": ["martyrs", "women"],
  "hermylas-and-stratonicus": ["martyrs"],
  "fathers-of-sinai-and-raithu": ["martyrs", "desert-monastics"],
  "paul-of-thebes": ["desert-monastics"],
  "john-the-hut-dweller": ["desert-monastics"],
  "euthymius-the-great": ["desert-monastics"],
  "apostle-timothy": ["apostles", "hierarchs", "martyrs"],
  "anastasius-the-persian": ["martyrs", "desert-monastics"],
  "clement-of-ancyra": ["hierarchs", "martyrs"],
  "xenia-of-rome": ["women"],
  "xenophon-and-mary": ["desert-monastics"],
  "cyrus-and-john": ["martyrs", "wonderworkers"],
  "apostle-stachys": ["apostles", "hierarchs"],
  "apostle-onesimus": ["apostles", "hierarchs"],
  "castinus-of-byzantium": ["hierarchs"],
  "metrophanes-of-constantinople": ["hierarchs"],
  "arsacius-of-constantinople": ["hierarchs"],
  "atticus-of-constantinople": ["hierarchs"],
  "sisinnius-of-constantinople": ["hierarchs"],
  "maximian-of-constantinople": ["hierarchs"],
  "flavian-of-constantinople": ["hierarchs"],
  "gennadius-of-constantinople": ["hierarchs"],
  "macedonius-ii-of-constantinople": ["hierarchs"],
  "john-ii-of-constantinople": ["hierarchs"],
  "epiphanius-of-constantinople": ["hierarchs"],
  "menas-of-constantinople": ["hierarchs"],
  "john-scholasticus-of-constantinople": ["hierarchs"],
  "cyriacus-of-constantinople": ["hierarchs"],
  "thomas-i-of-constantinople": ["hierarchs"],
  "thomas-ii-of-constantinople": ["hierarchs"],
  "constantine-i-of-constantinople": ["hierarchs"],
  "theodore-i-of-constantinople": ["hierarchs"],
  "patriarchs-john-and-george": ["hierarchs", "council-fathers"],
  "paul-iii-of-constantinople": ["hierarchs"],
  "callinicus-i-of-constantinople": ["hierarchs"],
  "cyrus-of-constantinople": ["hierarchs"],
  "germanus-of-constantinople": ["hierarchs"],
  "nicephorus-of-constantinople": ["hierarchs", "council-fathers"],
  "methodius-of-constantinople": ["hierarchs"],
  "ignatius-of-constantinople": ["hierarchs"],
  "stephen-i-of-constantinople": ["hierarchs"],
  "antony-kauleas-of-constantinople": ["hierarchs"],
  "nicholas-mystikos-of-constantinople": ["hierarchs"],
  "euthymius-of-constantinople": ["hierarchs"],
  "stephen-ii-of-constantinople": ["hierarchs"],
  "tryphon-of-constantinople": ["hierarchs"],
  "polyeuctus-of-constantinople": ["hierarchs"],
  "nicholas-chrysoberges-of-constantinople": ["hierarchs"],
  "sergius-ii-of-constantinople": ["hierarchs"],
  "eustathius-of-constantinople": ["hierarchs"],
  "constantine-leichoudes-of-constantinople": ["hierarchs"],
  "john-xiphilinos-of-constantinople": ["hierarchs"],
  "cosmas-i-of-constantinople": ["hierarchs"],
  "leo-styppes-of-constantinople": ["hierarchs"],
  "arsenius-autoreianos-of-constantinople": ["hierarchs"],
  "joseph-i-of-constantinople": ["hierarchs"],
  "athanasius-i-of-constantinople": ["hierarchs"],
  "callistus-i-of-constantinople": ["hierarchs"],
  "philotheus-kokkinos-of-constantinople": ["hierarchs"],
  "dionysius-i-of-constantinople": ["hierarchs"],
  "niphon-ii-of-constantinople": ["hierarchs"],
  // The saints readers asked for (2.1).
  "christopher-of-lycia": ["martyrs"],
  "ludmila-of-bohemia": ["rulers", "women", "martyrs"],
  "wenceslas-of-bohemia": ["rulers", "martyrs"],
  "ivan-of-bohemia": ["desert-monastics"],
  "dionysius-the-areopagite": ["apostolic-fathers", "hierarchs", "martyrs"],
  "symeon-of-thessalonica": ["hierarchs"],
  "athanasius-of-brest": ["martyrs", "desert-monastics"],
  "ignatius-brianchaninov": ["hierarchs", "desert-monastics"],
  "innocent-of-kherson": ["hierarchs"],
  "philaret-of-moscow": ["hierarchs"],
  "optina-elders": ["desert-monastics"],
  // Ten great saints (docs/plans/saints/README.md).
  "demetrius-of-thessalonica": ["martyrs", "wonderworkers"],
  "panteleimon-the-healer": ["martyrs", "wonderworkers"],
  "john-climacus": ["church-fathers", "desert-monastics"],
  "macrina-the-younger": ["women", "desert-monastics"],
  "joachim-and-anna": ["women"],
  "olga-of-kiev": ["equals-to-apostles", "rulers", "women"],
  "vladimir-of-kiev": ["equals-to-apostles", "rulers"],
  "andrew-of-crete": ["church-fathers", "hierarchs"],
  "charalampus-of-magnesia": ["martyrs", "wonderworkers"],
  "blaise-of-sebaste": ["hierarchs", "martyrs", "wonderworkers"],
  // Saints of Spain and Portugal (docs/plans/update-notes/saints/hispanic-saints.md).
  "vincent-of-zaragoza": ["martyrs"],
  "fructuosus-of-tarragona": ["hierarchs", "martyrs"],
  "hermenegild": ["martyrs"],
  "leander-of-seville": ["hierarchs"],
  "eulalia-of-barcelona": ["martyrs", "women"],
  "pacian-of-barcelona": ["hierarchs", "church-fathers"],
  "eulogius-of-cordoba": ["martyrs"],
  "martin-of-braga": ["hierarchs"],
  "isaac-of-cordoba": ["martyrs", "desert-monastics"],
  "melania-the-elder": ["women", "desert-monastics"],
  "emilian-of-cogolla": ["desert-monastics", "wonderworkers"],
  "leocadia-of-toledo": ["martyrs", "women"],
  "acisclus-and-victoria": ["martyrs", "women"],
  "daniel-dunila": ["martyrs", "desert-monastics"],
};

export function groupsForSlug(slug: string): SaintGroupId[] {
  return SAINT_GROUP_MEMBERSHIP[slug] ?? [];
}
