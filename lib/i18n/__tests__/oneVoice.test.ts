import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import de from "../messages/de.json";
import el from "../messages/el.json";
import hu from "../messages/hu.json";
import ro from "../messages/ro.json";

// A language speaks to the reader in one voice: the one most of its own lines already had. Four catalogs had mixed two,
// so a reader was "du" on one page and "Sie" on the next (mended January 2, 2027: German 170 lines, Greek 120,
// Romanian 400, Hungarian 235).
//
// Each test knows the other voice by words that can mean nothing else. Greek's "άνοιξε" is "open" and "it opened", and
// Romanian's "păstrați" is "keep" and "kept": no test can tell those apart, and they are read by eye.

const START = String.raw`(?:^|[.!?:;“„"]\s+)`;
const word = (words: string) => String.raw`(?<![\p{L}\p{M}-])(?:${words})(?![\p{L}\p{M}])`;
/** Each word, with a small first letter and with a capital one. */
const either = (words: string) =>
  words
    .split(" ")
    .map((w) => `[${w[0].toUpperCase()}${w[0]}]${w.slice(1)}`)
    .join("|");

// German: a capital "Sie" or "Ihr" inside a sentence is always the formal "you". At a sentence's start it may be "she"
// or "they".
const FORMAL_DE = /(?<![\p{L}])(Sie|Ihnen|Ihr(?:e[mnrs]?)?)(?![\p{L}])/gu;
const siezen = (line: string) =>
  [...line.matchAll(FORMAL_DE)].some((m) => {
    const before = line.slice(0, m.index).trimEnd();
    return before !== "" && !/[.!?:…“"]$/.test(before);
  });

// Greek: "σου" with a small letter is the reader, "Σου" inside a line is God. After "να", "θα", "δεν" and "μη" stands a
// verb, and one in -εις, -άς or -σαι speaks to a single reader.
const SINGULAR_EL = new RegExp(
  [
    word("σου"),
    String.raw`${START}Σου(?!\p{L})`,
    word(either("εσύ εσένα δες πες βρες βάλε δώσε πάρε στείλε γράψε μάθε ξεκίνα κράτα ρώτα έλα προσευχήσου συνδέσου στάσου θυμήσου μοιράσου αποδέξου")),
    word("[Δδ]οκίμασε ξανά"),
    String.raw`(?<!\p{L})(?:[Νν]α|[Θθ]α|[Δδ]εν|[Μμ]ην?)\s+(?:(?:το|τη|την|τον|τα|τις|τους|μας|με)\s+)?(?!(?:κανείς|εσείς|εμείς|τρεις)(?!\p{L}))\p{L}+(?:εις|είς|άς|εσαι|άσαι)(?!\p{L})`,
  ].join("|"),
  "u",
);

// Romanian: "dumneavoastră" and "vă", and the verbs in -ți that are not taken for a participle.
const PLURAL_RO = new RegExp(
  word(
    [
      String.raw`dumneavoastră|dvs|(?:\p{L}+-)?vă|v-(?:ați|a|am|ar|au|o)`,
      String.raw`(?:puteți|aveți|sunteți|doriți|vreți|veți|faceți|fiți|scrieți|citiți|alegeți|începeți|vedeți|cereți|continuați|adăugați|atingeți|apăsați|ștergeți|spuneți|căutați|deschideți|ascultați|găsiți|încercați|reveniți|trimiteți|răspundeți)(?:-\p{L}+)?`,
    ].join("|"),
  ),
  "iu",
);

// Hungarian: "Ön" in every case, and the polite imperative where a sentence begins or asks to try again.
const FORMAL_HU = new RegExp(
  [
    word("Ön(?:t|nek|nel|ön|ről|höz|től|é|ben|re|ök|öket|öknek)?"),
    String.raw`${START}(?:Jelentkezzen|Válasszon|Válassza|Kezdje|Írjon|Írja|Koppintson|Érintse|Olvassa el|Olvasson|Keressen|Keresse|Nézze|Adja|Adjon|Hozzon|Töltse|Mentse|Kérje|Kérjen|Ellenőrizze|Kövesse|Nyissa|Állítsa|Ossza)(?!\p{L})`,
    word("[Pp]róbálja újra|próbálkozzon"),
  ].join("|"),
  "u",
);

/** A priest who has just been verified is greeted formally, in every language that has the form. */
const A_PRIEST = /^clergy\.welcome\./;

/** The shop's shipping and returns page is legal text: a line of it changes at his word alone. */
const LEGAL = new Set(
  readdirSync(join(process.cwd(), "components/legal"))
    .filter((file) => file.endsWith(".tsx"))
    .flatMap((file) => [...readFileSync(join(process.cwd(), "components/legal", file), "utf8").matchAll(/"([a-z]+\.[A-Za-z0-9.]+)"/g)].map((m) => m[1])),
);

type Voice = { lines: Record<string, string>; reader: string; other: (line: string) => boolean; except: Record<string, RegExp> };

const VOICES: Record<string, Voice> = {
  German: { lines: de, reader: "du", other: siezen, except: {} },
  Greek: {
    lines: el,
    reader: "εσείς",
    other: (line) => SINGULAR_EL.test(line),
    except: {
      "a friend asks a friend": /^(?:invite\.title|come\.other)$/,
      "said to God": /^prayers\.commemorate\.living$/,
    },
  },
  Romanian: {
    lines: ro,
    reader: "tu",
    other: (line) => PLURAL_RO.test(line),
    except: {
      "a reader asks us": /^(?:faq|sectionFaq)\.[^.]+\.q$/,
      "said to several": /^(?:together\.(?:title|talk)|profile\.commonHint|shop\.prayForMyGrandmotherS)$/,
      "Scripture and prayer": /^(?:home\.path\.come|prayers\.eyebrow|ui\.prayWithoutCeasing|widget\.season\.nativity\.line|saints\.intercessionPetition\w*)$/,
      "an iPhone's own buttons": /^widgetTip\.ios\./,
      "you or someone else": /^campaigns\.safety\.line$/,
    },
  },
  Hungarian: { lines: hu, reader: "te", other: (line) => FORMAL_HU.test(line), except: {} },
};

describe("one voice", () => {
  for (const [language, { lines, reader, other, except }] of Object.entries(VOICES)) {
    it(`calls the reader ${reader} in ${language}, on every page`, () => {
      const left = Object.values(except);
      const strays = Object.entries(lines).filter(
        ([key, line]) => other(line) && !A_PRIEST.test(key) && !LEGAL.has(key) && !left.some((named) => named.test(key)),
      );
      expect(strays).toEqual([]);
    });

    it(`names no line of ${language} that needs no leave`, () => {
      const idle = Object.entries(except).filter(([, named]) => !Object.entries(lines).some(([key, line]) => named.test(key) && other(line)));
      expect(idle.map(([why]) => why)).toEqual([]);
    });
  }

  it("tells German's formal you from she and they", () => {
    expect(siezen("Beginnen Sie dort, wo Sie stehen.")).toBe(true);
    expect(siezen("Zurück zu Ihrem Konto")).toBe(true);
    expect(siezen("Ihre Schüler und Nachfolger")).toBe(false);
    expect(siezen("Noch keine Bestellungen. Sie erscheinen hier.")).toBe(false);
    expect(siezen("Sieben kleine Schritte")).toBe(false);
  });

  it("tells Greek's one from its many", () => {
    for (const line of ["Οι σημειώσεις σου", "Γράψε μια σημείωση", "Δεν έχεις ακόμη σημειώσεις.", "Μπορείτε να το αλλάξεις.", "Συνδέσου", "Δοκίμασε ξανά", "Σου στείλαμε έναν σύνδεσμο."])
      expect(SINGULAR_EL.test(line), line).toBe(true);
    for (const line of ["Οι σημειώσεις σας", "Γράψτε μια σημείωση", "Εις χείρας Σου", "Δεν υπάρχει κανείς εδώ.", "Ξεκίνησε στις {date}", "Να μας γράψετε", "Θα σας στείλουμε έναν σύνδεσμο."])
      expect(SINGULAR_EL.test(line), line).toBe(false);
  });

  it("tells Romanian's you from a participle", () => {
    for (const line of ["Contul dumneavoastră", "Conectați-vă", "Puteți încerca din nou.", "Alegeți o rugăciune", "V-ați alăturat", "Vă mulțumim"])
      expect(PLURAL_RO.test(line), line).toBe(true);
    for (const line of ["Contul tău", "Conectează-te", "Cititori blocați", "Clerici verificați", "Sfinți citați", "Notițele păstrați-le", "Sfinții Părinți"])
      expect(PLURAL_RO.test(line), line).toBe(false);
  });

  it("tells Hungarian's formal you from somebody else", () => {
    for (const line of ["Az Ön nyelvén", "Jelentkezzen be a folytatáshoz.", "Nem sikerült. Kérjük, próbálja újra.", "Kész. Olvassa el a maival együtt."])
      expect(FORMAL_HU.test(line), line).toBe(true);
    for (const line of ["A te nyelveden", "Jelentkezz be a folytatáshoz.", "Önkéntes segítség", "Olvassa: {title}", "Kérd a közösséget, hogy imádkozzon veled."])
      expect(FORMAL_HU.test(line), line).toBe(false);
  });
});
