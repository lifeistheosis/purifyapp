/**
 * The forms of a saint's name that open the saint's card when they stand in a
 * text (1.8, the owner's word on names that open a profile: "full names and
 * known forms only, never a bare first name").
 *
 * A saint's own registry name gives the first form, with its "St." or "Holy"
 * taken off (St. Leo the Great is found as Leo the Great, and a "St" or
 * "Saint" before it is taken into the link). A one-word name never counts, nor
 * one with a comma, which is a title rather than a name (St. Titus, Bishop of
 * Crete). The rest are written by hand below, each a form the Fathers and the
 * histories actually use.
 *
 * Kept free of imports beyond types, like the registry itself, so
 * scripts/saint-names.mjs can load it and write the small table the readers
 * carry (nameIndex.generated.ts); the registry never reaches a page's script.
 */
import type { Saint } from "./saints";

/** Forms besides the registry name, by slug. Full names and titles only. */
export const KNOWN_FORMS: Record<string, string[]> = {
  "john-the-baptist": ["John the Baptist", "John the Forerunner"],
  "apostle-john": ["John the Theologian", "John the Evangelist", "Apostle John"],
  "apostle-matthew": ["Matthew the Evangelist", "Apostle Matthew"],
  "apostle-paul": ["St Paul", "St. Paul", "Saint Paul", "Paul the Apostle"],
  "apostle-peter": ["St Peter", "St. Peter", "Saint Peter", "Peter the Apostle"],
  "apostle-james-zebedee": ["James the son of Zebedee", "James, the son of Zebedee"],
  "apostle-james-alphaeus": ["James the son of Alphaeus", "James, the son of Alphaeus"],
  "gregory-theologian": ["Gregory of Nazianzus", "Gregory Nazianzen"],
  "athanasius-the-great": ["Athanasius of Alexandria"],
  "basil-the-great": ["Basil of Caesarea"],
  "ambrose-of-milan": ["Ambrose of Milan"],
  "jerome-of-stridon": ["Jerome of Stridon"],
  "john-of-damascus": ["John Damascene"],
  "isaac-the-syrian": ["Isaac of Nineveh"],
  "ignatius-of-antioch": ["Ignatius the God-bearer"],
  "moses-the-ethiopian": ["Moses the Black"],
  "gregory-the-dialogist": ["Gregory the Dialogist"],
  "mark-of-ephesus": ["Mark Eugenikos"],
  "nikodemos-the-hagiorite": ["Nikodemos of the Holy Mountain"],
  // theodosius-the-great is the emperor, Theodosius I (January 17, +395), and
  // has no form here. "Theodosius the Cenobiarch" once stood here and opened
  // the emperor's card: it names another saint, the founder of the common
  // life in Palestine (January 11, +529), whose own card came with January's
  // saints (1.9) and is found by its registry name.
  "peter-of-moscow": ["Peter of Moscow"],
  "philip-of-moscow": ["Philip of Moscow"],
  "paul-of-thebes": ["Paul the First Hermit"],
  "titus-of-crete": ["Titus of Crete"],
  "sixtus-of-rome": ["Sixtus of Rome"],
  "pimen-the-great": ["Abba Poemen"],
  "pachomius-the-great": ["Pachomius of Tabennisi"],
  "ammon-of-nitria": ["Amoun of Nitria", "Amun of Nitria", "Ammon of Egypt"],
  "macarius-the-great": ["Macarius of Egypt", "Macarius the Egyptian"],
  "john-of-shanghai": ["John of Shanghai"],
  "xenia-of-petersburg": ["Xenia of Petersburg"],
  "theotokos": ["Mother of God"],
  "wenceslas-of-bohemia": ["Wenceslaus of Bohemia", "Wenceslaus, Prince of Bohemia"],
  "symeon-of-thessalonica": ["Symeon, Archbishop of Thessalonica"],
  "ivan-of-bohemia": ["Ivan the Hermit"],
  "philaret-of-moscow": ["Philaret Drozdov"],
  "optina-elders": ["Optina Elders", "Elders of Optina"],
  "demetrius-of-thessalonica": ["Demetrius of Thessaloniki", "Demetrios of Thessaloniki", "Demetrios of Thessalonica", "Demetrius of Salonica", "Demetrius the Myrrh-streaming", "Demetrius the Myrrh-gusher", "Demetrios the Myrrh-gusher"],
  "panteleimon-the-healer": ["Panteleimon of Nicomedia", "Panteleimon the Great Martyr", "Panteleimon the Unmercenary", "Panteleemon the Healer", "Pantoleon of Nicomedia"],
  "john-climacus": ["John of the Ladder"],
  "vladimir-of-kiev": ["Vladimir the Great"],
  "andrew-of-crete": ["Andrew, Archbishop of Crete"],
  "charalampus-of-magnesia": ["Charalampos of Magnesia", "Charalambos of Magnesia", "Charalampius of Magnesia", "Haralampus of Magnesia", "Haralambos of Magnesia", "Haralampos of Magnesia", "Charalampus, Bishop of Magnesia", "Haralampus, Bishop of Magnesia"],
  "blaise-of-sebaste": ["Blaise, Bishop of Sebaste", "Bishop Blaise of Sebaste", "Blaise of Sebasteia", "Blaise of Sebastea"],
  "vincent-of-zaragoza": ["Vincent the Deacon", "Vincent of Valencia", "Vincent of Spain"],
  "eulalia-of-barcelona": ["Eulalia the Martyr of Barcelona"],
  "leander-of-seville": ["Leander the Bishop of Seville"],
  "martin-of-braga": ["Martin of Dumio"],
  "isaac-of-cordoba": ["Isaac of Tábanos"],
  "melania-the-elder": ["Melania of Rome the Elder"],
  "emilian-of-cogolla": ["Emilian of La Cogolla", "Millán de la Cogolla"],
  "acisclus-and-victoria": ["Acisclus of Córdoba", "Victoria of Córdoba", "Acisclus and Victoria"],
  "daniel-dunila": ["Daniel of Spain and Egypt", "Dunila of Spain", "Stephen Dunila"],
  "fructuosus-of-tarragona": ["Fructuosus the Martyr"],
  "pacian-of-barcelona": ["Pacianus of Barcelona", "Pacian the Bishop of Barcelona"],
  "eulogius-of-cordoba": ["Eulogius of Toledo"],
  "hermenegild": ["Hermenegild the Goth", "Hermenegild the Martyr", "Hermenegild, Prince of the Goths", "King Hermenegild"],
};

