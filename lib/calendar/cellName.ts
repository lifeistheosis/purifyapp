/**
 * A day's first name as the computer's month grid says it (components/calendar/CalendarCell.tsx): without the title in
 * front, so the squares read at a glance, and laid out for the room its square has.
 *
 * A title in two parts goes whole. With its first word alone taken off, July 27 read "and Healer Panteleimon", and the
 * days of the Evangelists Mark, Luke and John and of the Apostle Thomas read as oddly.
 */
const TITLE =
  /^(?:Holy|St\.|Hieromartyr|Venerable-martyr|Great-martyr|Virgin-martyr|Martyr|Prophet|Apostles?|Translation of (?:the )?Relics of(?: (?:St\.|Great-martyr|Apostle))?|Synaxis of(?: the)?|Commemoration of(?: the)?|Feast of(?: the)?)(?: and (?:Healer|Evangelist|Glorious Apostle))?\s+/i;

export function cellName(name: string): string {
  return name.replace(TITLE, "").replace(" and Virgin-martyr ", " and ").trim();
}

/** The soft hyphen: where a word may break, drawn as a hyphen only where it does. */
const SOFT = "\u00AD";
const DOTS = "\u2026";
/** The lines a square has for a name. */
const LINES = 3;

/** Of the consonants between two vowels, those that begin the next syllable together: Metro-phanes, Con-stan-tine. */
const TOGETHER = /(?:(?!^)st|[cpst]h|[bcfgpt]l|(?:[bcdfgkpt]|[cpt]h)r)$/i;

/** English words the rule of syllables would part in the wrong place. */
const PARTED = ["Arch-bishop", "Wonder-worker", "Appear-ance", "Compan-ions", "Sleep-ers", "Patri-archs", "Trans-figu-ra-tion"];

/**
 * A word in its syllables, no piece of it under three letters: "Cha", "ra", "lam", "pus". `close` lets a last "us" go
 * on alone as well: "Porphyri", "us".
 */
export function syllables(word: string, close = false): string[] {
  const pieces: string[] = [];
  let from = 0;
  for (const run of word.matchAll(/\p{L}{8,}/gu)) {
    const letters = run[0];
    const known = PARTED.find((p) => p.replaceAll("-", "").toLowerCase() === letters.toLowerCase());
    const ending = letters.match(/ings?$/)?.index;
    const cuts = known
      ? [...known.matchAll(/-/g)].map((at, i) => at.index - i)
      : ending
        ? [ending]
        : [...letters.matchAll(/[aeiouyă]([^aeiouyă]+)(?=[aeiouyă])/gi)].map(
            (at) => at.index + at[0].length - (TOGETHER.exec(at[1])?.[0].length ?? 1),
          );
    const parts = cuts.filter((at) => at >= 3 && letters.length - at >= 3);
    if (close && letters.endsWith("us")) parts.push(letters.length - 2);
    for (const cut of parts) {
      pieces.push(word.slice(from, run.index + cut));
      from = run.index + cut;
    }
  }
  pieces.push(word.slice(from));
  return pieces;
}

/** The room a square has for a name, and how wide the browser draws a line of it, both in px (components/calendar/useNameRoom.ts). */
export type NameRoom = { px: number; width: (line: string) => number };

/** A name as its square draws it: whole, or as much as three lines hold, with dots at the end. */
export type SquareName = { text: string; whole: boolean };

/**
 * A day's name laid out for its square, 62 to 79px wide on three lines.
 *
 * A word stands whole wherever it fits a line, and only a word wider than its square goes on to the next line, at a
 * syllable and with a hyphen. The browser alone does neither: it never hyphenates an English word that begins with a
 * capital, so it broke the word where the room ended ("Charalampu", and an "s" alone beneath), and given a hyphen for
 * every long word it breaks one to fill a line ("Mary Mag-dalene").
 *
 * A name too long for its three lines is cut here, not by the browser: the dots are part of the words, so an Arabic
 * page has them inside the square, and none follows a hyphen.
 */
export function nameInSquare(name: string, room: NameRoom | null): SquareName {
  const full = cellName(name);
  if (!room) return { text: full, whole: true };
  const lines = fill(full, room);
  if (lines.length <= LINES) return { text: lines.join(""), whole: true };
  // An "us" goes on alone only where the name then stands whole: "Porphyri-us, Bishop of Gaza".
  const closer = fill(full, room, true);
  if (closer.length <= LINES) return { text: closer.join(""), whole: true };

  // The third line, with the rest of the word it was to part, keeps every letter it has room for beside the dots.
  const before = lines.slice(0, LINES - 1).join("");
  const third = lines[LINES - 1] + lines.slice(LINES).join("").split(" ")[0];
  const lead = /^[ \u00AD]?/.exec(third)![0];
  const words = third.slice(lead.length).replaceAll(SOFT, "");
  let end = words.length;
  while (end > 3 && !(room.width(words.slice(0, end) + DOTS) <= room.px && endsWell(words, end))) end -= 1;
  return { text: before + lead + words.slice(0, end) + DOTS, whole: false };
}

/** A name on as many lines as it takes, each as full as the browser will fill it and with the space or the soft hyphen it begins with. */
function fill(name: string, room: NameRoom, close = false): string[] {
  const fits = (line: string) => room.width(line) <= room.px;
  const lines = [{ seen: "", text: "" }];
  for (const [i, word] of name.split(" ").entries()) {
    // The browser goes on after a hyphen of the name's own too: "God-", "Receiver".
    for (const [k, part] of (word.match(/[^-]*-|[^-]+/g) ?? [word]).entries()) {
      const space = i > 0 && k === 0 ? " " : "";
      const pieces = fits(part) ? [part] : syllables(part, close);
      for (let at = 0; at < pieces.length; ) {
        const line = lines[lines.length - 1];
        const lead = at === 0 && line.seen ? space : "";
        let end = pieces.length;
        const seen = () => line.seen + lead + pieces.slice(at, end).join("") + (end < pieces.length ? "-" : "");
        while (end > at && !fits(seen())) end -= 1;
        if (end > at || !line.seen) {
          end = Math.max(end, at + 1);
          line.seen = seen();
          line.text += (at === 0 ? space : SOFT) + pieces.slice(at, end).join(SOFT);
          at = end;
        }
        if (at < pieces.length) lines.push({ seen: "", text: "" });
      }
    }
  }
  return lines.map((line) => line.text);
}

/**
 * Whether a name may be cut at `end`: after a whole word, or in one with three letters of it or more before the dots.
 * Never at a hyphen: "the God" for "the God-Receiver" says another thing ("Equal-to" and "Equal-to-the" do not).
 */
function endsWell(words: string, end: number): boolean {
  const kept = words.slice(0, end);
  const rest = words.slice(end);
  if (/^\p{L}/u.test(rest)) return /\p{L}{3}$/u.test(kept);
  return /[\p{L}\d)']$/u.test(kept) && (!/^[-\d]/.test(rest) || /-(?:to|the)$/.test(kept));
}
