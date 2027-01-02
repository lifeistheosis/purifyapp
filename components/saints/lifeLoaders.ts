import type { Loaders } from "@/components/i18n/useInReadersLanguage";

import type { SaintWords } from "./SaintInReadersLanguage";

type EntryWords = Record<string, SaintWords>;

/**
 * The entries written in all twenty other languages, ten great saints' first (docs/plans/saints/README.md): one file
 * for each language, data/pages/saints.<lang>.json, with each such saint in it by his slug. A file for each saint and
 * language, as the lives below have, would put two hundred import()s in the script of every saint's page for ten
 * saints; this puts twenty, and a saint added to these files adds one line, his slug, to IN_EVERY_LANGUAGE.
 */
const ENTRY_WORDS: Loaders<EntryWords> = {
  ar: () => import("@/data/pages/saints.ar.json").then((m) => m.default as EntryWords),
  bg: () => import("@/data/pages/saints.bg.json").then((m) => m.default as EntryWords),
  de: () => import("@/data/pages/saints.de.json").then((m) => m.default as EntryWords),
  el: () => import("@/data/pages/saints.el.json").then((m) => m.default as EntryWords),
  es: () => import("@/data/pages/saints.es.json").then((m) => m.default as EntryWords),
  fil: () => import("@/data/pages/saints.fil.json").then((m) => m.default as EntryWords),
  fr: () => import("@/data/pages/saints.fr.json").then((m) => m.default as EntryWords),
  hu: () => import("@/data/pages/saints.hu.json").then((m) => m.default as EntryWords),
  id: () => import("@/data/pages/saints.id.json").then((m) => m.default as EntryWords),
  it: () => import("@/data/pages/saints.it.json").then((m) => m.default as EntryWords),
  ka: () => import("@/data/pages/saints.ka.json").then((m) => m.default as EntryWords),
  ne: () => import("@/data/pages/saints.ne.json").then((m) => m.default as EntryWords),
  pl: () => import("@/data/pages/saints.pl.json").then((m) => m.default as EntryWords),
  pt: () => import("@/data/pages/saints.pt.json").then((m) => m.default as EntryWords),
  ro: () => import("@/data/pages/saints.ro.json").then((m) => m.default as EntryWords),
  ru: () => import("@/data/pages/saints.ru.json").then((m) => m.default as EntryWords),
  sr: () => import("@/data/pages/saints.sr.json").then((m) => m.default as EntryWords),
  tr: () => import("@/data/pages/saints.tr.json").then((m) => m.default as EntryWords),
  uk: () => import("@/data/pages/saints.uk.json").then((m) => m.default as EntryWords),
  ur: () => import("@/data/pages/saints.ur.json").then((m) => m.default as EntryWords),
};

/** The saints whose entry stands in those files (lib/saints/__tests__/greatSaintsLanguages.test.ts holds the two together). */
export const IN_EVERY_LANGUAGE: readonly string[] = [
  "andrew-of-crete",
  "blaise-of-sebaste",
  "charalampus-of-magnesia",
  "demetrius-of-thessalonica",
  "joachim-and-anna",
  "john-climacus",
  "macrina-the-younger",
  "olga-of-kiev",
  "panteleimon-the-healer",
  "vladimir-of-kiev",
];

const entryIn = (slug: string): Loaders<SaintWords> =>
  Object.fromEntries(Object.entries(ENTRY_WORDS).map(([lang, load]) => [lang, () => load().then((all) => all[slug])]));

/**
 * Each saint's life written in another language, by the saint (1.9, the
 * reader's language in the apps: 55 lives in German). Its own file,
 * data/saints/<saint>/i18n/<lang>.json, named here only inside import(), so
 * each is a chunk of its own that the device loads when the reader's language
 * is one of them and the page never carries (components/i18n/
 * useInReadersLanguage.ts; the councils' documents and the lessons load the
 * same way). The chunks sit inside the bundle's _next, where the export's
 * guard against the translated corpus lets them be (scripts/native-build.mjs).
 *
 * A life given a new language needs its line here:
 * lib/i18n/__tests__/readersLanguagePages.test.ts holds every file to its
 * loader and every loader to its file.
 */