/**
 * Forms a reader may type, for a search alone: other spellings, and a name
 * that in a text could mean another person, so none of these is linked.
 */
const TYPED_FORMS: Record<string, string[]> = {
  // The name most who are not Orthodox type.
  "theotokos": ["Virgin Mary"],
  // St. John of Tobolsk, whose name he was given, was a John Maximovitch too.
  "john-of-shanghai": ["John Maximovitch"],
  "ephraim-the-syrian": ["Ephrem the Syrian"],
  "catherine-of-alexandria": ["Katherine of Alexandria"],
  "symeon-the-stylite": ["Simeon the Stylite"],
  // "St Nectarios" was offered the Patriarch Nectarius: one letter off, and another saint.
  "nektarios-of-aegina": ["Nectarios of Aegina", "Nectarius of Aegina"],
  "nikodemos-the-hagiorite": ["Nicodemus the Hagiorite", "Nicodemus of the Holy Mountain"],
  "stephen-the-protomartyr": ["Steven the Protomartyr"],
  "menas-of-egypt": ["Mina of Egypt"],
  "nino-of-georgia": ["Nina of Georgia"],
  // The Elders share one page, and he is the one most asked for.
  "optina-elders": ["Ambrose of Optina"],
  "demetrius-of-thessalonica": ["Dimitrios of Thessaloniki", "Dimitri of Thessaloniki", "Dimitri of Salonika", "Dmitri of Thessalonica", "Dmitry of Thessalonica", "Demetrius the Great Martyr", "Demetrius the Myrrh-bearer", "Demetrios Myrovlitis", "Dimitrie Izvoratorul de Mir", "Dimitar Solunski", "Dimitrije Solunski", "Dmitriy of Thessalonica", "Dmitrii of Thessalonica", "Dumitru of Thessalonica"],
  "panteleimon-the-healer": ["Pantaleon of Nicomedia", "Pantaleon", "Pantoleon", "Panteleemon", "Pantelimon", "Pantelimon Tamaduitorul", "Pandeleimon", "Panteleymon", "Pantelejmon", "Pantaleimon", "Pantelei", "Panteleimon the All-merciful", "Panteleimon the Physician", "Panteleimonas", "Panteley"],
  "john-climacus": ["John Klimakos", "John of Sinai"],
  "macrina-the-younger": ["Makrina the Younger", "Macrina of Cappadocia"],
  "joachim-and-anna": ["Joachim and Anne", "Joakim and Anna", "Anna the Mother of the Theotokos", "Anne the Mother of the Virgin", "Ioachim and Ana", "Ioakim and Anna"],
  "olga-of-kiev": ["Princess Olga", "Olga of Kyiv", "Olga of Russia", "Helga of Kiev", "Olha of Kyiv"],
  "vladimir-of-kiev": ["Prince Vladimir", "Vladimir of Kyiv", "Volodymyr of Kyiv", "Volodymyr the Great", "Volodimir of Kiev"],
  "andrew-of-crete": ["Andreas of Crete", "Andrew of Jerusalem", "Andrew the Jerusalemite", "Andrew of Gortyna"],
  "charalampus-of-magnesia": ["Charalampus", "Charalampos", "Charalambos", "Charalampius", "Charalampes", "Charilampes", "Haralampus", "Haralampos", "Haralambos", "Haralambus", "Haralampius", "Haralambie", "Haralampie", "Haralampije", "Haralampi", "Haralampy", "Harlampy", "Harlampi", "Harlampii", "Kharlampy", "Kharlampi", "Kharlampii", "Kharalampy", "Kharalampii", "Kharalampos", "Hieromartyr Charalampus", "Hieromartyr Haralambos", "Charalampus the Wonderworker", "Haralambos the Wonderworker"],
  "blaise-of-sebaste": ["Blaise", "Blasius", "Blase", "Blasios", "Blaze", "Vlasios", "Vlassios", "Vlasius", "Vlasie", "Vlasy", "Vlasii", "Vlasiy", "Vlas", "Vlasije", "Vlaho", "Blas", "Biagio", "Blasius of Sebaste", "Blasius of Sebastea", "Blase of Sebaste", "Vlasios of Sebaste", "Vlassios of Sebasteia", "Vlasie of Sebaste", "Vlasije of Sebaste", "Vlasios the Hieromartyr", "Hieromartyr Blaise", "Hieromartyr Vlasios", "Hieromartyr Blasius"],
  "vincent-of-zaragoza": ["Vincent of Saragossa", "Vicente de Zaragoza", "Vicente de Huesca", "Vicente de Valencia", "Vicente Mártir", "San Vicente Mártir", "Vicent Màrtir", "Sant Vicent Màrtir", "Sant Vicenç", "Vicenç d’Osca", "São Vicente de Saragoça", "São Vicente", "Vincentius", "Vincent of Huesca", "Vikentios", "Vikenty"],
  "eulalia-of-barcelona": ["Eulàlia de Barcelona", "Santa Eulàlia", "Santa Eulalia", "Eulalia de Barcelona", "Eulália de Barcelona", "Santa Eulália", "Laia", "Santa Laia", "Olalla", "Santa Olalla", "Aulaire", "Eulalia of Spain", "Eulalia of Merida", "Eulalia de Mérida"],
  "leander-of-seville": ["Leander of Hispalis", "Leandro de Sevilla", "San Leandro", "Leandre de Sevilla", "Sant Leandre", "São Leandro", "Leandro de Sevilha", "Leandro de Cartagena", "Leandros", "Leander of Spain"],
  "martin-of-braga": ["Martin of Dumium", "Martin of Bracara", "Martín de Braga", "Martín de Dumio", "San Martín Dumiense", "Martín Dumiense", "Martinho de Braga", "Martinho de Dume", "São Martinho de Dume", "Martí de Braga", "Martí de Dumio", "Martinus Bracarensis", "Martinus Dumiensis", "Martin of Dume"],
  "isaac-of-cordoba": ["Isaac of Cordova", "Isaac of Tabanos", "Isaac de Córdoba", "San Isaac", "Isaac de Tábanos", "Isaac de Còrdova", "Isaac de Córdova", "Isaac the Martyr of Spain", "Isaac of Spain", "Isaak of Cordoba"],
  "melania-the-elder": ["Melania the Great", "Melania la Mayor", "Melania la Vieja", "Santa Melania la Anciana", "Melania la Gran", "Melània la Vella", "Melània la Gran", "Melânia a Velha", "Melânia, a Anciã", "Melania Senior", "Melani the Elder", "Antonia Melania", "Melania of Jerusalem"],
  "emilian-of-cogolla": ["Aemilian of Cogolla", "Emilian the Hooded", "Aemilian Cucullatus", "San Millán", "San Millán de la Cogolla", "Emiliano de la Cogolla", "San Emiliano", "Emilianus Cucullatus", "Aemilianus", "Emilià de la Cogolla", "Sant Millan", "Santo Emiliano", "São Emiliano", "Milão da Cogolla", "Emilian Cucullatus", "Milian", "Emilian of Vergegio"],
  "leocadia-of-toledo": ["Leocadia de Toledo", "Santa Leocadia", "Leocàdia de Toledo", "Santa Leocàdia", "Leocádia de Toledo", "Santa Leocádia", "Santa Llocaia", "Llogaia", "Locaie", "Leocadia the Confessor", "Leocadie"],
  "acisclus-and-victoria": ["Acisclus of Cordova", "Victoria of Cordova", "Acisclo de Córdoba", "San Acisclo", "Santa Victoria de Córdoba", "Acisclo y Victoria", "San Acisclo y Santa Victoria", "Iscle i Victòria", "Sant Iscle", "Sant Iscle i Santa Victòria", "Acisclo e Vitória", "Santo Acisclo", "Acisculus", "Ocysellus", "Acisclo"],
  "daniel-dunila": ["Dunila", "Danila", "Dúnala", "Dounale", "Daniel el Confesor", "Daniel de Cádiz", "Dunila de Cádiz", "Esteban Dunila", "San Dúnala", "Daniel o Confessor", "Daniel el Confessor", "Stephen of Spain", "Daniel of Cadiz", "Daniel of Niverta", "Dunale"],
  "fructuosus-of-tarragona": ["Fructuosus of Tarraco", "Fructuoso de Tarragona", "Fructuós de Tarragona", "Sant Fructuós", "San Fructuoso", "Frutuoso de Tarragona", "São Frutuoso", "Augurius of Tarragona", "Eulogius of Tarragona", "Augurio y Eulogio", "Auguri i Eulogi", "Fructuosis"],
  "pacian-of-barcelona": ["Paciano de Barcelona", "San Paciano", "Pacià de Barcelona", "Sant Pacià", "São Paciano", "Pacianus", "Pakianos", "Pacian of Spain"],
  "eulogius-of-cordoba": ["Eulogius of Cordova", "Eulogius the Priest of Cordova", "Eulogio de Córdoba", "San Eulogio", "Eulogi de Còrdova", "Sant Eulogi", "Eulógio de Córdova", "Santo Eulógio", "Eulogios", "Leocritia of Cordova", "Leocricia", "Lucrecia de Córdoba", "Lucretia of Cordova", "Leocrícia"],
  "hermenegild": ["King Hermigildus", "Hermenegildo", "San Hermenegildo", "Hermenegildo de Sevilla", "Hermenegild de Sevilla", "Sant Hermenegild", "Santo Hermenegildo", "Ermenegildo", "Hermenegildus", "Hermigildus", "Ermengild", "Ermenegild", "Hermenegild of Seville"],
};

