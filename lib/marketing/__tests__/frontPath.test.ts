import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it, vi } from "vitest";

import john from "@/data/bible/john/1.json";
import justin from "@/data/history/apologies-of-justin-martyr.json";
import homilies from "@/data/saints/john-chrysostom/homilies-on-john.json";
import canon from "@/data/theology/the-canon-of-scripture.json";
import church from "@/data/theology/holy-church.json";
import liturgy from "@/data/theology/the-divine-liturgy.json";
import en from "@/lib/i18n/messages/en.json";
import { CHURCHES } from "@/lib/history/churches";
import { heritageNamedIn } from "@/lib/marketing/heritagePictures";
import { SAINTS } from "@/lib/saints/saints";
import { coverFile } from "@/lib/today/saintFaces";
import { PATH_ASK, PATH_CHANT, PATH_CHURCH, PATH_COME, PATH_DISCOVER, PATH_FOUR, PATH_OWN_FACE, PATH_ROW, PATH_WALL, PATH_WHO } from "../frontPath";
import { PATH_VERSES, between, pathChant, pathPictures, pathSaints, pathVerses } from "../frontPath.server";

vi.mock("server-only", () => ({}));

// The front page under its first screen (2.1; docs/plans/v2.1/suggestions/notes/64-front-page-rest/): what it quotes is
// the library's own, word for word, and every picture on it may stand on the page that sells Purify.

const plain = (s: string) => s.replace(/\s+/g, " ").trim();
const kept = (file: string) => existsSync(join(process.cwd(), "public", file));
const words = en as Record<string, string>;
/** What a cut of this page's own is cut from (scripts/art/front-path.mjs): by its file, since a saint has more than one picture. */
const cutter = readFileSync(join(process.cwd(), "scripts/art/front-path.mjs"), "utf8");
const cutFrom = (name: string) => new RegExp(`name: "${name}",[^\\n]*? src: "([^"]+)"`).exec(cutter)?.[1] ?? `no cut is named ${name}`;
/** Whether a picture's file is one that may not stand on the page that sells Purify. */
const barred = (file: string) => {
  expect(existsSync(join(process.cwd(), file)) || kept(file), file).toBe(true);
  return Object.keys(heritageNamedIn(file)).length > 0;
};

describe("Where did the Church of the Apostles go?", () => {
  const four = CHURCHES.filter((c) => PATH_FOUR[c.id]);
  const says = (what: string, id: string) => words[what === "church" && id === "antioch" ? "reading.tradition.antioch" : `study.history.succession.${what}.${id}`];

  it("asks and answers as he said his yes to it, word for word", () => {
    expect(PATH_ASK).toEqual({
      asks: "Where did the Church of the Apostles go?",
      answers: "She never left.",
      same: "The Orthodox Church is that same Church, continued to this day.",
      called: false,
    });
  });

  it("names four Apostles by the age of their Churches, each with his own page", () => {
    expect(four.map((c) => c.id)).toEqual(["jerusalem", "antioch", "alexandria", "constantinople"]);
    for (const { id } of four) expect(SAINTS.some((s) => s.slug === PATH_FOUR[id]!.saint), id).toBe(true);
  });

  it("says of a Church what History's own list says, and nothing more", () => {
    for (const c of four) {
      expect(says("saint", c.id), c.id).toBe(c.saint);
      expect(says("church", c.id), c.id).toBe(c.name);
      expect(says("now", c.id), c.id).toBe(c.today);
    }
    for (const land of ["cyprus", "greece", "georgia", "bulgaria", "russia", "serbia", "romania"])
      expect(words["home.path.lands"]).toContain(CHURCHES.find((c) => c.id === land)!.name);
    // Rome's line ends in History in 1054, so Rome is in neither.
    expect(words["home.path.lands"]).not.toContain("Rome");
  });

  it("puts Christ over them and in no list, and calls no bishop His successor or theirs", () => {
    const part = readFileSync(join(process.cwd(), "components/marketing/front/path/PathApostles.tsx"), "utf8");
    expect(part.indexOf("/history/line/christ.v1")).toBeGreaterThan(0);
    expect(part.indexOf("/history/line/christ.v1")).toBeLessThan(part.indexOf("<ul"));
    expect(JSON.stringify([PATH_ASK, four, words["home.path.bishops"], words["home.path.lands"]])).not.toMatch(/success/i);
  });

  it("has every icon in both kinds, and none that may not stand here", () => {
    for (const file of ["history/line/christ.v1", ...four.map((c) => `front/${PATH_FOUR[c.id]!.icon}.v1`)])
      for (const kind of ["avif", "webp"]) expect(kept(`${file}.${kind}`), `${file}.${kind}`).toBe(true);
    for (const c of four) expect(barred(cutFrom(PATH_FOUR[c.id]!.icon)), c.id).toBe(false);
  });
});

