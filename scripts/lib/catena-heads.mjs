// Who speaks in a paragraph of the Catena Aurea, as its edition names him.
//
// Each extract of the Golden Chain opens with its writer's name and often the place: "Jerome, in Matt., v: words". The
// ingest (scripts/ingest-catena-aurea.mjs) read that shape alone: a name, a comma, a place without a colon, a colon. A head
// printed any other way was taken for the next lines of the writer before, so a reader met the medieval Gloss, Paschasius
// or Titus of Bostra under St. Jerome's, St. Ambrose's or St. Gregory's name (found on January 2, 2027). The other ways:
//
//   a verse in the place      "Jerome, Hosea 6:5: This text", where the verse's own colon spoiled the head
//   the editor's bracket      "Cyril [ed. note: ...]: words", which has a colon of its own too
//   a place without a comma   "Gloss. ord.: words", "Aug. Serm.: words", "Dionys. ad Polycarp. Ep. 7: words"
//   another stop              "Chrys.; That", "Hilary:; The", 'Chrys." Because', "HILARY; Or, The veil"
//
// The first two are a rule here. The last two are written out one by one, each as it stands in the source: a guess wide
// enough to take them in would also take a Father's own sentence for a name.

/**
 * The name for words the edition prints under a Father and its own editor could not find in his works ("non occ.", does not
 * occur). Some were written long after him. The ingest leaves them out.
 */
export const NOT_HIS = "Not found in his works";

/**
 * The heads no rule reads: how each opens its paragraph, the name by which the ingest knows the writer (a key of its
 * SPEAKERS), and the place the edition gives.
 * @type {ReadonlyArray<readonly [RegExp, string, string?]>}
 */
export const WRITTEN_OUT = [
  // The Gloss, whatever follows its name: "Gloss. ord.", "Gloss., ap. Anselm", "Gloss. non occ.".
  [/^Glossa?\b[^:]{0,48}:\.?\s+/, "Gloss"],
  // St. Matthew (CCEL, catena1).
  [/^Remigius:\s+/, "Remig"],
  [/^Remig\.\s+(?=Christ is also Booz)/, "Remig"],
  [/^Remig\. see Bed\. in Luc\. 9, 27:\s+/, "Remig"],
  [/^REMIG\.\s+(?=But perhaps some one)/, "Remig"],
  [/^Pseudo-Aug\. , Serm\. 236 in App\.:\s+/, "Pseudo-Aug", "Serm. 236 in App."],
  [/^Pseudo-Athan\., Vigil\. Tapsens\. \([^)]*\):\s+/, "Pseudo-Athanasius"],
  [/^Cyril of Alexandria, Ep\. i\. ad Monachos Egypti\.:\s+/, "Cyril", "Ep. i. ad Monachos Egypti."],
  [/^Jerome, in Isa 7:14;\s+/, "Jerome", "in Isa 7:14"],
  [/^Petrus Alfonsus, Dial\. tit\. 7:\s+/, "Petrus Alfonsus", "Dial. tit. 7"],
  // Matthew 2:1, on fate. The edition names no place, and the words are of Nemesius of Emesa (On the Nature of Man, 35), whose
  // book went under St. Gregory's name in the Middle Ages.
  [/^Gregory Nyss\.:\s+/, NOT_HIS],
  [/^Aug\. Serm\.:\s+/, "Aug", "Serm."],
  [/^Aug\. Quaest\. Ev\., i, 12:\s+/, "Aug", "Quaest. Ev., i, 12"],
  [/^Aug\., City of God, xviii, 49\s+(?=In His Passion)/, "Aug", "City of God, xviii, 49"],
  [/^Isid\. Hisp\. Orig\. 8\. 4:\s+/, "Isid", "Orig. 8. 4"],
  // Matthew 27:6. The book prints "Id." after St. Jerome's words and "Hieron. in loc." in the margin; the page read it as St. Augustine.
  [/^Aug\., Hieron\. in loc\.:\s+/, "Jerome", "in loc."],
  [/^Theod\. non occ\.:\s+/, "Theod", "non occ."],
  [/^Ambrose\. non occ\.:\s+/, NOT_HIS],
  [/^Ambrosiaster Comm\. in 1 Cor 12, 3:\s+/, "Ambrosiaster"],
  [/^Raban\. e Beda in Luc\.:\s+/, "Raban", "e Beda in Luc."],
  [/^Chrys\.: Hom\., xxii:\s+/, "Chrys", "Hom. xxii"],
  [/^Chrys\.\s+(?=That none should think)/, "Chrys"],
  [/^Chrys\., Hom\. lxxviii,\s+(?=In the foregoing)/, "Chrys", "Hom. lxxviii"],
  [/^Chrys\.;\s+(?=That, "While they went)/, "Chrys"],
  [/^Hilary:;\s+/, "Hilary"],
  [/^HILARY;\s+(?=Or, The veil)/, "Hilary"],
  [/^Dionys\. ad Polycarp\. Ep\. 7:\s+/, "Dionys", "ad Polycarp. Ep. 7"],
  [/^\[Bede, in Luc\., 22, 39:\s+/, "Bede", "in Luc., 22, 39"],
  [/^The Council of Ephesus:\s+/, "Council"],
  [/^Second Council of Constantinople, Concil\. Con\. ii\. Collat\. 8:\s+/, "Council"],
  // Matthew 16:18. The editor says of it that it "does not occur in any of S. Cyril's works": words of a later hand about
  // Peter's Church. His bracket stands alone in its paragraph and the words follow in the next.
  [/^Cyril \[ed\. note: This passage is quoted in the Catena from Cyril in Lib\. Thes[^\]]*\]$/, NOT_HIS],
  // St. Mark (CCEL, catena2).
  [/^Jerome: Hierom\. ad Pammach, Epist 57:\s+/, "Jerome", "ad Pammach., Epist. 57"],
  [/^Chrys\."\s+(?=Because indeed)/, "Chrys"],
  // Mark 2:7. The editor: "Nihil tale occurrit in Cyrillo", nothing of the kind occurs in Cyril.
  [/^Cyril \[ed\. note: Nicolai observes on this passage, Nihil tale occurrit in Cyrillo[^\]]*\]:?\s*/, NOT_HIS],
  [/^Pseudo-Jerome;\s+(?=Or by this)/, "Pseudo-Jerome"],
  [/^Bede; see Ambr\. in Luc\. 6, 36:\s+/, "Bede", "see Ambr. in Luc. 6, 36"],
  // Mark 5:6. In the margin: "Greg. non occ."
  [/^Greg\. Nyss\.:\s+/, NOT_HIS],
  // Mark 6:56. The page lost the name; the book has "BEDE; Again, in a mystical sense".
  [/^(?=Again, in a mystical sense, do thou understand by the hem)/, "Bede"],
  // Mark 9:5. The editor: "found neither in St. Chrysostom, nor in Possious' Catena".
  [/^Chrys\. \[ed\. note: This passage is found neither in St\. Chrysostom,[^\]]*\]$/, NOT_HIS],
];

