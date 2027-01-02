// What people call things (N18).
//
// The library names a thing as the Church does, and most who ask for it do
// not: until January 2027 "our father" gave a topic and a homily, and never
// the Lord's Prayer; "good friday", "hell", "rosary" and "log out" gave
// nothing at all. A newcomer met that first.
//
// Here a row is given the words a reader has for it, by its id. `names` are
// true other names of the very thing ("Our Father", "Good Friday"): the row is
// found by them as by its own name. `words` only lead to it, and come after
// whatever is called so ("rosary" leads to the prayer rope, which is none).
// Nobody reads them: they say nothing of a thing, so none of them teaches.
//
// A row is given a word only where its page speaks of it, so that an answer
// is never a page without the thing asked for. lib/search/__tests__/called.test.ts
// holds each to a row that is there, and to what it must open.

/** A row's other names and words, by its id in the list (./buildCorpus.ts). */
export const CALLED: Readonly<Record<string, { names?: readonly string[]; words?: string }>> = {
  // Prayers.
  "rule-lords-prayer": { names: ["Our Father", "Pater Noster", "Our Father who art in heaven"] },
  "rule-before-meals": { names: ["Grace before meals", "Blessing before meals"], words: "food eating lunch dinner table grace" },
  "rule-after-meals": { words: "food eating lunch dinner table grace thank" },
  "rule-before-sleep": { names: ["Bedtime prayer", "Night prayers", "Night prayer"], words: "bed bedtime night tonight goodnight" },
  "rule-morning": { words: "wake waking day" },
  "rule-evening": { words: "night tonight bed" },
  "rule-departed": { names: ["Prayers for the dead", "Prayer for the dead", "Funeral prayers"], words: "funeral died death memorial deceased passed away rest in peace" },
  "rule-creed": { names: ["I believe in one God", "Symbol of Faith"] },
  "rule-pascha": { words: "easter christ is risen" },
  "rule-repentance": { names: ["Have mercy on me, O God"], words: "psalm 51 sin sins sorry contrition guilt ashamed shame" },
  "rule-protection": { words: "demon demons devil satan evil exorcism spiritual warfare enemy safety danger guardian angel" },
  "rule-intercessory": { words: "for the sick sickness ill illness healing hospital surgery family friends" },
  "rule-pre-communion": { words: "preparation prepare" },
  "rule-thanksgiving": { words: "thank thankful gratitude" },
  "lesson-trisagion-prayers": { names: ["O Heavenly King", "Holy God, Holy Mighty, Holy Immortal", "Glory be to the Father", "Opening prayers"] },
  "lesson-sign-of-the-cross": { names: ["Crossing yourself", "How to cross yourself"], words: "cross yourself fingers shoulder" },
  "page-rope": { words: "rosary bead" },
  "page-bows": { names: ["Prostrations", "Prostration"], words: "kneeling bowing" },
  "chant-paschal-canon": { words: "easter pascha" },
  "akathist-theotokos": { words: "hail mary rejoice" },

  // The Church's year, by its Western names and the days within it.
  "dictionary-pascha": { names: ["Easter Sunday", "Easter Day", "Resurrection Sunday"] },
  "dictionary-nativity": { names: ["Christmas Eve", "Christmas Day", "Xmas"] },
  "plan-nativity": { names: ["Advent"], words: "christmas" },
  "dictionary-holy-week": { names: ["Good Friday", "Great Friday", "Holy Friday", "Holy Thursday", "Maundy Thursday", "Holy Saturday", "Palm Sunday"] },
  "plan-holyweek": { words: "good friday holy friday holy thursday holy saturday palm sunday easter passion" },
  "dictionary-clean-monday": { words: "ash wednesday" },
  "dictionary-theophany": { names: ["Holy water"] },
  "dictionary-twelve-great-feasts": { names: ["Ascension", "Annunciation", "Feast days", "Holy days"] },

  // The mysteries, and the services.
  "dictionary-mysteries": { names: ["Marriage", "Matrimony", "Wedding", "Seven sacraments"], words: "married marry husband wife crowning" },
  "dictionary-chrismation": { names: ["Confirmation"] },
  "dictionary-baptism": { names: ["Christening"], words: "baptize baptise baptized baptised godparent baby babies newborn" },
  "theology-baptism-and-chrismation": { words: "christening confirmation baptize baptise" },
  "dictionary-holy-unction": { names: ["Last rites", "Extreme unction", "Anointing"], words: "for the sick sickness illness healing hospital surgery" },
  "theology-the-priesthood": { names: ["Holy Orders", "Ordination"], words: "clergy priests deacons bishops" },
  "dictionary-divine-liturgy": { names: ["Mass", "Church service"] },
  "theology-the-divine-liturgy": { words: "mass service" },
  "theology-repentance-and-confession": { words: "confess sins sin absolution" },
  "topic-the-eucharist": { names: ["Lord's Supper"], words: "last supper communion bread wine" },
  "apologetics-the-body-and-blood": { names: ["Real presence", "Transubstantiation"], words: "communion" },

  // What a newcomer asks.
  "page-start": {
    names: ["What is Orthodoxy", "Orthodoxy", "Orthodox Christianity", "Become Orthodox", "Becoming Orthodox"],
    words: "join converting conversion orthodox newcomer explained introduction basics new here",
  },
  "page-first-liturgy": { words: "mass candles incense dress code clothes head covering headscarf veil skirt kneel stand etiquette" },
  "theology-the-last-judgment": {
    names: ["Hell", "Heaven", "Heaven and hell", "Afterlife", "Life after death", "Judgment Day", "Judgement Day", "Last Judgement", "Second Coming", "End times", "End of the world", "Eternal life"],
    words: "hades gehenna rapture apocalypse tribulation antichrist death die purgatory",
  },
  "theology-prayer-for-the-departed": { names: ["Purgatory"], words: "dead funeral death died memorial" },
  "theology-papacy": { names: ["The Pope", "Pope", "Roman Catholicism", "Roman Catholic Church"], words: "catholic catholics vatican popes rome infallibility" },
  "history-great-schism-1054": { names: ["Great Schism"], words: "catholic catholics rome split east west" },
  "theology-council-of-florence": { words: "catholic union rome" },
  "apologetics-sola-scriptura": { names: ["Protestantism", "Bible alone", "Scripture alone"], words: "protestant protestants evangelical baptist lutheran luther reformation" },
  "apologetics-faith-alone": { names: ["Sola fide", "Faith and works"], words: "protestant protestants salvation works justification grace reformation" },
  "theology-theosis": { words: "salvation saved" },
  "council-jerusalem-1672": { words: "protestant protestants reformation calvinism" },
  "theology-original-sin": { names: ["Ancestral sin"], words: "adam eve fall guilt" },
  "topic-the-holy-spirit": { names: ["Holy Ghost"] },
  "topic-the-incarnation": { names: ["Jesus Christ", "Jesus"], words: "god became man son of god messiah savior saviour" },
  "topic-creation": { words: "evolution genesis science big bang age of the earth world universe" },
  "topic-angels": { words: "demons guardian" },
  "theology-the-canon-of-scripture": { names: ["Apocrypha", "Deuterocanonical books", "Books of the Bible"], words: "septuagint lxx" },
  "apologetics-praying-to-the-saints": { words: "intercession worship catholic" },
  "apologetics-icons-and-idolatry": { words: "idols idolatry graven images worship" },
  "theology-the-theotokos": { words: "virgin mary mother of god hail mary" },
  "history-non-chalcedonian-estrangement": { names: ["Oriental Orthodox"], words: "coptic copts ethiopian armenian syriac miaphysite monophysite" },

  // How a reader feels (beside STRUGGLE_WORDS and FEELING_WORDS, ./buildCorpus.ts).
  "struggle-temptation": { words: "pornography sexual lustful alcohol drinking" },

  // The app's own screens and settings.
  "page-today": { words: "gospel of the day, saint of the day, verse of the day, readings of the day, daily readings, todays gospel, todays saint, epistle" },
  "page-parishes": { words: "orthodox church near me churches parishes address map" },
  "page-calendar": { words: "feast days fast days feastday date" },
  "page-account": {
    words: "my account log in login log out logout signin signout register registration create account close account cancel subscription manage subscription billing payment restore purchases",
  },
  "setting-security": { words: "change password reset password forgot password change email two devices" },
  "setting-profile": { words: "change name username photo bio" },
  "page-faq": { words: "feedback bug bugs problem report suggestion support" },
  "page-support": { words: "donate donation donations give giving offering tithe contribute" },
  "page-pricing": { words: "cancel refund trial upgrade gift" },
};

