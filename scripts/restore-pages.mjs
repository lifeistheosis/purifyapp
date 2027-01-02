// Pages a transcription lost, put back where they belong (January 2, 2027).
//
// A text taken from the web can have lost whole pages of the printed book: the sentence before the gap runs straight into the
// sentence after it, and nothing in the file says so. What was lost is read from the scan of the printed page, twice, into
// a record (docs/plans/update-notes/library/restored/<work>.json), and this puts the record into the work's file.
//
// A reader's place, highlight and note are kept by section and paragraph (lib/saints/annotations.ts, lib/reader/position.ts),
// so no paragraph may take the number another one had:
//
//   before the first page put back   every paragraph keeps its number.
//   from there to the section's end  the paragraphs stand on new numbers, past the last one the section ever had, and the
//                                    old ones stay behind, empty, as a footnote taken out leaves its slot.
//   a homily that had run on inside the one before it is a section of its own again, by its own number.
//
// So an old number always means the old words. Where they stand now is printed for lib/saints/restoredPlaces.ts, which moves
// what a reader kept (lib/saints/layoutMoves.ts) and an old link with it:
//
//   runs   [section, first, last, the section now, the first one's number now]
//   cuts   [section, paragraph, from this character on, the section now, the paragraph now, the characters before them there]
//          for a paragraph whose words no longer stand together: a page was lost in the middle of it.
//
//   node scripts/restore-pages.mjs <record.json> [--root <tree>] [--apply] [--places]
//
// Run without --apply it says what it would do. With it, the work's file is written, and into the record how every run of
// moved paragraphs began (`openings`), so a test can hold each one to its new number. A record already put in is refused: its
// two ends no longer meet.

import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const blank = (t) => !t || !t.trim();

/**
 * How each paragraph of a run begins, as one short mark: its first twenty letters, or as many as stand before the place where
 * it was cut. Taken from the text as it was, and asked of the new one by lib/saints/__tests__/restoredPlaces.test.ts.
 */
export const openings = (texts) => createHash("sha1").update(texts.map((t) => t.toLowerCase().replace(/[^a-z]/g, "").slice(0, 20)).join("|")).digest("hex").slice(0, 12);