/**
 * Two writers in one paragraph: where the second one's words begin, and the head they get, by the printed book.
 * @type {ReadonlyArray<readonly [RegExp, string]>}
 */
export const RUN_TOGETHER = [
  // Matthew 16:18. "JEROME; And pursuing the metaphor of the rock" in the book; the page says Chrys.
  [/ Chrys\.: (?=And pursuing the metaphor of the rock)/, "Jerome: "],
  [/ (?=Pseudo-Chrys\., Vict\. Ant\. e Cat\. in Marc\.: For they knew)/, ""],
  [/ (?=Theophylact: And when he has sold it)/, ""],
];

/** One paragraph, or two where two writers stand in it. */
export function apart(paragraph) {
  for (const [second, head] of RUN_TOGETHER) {
    const at = paragraph.search(second);
    if (at > 0) return [paragraph.slice(0, at).trim(), head + paragraph.slice(at).replace(second, "").trim()];
  }
  return [paragraph];
}

/** A head with the editor's bracket in it, "Cyril [ed. note: ...]: words". His brackets further on are the cleaner's (scripts/clean-commentary-footnotes.mjs). */
const BRACKET = /^([^:[]{2,110}?)\s*\[(?:ed\.? ?)?note[^\]]*\]\s*(?=:)/i;

/** A mark of the name's that the page left before the words: "; They shall require", ". . Why". */
const STRAY = /^[;,.:\s]+(?=\S)/;

/** A name, perhaps a comma and a place, a colon. A colon between two figures is a verse's and ends nothing. */
const HEAD = /^([A-Z][A-Za-z'’-]{1,24})\.?(?:,\s*((?:[^:]|(?<=\d):(?=\d)){1,90}?))?,?\s*:\.?\s+(.+)$/s;

/**
 * The writer of a paragraph, his place and his words; null where the paragraph only goes on with the writer before.
 * @param {string} paragraph one paragraph, its spaces made one
 * @returns {{ name: string, place: string, words: string } | null}
 */
export function readHead(paragraph) {
  for (const text of [paragraph, paragraph.replace(BRACKET, "$1")]) {
    for (const [open, name, place = ""] of WRITTEN_OUT) if (open.test(text)) return { name, place, words: text.replace(open, "").trim() };
  }
  const m = HEAD.exec(paragraph.replace(BRACKET, "$1"));
  return m ? { name: m[1], place: (m[2] ?? "").trim(), words: m[3].replace(STRAY, "").trim() } : null;
}
