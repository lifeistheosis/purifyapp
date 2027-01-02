import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import bg from "../messages/bg.json";
import de from "../messages/de.json";
import el from "../messages/el.json";
import es from "../messages/es.json";
import fil from "../messages/fil.json";
import fr from "../messages/fr.json";
import hu from "../messages/hu.json";
import id from "../messages/id.json";
import italian from "../messages/it.json";
import ka from "../messages/ka.json";
import ne from "../messages/ne.json";
import pl from "../messages/pl.json";
import pt from "../messages/pt.json";
import ro from "../messages/ro.json";
import ru from "../messages/ru.json";
import sr from "../messages/sr.json";
import tr from "../messages/tr.json";
import uk from "../messages/uk.json";
import ur from "../messages/ur.json";

// A language speaks to the reader in one voice: the one most of its own lines already had. Twelve catalogs had mixed
// two, so a reader was "du" on one page and "Sie" on the next; they were mended on January 2, 2027. Arabic has no such
// pair of words, and is the one language that is not here.
//
// Each pattern knows the OTHER voice by words that can mean nothing else. Greek's "άνοιξε" is "open" and "it opened",
// Romanian's "păstrați" is "keep" and "kept", Spanish's "su" is "your" and "their", and a Turkish or Bulgarian button
// says "open" to one person while the page around it is polite: no test can tell those apart, and they are read by eye.

const START = String.raw`(?:^|[.!?:;“„"]\s+)[¿¡«]?`;
const word = (words: string) => String.raw`(?<![\p{L}\p{M}-])(?:${words})(?![\p{L}\p{M}])`;
/** A command at the head of a sentence. */
const first = (words: string) => String.raw`${START}(?:${words.split(" ").join("|")})(?!\p{L})`;
/** The same command, where the line is a sentence and not the name of a button. */
const said = (words: string) => String.raw`(?=.*[.!?;])${first(words)}`;
/** Each word, with a small first letter and with a capital one. */
const either = (words: string) =>
  words
    .split(" ")
    .map((w) => `[${w[0].toUpperCase()}${w[0]}]${w.slice(1)}`)
    .join("|");
const any = (...patterns: string[]) => new RegExp(patterns.join("|"), "u");

