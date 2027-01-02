import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { HISTORY_ERAS } from "@/lib/history/events";
import {
  FIRST_ATTESTED,
  PAGES,
  rowsInOrder,
  SAME_YEARS,
  servedInEnglish,
  succession,
  successionByEra,
  SUCCESSION_ROWS,
  SUCCESSION_SOURCE,
  THE_CALL,
} from "@/lib/history/succession";
import { getSaint, SAINTS } from "@/lib/saints/saints";

// His word, 2026-12-02: "i want you to make a full entire lineage from one of
// our patriarchs all the way back to jesus". The line is the Ecumenical
// Patriarchate's own list (data/history/succession/constantinople.json), read
// by lib/history/succession.ts and drawn by components/history/SuccessionLine.tsx.

const read = (f: string) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const line = succession();
const byName = (name: string) => line.find((b) => b.name === name)!;
const GREEK = /[Ͱ-Ͽἀ-῿]/;

describe("the line of Constantinople's bishops, from the Patriarchate's own list", () => {
  it("keeps the list row for row, as the Patriarchate publishes it", () => {
    expect(SUCCESSION_SOURCE.publisher).toBe("The Ecumenical Patriarchate of Constantinople");
    expect(SUCCESSION_SOURCE.url).toBe("https://orthodoxcouncil.org/list-of-ecumenical-patriarchs.html");
    expect(SUCCESSION_ROWS).toHaveLength(328);
    expect(SUCCESSION_ROWS.filter((r) => r.saint)).toHaveLength(62);
    expect(SUCCESSION_ROWS[0]).toEqual({
      saint: false,
      name: "BARTHOLOMEW, Archbishop of Constantinople-New Rome and Ecumenical Patriarch",
      served: "1991-",
      feast: "11 June",
    });
    expect(SUCCESSION_ROWS.at(-1)).toEqual({
      saint: true,
      name: "Andrew the Apostle and Founder of the Church of Constantinople",
      served: "Α´ αἰών",
      feast: "30 November",
    });
  });

  it("sets every row in order by its years, the same years by the succession, a row with none where the list puts it", () => {
    const ordered = rowsInOrder();
    expect(ordered).toHaveLength(SUCCESSION_ROWS.length);
    for (let i = 1; i < ordered.length; i++) expect(ordered[i].years[0]).toBeGreaterThanOrEqual(ordered[i - 1].years[0]);
    const at = (name: string) => ordered.findIndex((r) => r.name === name);
    // Laurentios (154 to 166) stands among the 600s on the page.
    expect(at("Euzoios")).toBeLessThan(at("Laurentios"));
    expect(at("Laurentios")).toBeLessThan(at("Alypios (Olympios)"));
    // Dometios has no years in the list; it puts him between Titos and Ruphinos I.
    expect(at("Titos")).toBeLessThan(at("Dometios"));
    expect(at("Dometios")).toBeLessThan(at("Ruphinos I"));
    for (const [first, second] of SAME_YEARS) expect(at(first)).toBeLessThan(at(second));
  });

  it("gives each man one place, at his first term, with every term he served", () => {
    expect(line).toHaveLength(268);
    expect(new Set(line.map((b) => b.id)).size).toBe(line.length);
    // Every row with years is one term of one man, and none is lost.
    const terms = line.flatMap((b) => b.served);
    expect(terms).toHaveLength(SUCCESSION_ROWS.filter((r) => r.served.trim() !== "--").length);
    expect(byName("Cyril I Lucaris").served).toEqual([
      "1612 (overseer)",
      "1620–1623",
      "1623–1633",
      "1633–1634",
      "1634–1635",
      "1637–1638",
    ]);
    expect(byName("Parthenius IV").served).toHaveLength(5);
    expect(byName("Paul I").served).toEqual(["337–339, 341–342, 346–351"]);
    expect(byName("Dometios").served).toEqual([]);
  });

  it("reads the list's Greek notes in English", () => {
    expect(line.some((b) => b.served.some((s) => GREEK.test(s)))).toBe(false);
    expect(servedInEnglish("Α´ αἰών")).toBe("1st century");
    expect(byName("Athanasius IV").served).toEqual(["1679 (12 days)"]);
    expect(byName("Matthew II").served.at(-1)).toBe("1603 (a few days)");
    expect(byName("Gennadios II Scholarios").served[0]).toBe("spring 1454–1456");
  });

  it("opens with today's Patriarch and ends with the Apostle Andrew, the first of the line", () => {
    const [today] = line;
    expect(today).toMatchObject({ name: "Bartholomew", title: "Archbishop of Constantinople-New Rome and Ecumenical Patriarch", today: true, start: 1991 });
    // The list's feast for him is his name day, not a saint's feast.
    expect(today.feast).toBeUndefined();
    expect(line.filter((b) => b.today)).toHaveLength(1);
    const first = line.at(-1)!;
    expect(first).toMatchObject({ name: "Andrew the Apostle", title: "Founder of the Church of Constantinople", saint: true, feast: "November 30", page: "apostle-andrew", first: true });
    expect(line.filter((b) => b.first)).toHaveLength(1);
  });

  it("marks the Church's tradition before Metrophanes, and only there", () => {
    const m = line.findIndex((b) => b.name === FIRST_ATTESTED);
    expect(line[m].traditional).toBe(false);
    expect(line.slice(0, m + 1).every((b) => !b.traditional)).toBe(true);
    expect(line.slice(m + 1).every((b) => b.traditional)).toBe(true);
    expect(line.filter((b) => b.traditional)).toHaveLength(25);
  });

  it("passes through History's own eras, newest first", () => {
    const order = HISTORY_ERAS.map((e) => e.id);
    const eras = successionByEra(line).map((g) => g.era);
    expect(new Set(eras).size).toBe(eras.length);
    for (let i = 1; i < eras.length; i++) expect(order.indexOf(eras[i])).toBeLessThan(order.indexOf(eras[i - 1]));
    expect(eras[0]).toBe("modern");
    expect(eras.at(-1)).toBe("apostolic");
  });

  it("opens the app's own page for a man it has one for, and misses none of them", () => {
    for (const [name, slug] of Object.entries(PAGES)) {
      expect(line.some((b) => b.name === name), name).toBe(true);
      const saint = getSaint(slug);
      expect(saint, slug).not.toBeNull();
      expect(saint!.see === "Constantinople" || slug === "apostle-andrew", slug).toBe(true);
    }
    // A saint the library adds who was bishop of Constantinople joins the line's doors.
    const bishops = SAINTS.filter(
      (s) => s.see === "Constantinople" && /(Arch)?bishop of Constantinople|Patriarchs? of Constantinople/.test(s.epithet ?? ""),
    ).map((s) => s.slug);
    expect(bishops.filter((slug) => !Object.values(PAGES).includes(slug))).toEqual([]);
  });

  it("ends in Christ's call of Andrew, word for word as the app's Bible prints it", () => {
    const chapter = JSON.parse(read("data/bible/matthew/4.json")) as { verses: { n: number; text: string }[] };
    const words = chapter.verses.filter((v) => v.n >= 18 && v.n <= 20).map((v) => v.text).join(" ");
    expect(THE_CALL.text).toBe(words);
    expect(THE_CALL.href).toBe("/bible/matthew/4#v18");
  });
});