/**
 * The places of Scripture people know by a name, and where each stands in the
 * Bible the app opens, whose Old Testament is numbered as the Septuagint is:
 * the shepherd's psalm is its twenty-second. The answer is the place itself,
 * named as the reader's own Bible names it (./references.ts), so a name here
 * is never shown.
 */
export const KNOWN_PLACES: readonly (readonly [at: string, ...names: string[]])[] = [
  ["Genesis 1", "creation of the world", "creation story", "seven days of creation"],
  ["Genesis 2:8-24", "garden of eden"],
  ["Genesis 3:1-24", "adam and eve", "fall of man", "fall of adam"],
  ["Genesis 4:1-16", "cain and abel"],
  ["Genesis 7", "noahs ark", "the flood", "noah and the flood"],
  ["Genesis 11:1-9", "tower of babel"],
  ["Genesis 22:1-18", "sacrifice of isaac", "abraham and isaac", "binding of isaac"],
  ["Exodus 3:1-15", "burning bush"],
  ["Exodus 14:15-31", "parting of the red sea", "crossing the red sea"],
  ["Exodus 20:1-17", "ten commandments", "10 commandments", "decalogue"],
  ["1 Samuel 17:32-51", "david and goliath"],
  ["Psalms 22:1-6", "the lord is my shepherd", "shepherds psalm"],
  ["Proverbs 31:10-31", "virtuous woman", "proverbs 31 woman"],
  ["Ecclesiastes 3:1-8", "a time for everything", "to everything there is a season"],
  ["Isaiah 53:1-12", "suffering servant"],
  ["Daniel 6:16-24", "daniel in the lions den", "lions den"],
  ["Jonah 2:1-11", "jonah and the whale", "belly of the whale"],
  ["Matthew 2:1-12", "three wise men", "the wise men", "magi", "star of bethlehem"],
  ["Matthew 5:3-12", "beatitudes", "blessed are the poor in spirit"],
  ["Matthew 5", "sermon on the mount"],
  ["Matthew 7:12", "golden rule"],
  ["Matthew 13:3-23", "parable of the sower", "the sower"],
  ["Matthew 14:22-33", "walking on water", "jesus walks on water"],
  ["Matthew 18:12-14", "lost sheep"],
  ["Matthew 22:36-40", "greatest commandment"],
  ["Matthew 25:1-13", "ten virgins"],
  ["Matthew 25:14-30", "parable of the talents"],
  ["Matthew 25:31-46", "sheep and goats", "sheep and the goats"],
  ["Matthew 26:20-30", "last supper"],
  ["Matthew 28:18-20", "great commission"],
  ["Luke 1:26-38", "hail mary", "hail mary full of grace", "annunciation to mary"],
  ["Luke 2:1-20", "birth of jesus", "birth of christ", "christmas story", "nativity story"],
  ["Luke 10:25-37", "good samaritan"],
  ["Luke 15:11-32", "prodigal son"],
  ["Luke 16:19-31", "rich man and lazarus"],
  ["Luke 18:9-14", "publican and the pharisee", "pharisee and the publican"],
  ["John 1:1-18", "in the beginning was the word"],
  ["John 2:1-11", "wedding at cana", "water into wine"],
  ["John 3:16", "for god so loved the world"],
  ["John 4:5-42", "woman at the well", "samaritan woman"],
  ["John 6:1-14", "feeding of the five thousand", "loaves and fishes"],
  ["John 8:2-11", "woman caught in adultery"],
  ["John 10:1-18", "good shepherd"],
  ["John 11:1-44", "raising of lazarus"],
  ["John 13:1-17", "washing of the feet"],
  ["John 19:16-37", "crucifixion", "crucifixion of jesus"],
  ["Acts 9:1-19", "conversion of paul", "road to damascus"],
  ["Romans 8:28", "all things work together for good"],
  ["1 Corinthians 13", "love is patient", "love chapter", "love is patient love is kind"],
  ["Galatians 5:22-23", "fruit of the spirit", "fruits of the spirit"],
  ["Ephesians 6:10-18", "armor of god", "armour of god", "whole armor of god"],
  ["Philippians 4:13", "i can do all things through christ"],
];