/** Every other form a saint may be asked for by, in a search or a chooser. */
export function askedAs(slug: string): string[] {
  return [...(KNOWN_FORMS[slug] ?? []), ...(TYPED_FORMS[slug] ?? [])];
}

/**
 * Registry names that are not taken as forms, and why: another person is
 * known by the same words.
 */
export const NOT_BY_NAME: Record<string, string> = {
  "theodosius-the-great": "this card is the emperor, and St Theodosius the Cenobiarch is also called Theodosius the Great",
  "theotokos": "the registry name is a title of praise, not how texts name her",
  "vladimir-of-kiev": "the New Martyr Metropolitan Vladimir of Kiev (1918) is written with the same words",
};

/** "St. Leo the Great" to "Leo the Great": the honorific before a name. */
export function nameCore(name: string): string {
  return name.replace(/^(?:The Most Holy |The Holy |Holy |Saints |Saint |Sts\. |St\. |St |The )/, "");
}

/** Every form that opens this saint, longest first. */
export function formsFor(saint: Pick<Saint, "slug" | "name">): string[] {
  const out = new Set<string>();
  const core = nameCore(saint.name);
  if (!NOT_BY_NAME[saint.slug] && core.includes(" ") && !core.includes(",")) out.add(core);
  for (const f of KNOWN_FORMS[saint.slug] ?? []) out.add(f);
  return [...out].sort((a, b) => b.length - a.length || a.localeCompare(b));
}

/** The table the readers carry: [form, slug], longest form first. */
export function nameTable(saints: Pick<Saint, "slug" | "name">[]): [string, string][] {
  const rows: [string, string][] = [];
  const seen = new Map<string, string>();
  for (const s of saints) {
    for (const f of formsFor(s)) {
      const other = seen.get(f);
      if (other && other !== s.slug) throw new Error(`"${f}" names both ${other} and ${s.slug}`);
      if (!other) rows.push([f, s.slug]);
      seen.set(f, s.slug);
    }
  }
  return rows.sort((a, b) => b[0].length - a[0].length || a[0].localeCompare(b[0]));
}
