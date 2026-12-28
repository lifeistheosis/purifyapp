// The front page under its first screen, drawn whole in every language, as the server sends it (2.1; its words and
// pictures are held in frontPath.test.ts beside this). A checker who built none of it found on 2026-12-27 that the round
// arrow led nowhere and that each of these could break with every test still passing. How it moves once its script is
// there is held in a browser: tests/smoke/front-page.spec.ts.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { OpeningArrow } from "@/components/marketing/front/OpeningArrow";
import { FrontPath } from "@/components/marketing/front/path/FrontPath";
import { FIRST_PIECE, SHARED_PLACE } from "@/components/marketing/front/path/look";
import { ART } from "@/lib/art/art";
import { chantBySlug } from "@/lib/chants/registry.server";
import { getMessages } from "@/lib/i18n";
import { LOCALES } from "@/lib/i18n/locales";
import { SAINTS } from "@/lib/saints/saints";
import { STORE_LINKS, STORE_RATINGS_DEFAULT, type StoreRatings } from "../storeRatings";
import { PATH_ASK, PATH_CHURCH, PATH_DISCOVER } from "../frontPath";
import { pathFather, pathPictures, pathSaints, pathVerses } from "../frontPath.server";

vi.mock("server-only", () => ({}));

const ROOT = process.cwd();
const FRONT = "components/marketing/front";
const text = (file: string) => readFileSync(join(ROOT, file), "utf8");
const REVIEW = { id: "made-up", store: "appStore", name: "A reader", month: "2026-12", stars: 5, title: "Made up", quote: "Made up for this test." } as const;

async function page(locale: string, ratings: StoreRatings = STORE_RATINGS_DEFAULT): Promise<string> {
  const messages = getMessages(locale);
  const path = await FrontPath({ messages, locale, ratings, reviews: [REVIEW] as never });
  return renderToStaticMarkup(createElement(MessagesProvider, { locale, messages } as never, createElement(OpeningArrow), path));
}

/** Each run of words, picture's words and spoken name in a page, with the language that holds there and whether it is seen. */
function saidIn(html: string): { what: "text" | "alt" | "aria-label"; words: string; lang: string | null }[] {
  const out: ReturnType<typeof saidIn> = [];
  const open: (string | null)[] = [null];
  const plain = (s: string) => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").trim();
  for (const [, end, tag, attrs, words] of html.matchAll(/<(\/?)([a-z][\w-]*)((?:"[^"]*"|[^">])*)>|([^<]+)/gi)) {
    if (words !== undefined) {
      if (plain(words)) out.push({ what: "text", words: plain(words), lang: open[open.length - 1] });
      continue;
    }
    if (end) {
      open.pop();
      continue;
    }
    const lang = / lang="([^"]*)"/.exec(attrs)?.[1] ?? open[open.length - 1];
    for (const what of ["alt", "aria-label"] as const) {
      const said = new RegExp(` ${what}="([^"]*)"`).exec(attrs)?.[1];
      if (said) out.push({ what, words: plain(said), lang });
    }
    if (!attrs.endsWith("/") && !/^(?:img|source|br|input|hr|link|meta)$/.test(tag)) open.push(lang);
  }
  expect(open, "every element is closed").toHaveLength(1);
  return out;
}

let en = "";
beforeAll(async () => {
  en = await page("en");
});