describe("the line's page", () => {
  const view = read("components/history/SuccessionLine.tsx");

  // The website's alone until the apps carried it with 2.0, at his word of 2026-12-05: "yes this next build
  // include everything and also include the lineage". Fails on build 106's code.
  it("is in the apps from 2.0, and History's door to it in both", () => {
    const build = read("scripts/native-build.mjs");
    expect(build).not.toContain('["app", "(app)", "history", "apostolic-succession"],');
    // Its old slot stays, empty, so the entries after it keep their places.
    expect(build).toMatch(/\("yes this next build include everything and also include the lineage"\)\.[\s\S]{0,300}\n  null,\n/);
    const history = read("app/(app)/history/page.tsx");
    // The one line in every build that has not the twelve Churches' (N17, lib/history/linesOpen.ts).
    expect(history).toContain('\n        {LINES_OPEN ? <LinesDoor /> : <SuccessionDoor className="mt-4" />}\n        <HistoryFront />');
    expect(history).not.toContain("IS_STATIC_EXPORT");
    expect(read("app/sitemap.ts")).toContain("`${SITE}/history/apostolic-succession`");
  });

  it("names each era as the timeline does, pinned under the bar, and says once where the tradition begins", () => {
    expect(view).toContain('className="history-line ');
    expect(view).toContain('<div className="history-era-head ');
    expect(view).toContain('<T k={eraKey(era, "label")} />');
    expect(view.match(/data-succession-tradition=""/g)).toHaveLength(1);
    expect(view).toContain('<T k="study.history.certainty.traditional-account.label" />');
  });

  it("writes a saint's feast day as the device writes a date, and English words as English", () => {
    expect(view).toContain("<FeastDays days={[feast]} />");
    // Names and years are the list's English, marked so for a reader in Arabic or Urdu.
    expect(view.match(/lang="en" dir="ltr"/g)!.length).toBeGreaterThanOrEqual(6);
  });

  it("has its words in every language", () => {
    const keys = ["bar", "title", "lede", "today", "since", "tradition", "calledBy", "christ", "door"].map((k) => `study.history.succession.${k}`);
    const dir = "lib/i18n/messages";
    for (const file of fs.readdirSync(path.join(process.cwd(), dir)).filter((f) => f.endsWith(".json"))) {
      const catalog = JSON.parse(read(`${dir}/${file}`)) as Record<string, string>;
      for (const k of keys) expect(catalog[k], `${file} ${k}`).toBeTruthy();
      expect(catalog["study.history.succession.since"]).toContain("{year}");
    }
  });

  it("rises into its place at the end only with the app's motion on", () => {
    const css = read("app/globals.css");
    expect(css).toContain(':where([data-motion="full"]) .succession-call {');
    expect(view).toContain('className="succession-call ');
  });
});
