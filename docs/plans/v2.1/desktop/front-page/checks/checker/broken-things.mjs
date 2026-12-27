// What to break on the front page, for mutate.mjs and mutall.mjs. HELD is what its tests say they hold (numbers 0 to 23), and
// NOT is what no test noticed on December 27, 2026: LIST=not node mutall.mjs <tree> broken-things.mjs
const F = "lib/marketing/frontPath.ts", P = "components/marketing/front/path/", M = "lib/i18n/messages/";
const HELD = [
  ["the question's words", F, "She never left.", "She has never left."],
  ["an Apostle's own page", F, 'saint: "apostle-mark"', 'saint: "apostle-markus"'],
  ["a bishop's number", "lib/history/churches.ts", 'today: "Theophilos III"', 'today: "Theophilos II"'],
  ["a Church left out of the sentence", M + "en.json", "Serbia, Romania and other lands", "Romania and other lands"],
  ["Christ's icon gone", P + "PathApostles.tsx", "/history/line/christ.v1", "/history/line/christ.v9"],
  ["an Apostle's picture that is not there", F, 'icon: "st-peter"', 'icon: "st-petr"'],
  ["a line on the Church", F, "About the Church the Apostles left us.", "About the Church the Apostles left to us."],
  ["the year of St. Justin", F, "Around the year 155", "Around the year 165"],
  ["the Church's own words on Scripture", F, "handed it on.", "passed it on."],
  ["a Father's words cut in the middle", "lib/marketing/frontPath.server.ts", "to: 5, first: 5", "to: 4, first: 4"],
  ["another chant", F, 'slug: "psalm-135"', 'slug: "psalm-102"'],
  ["a saint twice on the wall", F, '"seraphim-of-sarov", "gregory-theologian", "arsenius-the-great"]', '"seraphim-of-sarov", "gregory-theologian", "apostle-luke"]'],
  ["a barred picture on the wall", F, '["mary-magdalene", "polycarp-of-smyrna"', '["mary-magdalene", "ignatius-of-antioch"'],
  ["what is said of St. Ignatius", F, "learned from the Apostle John himself", "knew the Apostle John himself"],
  ["a saint's century", F, '"4th century · Caesarea"', '"5th century · Caesarea"'],
  ["a saint's place", F, '"4th century · Myra"', '"4th century · Bari"'],
  ["the first tap on a face", P + "PathDiscover.tsx", "e.stopPropagation();", ""],
  ["the verse over the door", F, "from: 39", "from: 38"],
  ["the Arabic verse's number", F, "said: { ar: 46, el: 40 }", "said: { el: 40 }"],
  ["the English words over the door", M + "en.json", '"home.path.come": "Come', '"home.path.come": "Go'],
  ["the Russian words over the door", M + "ru.json", '"home.path.come": "', '"home.path.come": "Да '],
  ["a plain value in a browser's file", P + "PathStage.tsx", "const Stage = createContext(0);", "export const Stage = createContext(0);"],
  ["a second first heading", P + "PathClose.tsx", "<section", "<h1>Purify</h1><section"],
  ["the app said twice to a search engine", "app/page.tsx", "appJsonLd(", "appJsonLd(appJsonLd("],
];
const NOT = [
  ["a bishop's number, in Russian", M + "ru.json", '"study.history.succession.now.jerusalem": "', '"study.history.succession.now.jerusalem": "X'],
  ["the Church's lines marked as English", P + "PathApostles.tsx", " long={long} english>", " long={long}>"],
  ["no stars for a store without ratings", P + "PathApp.tsx", "ratings[s].count >= 1", "ratings[s].count >= 0"],
  ["each number for its own store", P + "PathApp.tsx", ".size === 1) {", ".size >= 1) {"],
  ["the words change with the thing beside them", P + "PathStage.tsx", "setOn(things.indexOf(entry.target))", "setOn(0)"],
  ["what waits comes", P + "PathNight.tsx", "if (bottom > 0) now.push(entry);", "if (bottom > 99999) now.push(entry);"],
  ["a keyboard reaches what waits", P + "PathNight.tsx", 'night.addEventListener("focusin", reached);', ""],
  ["everything there without scripts", P + "path.css", ":where([data-shares]) .path-words[data-at] {", ".path-words[data-at] {"],
  ["everything there with less motion", P + "PathNight.tsx", "if (!night || less) return;", "if (!night) return;"],
  ["the arrow leads somewhere", "components/marketing/front/OpeningArrow.tsx", 'getElementById(FIRST_PIECE)', 'getElementById("nothing-here")'],
  ["the Greek number", F, "el: 40", "el: 39"],
  ["a saint's name for a screen reader, unmarked", P + "PathDiscover.tsx", '                      {...ENGLISH}\n', ""],
  ["a door that is not there", F, 'href: "/theology/holy-church"', 'href: "/theology/holy-churches"'],
  ["words for a blind reader", P + "PathLearn.tsx", "alt={alts[picture]}", 'alt=""'],
  ["the page's website half left out of the apps", "app/page.tsx", "{IS_STATIC_EXPORT || !proof ? null : (", "{!proof ? null : ("],
];
export const LIST = process.env.LIST === "not" ? NOT : HELD;
export const TESTS = process.env.LIST === "not" ? [] : ["lib/marketing/__tests__/frontPath.test.ts", "lib/seo/__tests__/frontPage.test.ts"];