describe("Take Purify with you: the app's own page", () => {
  it("has its phone in both sizes and both kinds, showing a saint whose picture may stand here", () => {
    for (const file of ["phone-paul.v1", "phone-paul-2x.v1"]) for (const kind of ["avif", "webp"]) expect(kept(`front/${file}.${kind}`), `${file}.${kind}`).toBe(true);
    expect(barred(coverFile("apostle-paul"))).toBe(false);
    expect(barred(cutFrom("phone-paul"))).toBe(false);
  });
});

describe("Learn: three lines on the Church", () => {
  const [millennium, scriptures, apostles] = PATH_CHURCH;
  const all = (work: { essay: { text?: string }[] }) => plain(work.essay.map((p) => p.text ?? "").join(" "));

  it("says them as he typed his yes to them, in his order", () => {
    expect(PATH_CHURCH.map((c) => c.line)).toEqual([
      "About the Church of the first millennium.",
      "About the Church that gathered the Scriptures.",
      "About the Church the Apostles left us.",
    ]);
  });

  it("puts under each what the library says, in the library's own words", () => {
    // Two of ours joined: the study on the Liturgy, and History on St. Justin's Apologies.
    expect(millennium.says).toBe("Around the year 155 St. Justin Martyr described the Sunday Eucharist to a pagan emperor. The Divine Liturgy keeps its shape to this day.");
    expect(all(liturgy)).toContain("Around the year 155 Justin Martyr described a Sunday assembly to a pagan emperor");
    const said = plain(justin.significance.map((p) => p.text).join(" "));
    expect(said).toContain("his description of the Sunday Eucharist");
    expect(said).toContain("is the shape the Divine Liturgy keeps to this day.");
    expect(all(canon)).toContain(scriptures.says);
    // The library writes "apostles" small here; the page writes it one way throughout.
    expect(all(church).toLowerCase()).toContain(`she is apostolic because ${apostles.says.toLowerCase()}`);
  });

  it("never lays a council on the line about the Scriptures: the books were received, not chosen by a vote", () => {
    for (const { picture, href } of [scriptures]) expect(`${picture} ${href}`).not.toMatch(/nicaea|council/);
  });

  it("has each picture in one frame, in both its sizes and both kinds, and says what it shows", () => {
    for (const { picture } of PATH_CHURCH) {
      expect(pathPictures()[picture].length, picture).toBeGreaterThan(40);
      expect(barred(cutFrom(picture)), picture).toBe(false);
      for (const file of [`${picture}.v1`, `${picture}-2x.v1`])
        for (const kind of ["avif", "webp"]) expect(kept(`front/${file}.${kind}`), `${file}.${kind}`).toBe(true);
    }
  });
});