export const LIFE_LOADERS: Record<string, Loaders<SaintWords>> = {
  "acisclus-and-victoria": { es: () => import("@/data/saints/acisclus-and-victoria/i18n/es.json").then((m) => m.default as SaintWords) },
  "alexander-of-alexandria": { de: () => import("@/data/saints/alexander-of-alexandria/i18n/de.json").then((m) => m.default as SaintWords) },
  "anianus-of-alexandria": { de: () => import("@/data/saints/anianus-of-alexandria/i18n/de.json").then((m) => m.default as SaintWords) },
  "anthony-the-great": { de: () => import("@/data/saints/anthony-the-great/i18n/de.json").then((m) => m.default as SaintWords) },
  "apostle-andrew": { de: () => import("@/data/saints/apostle-andrew/i18n/de.json").then((m) => m.default as SaintWords) },
  "apostle-bartholomew": { de: () => import("@/data/saints/apostle-bartholomew/i18n/de.json").then((m) => m.default as SaintWords) },
  "apostle-james-alphaeus": { de: () => import("@/data/saints/apostle-james-alphaeus/i18n/de.json").then((m) => m.default as SaintWords) },
  "apostle-james-zebedee": { de: () => import("@/data/saints/apostle-james-zebedee/i18n/de.json").then((m) => m.default as SaintWords) },
  "apostle-john": { de: () => import("@/data/saints/apostle-john/i18n/de.json").then((m) => m.default as SaintWords) },
  "apostle-jude": { de: () => import("@/data/saints/apostle-jude/i18n/de.json").then((m) => m.default as SaintWords) },
  "apostle-matthew": { de: () => import("@/data/saints/apostle-matthew/i18n/de.json").then((m) => m.default as SaintWords) },
  "apostle-matthias": { de: () => import("@/data/saints/apostle-matthias/i18n/de.json").then((m) => m.default as SaintWords) },
  "apostle-paul": { de: () => import("@/data/saints/apostle-paul/i18n/de.json").then((m) => m.default as SaintWords) },
  "apostle-peter": { de: () => import("@/data/saints/apostle-peter/i18n/de.json").then((m) => m.default as SaintWords) },
  "apostle-philip": { de: () => import("@/data/saints/apostle-philip/i18n/de.json").then((m) => m.default as SaintWords) },
  "apostle-simon-zealot": { de: () => import("@/data/saints/apostle-simon-zealot/i18n/de.json").then((m) => m.default as SaintWords) },
  "apostle-thomas": { de: () => import("@/data/saints/apostle-thomas/i18n/de.json").then((m) => m.default as SaintWords) },
  "archangel-michael": { de: () => import("@/data/saints/archangel-michael/i18n/de.json").then((m) => m.default as SaintWords) },
  "athanasius-the-great": { de: () => import("@/data/saints/athanasius-the-great/i18n/de.json").then((m) => m.default as SaintWords) },
  "augustine-of-hippo": { de: () => import("@/data/saints/augustine-of-hippo/i18n/de.json").then((m) => m.default as SaintWords) },
  "basil-the-great": { de: () => import("@/data/saints/basil-the-great/i18n/de.json").then((m) => m.default as SaintWords) },
  "constantine-the-great": { de: () => import("@/data/saints/constantine-the-great/i18n/de.json").then((m) => m.default as SaintWords) },
  "cyril-of-alexandria": { de: () => import("@/data/saints/cyril-of-alexandria/i18n/de.json").then((m) => m.default as SaintWords) },
  "cyril-of-jerusalem": { de: () => import("@/data/saints/cyril-of-jerusalem/i18n/de.json").then((m) => m.default as SaintWords) },
  "daniel-dunila": { es: () => import("@/data/saints/daniel-dunila/i18n/es.json").then((m) => m.default as SaintWords) },
  "emilian-of-cogolla": { es: () => import("@/data/saints/emilian-of-cogolla/i18n/es.json").then((m) => m.default as SaintWords) },
  "ephraim-the-syrian": { de: () => import("@/data/saints/ephraim-the-syrian/i18n/de.json").then((m) => m.default as SaintWords) },
  "epiphanius-of-salamis": { de: () => import("@/data/saints/epiphanius-of-salamis/i18n/de.json").then((m) => m.default as SaintWords) },
  "eulalia-of-barcelona": { es: () => import("@/data/saints/eulalia-of-barcelona/i18n/es.json").then((m) => m.default as SaintWords) },
  "eulogius-of-cordoba": { es: () => import("@/data/saints/eulogius-of-cordoba/i18n/es.json").then((m) => m.default as SaintWords) },
  "eustathius-of-antioch": { de: () => import("@/data/saints/eustathius-of-antioch/i18n/de.json").then((m) => m.default as SaintWords) },
  "florian-of-lorch": { de: () => import("@/data/saints/florian-of-lorch/i18n/de.json").then((m) => m.default as SaintWords) },
  "fructuosus-of-tarragona": { es: () => import("@/data/saints/fructuosus-of-tarragona/i18n/es.json").then((m) => m.default as SaintWords) },
  "gregory-of-nyssa": { de: () => import("@/data/saints/gregory-of-nyssa/i18n/de.json").then((m) => m.default as SaintWords) },
  "gregory-palamas": { de: () => import("@/data/saints/gregory-palamas/i18n/de.json").then((m) => m.default as SaintWords) },
  "gregory-theologian": { de: () => import("@/data/saints/gregory-theologian/i18n/de.json").then((m) => m.default as SaintWords) },
  "hermenegild": { es: () => import("@/data/saints/hermenegild/i18n/es.json").then((m) => m.default as SaintWords) },
  "hermione-of-ephesus": { de: () => import("@/data/saints/hermione-of-ephesus/i18n/de.json").then((m) => m.default as SaintWords) },
  "hosius-of-cordova": { de: () => import("@/data/saints/hosius-of-cordova/i18n/de.json").then((m) => m.default as SaintWords) },
  "ignatius-of-antioch": { de: () => import("@/data/saints/ignatius-of-antioch/i18n/de.json").then((m) => m.default as SaintWords) },
  "irenaeus-of-lyons": { de: () => import("@/data/saints/irenaeus-of-lyons/i18n/de.json").then((m) => m.default as SaintWords) },
  "isaac-of-cordoba": { es: () => import("@/data/saints/isaac-of-cordoba/i18n/es.json").then((m) => m.default as SaintWords) },
  "isidora-of-tabenna": { de: () => import("@/data/saints/isidora-of-tabenna/i18n/de.json").then((m) => m.default as SaintWords) },
  "john-chrysostom": { de: () => import("@/data/saints/john-chrysostom/i18n/de.json").then((m) => m.default as SaintWords) },
  "john-of-damascus": { de: () => import("@/data/saints/john-of-damascus/i18n/de.json").then((m) => m.default as SaintWords) },
  "leander-of-seville": { es: () => import("@/data/saints/leander-of-seville/i18n/es.json").then((m) => m.default as SaintWords) },
  "leocadia-of-toledo": { es: () => import("@/data/saints/leocadia-of-toledo/i18n/es.json").then((m) => m.default as SaintWords) },
  "marina-the-great-martyr": { de: () => import("@/data/saints/marina-the-great-martyr/i18n/de.json").then((m) => m.default as SaintWords) },
  "martin-of-braga": { es: () => import("@/data/saints/martin-of-braga/i18n/es.json").then((m) => m.default as SaintWords) },
  "mary-magdalene": { de: () => import("@/data/saints/mary-magdalene/i18n/de.json").then((m) => m.default as SaintWords) },
  "mary-of-egypt": { de: () => import("@/data/saints/mary-of-egypt/i18n/de.json").then((m) => m.default as SaintWords) },
  "maximus-the-confessor": { de: () => import("@/data/saints/maximus-the-confessor/i18n/de.json").then((m) => m.default as SaintWords) },
  "melania-the-elder": { es: () => import("@/data/saints/melania-the-elder/i18n/es.json").then((m) => m.default as SaintWords) },
  "meletius-of-antioch": { de: () => import("@/data/saints/meletius-of-antioch/i18n/de.json").then((m) => m.default as SaintWords) },
  "nectarius-of-constantinople": { de: () => import("@/data/saints/nectarius-of-constantinople/i18n/de.json").then((m) => m.default as SaintWords) },
  "nektarios-of-aegina": { de: () => import("@/data/saints/nektarios-of-aegina/i18n/de.json").then((m) => m.default as SaintWords) },
  "nicholas-the-wonderworker": { de: () => import("@/data/saints/nicholas-the-wonderworker/i18n/de.json").then((m) => m.default as SaintWords) },
  "olympias-the-deaconess": { de: () => import("@/data/saints/olympias-the-deaconess/i18n/de.json").then((m) => m.default as SaintWords) },
  "pacian-of-barcelona": { es: () => import("@/data/saints/pacian-of-barcelona/i18n/es.json").then((m) => m.default as SaintWords) },
  "paisios-the-athonite": { de: () => import("@/data/saints/paisios-the-athonite/i18n/de.json").then((m) => m.default as SaintWords) },
  "papias-of-hierapolis": { de: () => import("@/data/saints/papias-of-hierapolis/i18n/de.json").then((m) => m.default as SaintWords) },
  "polycarp-of-smyrna": { de: () => import("@/data/saints/polycarp-of-smyrna/i18n/de.json").then((m) => m.default as SaintWords) },
  "prochorus-the-deacon": { de: () => import("@/data/saints/prochorus-the-deacon/i18n/de.json").then((m) => m.default as SaintWords) },
  "seraphim-of-sarov": { de: () => import("@/data/saints/seraphim-of-sarov/i18n/de.json").then((m) => m.default as SaintWords) },
  "spyridon-of-trimythous": { de: () => import("@/data/saints/spyridon-of-trimythous/i18n/de.json").then((m) => m.default as SaintWords) },
  "symeon-the-new-theologian": { de: () => import("@/data/saints/symeon-the-new-theologian/i18n/de.json").then((m) => m.default as SaintWords) },
  "theodosius-the-great": { de: () => import("@/data/saints/theodosius-the-great/i18n/de.json").then((m) => m.default as SaintWords) },
  "theotokos": { de: () => import("@/data/saints/theotokos/i18n/de.json").then((m) => m.default as SaintWords) },
  "vincent-of-zaragoza": { es: () => import("@/data/saints/vincent-of-zaragoza/i18n/es.json").then((m) => m.default as SaintWords) },
  ...Object.fromEntries(IN_EVERY_LANGUAGE.map((slug) => [slug, entryIn(slug)])),
};
