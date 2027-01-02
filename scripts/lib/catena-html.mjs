// The Catena Aurea's volumes on Luke (III, 1843) and John (IV, 1845), as the
// Dominican House of Studies' "Aquinas in English" pages give them
// (isidore.co/aquinas/english/CALuke.htm and CAJohn.htm), turned into the shape
// of CCEL's plain text, which scripts/ingest-catena-aurea.mjs reads for
// Matthew and Mark (2.0; his word of 2026-11-30, "add a bunch more
// commentaries"). CCEL holds only volumes I and II.
//
// The pages are the same Oxford translation (J.G.F. and J. Rivington), in
// the public domain by its date. Each chapter opens at an anchor, <a name="N">;
// its lemmas, the Gospel's verses, stand in red paragraphs ("1. Forasmuch as
// many ..."); a rule, <hr>, ends them; then each Father's words stand in a
// paragraph that opens with his name in bold ("<b>BEDE</b>; ..."). This
// writes the chapter as "Chapter N", the lemmas indented as CCEL's are, a
// line of underscores for the rule, and each note as "Label: words", with
// the page's labels turned into the names the ingest already knows. Nothing
// is reworded: tags go, entities are read, and that is all.

/** The pages' labels, to the ingest's own speaker names (SPEAKERS there). "ID" is "the same": the previous speaker. */
export const PAGE_LABELS = {
  BEDE: "Bede",
  AMBROSE: "Ambrose",
  THEOPHYL: "Theophylact",
  THEOPHYLACT: "Theophylact",
  CHRYS: "Chrys",
  CHRYSOSTOM: "Chrys",
  "PSEUDO-CHRYS": "Pseudo-Chrys",
  CYRIL: "Cyril",
  AUG: "Aug",
  AUGUSTINE: "Aug",
  "PSEUDO-AUG": "Pseudo-Aug",
  GREG: "Greg",
  ORIGEN: "Origen",
  BASIL: "Basil",
  "PSEUDO-BASIL": "Pseudo-Basil",
  "GREEK EX": "GreekEx",
  "GREEK EXPOSITOR": "GreekEx",
  EUSEBIUS: "Eusebius",
  "TITUS BOST": "Titus",
  "TITUS BOSTRENSIS": "Titus",
  "GREG NYSS": "Nyssen",
  "GREG. NYSS": "Nyssen",
  "GREG NAZ": "Nazianzen",
  "GREG. NAZ": "Nazianzen",
  GLOSS: "Gloss",
  ATHAN: "Athanasius",
  ATHANASIUS: "Athanasius",
  MAXIM: "Maximus",
  "ISIDORE PELEUS": "Pelusiot",
  JEROME: "Jerome",
  DAMASCENE: "Damascene",
  EPIPHAN: "Epiphanius",
  CYPRIAN: "Cyprian",
  "DIONYSIUS AR": "Pseudo-Dionysius",
  ALCUIN: "Alcuin",
  HILARY: "Hilary",
  HAYMO: "Haymo",
  "EX GESTIS CONCILII EPHESINI": "Ephesus",
  "EX GESTIS CONC. EPH": "Ephesus",
  // Names the pages print without bold, at a paragraph's head.
  DAMAS: "Damascene",
  NYSS: "Nyssen",
  "CLEM. ALEX": "ClementAlex",
  "DION. ALEX": "DionysiusAlex",
  // Names the pages print without bold in the middle of a paragraph (SLIPS makes them bold).
  ORIG: "Origen",
  "TITUS. BOST": "Titus",
  MAX: "Maximus",
  DIONYS: "Pseudo-Dionysius",
  DIDYMUS: "Didymus",
  CHYRS: "Chrys",
};

/**
 * The pages' own slips, put right before they are read (January 2, 2027). A reader met each of them: a note that began
 * "US; " or "AS. ", a note of St. Maximus' that was the end of "Maximinus", two of St. Gregory's that began in the middle of
 * "congregation", and the words of Titus of Bostra, Origen and others under St. John Chrysostom's, St. Ambrose's or
 * St. Bede's name.
 * @type {ReadonlyArray<readonly [RegExp, string]>}
 */
