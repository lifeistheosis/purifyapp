import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import departedFile from "@/data/prayers/rules/departed.json";
import thanksgivingFile from "@/data/prayers/rules/thanksgiving.json";
import { withDepartedNames } from "@/lib/prayers/commemoration";
import { RULE_FILES } from "@/lib/prayers/library";
import { getRuleMeta, planIdParams } from "@/lib/prayers/rules";
import { serviceArt } from "@/lib/prayers/serviceArt";
import type { Prayer, Rule } from "@/lib/prayers/types";

// The prayers after Communion and the prayers for the departed (2.1), held to
// the printed book: Hapgood's Service Book (1906), pages 123 to 126, 559, 565,
// 568 and 569. The scan's own text of those pages stands in two records under
// docs/editorial/ingest-review/. Where the scan misreads a page the place is
// listed here (READ), found by eye on the page image.
//
// So every paragraph a reader sees is the page's, letter for letter and in the
// page's order, and whatever a page prints and the app does not show is named.
// The plan and its reasons: docs/plans/v2.1/two-prayers.md.

const thanksgiving = thanksgivingFile as Rule;
const departed = departedFile as Rule;

const RECORDS = path.join(process.cwd(), "docs", "editorial", "ingest-review");
const record = (name: string) => fs.readFileSync(path.join(RECORDS, name), "utf8").replace(/\r\n/g, "\n");
const liturgy = record("hapgood-divine-liturgy.md");
const own = record("hapgood-two-prayers.md");

/** What the scan got wrong: the printed page, the scan, the page. Each stands once on its page. */
const READ: readonly [number, string, string][] = [
  [123, "O God. {Thrice.)", "O God. (Thrice.)"],
  [123, "the goqd things", "the good things"],
  // The older record joins the hyphen too; the book prints it wherever the word stands whole (page 566).
  [124, "lovingkindness", "loving-kindness"],
  [124, "all glory. •", "all glory."],
  [124, "the Gentil£s,", "the Gentiles,"],
  [125, "in heaven. Hallowed", "in heaven, Hallowed"],
  [125, "on earth. As it", "on earth, As it"],
  [125, "our trespasses. As we", "our trespasses, As we"],
  [126, "(Twelve times)", "(Twelve times.)"],
  [559, "upon us. {Thrice.)", "upon us. (Thrice.)"],
  [559, "have mercy. {Thrice.)", "have mercy. (Thrice.)"],
  [559, "in heaven. Hallowed", "in heaven, Hallowed"],
  [559, "our trespasses. As we", "our trespasses, As we"],
  [568, "have mercy. {Thrice^ Bless.", "have mercy. (Thrice.) Bless."],
  [569, "eternal! {Thrice.)", "eternal! (Thrice.)"],
];

/** A printed page as running text: no running head, broken words rejoined, no speaker's name, 1906's space before a stop closed. */
function page(n: number): string {
  // The older record counts the scan's leaves: the printed page and 39.
  const inLiturgy = n < 200;
  const [text, title] = inLiturgy ? [liturgy, `### Page ${n + 39}\n`] : [own, `### Page ${n}\n`];
  const at = text.indexOf(title);
  expect(at, title).toBeGreaterThan(0);
  const next = text.indexOf("\n### Page ", at + title.length);
  const lines = text
    .slice(at + title.length, next < 0 ? undefined : next)
    .trim()
    .split("\n");
  let out = (inLiturgy ? lines.slice(1) : lines)
    .join("\n")
    .replace(/([a-z])-\n([a-z])/g, "$1$2")
    .replace(/\s+/g, " ")
    .replace(/ ([;:,.!?])/g, "$1")
    .replace(/\b(?:Priest|Deacon|Reader|Choir)\. /g, "")
    .trim();
  for (const [where, scan, print] of READ) {
    if (where !== n) continue;
    expect(out.split(scan).length - 1, `page ${n}: "${scan}"`).toBe(1);
    out = out.replace(scan, () => print);
  }
  return out;
}

const paragraphs = (rule: Rule, id: string) => {
  const p = rule.prayers.find((x) => x.id === id);
  expect(p, id).toBeDefined();
  return p!.text!.split("\n\n");
};

/** Finds each paragraph in the text after the one before it, and gives back what stands between them. */
function follow(text: string, words: string[]): string[] {
  const between: string[] = [];
  let from = 0;
  for (const w of words) {
    const at = text.indexOf(w, from);
    expect(at, w).toBeGreaterThanOrEqual(0);
    between.push(text.slice(from, at).trim());
    from = at + w.length;
  }
  between.push(text.slice(from).trim());
  return between.filter(Boolean);
}