// German: a capital "Sie" or "Ihr" inside a sentence is always the formal "you". At a sentence's start it may be "she"
// or "they".
const FORMAL_DE = /(?<![\p{L}])(Sie|Ihnen|Ihr(?:e[mnrs]?)?)(?![\p{L}])/gu;
const siezen = (line: string) =>
  [...line.matchAll(FORMAL_DE)].some((m) => {
    const before = line.slice(0, m.index).trimEnd();
    return before !== "" && !/[.!?:…“"]$/.test(before);
  });

/** In every language, these may keep the other voice. */
const EVERYWHERE: Record<string, RegExp> = {
  "a priest who has just been verified is greeted formally": /^clergy\.welcome\./,
  "said to God, or to a saint": /^(?:prayers\.(?:rule\.(?:evening|before-sleep)\.description|commemorate\.living)|saints\.intercessionPetition\w*|home\.path\.come)$/,
  "a reader asks us": /^(?:faq|sectionFaq)\.[^.]+\.q$/,
  "said to two people": /^profile\.commonHint$/,
};

/** The shop's shipping and returns page is legal text: a line of it changes at his word alone. */
const LEGAL = new Set(
  readdirSync(join(process.cwd(), "components/legal"))
    .filter((file) => file.endsWith(".tsx"))
    .flatMap((file) => [...readFileSync(join(process.cwd(), "components/legal", file), "utf8").matchAll(/"([a-z]+\.[A-Za-z0-9.]+)"/g)].map((m) => m[1])),
);

type Voice = {
  lines: Record<string, string>;
  /** How the language calls its reader. */
  reader: string;
  /** The voice it must not fall into. */
  other: RegExp | ((line: string) => boolean);
  /** Lines of this language alone that keep it, each with its reason. */
  except?: Record<string, RegExp>;
  /** Lines in the other voice, and lines that only look like it. */
  strays: string[];
  fine: string[];
};

const VOICES: Record<string, Voice> = {
  German: {
    lines: de,
    reader: "du",
    other: siezen,
    strays: ["Beginnen Sie dort, wo Sie stehen.", "Zurück zu Ihrem Konto"],
    fine: ["Ihre Schüler und Nachfolger", "Noch keine Bestellungen. Sie erscheinen hier.", "Sieben kleine Schritte"],
  },
  Spanish: {
    lines: es,
    reader: "tú",
    other: any(
      word("[Uu]sted(?:es)?"),
      first(
        "Toque Elija Vaya Lea Escriba Abra Inicie Introduzca Seleccione Pulse Guarde Vuelva Pruebe Compruebe Diga Haga Ponga Tenga Siga Espere Pregunte Averigüe Quédese Salude Continúe Restablezca Sincronice Comience Empiece Encuentre Aprenda Mantenga Procure Envíe Añada Comparta Inténtelo Póngase Únase Ore Cree Establezca Encuéntrenos Léala Léalo Escríbanos",
      ),
    ),
    strays: ["Esta guía le acompaña a usted.", "¿Nuevo aquí? Empiece aquí", "Elija un día"],
    fine: ["Empieza aquí.", "Elige un día", "Los santos y su Iglesia"],
  },
  Filipino: {
    lines: fil,
    reader: "ka",
    other: new RegExp(word("kayo(?:ng|['’]y)?|ninyo(?:ng)?|inyo(?:ng|['’]y)?|niyo(?:ng)?|nyo"), "iu"),
    strays: ["Handa na kayo", "Ang inyong plano", "Kung nais ninyo"],
    fine: ["Handa ka na", "Ang iyong plano", "Kung nais mo"],
  },
  Italian: {
    lines: italian,
    reader: "tu",
    other: any(word("[Vv]oi|[Vv]ostr[oaie]|Lei|Suo|Sua|Sue"), first("Prema Tocchi Scelga Inserisca Legga Apra Vada Scriva Acceda Controlli Aggiunga Selezioni Riprovi")),
    strays: ["Il Suo account", "Scelga un giorno", "La vostra preghiera"],
    fine: ["Il tuo account", "Scegli un giorno", "La preghiera che Cristo insegnò ai Suoi discepoli."],
  },
  Polish: {
    lines: pl,
    reader: "ty",
    other: any(word(String.raw`Państw\p{L}+|[Ww](?:y|am|ami|as)|[Ww]asz\p{L}*`)),
    strays: ["Zapraszamy Państwa", "Wasze konto"],
    fine: ["Twoje konto", "Ci, którzy zasnęli w Panu."],
  },
  Romanian: {
    lines: ro,
    reader: "tu",
    // "dumneavoastră" and "vă", and the verbs in -ți that are not taken for a participle.
    other: new RegExp(
      word(
        [
          String.raw`dumneavoastră|dvs|(?:\p{L}+-)?vă|v-(?:ați|a|am|ar|au|o)`,
          String.raw`(?:puteți|aveți|sunteți|doriți|vreți|veți|faceți|fiți|scrieți|citiți|alegeți|începeți|vedeți|cereți|continuați|adăugați|atingeți|apăsați|ștergeți|spuneți|căutați|deschideți|ascultați|găsiți|încercați|reveniți|trimiteți|răspundeți)(?:-\p{L}+)?`,
        ].join("|"),
      ),
      "iu",
    ),
    except: {
      "said to several": /^(?:together\.(?:title|talk)|shop\.prayForMyGrandmotherS)$/,
      "Scripture and prayer": /^(?:prayers\.eyebrow|ui\.prayWithoutCeasing|widget\.season\.nativity\.line)$/,
      "an iPhone's own buttons": /^widgetTip\.ios\./,
      "you or someone else": /^campaigns\.safety\.line$/,
    },
    strays: ["Contul dumneavoastră", "Conectați-vă", "Puteți încerca din nou.", "Alegeți o rugăciune", "V-ați alăturat", "Vă mulțumim"],
    fine: ["Contul tău", "Conectează-te", "Cititori blocați", "Clerici verificați", "Sfinți citați", "Notițele păstrați-le", "Sfinții Părinți"],
  },
  Hungarian: {
    lines: hu,
    reader: "te",
    // "Ön" in every case, and the polite command.
    other: any(
      word("Ön(?:t|nek|nel|ön|ről|höz|től|é|ben|re|ök|öket|öknek)?"),
      first("Jelentkezzen Válasszon Válassza Kezdje Írjon Írja Koppintson Érintse Olvasson Keressen Keresse Nézze Adja Adjon Hozzon Töltse Mentse Kérje Kérjen Ellenőrizze Kövesse Nyissa Állítsa Ossza"),
      word("Olvassa el|[Pp]róbálja újra|próbálkozzon"),
    ),
    strays: ["Az Ön nyelvén", "Jelentkezzen be a folytatáshoz.", "Nem sikerült. Kérjük, próbálja újra.", "Kész. Olvassa el a maival együtt."],
    fine: ["A te nyelveden", "Jelentkezz be a folytatáshoz.", "Önkéntes segítség", "Olvassa: {title}", "Kérd a közösséget, hogy imádkozzon veled."],
  },

  Greek: {
    lines: el,
    reader: "εσείς",
    // "σου" with a small letter is the reader, "Σου" inside a line is God. After "να", "θα", "δεν" and "μη" stands a
    // verb, and one in -εις, -άς or -σαι speaks to a single reader.
    other: any(
      word("σου"),
      String.raw`${START}Σου(?!\p{L})`,
      word(either("εσύ εσένα δες πες βρες βάλε δώσε πάρε στείλε γράψε μάθε ξεκίνα κράτα ρώτα έλα προσευχήσου συνδέσου στάσου θυμήσου μοιράσου αποδέξου")),
      word("[Δδ]οκίμασε ξανά"),
      String.raw`(?<!\p{L})(?:[Νν]α|[Θθ]α|[Δδ]εν|[Μμ]ην?)\s+(?:(?:το|τη|την|τον|τα|τις|τους|μας|με)\s+)?(?!(?:κανείς|εσείς|εμείς|τρεις)(?!\p{L}))\p{L}+(?:εις|είς|άς|εσαι|άσαι)(?!\p{L})`,
    ),
    except: { "a friend asks a friend": /^(?:invite\.title|come\.other)$/ },
    strays: ["Οι σημειώσεις σου", "Γράψε μια σημείωση", "Δεν έχεις ακόμη σημειώσεις.", "Μπορείτε να το αλλάξεις.", "Συνδέσου", "Δοκίμασε ξανά", "Σου στείλαμε έναν σύνδεσμο."],
    fine: ["Οι σημειώσεις σας", "Γράψτε μια σημείωση", "Εις χείρας Σου", "Δεν υπάρχει κανείς εδώ.", "Ξεκίνησε στις {date}", "Να μας γράψετε", "Θα σας στείλουμε έναν σύνδεσμο."],
  },
  Bulgarian: {
    lines: bg,
    reader: "вие",
    other: any(
      word("[Тт]и|[Тт]ебе?|[Тт]во(?:й|ят|я|ята|е|ето|и|ите)|искаш|можеш|имаш|четеш|молиш|ставаш|носиш|пазиш|виждаш|видиш|знаеш|[Аа]ко си"),
      said("Докосни Избери Опитай Провери Влез Приеми Използвай Въведи Застани Доверявай Прочети Напиши Пиши Върни Твори"),
      word(String.raw`(?:Започни|Изнеси|Проследи|Обнови|Редактирай|Запази|Отвори|Добави)(?= .*(?<!\p{L})(?:си|сво(?:й|я|ята|ето|е|и|ите))(?!\p{L}))`),
    ),
    strays: ["Твоята бележка", "Докосни, за да започнеш отново.", "Ако си споделял Purify", "Започни своето утринно правило"],
    fine: ["Вашата бележка", "Избери ден", "Отвори врати на {day}.", "Отворете страницата, когато си легнете."],
  },
  Serbian: {
    lines: sr,
    reader: "ви",
    // "ти" and "те" are also "those" and "and": left out.
    other: any(
      word("[Тт]еб[еи]|[Тт]обом|[Тт]во(?:ј|ја|је|ју|г|м|јим|јој|ји|јих|јом)|желиш|можеш|имаш|читаш|молиш|носиш|видиш|знаш|ћеш|хоћеш|(?:[Аа]ко|где|што|да) си"),
      said("Додирни Изабери Пробај Провери Прихвати Унеси Стани Веруј Прочитај Напиши Пошаљи Пријави"),
      word(String.raw`(?:Почни|Извези|Измени|Додај|Сачувај|Отвори)(?= .*(?<!\p{L})сво(?:ј|ја|је|ју|г|м|јих)(?!\p{L}))`),
    ),
    strays: ["Твоја белешка", "Додирни да почнеш поново.", "Ако си негде поделио Purify", "Извези своју библиотеку"],
    fine: ["Ваша белешка", "Изабери дан", "Ти стихови", "Додирните да почнете поново."],
  },
  Ukrainian: {
    lines: uk,
    reader: "ви",
    other: any(
      word(
        String.raw`[Тт](?:и|ебе|обі|обою)|[Тт]в(?:ій|оя|оє|ою|ого|оєму|оїм|оєї|оїй|ої|оїх|оїми)|\p{L}{2,}[єї]ш(?:ся)?|(?:хоч|мож|буд|обер|запиш|ід|бер|клад)еш|(?:бач|роб|нос|ход|прос)иш`,
      ),
    ),
    strays: ["Твоя нотатка", "Обери те, що запам'ятаєш.", "Тепер ти можеш увійти."],
    fine: ["Ваша нотатка", "Оберіть те, що запам'ятаєте.", "Інші молитви"],
  },
  Russian: {
    lines: ru,
    reader: "вы",
    other: any(word(String.raw`[Тт](?:ы|ебя|ебе|обой)|[Тт]во(?:й|я|ё|е|ю|его|ей|ему|им|и|их|ими)|\p{L}{2,}[еиё]шь(?:ся)?`)),
    strays: ["Твоя заметка", "Когда встаёшь"],
    fine: ["Ваша заметка", "Лишь раз в году", "Тот же стих"],
  },
  Georgian: {
    lines: ka,
    reader: "თქვენ",
    // Its buttons are nouns, so a bare command is a stray there too.
    other: any(
      word(
        "შენ(?:ი|ს|თვის|თან|გან|მა)?|შეგიძლია|გინდა|გსურს|გაქვს|ხარ|დაიწყე|გახსენი|წაიკითხე|აირჩიე|სცადე|დაამატე|შეინახე|შედი|ნახე|ილოცე|ისწავლე|შეისწავლე|გამოიყენე|ჩაწერე|დაეთანხმე|შეეხე|მოგვწერე|შეუერთდი|დაათვალიერე|მონიშნე|აჩვენე|დაასრულე|დაბლოკე|გადადი|გადაინაცვლე",
      ),
    ),
    strays: ["შენი შენიშვნა", "დაიწყე იქიდან, სადაც ხარ", "შეუერთდი"],
    fine: ["თქვენი შენიშვნა", "დაიწყეთ იქიდან, სადაც დგახართ", "შენახული"],
  },
  Turkish: {
    lines: tr,
    reader: "siz",
    // A "-sin" alone may be a wish ("olsun", "sürsün", "silinsin mi?"), so only the tenses that speak to somebody.
    other: any(
      word("[Ss]en(?:i|in|inle|den|de)?|[Ss]ana"),
      word(String.raw`(?!(?:versin|sürsün)(?!\p{L}))\p{L}+(?:yorsun|[ae]rsın|[ae]rsin|[ıi]rs[ıi]n|[uü]rs[uü]n|acaksın|eceksin)`),
      String.raw`(?<!\p{L})(?:dokun|tut|dene|ekle|başla|söyle|kontrol et|dua et|giriş yap|göz at|sürükle|kaldır|kal|oku|yaz|seç|bul|kullan)[.;…]`,
    ),
    strays: ["Sana sunduğu her metin", "Hazır olduğunda başla.", "Her yerden giriş yapabilirsin"],
    fine: ["Size sunduğu her metin", "Duayı aç", "Bu gönderi silinsin mi?", "Tanrı'ya şükürler olsun."],
  },
  Indonesian: {
    lines: id,
    reader: "Anda",
    // "-Mu" with a capital is God. "Tamu" is a guest, and "bertemu" is to meet.
    other: any(word("[Kk]amu|[Kk]au|[Ee]ngkau"), String.raw`(?<![\p{L}-])(?!(?:\p{L}*temu|[Tt]amu|[Ii]lmu|[Ss]emu|[Jj]amu)(?!\p{L}))\p{L}+-?mu(?!\p{L})`),
    strays: ["Tali doamu", "Kotak EIKON-mu", "Apa yang kamu cari?"],
    fine: ["Tali doa Anda", "Bertemu imam", "Ke dalam tangan-Mu", "Tamu diterima dengan baik"],
  },
  French: {
    lines: fr,
    reader: "vous",
    // "Ton" is also a tone, and "tu" is also "fell silent".
    other: any(word("[Tt]oi|[Tt]es|[Tt]a|te|[Tt]u (?:es|as|peux|veux|dois|vas|sais|lis|pries|trouves)"), String.raw`-toi(?!\p{L})`, String.raw`(?<!\p{L})[Tt]['’]\p{L}`),
    strays: ["Tes notes", "Connecte-toi", "Ce que tu lis"],
    fine: ["Vos notes", "Ton {n} cette semaine", "Connectez-vous", "Une étoffe"],
  },
  Portuguese: {
    lines: pt,
    reader: "você",
    other: any(word("[Tt]u|[Tt]eus?|[Tt]uas?|[Tt]i|[Cc]ontigo")),
    strays: ["A tua conta", "Os teus marcadores"],
    fine: ["A sua conta", "Os seus marcadores", "Tudo em um só lugar"],
  },
  Nepali: {
    lines: ne,
    reader: "तपाईं",
    other: any(word("तिमी|तिमि|तिम्रो|तँ|तेरो")),
    strays: ["तिम्रो टिप्पणी"],
    fine: ["तपाईंको टिप्पणी"],
  },
  Urdu: {
    lines: ur,
    reader: "آپ",
    other: any(word("تم|تمہار[اےی]|تمہیں|تیر[اےی]|تجھے")),
    strays: ["تمہارے نوٹس"],
    fine: ["آپ کے نوٹس", "تمام نوٹس"],
  },
};

describe("one voice", () => {
  for (const [language, { lines, reader, other, except = {}, strays, fine }] of Object.entries(VOICES)) {
    const speaks = (line: string) => (typeof other === "function" ? other(line) : other.test(line));

    it(`calls the reader ${reader} in ${language}, on every page`, () => {
      const named = [...Object.values(EVERYWHERE), ...Object.values(except)];
      const found = Object.entries(lines).filter(([key, line]) => speaks(line) && !LEGAL.has(key) && !named.some((keys) => keys.test(key)));
      expect(found).toEqual([]);
    });

    it(`names no line of ${language} that needs no leave`, () => {
      const idle = Object.entries(except).filter(([, keys]) => !Object.entries(lines).some(([key, line]) => keys.test(key) && speaks(line)));
      expect(idle.map(([why]) => why)).toEqual([]);
    });

    it(`tells the two voices of ${language} apart`, () => {
      expect(strays.filter((line) => !speaks(line))).toEqual([]);
      expect(fine.filter(speaks)).toEqual([]);
    });
  }

  it("names no reason that no language needs", () => {
    const idle = Object.entries(EVERYWHERE).filter(
      ([, keys]) =>
        !Object.values(VOICES).some(({ lines, other }) =>
          Object.entries(lines).some(([key, line]) => keys.test(key) && (typeof other === "function" ? other(line) : other.test(line))),
        ),
    );
    expect(idle.map(([why]) => why)).toEqual([]);
  });
});