export const SLIPS = [
  // Half of a name in bold, half not.
  [/<b>MAXIM<\/b> US(?=;)/g, "<b>MAXIM</b>"],
  [/<b>ATHAN<\/b> AS(?=\.)/g, "<b>ATHAN</b>"],
  // Bold inside a word: no name at all.
  [/\bcon <b>GREG<\/b> ation\b/g, "congregation"],
  [/<b>MAXIM<\/b> inus\b/g, "Maximinus"],
  // A name parted by the end of a paragraph.
  [/\bGREEK\s*(?:<\/p>\s*)?<p>\s*EX\./g, "<p><b>GREEK EX</b>."],
  // A name in plain capitals after another writer's words.
  [/(?<=[.;?!)\w]\s)(JEROME|GREEK EX|ORIG|TITUS\.? BOST|DAMAS|MAX|DIONYS|DIDYMUS|CHYRS|ID)(?=[.;] \S)/g, "<b>$1</b>"],
];

/** A paragraph that opens with a known name in plain capitals ("DAMAS. It were not good ..."): the name and the words. */
function plainLabel(words) {
  const m = PLAIN_HEAD.exec(words);
  return m ? { name: PAGE_LABELS[m[1]], text: m[2] } : null;
}

/** The known names, longest first ("CLEM. ALEX" before "CLEM"), as they open a plain paragraph; never "ID" there. */
const PLAIN_HEAD = new RegExp(
  `^(${Object.keys(PAGE_LABELS)
    .filter((k) => k !== "ID")
    .sort((a, b) => b.length - a.length)
    .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|")})\\.?[;.]?\\s+(\\S[\\s\\S]*)$`,
);

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", mdash: "—", ndash: "–", hellip: "…" };

/** A fragment of the page as plain words: tags gone, entities read, spaces made one. */
export function plain(fragment) {
  return fragment
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, name) => ENTITIES[name.toLowerCase()] ?? m)
    .replace(/\s+/g, " ")
    .trim();
}

/** The page as CCEL's plain text: "Chapter N", the lemmas indented, a rule, then "Label: words" notes. Unknown labels are kept as written. */
export function catenaHtmlToText(page) {
  const html = SLIPS.reduce((text, [slip, right]) => text.replace(slip, right), page);
  const out = [];
  const chapters = [...html.matchAll(/<a [^>]*name="(\d{1,2})"[^>]*>/gi)];
  if (!chapters.length) throw new Error("no chapter anchors in the page");
  for (let c = 0; c < chapters.length; c += 1) {
    const n = Number(chapters[c][1]);
    const body = html.slice(chapters[c].index + chapters[c][0].length, c + 1 < chapters.length ? chapters[c + 1].index : html.length);
    out.push("", `Chapter ${n}`, "");
    let last = null;
    // The rule that ends a run of lemmas. The pages draw it, <hr>, only now and
    // then; the notes after a run that has none are still its notes, so a rule
    // is written wherever words follow a lemma.
    let afterLemma = false;
    const rule = () => {
      out.push("", "_".repeat(40), "");
      afterLemma = false;
    };
    // Each <hr> ends a run of lemmas; each <p> is a lemma, a note, or a note's next paragraph.
    for (const piece of body.split(/(<hr\s*\/?>)/i)) {
      if (/^<hr/i.test(piece)) {
        rule();
        continue;
      }
      // Split at the whole opening tag, <p> or <p style="...">, so what follows is the paragraph itself.
      for (const para of piece.split(/<p\b[^>]*>/i)) {
        const words = plain(para);
        if (!words || /^CHAPTER [IVXLC]+$/.test(words)) continue;
        const lemma = /^(\d{1,3})\.\s+\S/.test(words) && /^\s*<span[^>]*color:\s*#ff0000/i.test(para);
        if (lemma) {
          out.push(`   ${words}`);
          afterLemma = true;
          continue;
        }
        if (afterLemma) rule();
        // A paragraph often holds several Fathers in turn, each opening at his
        // name in bold (873 of Luke's do). Every bold name begins a note of its
        // own, so no Father's words are ever folded into another's.
        const parts = para.split(/(<b>[^<]{1,60}<\/b>)/i);
        const before = plain(parts[0]);
        const named = before ? plainLabel(before) : null;
        if (named) {
          last = named.name;
          out.push(`${named.name}: ${named.text}`, "");
        } else if (before) out.push(before, "");
        for (let i = 1; i < parts.length; i += 2) {
          const label = plain(parts[i]).replace(/\.$/, "");
          const name = label === "ID" ? last : (PAGE_LABELS[label] ?? label.replace(/\s+/g, "-"));
          last = name;
          const text = plain(parts[i + 1] ?? "").replace(/^[;.,:]\s*/, "");
          if (name && text) out.push(`${name}: ${text}`, "");
        }
      }
    }
  }
  return out.join("\n");
}