describe("what the page's script looks for", () => {
  const files = [FRONT, `${FRONT}/path`].flatMap((dir) => readdirSync(join(ROOT, dir)).filter((f) => /\.tsx?$/.test(f)).map((f) => `${dir}/${f}`));

  it("is there: the arrow under the opening leads to the first piece, and to nothing that has gone", () => {
    expect(/<h2 id="([^"]+)"/.exec(en)?.[1]).toBe(FIRST_PIECE);
    const names = files.flatMap((f) => [...text(f).matchAll(/getElementById\(([^)]+)\)/g)].map((m) => `${f}: ${m[1]}`));
    // The mist asks for the title, which is the opening's own.
    expect(names).toEqual([`${FRONT}/FrontMist.tsx: "front-title"`, `${FRONT}/OpeningArrow.tsx: FIRST_PIECE`]);
    expect(text(`${FRONT}/FrontTitle.tsx`)).toContain('id="front-title"');
  });

  it("is there: every mark it finds its parts by", () => {
    // Set by the script itself, on parts found by another mark.
    const own = ["data-wait", "data-coming"];
    const marks = new Set(files.flatMap((f) => [...text(f).matchAll(/(?:querySelector(?:All)?(?:<[^(]*>)?|closest(?:<[^(]*>)?)\("([^"]+)"/g)].flatMap((m) => [...m[1].matchAll(/\[(data-[\w-]+)/g)].map((d) => d[1]))));
    expect(marks.size).toBeGreaterThan(3);
    for (const mark of marks) if (!own.includes(mark)) expect(en.includes(` ${mark}=`), mark).toBe(true);
  });
});

describe("the page before its script, or without it", () => {
  const css = text(`${FRONT}/path/path.css`).replace(/\/\*[\s\S]*?\*\//g, "");

  it("comes with nothing put by: the script alone says what waits and whose words are shown", () => {
    expect(en).not.toMatch(/ data-(?:wait|coming|shares|going)=/);
  });

  it("hides nothing in its styles that the script has not put by", () => {
    // Every rule that makes something unseen, and the mark its script gives first. A picture under Learn is unseen until it
    // is the one shown, and the first of them comes shown.
    const unseen = [...css.matchAll(/([^{}]+)\{[^{}]*?(?:opacity: 0|visibility: hidden)[;\s]/g)].map((m) => m[1].trim()).filter((s) => !/^(?:from|to|\d+%)$/.test(s));
    expect(unseen.length).toBeGreaterThan(3);
    for (const rule of unseen) expect(rule === ".path-icon" || rule === ".path-saint::after" || /\[data-(?:wait|shares|going)/.test(rule), rule).toBe(true);
    expect(en).toMatch(/<img[^>]*data-shown="true"[^>]*class="path-icon"/);
    // Whether a browser runs scripts says nothing of whether ours has come.
    expect(css).not.toContain("scripting");
  });

  it("keeps the words in one place on the same windows in its script and in its styles", () => {
    const place = css.indexOf(`@media ${SHARED_PLACE} {`);
    expect(place).toBeGreaterThan(0);
    expect(css.indexOf("position: sticky")).toBeGreaterThan(place);
    expect(css.slice(0, place)).not.toContain("data-shares");
  });
});

describe("the page's doors", () => {
  it("each lead to a page that is there", () => {
    const routes = new Set<string>();
    const walk = (dir: string, at: string) => {
      for (const f of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
        if (f.isDirectory()) walk(`${dir}/${f.name}`, /^\(.*\)$/.test(f.name) ? at : `${at}/${f.name}`);
        else if (f.name === "page.tsx") routes.add(at || "/");
      }
    };
    walk("app", "");
    const saints = new Set(SAINTS.map((s) => s.slug));
    const kept = (href: string) => {
      if (routes.has(href)) return true;
      const [, room, slug, more] = href.split("/");
      if (room === "saints") return !more && routes.has("/saints/[slug]") && saints.has(slug);
      if (room === "theology") return !more && routes.has("/theology/[topic]") && existsSync(join(ROOT, `data/theology/${slug}.json`));
      if (room === "chants") return !more && routes.has("/chants/[slug]") && !!chantBySlug(slug);
      if (room === "bible") return existsSync(join(ROOT, `data/bible/${slug}/${more}.json`));
      return false;
    };
    const stores = new Set(Object.values(STORE_LINKS).map((s) => s.replace(/&/g, "&amp;")));
    const hrefs = [...new Set([...en.matchAll(/<a[^>]* href="([^"]+)"/g)].map((m) => m[1]))].filter((h) => !stores.has(h));
    expect(hrefs.length).toBeGreaterThan(30);
    expect(hrefs.filter((h) => !kept(h))).toEqual([]);
    // Two of Learn's three stand behind its button.
    expect(PATH_CHURCH.map((c) => c.href).filter((h) => !kept(h))).toEqual([]);
    expect(kept("/theology/holy-churches")).toBe(false);
  });
});

describe("the stars", () => {
  const with_ = (appStore: { rating: number; count: number }, googlePlay: { rating: number; count: number }) =>
    page("en", { appStore: { ...STORE_RATINGS_DEFAULT.appStore, ...appStore }, googlePlay: { ...STORE_RATINGS_DEFAULT.googlePlay, ...googlePlay } });
  const heard = (html: string) => saidIn(html).map((s) => s.words).join(" / ");
  const great = (html: string) => [...html.matchAll(/class="path-great-n">([^<]*)</g)].map((m) => m[1]);

  it("are one figure while both stores say the same", async () => {
    expect(great(await with_({ rating: 5, count: 14 }, { rating: 5, count: 38 }))).toEqual(["5.0"]);
  });

  it("are each store's own, beside its own name and count, when the two differ", async () => {
    const html = await with_({ rating: 4.9, count: 14 }, { rating: 4.6, count: 38 });
    expect(great(html)).toEqual(["4.9", "4.6"]);
    expect(heard(html)).toMatch(/4\.9 \/ App Store: Rated 4\.9 out of 5 \/ 14 ratings[^/]*App Store[^/]* \/ 4\.6 \/ Google Play: Rated 4\.6 out of 5 \/ 38 [^/]*Google Play/);
  });

  it("are not there for a store with no ratings, nor at all when neither has any: never a zero", async () => {
    const one = await with_({ rating: 0, count: 0 }, { rating: 4.8, count: 38 });
    expect(great(one)).toEqual(["4.8"]);
    expect(heard(one)).not.toMatch(/\b0\.0|\/ 0 /);
    const none = await with_({ rating: 0, count: 0 }, { rating: 0, count: 0 });
    expect(great(none)).toEqual([]);
    expect(heard(none)).not.toMatch(/\b0\.0|\/ 0 /);
    expect(none).toContain('id="path-app"');
  });
});

describe("the words for whoever hears the page", () => {
  it("say what each picture shows; one with its name beside it is silent", () => {
    const shown = [...en.matchAll(/<img[^>]*>/g)].map((m) => ({ src: / src="([^"]+)"/.exec(m[0])![1], alt: / alt="([^"]*)"/.exec(m[0])?.[1] }));
    expect(shown.length).toBeGreaterThan(20);
    expect(shown.filter((i) => i.alt === undefined)).toEqual([]);
    const speaks = shown.filter((i) => i.alt).map((i) => i.src);
    for (const file of [`/front/${PATH_CHURCH[0].picture}.v1.webp`, "/front/chanters.v2.webp", "/front/phone-paul.v1.webp", "/front/door.v2.webp"]) expect(speaks).toContain(file);
    expect(speaks).toHaveLength(4);
    // The other two of Learn come once the piece is near, by the same line of its file.
    for (const { picture } of PATH_CHURCH) expect(pathPictures()[picture].length).toBeGreaterThan(40);
  });

  it.each(LOCALES.filter((l) => l.code !== "en").map((l) => l.code))("in %s mark as English whatever stands there in English", async (locale) => {
    const said = saidIn(await page(locale));
    const verses = await pathVerses();
    const ours = [
      ...[PATH_ASK.asks, PATH_ASK.answers, PATH_ASK.same, PATH_CHURCH[0].line, PATH_CHURCH[0].says, PATH_DISCOVER.line, PATH_DISCOVER.says],
      ...[pathFather().name, verses[verses.length - 1].work, pathPictures().chalice, ART.chants.alt, ART.start.alt],
      ...verses.map((v) => v.text),
      ...pathSaints().map((s) => s.name),
    ].map((s) => s.trim());
    const found = new Set(said.map((s) => s.words));
    expect(ours.filter((w) => !found.has(w))).toEqual([]);
    expect(said.filter((s) => ours.includes(s.words) && s.lang !== "en")).toEqual([]);
  });
});

describe("the four bishops of today, by name", () => {
  // As docs/plans/v2.1/desktop/front-page/names.md found each people writing them. A new bishop is a new line in all of them.
  const NAMES: Record<string, string> = {
    ar: "ثيوفيلوس الثالث | يوحنا العاشر | ثيودوروس الثاني | برثلماوس",
    bg: "Теофил III | Йоан X | Теодор II | Вартоломей",
    de: "Theophilos III. | Johannes X. | Theodoros II. | Bartholomäus",
    el: "Θεόφιλος Γ΄ | Ιωάννης Ι΄ | Θεόδωρος Β΄ | Βαρθολομαίος",
    en: "Theophilos III | John X | Theodoros II | Bartholomew",
    es: "Teófilo III | Juan X | Teodoro II | Bartolomé",
    fil: "Teofilo III | Juan X | Teodoro II | Bartolome",
    fr: "Théophile III | Jean X | Théodore II | Bartholomée",
    hu: "III. Theophilosz | X. János | II. Teodór | Bartholomaiosz",
    id: "Teofilos III | Yohanes X | Teodoros II | Bartolomeus",
    it: "Teofilo III | Giovanni X | Teodoro II | Bartolomeo",
    ka: "თეოფილე III | იოანე X | თეოდორე II | ბართლომე",
    ne: "थियोफिलस तेस्रो | यूहन्ना दशौँ | थियोडोरस दोस्रो | बार्थोलोमाइ",
    pl: "Teofil III | Jan X | Teodor II | Bartłomiej",
    pt: "Teófilo III | João X | Teodoro II | Bartolomeu",
    ro: "Teofil al III-lea | Ioan al X-lea | Teodor al II-lea | Bartolomeu",
    ru: "Феофил III | Иоанн X | Феодор II | Варфоломей",
    sr: "Теофило III | Јован X | Теодор II | Вартоломеј",
    tr: "III. Theophilos | X. Yuhanna | II. Theodoros | Bartholomeos",
    uk: "Феофіл III | Іоанн X | Феодор II | Варфоломій",
    ur: "تھیوفیلوس سوم | یوحنا دہم | تھیوڈورس دوم | برتلمائی",
  };

  it("is written in every language as that language writes it, and stands on the page so", async () => {
    expect(Object.keys(NAMES).sort()).toEqual(LOCALES.map((l) => l.code as string).sort());
    for (const [locale, names] of Object.entries(NAMES)) {
      const m = getMessages(locale);
      expect(["jerusalem", "antioch", "alexandria", "constantinople"].map((c) => m[`study.history.succession.now.${c}`]).join(" | "), locale).toBe(names);
    }
    for (const name of NAMES.ru.split(" | ")) expect(await page("ru")).toContain(name);
  });
});
