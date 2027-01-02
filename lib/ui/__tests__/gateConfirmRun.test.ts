import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { SHORT_CARD_H, cardNameSize } from "@/components/saints/web/WebCard";
import { emWidth } from "@/lib/reading/coverText";
import { saintWeb, webSlugs } from "@/lib/saints/web";
import {
  BOX,
  BOX_LINES,
  CENTER_BOX,
  LABEL_SHARE,
  MIDDLE_SHARE,
  NAME_LINE,
  NARROWEST,
  SOFT,
  WORD_FIT,
  linesOf,
  middleLines,
  nameLines,
  nameRuns,
  webLayout,
  type WebNode,
} from "@/lib/saints/webLayout";
import { asWorn } from "@/lib/looks/__tests__/asWorn";

/**
 * The gate's confirm run (Admin, 2026-11-12, 05:40 to 09:27 UTC, export
 * 872724aa3) and Admin's sweep of the pages the walks never reach: the fails
 * that fell to Updates 2 (the arbiter's 09:31 UTC), each held here so the next
 * edit cannot put it back before a walk is run. Each case fails on the code
 * that run walked.
 */

const ROOT = process.cwd();
const CSS = asWorn().replace(/\/\*[\s\S]*?\*\//g, "");

describe("a chant's words switch (fail 9, Psalm 117)", () => {
  it("draws the parts not chosen in the design's quiet, which reads 4.5:1 or more on every look", () => {
    // Until 2.2 they were a share of the ink, 55 of a hundred, which read 3.40:1 on Light. The quiet is measured on every
    // look and every ground of the design by lib/looks/__tests__/looks.test.ts.
    const css = fs.readFileSync(path.join(ROOT, "components/chants/words-view.css"), "utf8");
    expect(css).toMatch(/\.words-view > button \{[^}]*color: var\(--quiet\);/);
    expect(css).not.toContain("color-mix");
  });
});

describe("the saints' webs (fail 4, the 119 webs)", () => {
  type Rect = { left: number; right: number; top: number; bottom: number };
  const overlap = (a: Rect, b: Rect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  const webs = webSlugs().map((slug) => saintWeb(slug)!);
  const nameOf = (n: WebNode) => (n.kind === "saint" ? n.person.short : n.name);

  it("give every name the lines it takes, and keep every box clear of every other", () => {
    // 43 webs cut a long name at its second line ("Holy Apostle and Evangelist John", "Eustratius, Auxentius,
    // Eugene, Mardarius and Orestes"); the box held two. Each box now holds the lines its name takes on the
    // narrowest phone, the middle saint's name in its share of the web, and nothing meets.
    // 122 from 2026-12-18: the stories of St Nino and Hagia Sophia gave three saints a web.
    // 124 from 2026-12-19: St Paisios and St Arsenius of Cappadocia, joined.
    // 125 from 2026-12-19: one of the archangels added that day, named in other Lives.
    // 133 with the ten great saints (docs/plans/saints/README.md), named in the Lives and the history already here.
    // 136 from 2027-01-02: the lives of Malachi and St Polyeuctus (N52) name the Forerunner and St Euthymius.
    // 137 from 2027-01-02: the life of the Apostle Timothy (N52) names St Paul and St John the Theologian.
    // 139 from 2027-01-02: the life of St Xenia of Rome (N52) names St Paul, and St Xenia of St Petersburg.
    // 142 from the same day: St Vincent, St Hermenegild and St Leander of Spain (N51) name St Hosius and St Gregory the Great.
    // 150 with the next seven of Spain (lib/saints/__tests__/webTags.test.ts says which).
    // 151 from the same day: the life of Sts Cyrus and John (N52) names St Sophronius and St Cyril of Alexandria.
    expect(webs.length).toBe(151);
    let long = 0;
    for (const web of webs) {
      const lines = web.nodes.map((n) => nameLines(nameOf(n)));
      long += lines.filter((l) => l > BOX_LINES).length;
      const layout = webLayout(web.nodes.length, { names: lines, middle: middleLines(web.center.short) });
      const middle: Rect[] = [
        { ...CENTER_BOX[0], top: layout.center.y + CENTER_BOX[0].top, bottom: layout.center.y + CENTER_BOX[0].bottom },
        { ...CENTER_BOX[1], top: layout.center.y + CENTER_BOX[1].top, bottom: layout.center.y + layout.middleDown },
      ];
      const boxes: Rect[] = layout.places.map((p, i) => ({ left: p.x - BOX.half, right: p.x + BOX.half, top: p.y - BOX.up, bottom: p.y + BOX.down + Math.max(0, lines[i] - BOX_LINES) * NAME_LINE }));
      for (const [i, b] of boxes.entries()) {
        expect(b.top, `${web.center.slug} #${i}`).toBeGreaterThanOrEqual(0);
        expect(b.bottom, `${web.center.slug} #${i}`).toBeLessThanOrEqual(layout.height);
        for (const m of middle) expect(overlap(b, m), `${web.center.slug}: ${nameOf(web.nodes[i])} on the middle saint`).toBe(false);
        for (let j = i + 1; j < boxes.length; j++) expect(overlap(b, boxes[j]), `${web.center.slug}: ${nameOf(web.nodes[i])} and ${nameOf(web.nodes[j])}`).toBe(false);
      }
    }
    expect(long).toBeGreaterThan(20);
  });

  it("draw the names unclamped, and the middle saint's name in its share of the web", () => {
    const web = fs.readFileSync(path.join(ROOT, "components/saints/web/WebConstellation.tsx"), "utf8");
    expect(web).not.toContain("line-clamp-2");
    expect(web).not.toContain("w-[180px]");
    expect(web.match(/w-\[46\.15%\]/g)?.length).toBe(3);
    expect(Math.round(MIDDLE_SHARE * 10000) / 100).toBe(46.15);
    // The lines under the names are counted too since the final check (lib/saints/__tests__/webTags.test.ts).
    expect(web).toMatch(
      /webLayout\(nodes\.length, \{\s*names: nodes\.map\(\(n\) => nameLines\(n\.kind === "saint" \? n\.person\.short : n\.name\)\),\s*tags: nodes\.map\(\(n\) => tagLines\(tagOf\(n, t\)\)\),\s*middle: middleLines\(center\.short\),\s*\}\)/,
    );
  });

  it("break a word too wide for a saint's label on the narrowest phone at its syllable, and keep it whole wherever it fits", () => {
    // At 320 a label is 71px and "Constantinople" 85.5 at the name's 11.5px: unclamped, it ran past its label
    // into the middle saint's name on nine webs (export d1b3255d5: St Agatho's, St Maximus's and seven more).
    const label = NARROWEST * LABEL_SHARE;
    const wide = new Set<string>();
    for (const web of webs) {
      for (const n of web.nodes) {
        const name = nameOf(n);
        const runs = nameRuns(name);
        expect(runs.map((r) => r.text).join("").replaceAll(SOFT, ""), name).toBe(name);
        // A word, or the part of one before or after its hyphen, where the browser may break ("Trophy-bearer").
        for (const word of name.split(/\s+/).flatMap((w) => w.split(/(?<=-)/))) {
          if (emWidth(word, "sans") * 11.5 <= label * WORD_FIT) continue;
          wide.add(word);
          const run = runs.find((r) => r.wide && r.text.replaceAll(SOFT, "") === word);
          expect(run, `${web.center.slug}: "${word}" in ${name} has no break`).toBeDefined();
          const pieces = run!.text.split(SOFT);
          expect(pieces.length, word).toBe(2);
          // Each piece fits the label, the first with the hyphen the break draws.
          for (const [i, piece] of pieces.entries()) expect(emWidth(i === 0 ? `${piece}-` : piece, "sans") * 11.5, piece).toBeLessThanOrEqual(label * WORD_FIT);
        }
      }
      // The middle saint's words stand whole in his share of the web, and a card's name in its face.
      const words = (text: string) => text.split(/\s+/).flatMap((w) => w.split(/(?<=-)/));
      for (const word of words(web.center.short)) expect(emWidth(word, "serif") * 16, word).toBeLessThanOrEqual(NARROWEST * MIDDLE_SHARE * WORD_FIT);
      for (const n of web.nodes) {
        const name = n.kind === "saint" ? n.person.name : n.name;
        for (const word of words(name)) expect(emWidth(word, "serif") * cardNameSize(name), word).toBeLessThanOrEqual(165 * WORD_FIT);
      }
    }
    expect([...wide].sort()).toEqual(["Amphilochius", "Bartholomew", "Chrysogonus", "Constantinople", "Hermenegild", "Thessalonica", "Velichkovsky", "Wonderworker"]);
    // Drawn as a block of its own (WebName), on the web and in the copies that glide when the web changes.
    const web = fs.readFileSync(path.join(ROOT, "components/saints/web/WebConstellation.tsx"), "utf8");
    expect(web).toContain('run.wide ? <span key={i} className="inline-block">{run.text}</span> : run.text');
    expect(web.match(/<WebName name=\{/g)?.length).toBe(3);
    // Its lines are counted as drawn: "Second Council of Constantinople" takes four at 320.
    expect(nameLines("Second Council of Constantinople")).toBe(4);
    expect(nameLines("Amphilochius of Iconium")).toBe(3);
  });

  it("ink the web's names and the lines under them whole, in every look: they stand over the middle icon's light", () => {
    const web = fs.readFileSync(path.join(ROOT, "components/saints/web/WebConstellation.tsx"), "utf8");
    expect(web).toContain('const NAME_CLASS = "mt-1.5 font-sans text-[calc(11.5px/var(--letters,1))] font-semibold leading-[1.22] text-ink";');
    // Read whole since the final check (fail 5): no truncate, its own line height (lib/saints/__tests__/webTags.test.ts).
    expect(web).toContain('const TAG_CLASS = "mt-0.5 max-w-full font-sans text-[calc(10.5px/var(--letters,1))] leading-[1.5] text-ink";');
  });

  it("name every kind on the key whole, the track swiping where the parts do not fit", () => {
    const key = fs.readFileSync(path.join(ROOT, "components/saints/web/WebKey.tsx"), "utf8");
    expect(key).not.toContain("truncate");
    expect(key).toContain("overflow-x-auto");
    expect(key).toContain("flex-[1_0_auto]");
    // A part sized to its words is still a finger's width: "All 7" was 43px at 320 (St Eustathius's web, the hold of
    // 2026-11-12, export 7f250fd40).
    expect(key).toContain("saint-web-key-part tap-press flex min-w-11 flex-[1_0_auto]");
  });

  it("show the card's name whole in its short face, for every saint on every web", () => {
    const card = fs.readFileSync(path.join(ROOT, "components/saints/web/WebCard.tsx"), "utf8");
    expect(card).toContain('style={{ fontSize: `calc(${cardNameSize(name)}px / var(--letters, 1))` }}');
    expect(card).not.toMatch(/truncate[^"]*text-body/);
    for (const web of webs) {
      for (const n of web.nodes) {
        const name = n.kind === "saint" ? n.person.name : n.name;
        const size = cardNameSize(name);
        const lines = linesOf(name, 165, size, "serif");
        // The face: its top padding, the name's lines at 1.25, the 5px gap and the line under it.
        expect(4 + lines * size * 1.25 + 5 + 16, `${web.center.slug}: ${name} at ${size}px, ${lines} lines`).toBeLessThanOrEqual(SHORT_CARD_H);
      }
    }
  });

  it("stand the card and its handle over the page, its line read over the brightest icon", () => {
    const card = fs.readFileSync(path.join(ROOT, "components/saints/web/WebCard.tsx"), "utf8");
    expect(card).toContain("saint-web-sheet saint-web-card fixed inset-x-3 z-40");
    expect(card).toContain("saint-web-handle saint-web-pull fixed left-1/2 z-40");
    expect(card).toContain("text-detail font-medium leading-4 text-ink");
  });

  it("stand the card on the look's own card, with no light of the saint's icon behind its words", () => {
    // The card had the chosen saint's icon as a light behind it, and a white one brought the line under the name to 4.49:1
    // (the hold of 2026-11-12). The one design has no light in a card (docs/plans/update-notes/system/system.md), so its quiet
    // lines stand on `card`, where every look holds them (lib/looks/__tests__/looks.test.ts).
    const card = fs.readFileSync(path.join(ROOT, "components/saints/web/WebCard.tsx"), "utf8");
    expect(card).not.toContain("saint-web-card-light");
    expect(CSS).not.toContain("saint-web-card-light");
    expect(CSS).toMatch(/\.saint-web-card \{[^}]*background: var\(--card\);/);
  });
});