describe("the prayers after Communion", () => {
  it("are every prayer the book prints there, word for word and in its order, with nothing left out but its headings and rubrics", () => {
    const text = [123, 124, 125, 126].map(page).join(" ");
    const left = follow(text, thanksgiving.prayers.flatMap((p) => p.text!.split("\n\n")));
    expect(left).toEqual([
      expect.stringMatching(/^The Priest holdeth the cross for the People to kiss, .* he reciteth the Post-Communion Prayers\.$/),
      "A Prayer of St. Basil the Great.",
      "A Prayer of St. Simeon Metaphrastis.",
      "Another Prayer.",
      "Another Prayer, to the Most Holy Birth-giver of God.",
      "The Hymn {Tropdr) of Dismissal, in Tone V.:",
      "Collect-Hymn {Konddk), in Tone VI.:",
      "\\_But if the Liturgy of St. Basil the Great hath been used, this Hymn {Tropdr), in Tone I.:",
      "Collect-Hymn {Konddk), in Tone IV.:",
      "] Hymn to the Holy Birth-giver of God (^Bogorbditcheti).",
      expect.stringMatching(/^The Priest and Deacon wash their hands at the appointed place; .* the proper Hymn for the Day\. Then;$/),
    ]);
  });

  it("are named by the book's headings, or by their first words, and St. Basil's hymns stand under the book's own line", () => {
    const text = [123, 124, 125, 126].map(page).join(" ");
    for (const id of ["st-basil", "st-simeon", "to-the-birth-giver", "o-protection"]) expect(text, id).toContain(thanksgiving.prayers.find((p) => p.id === id)!.title);
    for (const id of ["i-thank-thee", "thy-holy-body", "now-lettest-thou", "more-honourable"]) {
      const title = thanksgiving.prayers.find((p) => p.id === id)!.title;
      expect(paragraphs(thanksgiving, id).some((w) => w.startsWith(title)), id).toBe(true);
    }
    const basil = thanksgiving.prayers.find((p) => p.id === "st-basil-hymns")!;
    expect(basil.instruction).toBe("But if the Liturgy of St. Basil the Great hath been used:");
    expect(text).toContain(basil.instruction!.slice(0, -1));
  });
});

describe("the prayers for the departed", () => {
  const of = (...ids: string[]) => ids.flatMap((id) => paragraphs(departed, id));
  const [ourFather, forThine] = of("our-father");

  it("open as the book opens them on page 559, where page 568 sends the reader", () => {
    const [before, after] = follow(page(559), [...of("trisagion"), ourFather]);
    // The scan's page 559 begins the General Service of Prayer, and goes on after the Lord's Prayer.
    expect(before).toMatch(/^\(molieben\) Bless, Master\. .* save our souls, O Good One\.$/);
    expect(after).toMatch(/^For thine is the kingdom,/);
    expect(page(568)).toMatch(/^O Holy God, Holy Mighty, Holy Immortal One, have mercy upon us\. \{Thrice\.\) Glory\.\.\. O all-holy Trinity,.* Our Father,\.\.\. \{See page 559\.\)/);
  });

  it("are pages 568 and 569 in their order, without the litany, the deacon's and the priest's short calls, and his blessing", () => {
    const left = follow(page(568), [forThine, ...of("souls-of-the-righteous", "more-honourable")]);
    expect(left).toEqual([
      expect.stringMatching(/\{See page 559\.\)$/),
      expect.stringMatching(/^The Litany\. Have mercy upon us, O God, .* O most holy Birth-giver of God, save us\.$/),
      "Glory to thee, O Christ-God, our hope; glory to thee.",
      // The call for the blessing, left out with it, and a smudge at the foot of the page.
      'Bless. 2 "^',
    ]);
    expect(follow(page(569), of("memory-eternal"))).toEqual([
      expect.stringMatching(/^The Priest bestoiveth the Benediction\. May he who hath power over both the living and the dead, .* he is good and loveth mankind\.$/),
    ]);
  });

  it("carry the prayer the litany calls for whole, with its closing words and the Amen, as page 565 prints it", () => {
    const [before, between, after] = follow(page(565), of("god-of-spirits"));
    expect(before).toBe("And when the Litany is finished the Priest, bowing his head, readeth, secretly, the Prayer:");
    expect(between).toBe("Exclamation.");
    expect(after).toMatch(/^Alleluia, in the Eighth Tone\./);
    expect(of("god-of-spirits").at(-1)).toMatch(/^For thou art the Resurrection, .* and unto ages of ages\. Amen\.$/);
    // Page 568 sends the reader there for both.
    expect(page(568)).toContain("(Seepage 565.)");
    expect(page(568)).toMatch(/For thou art the Resurrection, and the .* Life,\.\.\. \{See p\. 565\.\)/);
  });

  it("stand under the Lord laid in the tomb, as their row in the prayer book does", () => {
    expect(serviceArt("departed").slug).toBe("entombment");
  });
});