describe("Read: the Gospel, with the Fathers", () => {
  it("has the five verses as the site's Bible has them, and his words on every one", async () => {
    const verses = await pathVerses();
    expect(verses.map((v) => v.n)).toEqual([1, 2, 3, 4, 5]);
    for (const v of verses) {
      expect(v.text).toBe(john.verses.find((x) => x.n === v.n)?.text);
      expect(v.words.length).toBeGreaterThan(80);
      expect(v.words.length).toBeLessThan(330);
    }
    expect(verses.some((v) => v.n === PATH_VERSES.first)).toBe(true);
  });

  it("quotes his homilies word for word, in whole sentences, each from the homily it names", async () => {
    for (const v of await pathVerses()) {
      const n = Number(/^Homilies on the Gospel of St\. John, Homily (\d+)$/.exec(v.work)?.[1]);
      const homily = homilies.sections.find((s) => s.n === n);
      expect(homily?.title, v.work).toContain(`Homily ${n}`);
      expect(plain(homily?.paragraphs.join(" ") ?? ""), `verse ${v.n}, ${v.work}`).toContain(plain(v.words));
      expect(v.words).toMatch(/^[A-Z]/);
      expect(v.words).toMatch(/[.!?]"?$/);
    }
  });

  it("finds nothing where the words are not there in their order", () => {
    expect(between("one two three", "two", "three")).toBe("two three");
    expect(between("one two three", "three", "one")).toBeNull();
    expect(between("one two three", "four", "three")).toBeNull();
  });
});

describe("Sing", () => {
  it("shows a chant the site keeps, whose words come two by two: a half of a verse, then Alleluia", () => {
    const chant = pathChant();
    expect(chant?.slug).toBe(PATH_CHANT.slug);
    expect(chant?.variant.performer).toBeTruthy();
    chant?.lines.forEach((line, i) => expect(line.text === "Alleluia.", `line ${i}`).toBe(i % 2 === 1));
  });
});

describe("Discover", () => {
  const shown = [...new Set([...PATH_ROW, ...PATH_WALL.flat()])];

  it("knows every saint on the wall, once, and has his picture", () => {
    expect(PATH_WALL.flat()).toHaveLength(new Set(PATH_WALL.flat()).size);
    expect(pathSaints().map((s) => s.slug)).toEqual(shown);
    for (const slug of shown) {
      expect(SAINTS.some((s) => s.slug === slug), slug).toBe(true);
      expect(kept(PATH_OWN_FACE[slug] ?? coverFile(slug)), slug).toBe(true);
    }
  });

  it("says what he said his yes to, and what each of the two saints' own pages says", () => {
    expect(PATH_DISCOVER.line).toBe("The Apostles, and those they taught.");
    expect(PATH_DISCOVER.says).toBe("St. Ignatius and St. Polycarp learned from the Apostle John himself. Read them, and the saints of every century since.");
    for (const slug of ["ignatius-of-antioch", "polycarp-of-smyrna"]) {
      const saint = SAINTS.find((s) => s.slug === slug)!;
      // "St." ends no sentence: "disciples of St. John the Theologian".
      expect(`${saint.shortBio} ${saint.life.join(" ")}`.replace(/\bSt\. /g, "St "), slug).toMatch(/(disciple|taught|learned|hearer|heard)[^.]*John|John[^.]*(disciple|taught|learned|hearer|heard)/i);
    }
  });

  it("puts under each name a time and a fact that saint's own page gives", () => {
    const century = (n: number) => `${n}${n % 100 > 10 && n % 100 < 14 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th")} century`;
    for (const slug of shown) {
      const saint = SAINTS.find((s) => s.slug === slug)!;
      const own = JSON.stringify(saint);
      const [when, fact] = PATH_WHO[slug].split(" · ");
      const years = [...`${saint.born ?? ""} ${saint.reposed ?? ""}`.matchAll(/\d{2,4}/g)].map((y) => century(Math.ceil(Number(y[0]) / 100)));
      // His page dates St. Clement by an emperor: the third year of Trajan is AD 100.
      if (saint.reposed === "In the third year of Trajan") years.push(century(1));
      expect(own.includes(when) || years.includes(when), `${slug}: ${when}, ${saint.born}, ${saint.reposed}`).toBe(true);
      if (slug === "polycarp-of-smyrna") expect(own).toMatch(/Apostle John|John the Theologian/);
      else if (slug === "clement-of-rome") expect(saint.shortBio).toContain("after the apostles, who had seen them");
      else if (slug === "gregory-of-nyssa") expect(saint.shortBio).toContain("brother of St. Basil");
      else if (slug === "theotokos") expect(own).toMatch(/Virgin/);
      else expect(own, `${slug}: ${fact}`).toContain(fact);
    }
    expect(Object.keys(PATH_WHO).sort()).toEqual([...shown].sort());
  });

  it("keeps a phone's first tap on a face to itself, before the site takes it for a visitor leaving", () => {
    // The site listens on the document, capturing: it dims the link (RouteTransition) and may ask about the app (AppNudge).
    const row = readFileSync(join(process.cwd(), "components/marketing/front/path/PathDiscover.tsx"), "utf8");
    expect(row).toContain('window.addEventListener("click", named, true)');
    expect(row).toMatch(/e\.preventDefault\(\);\s*e\.stopPropagation\(\);/);
  });

  it("shows no picture that may not stand on the page that sells Purify", () => {
    for (const slug of shown) {
      const own = PATH_OWN_FACE[slug];
      expect(barred(own ? cutFrom(/([\w-]+)\.v\d+/.exec(own)![1]) : coverFile(slug)), slug).toBe(false);
    }
    // Two more, found on 2026-12-27: Hilandar's on Mount Athos, and one whose home nobody names.
    for (const slug of ["apostle-matthew", "cyril-of-alexandria"]) expect(shown).not.toContain(slug);
  });

  it("refuses a listed picture by its file, and lets another picture of the same saint stand", () => {
    expect(barred(coverFile("ignatius-of-antioch"))).toBe(true);
    expect(barred("covers/feelings/despondency.v1.jpg")).toBe(true);
    expect(barred(coverFile("anthony-the-great"))).toBe(false);
  });
});

describe("The words over the door", () => {
  const inside = (file: string) => JSON.parse(readFileSync(join(process.cwd(), file), "utf8"));
  // Accents, vowel signs, points and capitals are an edition's own, and the way a people writes them today is not a word changed.
  const bare = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/\u0671/g, "\u0627").replace(/[^\p{L} ]/gu, "").toLowerCase();
  const come = (locale: string) => bare(inside(`lib/i18n/messages/${locale}.json`)["home.path.come"]);

  it("are the site's Bible's, where the page says they stand", () => {
    expect(john.verses.find((v) => v.n === PATH_COME.from)?.text).toContain("He saith unto them, Come and see.");
    expect(come("en")).toBe("come and see");
  });

  it("are each people's own, in the languages the site keeps a Bible of", () => {
    // The Greek of the Patriarchate counts one verse more by here.
    const bibles = { ru: ["ru-synodal", 39], sr: ["sr-danicic-karadzic", 39], es: ["es-reina-valera-1909", 39], pt: ["pt-almeida-1911", 39], el: ["grc-lxx-patriarchal", 40], ar: ["ar-van-dyck", 46] } as const;
    for (const [locale, [bible, n]] of Object.entries(bibles)) {
      const verses: [number, string][] = inside(`public/bibles/${bible}/john.json`).chapters[0];
      expect(bare(verses.find(([at]) => at === n)?.[1] ?? ""), locale).toContain(come(locale));
      expect(PATH_COME.said[locale] ?? PATH_COME.from, locale).toBe(n);
    }
  });
});

describe("The page's own files", () => {
  // A plain value a file of the browser's exports reaches a part drawn on the server as nothing at all, and says so nowhere:
  // the first sentence stood in Arabic with its full stop on the wrong side.
  it("keep plain values out of the files of the browser", () => {
    const dir = join(process.cwd(), "components/marketing/front/path");
    const browser = readdirSync(dir).filter((f) => /\.tsx?$/.test(f) && readFileSync(join(dir, f), "utf8").startsWith('"use client"'));
    expect(browser.length).toBeGreaterThan(5);
    for (const f of browser) expect(readFileSync(join(dir, f), "utf8").match(/^export (?:const|let) .*/gm), f).toBeNull();
  });
});