/** The work with its lost pages back, and where every old paragraph stands now. Pure: nothing is read or written. */
export function restore(work, record) {
  const runs = [];
  const cuts = [];
  const out = [];
  const once = (text, words, what) => {
    const at = text.indexOf(words);
    if (at < 0 || text.indexOf(words, at + 1) >= 0) throw new Error(`${what}: ${at < 0 ? "not found" : "stands more than once"}: ${words.slice(0, 60)}`);
    return at;
  };

  for (const section of work.sections) {
    const gaps = record.gaps.filter((g) => g.from.n === section.n);
    if (!gaps.length) {
      out.push(section);
      continue;
    }
    const old = section.paragraphs;
    // A paragraph as it will stand, and which characters of which old paragraph it holds: { i, at, pos, len }.
    let atoms = old.map((text, i) => ({ text, src: blank(text) ? [] : [{ i, at: 0, pos: 0, len: text.length }] }));
    for (const g of gaps) {
      const what = `${record.work} ${g.id}`;
      const x = atoms.findIndex((a) => a.src?.some((s) => s.i === g.from.i) && a.text.includes(g.from.ends));
      const y = atoms.findIndex((a, k) => k >= x && a.src?.some((s) => s.i === g.to.i) && a.text.includes(g.to.begins));
      if (x < 0 || y < 0) throw new Error(`${what}: its two ends are not both here; is it put in already?`);
      const a = once(atoms[x].text, g.from.ends, what) + g.from.ends.length;
      const z = once(atoms[y].text, g.to.begins, what);
      const between = x === y ? atoms[x].text.slice(a, z) : atoms[x].text.slice(a) + atoms.slice(x + 1, y).map((k) => k.text).join("") + atoms[y].text.slice(0, z);
      if (!blank(between)) throw new Error(`${what}: words of ours stand between its two ends: ${between.slice(0, 80)}`);
      const head = atoms[x].text.slice(0, a).trimEnd();
      const before = { text: head, src: atoms[x].src.filter((s) => s.pos < head.length).map((s) => ({ ...s, len: Math.min(s.len, head.length - s.pos) })) };
      const after = { text: atoms[y].text.slice(z), src: atoms[y].src.filter((s) => s.pos + s.len > z).map((s) => (s.pos >= z ? { ...s, pos: s.pos - z } : { i: s.i, at: s.at + z - s.pos, pos: 0, len: s.len - (z - s.pos) })) };
      const put = g.text.map((t) => (typeof t === "string" ? { text: t, src: [] } : { heading: t }));
      const join = (p, q) => ({ text: `${p.text} ${q.text}`, src: [...p.src, ...q.src.map((s) => ({ ...s, pos: s.pos + p.text.length + 1 }))] });
      if (g.first === "joins") put[0] = join(before, put[0]);
      else put.unshift(before);
      if (g.last === "joins") put[put.length - 1] = join(put[put.length - 1], after);
      else put.push(after);
      atoms = [...atoms.slice(0, x), ...put, ...atoms.slice(y + 1)];
    }

    // What stays in this section, and each homily that had run on inside it.
    const parts = [{ n: section.n, atoms: [] }];
    for (const a of atoms) {
      if (a.heading) parts.push({ n: a.heading.homily, heading: a.heading.heading, atoms: [] });
      else parts[parts.length - 1].atoms.push(a);
    }
    const now = new Map(); // old slot -> [{ at, n, i, pos }]
    const say = (a, n, i) => a.src.forEach((s) => now.set(s.i, [...(now.get(s.i) ?? []), { at: s.at, n, i, pos: s.pos }]));
    for (const part of parts) {
      const words = part.atoms.filter((a) => !blank(a.text));
      if (part.n !== section.n) {
        words.forEach((a, k) => say(a, part.n, k));
        out.push({ n: part.n, title: record.titles[part.n], paragraphs: words.map((a) => a.text) });
        continue;
      }
      // The paragraphs that are where they were, one by one from the first: some words or a page put back may have made one
      // longer, but all it had stands in it still, from its first word.
      const one = (i) => atoms.filter((k) => k.src?.some((s) => s.i === i)).length === 1;
      const stays = (a, i) => (blank(old[i]) ? blank(a.text) : one(i) && a.src[0]?.i === i && a.src[0].at === 0 && a.src[0].pos === 0);
      let kept = 0;
      while (kept < part.atoms.length && kept < old.length && stays(part.atoms[kept], kept)) kept += 1;
      const rest = part.atoms.slice(kept).filter((a) => !blank(a.text));
      const paragraphs = rest.length || parts.length > 1 ? [...part.atoms.slice(0, kept).map((a) => a.text), ...old.slice(kept).map(() => ""), ...rest.map((a) => a.text)] : part.atoms.map((a) => a.text);
      part.atoms.slice(0, kept).forEach((a, k) => say(a, section.n, k));
      rest.forEach((a, k) => say(a, section.n, old.length + k));
      out.push({ ...section, paragraphs });
    }

    for (const [i, places] of [...now].sort((p, q) => p[0] - q[0])) {
      const first = places.find((p) => p.at === 0);
      if (!first) throw new Error(`${record.work} ${section.n}:${i}: its first words are nowhere`);
      if (first.pos !== 0) throw new Error(`${record.work} ${section.n}:${i}: its first words do not begin a paragraph`);
      if (first.n !== section.n || first.i !== i) {
        const last = runs[runs.length - 1];
        if (last && last[0] === section.n && last[2] === i - 1 && last[3] === first.n && first.i - last[4] === i - last[1]) last[2] = i;
        else runs.push([section.n, i, i, first.n, first.i]);
      }
      for (const p of places) if (p !== first && (p.n !== first.n || p.i !== first.i)) cuts.push([section.n, i, p.at, p.n, p.i, p.pos]);
    }
  }

  // A title that named another verse than the one the homily stands on, as the printed page has it.
  for (const [n, t] of Object.entries(record.retitled ?? {})) {
    const k = out.findIndex((s) => s.n === Number(n));
    if (out[k]?.title !== t.was) throw new Error(`${record.work} ${n}: its title is not "${t.was}"`);
    out[k] = { ...out[k], title: t.now };
  }

  const sections = out.sort((a, b) => a.n - b.n);
  // Single words and letters the transcription lost or broke, each where its paragraph stands now.
  const movedTo = (n, i) => {
    const r = runs.find((x) => x[0] === n && i >= x[1] && i <= x[2]);
    return r ? [r[3], r[4] + i - r[1]] : [n, i];
  };
  for (const w of record.words ?? []) {
    const spots = [movedTo(w.n, w.i), ...cuts.filter((c) => c[0] === w.n && c[1] === w.i).map((c) => [c[3], c[4]])];
    const spot = spots.find(([n, i]) => sections.find((s) => s.n === n).paragraphs[i].includes(w.ours));
    if (!spot) throw new Error(`${record.work} ${w.n}:${w.i}: not found: ${w.ours}`);
    const s = sections.find((x) => x.n === spot[0]);
    const at = once(s.paragraphs[spot[1]], w.ours, `${record.work} ${w.n}:${w.i}`);
    s.paragraphs = s.paragraphs.map((p, k) => (k === spot[1] ? p.replace(w.ours, () => w.print) : p));
    // Words that stood twice, and are left where the edition has them: [from character of ours, section, paragraph, characters before].
    for (const [from, n, i, pos] of w.stand ?? []) cuts.push([w.n, w.i, at + from, n, i, pos]);
  }
  cuts.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
  const was = new Map(work.sections.map((s) => [s.n, s.paragraphs]));
  const began = runs.map(([n, first, last]) =>
    openings(
      was.get(n).slice(first, last + 1).map((t, k) => {
        const cut = cuts.find((c) => c[0] === n && c[1] === first + k);
        return cut ? t.slice(0, cut[2]) : t;
      }),
    ),
  );
  return { work: { ...work, sections }, runs, cuts, began };
}