describe("both", () => {
  it("say which pages they come from, and name no tone, since the books differ", () => {
    expect(thanksgiving.source).toContain("Houghton Mifflin, Boston, 1906, pages 123 to 126.");
    expect(departed.source).toContain("Houghton Mifflin, Boston, 1906, pages 568 and 569");
    expect(departed.source).toContain("on pages 559 and 565.");
    for (const rule of [thanksgiving, departed]) expect(JSON.stringify(rule), rule.id).not.toMatch(/\bTone\b/);
  });

  it("say that the priest says the last words of the Lord's Prayer, as the book does wherever it names who speaks", () => {
    for (const rule of [thanksgiving, departed]) {
      expect(rule.prayers.find((p) => p.id === "our-father")!.instruction, rule.id).toBe("The priest says the last words, from “For thine is the kingdom.”");
      expect(paragraphs(rule, "our-father")[1], rule.id).toMatch(/^For thine is the kingdom,/);
    }
    for (const n of [559, 568]) expect(own.slice(own.indexOf(`### Page ${n}\n`)), String(n)).toMatch(/^Priest\. For thine is the kingdom,/m);
  });

  it("are pages of their own, in the registry by the name the file has", () => {
    for (const rule of [thanksgiving, departed]) {
      const meta = getRuleMeta(rule.id)!;
      expect(meta.title, rule.id).toBe(rule.title);
      expect(meta.estimatedMinutes, rule.id).toBe(rule.estimatedMinutes);
      expect(meta.planned, rule.id).toBeUndefined();
      expect(planIdParams(), rule.id).toContainEqual({ planId: rule.id });
    }
  });
});

describe("the names a reader keeps for their departed", () => {
  const takes = departed.prayers.filter((p) => p.names === "departed");

  it("stand where the book prints NN., and nowhere else", () => {
    // "O God of spirits" says them twice, in the prayer and in its closing words.
    expect(takes.map((p) => [p.id, p.text!.split("NN.").length - 1])).toEqual([["god-of-spirits", 2], ["memory-eternal", 1]]);
    for (const rule of Object.values(RULE_FILES)) {
      for (const p of rule.prayers) expect((p.text ?? "").includes("NN."), `${rule.id}/${p.id}`).toBe(p.names === "departed");
    }
  });

  it("are set in as written, and the line that says what NN. means goes with it", () => {
    const [god, memory] = takes.map((p) => withDepartedNames(p, ["Eleni", " Georgios ", ""]));
    expect(god.text).toContain("give rest to the souls of thy departed servants, Eleni, Georgios, in a place of brightness,");
    expect(god.text).toContain("the Repose of thy departed servants, Eleni, Georgios, O Christ our God,");
    expect(memory.text).toContain("to the souls of thy servants, Eleni, Georgios, departed this life;");
    for (const p of [god, memory]) expect(p.instruction, p.id).toBeUndefined();
    // Nothing else of the prayer moves.
    takes.forEach((p, i) => expect([god, memory][i].text!.replaceAll("Eleni, Georgios", "NN.")).toBe(p.text));
    expect(withDepartedNames(takes[0], ["$& {name}"]).text).toContain("servants, $& {name}, in a place");
  });

  it("leave the prayer as printed, with that line, when none are kept, and never touch another prayer", () => {
    for (const p of takes) {
      expect(p.instruction, p.id).toBe("NN. stands for the names of the departed you pray for.");
      for (const none of [[], ["  "]]) expect(withDepartedNames(p, none), p.id).toBe(p);
    }
    const other: Prayer = { id: "x", title: "x", text: "NN.", instruction: "x" };
    expect(withDepartedNames(other, ["Eleni"])).toBe(other);
  });

  it("are set there by the page, from the reader's own list", () => {
    const reader = fs.readFileSync(path.join(process.cwd(), "components", "prayers", "PrayerRuleReader.tsx"), "utf8");
    expect(reader).toContain('const departed = useIntentions("departed");');
    expect(reader).toContain("prayer={withDepartedNames(p, departed.map((n) => n.name))}");
  });
});