const args = process.argv.slice(2);
if (args[0] && !args[0].startsWith("--") && import.meta.url.endsWith(path.basename(process.argv[1]))) {
  const root = args.includes("--root") ? args[args.indexOf("--root") + 1] : process.cwd();
  const record = JSON.parse(fs.readFileSync(args[0], "utf8"));
  const file = path.join(root, "data", "saints", `${record.work}.json`);
  const before = JSON.parse(fs.readFileSync(file, "utf8"));
  const { work, runs, cuts, began } = restore(before, record);
  const count = (w) => w.sections.reduce((n, s) => n + s.paragraphs.reduce((m, p) => m + (p.trim() ? p.trim().split(/\s+/).length : 0), 0), 0);
  console.log(`${record.work}: ${before.sections.length} sections and ${count(before)} words, now ${work.sections.length} and ${count(work)}; ${runs.length} runs of paragraphs moved, ${cuts.length} paragraphs were two`);
  if (args.includes("--places")) console.log(JSON.stringify({ runs, cuts }));
  if (args.includes("--out")) fs.writeFileSync(args[args.indexOf("--out") + 1], `${JSON.stringify(work, null, 2)}\n`);
  if (args.includes("--apply")) {
    fs.writeFileSync(file, `${JSON.stringify(work, null, 2)}\n`);
    fs.writeFileSync(args[0], `${JSON.stringify({ ...record, openings: began }, null, 1)}\n`);
  }
}
