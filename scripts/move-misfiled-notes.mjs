// The Fathers' notes filed under the wrong verse, moved to the verse their words are on (2.0, his
// word of 2026-12-03, "rec fix the rest", to "79 notes are under the wrong verse ... Move each one to
// the verse it is really about?").
//
// The summaries job (docs/plans/v2.0/commentary-summaries.md) skipped 79 long notes whose words are
// not on the verse they stand under. Most are a homily's part keyed by its own "Ver. N" and filed
// under the chapter before (Romans 1:16 [1] begins "Ver. 16. In the day when God shall judge the
// secrets of men", which is Romans 2:16), or a Morals section on the next verse of Job. Each move
// below names the note by its place and the first words of its text, so the wrong note is never
// moved, and a note already moved is passed over: the script can run twice.
//
// Seven of the 79 stay where they are, for the record: Philippians 1:19 [0], Colossians 1:15 [0] and
// 1 Thessalonians 5:28 [0] each stand under the verse their own heading names ("Ver. 19"); Luke 2:22
// [13] is fragments on Luke 23 and on the Pentateuch; Luke 24:24 [2] and [3] and John 4:48 [2] are
// parts of a chapter of the Harmony that treats several Gospels' passages at once. The note's text is
// never changed here, only its place.
//
// A pass over every note after them found more of the same: 137 short parts headed "Ver. N" and filed
// a chapter early (MOVES_SHORT), 27 parts of the Morals filed a chapter or two early (MOVES_JOB), and
// three that stand a verse from the Greek line their words answer. With one homily of St John
// Chrysostom whose printed heading names the verse before its own (John 12:9), 241 moves in all, with
// the one short note at Job 29:7 that shares a first line with a long one.
//
//   node scripts/move-misfiled-notes.mjs            says what it would move
//   node scripts/move-misfiled-notes.mjs --write    moves them

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const NOTES = path.join(ROOT, "data", "bible", "commentary");

/** [book, chapter, verse, first words of the note, to book, to chapter, to verse] */
const MOVES = [
  ["matthew", "5", "3", "11. Our faith then must be different", "matthew", "5", "8"],
  ["matthew", "5", "34", "30. The sixth petition is,", "matthew", "6", "13"],
  ["matthew", "8", "8", "9. What need of more, Brethren.", "1-corinthians", "8", "10"],
  ["matthew", "10", "7", "\"And as they departed, Jesus began to say", "matthew", "11", "7"],
  ["matthew", "10", "25", "1. The Divine oracles which have just been read", "matthew", "10", "28"],
  ["matthew", "17", "21", "1. Yesterday the holy Gospel warned us", "matthew", "18", "21"],
  // St Augustine's Sermon 19 opens with the reading from Matthew 11:25 but is on 11:28, "Come unto Me,
  // all ye that labour", as the Catena files its words; the library's title misprints "Matt. xix. 28".
  ["matthew", "19", "28", "1. We heard in the Gospel that the Lord, rejoicing", "matthew", "11", "28"],
  ["matthew", "25", "46", "147. Matthew continues in the following strain", "matthew", "24", "3"],
  ["luke", "7", "2", "1. The miracles of our Lord and Saviour", "luke", "7", "11"],
  ["john", "1", "4", "Ver. 4. \"Woman, what have I to do with thee?", "john", "2", "4"],
  ["john", "2", "4", "Ver. 4. \"Nicodemus saith,", "john", "3", "4"],
  ["john", "4", "1", "1. It ought not to be a matter of wonder", "john", "5", "1"],
  ["john", "5", "31", "10. So then here to;", "galatians", "5", "17"],
  ["john", "9", "12", "Ver. 12. \"But he that is an hireling", "john", "10", "12"],
  ["john", "11", "8", "Ver. 8. \"But Me ye have not always.\"", "john", "12", "8"],
  // Homily 66 is on John 12:9, whose words it sets under its heading; the printed book misprints the
  // heading "John xii. 8" (NPNF1-14), and the library keeps the printed heading.
  ["john", "12", "8", "\u201cMuch people of the Jews therefore knew that He was there,", "john", "12", "9"],
  ["john", "15", "4", "Ver. 4. \"These things have I told you,", "john", "16", "4"],
  ["john", "18", "14", "Ver. 14, 15. \"Behold your king!\"", "john", "19", "14"],
  ["john", "19", "2", "Ver. 2. \"They have taken away,\"", "john", "20", "2"],
  ["john", "20", "14", "Ver. 14. \"This was the third time", "john", "21", "14"],
  ["job", "3", "4", "With the kings and counsellors of the earth.", "job", "3", "14"],
  ["job", "3", "7", "Let darkness and the shadow of death stain it.", "job", "3", "5"],
  ["job", "3", "12", "Now a hidden word was spoken to me.", "job", "4", "12"],
  ["job", "5", "13", "In the horror of a vision of the night.", "job", "4", "13"],
  ["job", "6", "17", "His roots will be wrapped about the heap of rocks", "job", "8", "17"],
  ["job", "11", "5", "A lamp despised in the thought of the rich.", "job", "12", "5"],
  ["job", "24", "13", "His Spirit garnished the heavens.", "job", "26", "13"],
  ["job", "27", "11", "The bottomless pit saith, It is not with me.", "job", "28", "14"],
  ["job", "27", "17", "The gold and the glass cannot equal it.", "job", "28", "17"],
  // Two notes on Job 30:7 stood under 29:7, his literal reading (24.) and his moral one (38.); the
  // short one is under the 6,000 characters the summaries job read, and moves with its long one.
  ["job", "29", "7", "Who rejoiced in the midst of the like, and reckoned there were delights under brambles. 24.", "job", "30", "7"],
  ["job", "29", "7", "Who rejoiced in the midst of the like, and reckoned there were delights under the brambles. 38.", "job", "30", "7"],
  ["job", "29", "21", "Thou art changed to cruel unto me;", "job", "30", "21"],
  ["job", "34", "16", "He will therefore bring thee safely", "job", "36", "16"],
  ["job", "34", "18", "Let not, therefore, anger overcome thee,", "job", "36", "18"],
  // The app's Job is the Septuagint's (Brenton): its 40:10 is the English 40:15, Behemoth.
  ["job", "39", "10", "Behold Behemoth, which I made with thee.", "job", "40", "10"],
  ["job", "3", "26", "25. But when any of the doings of better men", "job", "4", "1"],
  ["job", "5", "8", "25. Contrary to which it is rightly delivered", "job", "5", "11"],
  ["job", "6", "30", "13. Since for ‘a servant to desire the shadow,’", "job", "7", "2"],
  ["job", "28", "19", "90. But we are to know that there were some persons", "job", "28", "21"],
  ["job", "31", "36", "52. For what is it for the ‘land to cry,’", "job", "31", "38"],
  // "I will therefore answer thy words, and thy friends with thee" is the Septuagint's 35:3.
  ["job", "36", "4", "I will therefore answer thy words,", "job", "35", "3"],
  ["job", "38", "41", "36. The southern part of the world calls birds,", "job", "39", "1"],
  ["romans", "1", "16", "Ver. 16. \"In the day when God shall judge", "romans", "2", "16"],
  ["romans", "2", "8", "Ver. 8. \"If not (as some affirm that we say,)", "romans", "3", "8"],
  ["romans", "4", "11", "Ver. 11. \"And not only so, but we also joy in God", "romans", "5", "11"],
  ["romans", "5", "3", "Ver. 3, 4. \"Know ye not,\"", "romans", "6", "3"],
  ["romans", "6", "13", "Ver. 13. “Was then that which is good made death", "romans", "7", "13"],
  ["romans", "7", "11", "Ver. 11. \"But if the Spirit of Him that raised up Jesus", "romans", "8", "11"],
  ["romans", "14", "7", "Ver. 7. \"Wherefore receive ye one another,", "romans", "15", "7"],
  ["romans", "15", "5", "Ver. 5. \"Likewise greet the Church that is in their house.\"", "romans", "16", "5"],
  ["1-corinthians", "3", "2", "Ver. 2. “Moreover it is required in stewards,", "1-corinthians", "4", "2"],
  ["1-corinthians", "5", "11", "Ver. 11. \"And such were some of you:", "1-corinthians", "6", "11"],
  ["1-corinthians", "9", "12", "Ver. 12. \"Wherefore let him that thinketh he standeth", "1-corinthians", "10", "12"],
  ["1-corinthians", "12", "3", "Ver. 3. \"And if I bestow all my goods to feed the poor,", "1-corinthians", "13", "3"],
  ["2-corinthians", "1", "11", "Ver. 11. \"That no advantage may be gained over us by Satan:", "2-corinthians", "2", "11"],
  ["2-corinthians", "7", "6", "Ver. 6. \"Insomuch that we exhorted Titus,", "2-corinthians", "8", "6"],
  ["ephesians", "2", "7", "Ver. 7. \"Whereof I was made a minister,", "ephesians", "3", "7"],
  ["ephesians", "4", "4", "Ver. 4. \"Nor filthiness, nor foolish talking,", "ephesians", "5", "4"],
  ["philippians", "3", "2", "Ver. 2, 3. \"I exhort Euodia,", "philippians", "4", "2"],
  ["colossians", "1", "5", "Ver. 5. \"For though I am absent in the flesh,", "colossians", "2", "5"],
  ["colossians", "2", "2", "Ver. 2, 3, 4. \"Set your mind on the things that are above,", "colossians", "3", "2"],
  ["colossians", "3", "3", "Ver. 3. \"Withal praying for us also.\"", "colossians", "4", "3"],
  ["1-thessalonians", "1", "7", "Ver. 7, 8. \"But we were gentle in the midst of you,", "1-thessalonians", "2", "7"],
  ["1-thessalonians", "2", "4", "Ver. 4. \"For verily, when we were with you,", "1-thessalonians", "3", "4"],
  ["2-thessalonians", "1", "5", "Ver. 5. \"Remember ye not,", "2-thessalonians", "2", "5"],
  ["2-thessalonians", "2", "2", "Ver. 2. \"And that we may be delivered from unreasonable", "2-thessalonians", "3", "2"],
  ["1-timothy", "4", "5", "Ver. 5. \"Now she that is a widow indeed,", "1-timothy", "5", "5"],
  ["1-timothy", "5", "2", "Ver. 2. \"And they that have believing masters,", "1-timothy", "6", "2"],
  ["2-timothy", "3", "8", "Ver. 8. \"Henceforth there is laid up for me a crown", "2-timothy", "4", "8"],
  ["titus", "2", "6", "Ver. 6. \"Which He shed on us abundantly", "titus", "3", "6"],
  ["hebrews", "1", "2", "Ver. 2, 3. \"For if the word spoken by Angels\"", "hebrews", "2", "2"],
  ["hebrews", "2", "6", "Ver. 6. \"But Christ as a Son.\"", "hebrews", "3", "6"],
  ["hebrews", "11", "3", "Ver. 3. \"For consider,\" saith he,", "hebrews", "12", "3"],
  ["hebrews", "12", "16", "Ver. 16. \"But to do good and to communicate forget not.\"", "hebrews", "13", "16"],
];

// The short notes of the same homilies (under the 6,000 characters the summaries job read), found the
// same day by their own lemma: each opens "Ver. N" with words that are the app's verse N of the next
// chapter, not of the one it stood in (60% or more of the lemma's words in the verse it moves to, 35%
// or less in the one it stood under). All 137 are one chapter on and the same verse: the import filed
// a homily that runs into the next chapter under the chapter it began in. Hebrews 3:9 [0] is among
// them, told by the summaries job from its one paragraph on 3:9; it is told again at 4:9.
const MOVES_SHORT = [
  ["1-corinthians", "5", "3", "Ver. 3. \"Know ye not that we shall judge angels? how much", "1-corinthians", "6", "3"],
  ["1-corinthians", "5", "4", "Ver. 4. \"If then ye have to judge things pertaining to this", "1-corinthians", "6", "4"],
  ["1-corinthians", "5", "6", "Ver. 6. \"But brother goeth to law with brother, and that", "1-corinthians", "6", "6"],
  ["1-corinthians", "5", "8", "Ver. 8. \"Nay, ye yourselves do wrong, and defraud, and that", "1-corinthians", "6", "8"],
  ["1-corinthians", "9", "1", "Ver. 1-5. \"That our fathers,\" saith he, \"were all under the", "1-corinthians", "10", "1"],
  ["1-corinthians", "9", "5", "Ver. 5. \"For they were overthrown,\" saith he, \"in the", "1-corinthians", "10", "5"],
  ["1-corinthians", "9", "6", "Ver. 6. \"Now these things were figures of us.\" For as the", "1-corinthians", "10", "6"],
  ["1-corinthians", "9", "7", "Ver. 7. \"Neither be ye idolaters, as were some of them; as", "1-corinthians", "10", "7"],
  ["1-corinthians", "9", "9", "Ver. 9. \"Neither let us tempt Christ, as some of them also", "1-corinthians", "10", "9"],
  ["1-corinthians", "9", "10", "Ver. 10. \"Neither murmur ye, as some of them murmured, and", "1-corinthians", "10", "10"],
  ["1-corinthians", "9", "11", "Ver. 11. \"Now all these things happened unto them by way of", "1-corinthians", "10", "11"],
  ["1-corinthians", "12", "2", "Ver. 2. \"And if I have the gift of prophecy.\" And this gift", "1-corinthians", "13", "2"],
  ["1-thessalonians", "2", "3", "Ver. 3. \"That no man be moved by these afflictions.\" What", "1-thessalonians", "3", "3"],
  ["1-timothy", "4", "3", "Ver. 3. \"Honor widows, that are widows indeed.\" Why does he", "1-timothy", "5", "3"],
  ["1-timothy", "4", "4", "Ver. 4. \"But if any widow have children or grandchildren,", "1-timothy", "5", "4"],
  ["1-timothy", "4", "7", "Ver. 7. \"These things give in charge, that they may be", "1-timothy", "5", "7"],
  ["2-corinthians", "1", "2", "Ver. 2. \"For if I make you sorry, who then is he that", "2-corinthians", "2", "2"],
  ["2-corinthians", "1", "3", "Ver. 3. \"And I wrote this very thing unto you.\" What? That", "2-corinthians", "2", "3"],
  ["2-corinthians", "1", "4", "Ver. 4. \"For out of much affliction and anguish of heart I", "2-corinthians", "2", "4"],
  ["2-corinthians", "1", "5", "Ver. 5. \"But if any hath caused sorrow, he hath caused", "2-corinthians", "2", "5"],
  ["2-corinthians", "1", "6", "Ver. 6. \"Sufficient to such a one is this punishment which", "2-corinthians", "2", "6"],
  ["2-corinthians", "1", "7", "Ver. 7. \"So that contrariwise ye should rather forgive him", "2-corinthians", "2", "7"],
  ["2-corinthians", "1", "8", "Ver. 8. \"Wherefore I beseech you.\" He no longer commands", "2-corinthians", "2", "8"],
  ["2-corinthians", "1", "9", "Ver. 9. \"For to this end also did I write to you, that I", "2-corinthians", "2", "9"],
  ["2-corinthians", "1", "10", "Ver. 10. \"To whom ye forgive any thing, I forgive also.\"", "2-corinthians", "2", "10"],
  ["2-corinthians", "7", "2", "Ver. 2. \"How that in much proof of affliction the abundance", "2-corinthians", "8", "2"],
  ["2-corinthians", "7", "3", "Ver. 3. \"For according to their power, I bear witness.\"", "2-corinthians", "8", "3"],
  ["2-corinthians", "7", "4", "Ver. 4. \"With much intreaty.\" Lo! yet a third and a fourth.", "2-corinthians", "8", "4"],
  ["2-thessalonians", "1", "3", "Ver. 3, 4. \"Let no man beguile you in any wise: for it will", "2-thessalonians", "2", "3"],
  ["2-timothy", "3", "2", "Ver. 2. \"Preach the word: be instant in season, out of", "2-timothy", "4", "2"],
  ["2-timothy", "3", "3", "Ver. 3. \"For the time will come when they will not endure", "2-timothy", "4", "3"],
  ["2-timothy", "3", "4", "Ver. 4. \"And they shall turn away their ears from the", "2-timothy", "4", "4"],
  ["2-timothy", "3", "5", "Ver. 5. \"But watch thou in all things, endure affliction.\"", "2-timothy", "4", "5"],
  ["2-timothy", "3", "6", "Ver. 6. \"For I am now ready to be poured out, and the time", "2-timothy", "4", "6"],
  ["2-timothy", "3", "7", "Ver. 7. \"I have fought the good fight, I have finished the", "2-timothy", "4", "7"],
  ["colossians", "1", "2", "Ver. 2, 3. \"That their hearts may be comforted, they being", "colossians", "2", "2"],
  ["colossians", "3", "2", "Ver. 2. \"Continue in prayer, watching therein with", "colossians", "4", "2"],
  ["ephesians", "2", "2", "Ver. 2. \"If so be that ye have heard of the dispensation of", "ephesians", "3", "2"],
  ["ephesians", "2", "3", "Ver. 3. \"How that by revelation was made known unto me the", "ephesians", "3", "3"],
  ["ephesians", "2", "4", "Ver. 4. \"Whereby, when ye read, ye can perceive.\" Amazing!", "ephesians", "3", "4"],
  ["ephesians", "2", "5", "Ver. 5. \"Which in other generations was not made known unto", "ephesians", "3", "5"],
  ["ephesians", "4", "3", "Ver. 3. \"But fornication, and all uncleanness or", "ephesians", "5", "3"],
  ["hebrews", "2", "3", "Ver. 3. “For this man was counted worthy of more glory than", "hebrews", "3", "3"],
  ["hebrews", "2", "5", "Ver. 5. \"And Moses verily [was] faithful in all His house,", "hebrews", "3", "5"],
  ["hebrews", "3", "6", "Ver. 6, 7. \"Seeing therefore it remaineth\" (he says) \"that", "hebrews", "4", "6"],
  ["hebrews", "3", "9", "Ver. 9. \"There remaineth therefore a rest for the people of", "hebrews", "4", "9"],
  ["hebrews", "12", "3", "Ver. 3-5. \"Remember them that are in bonds, as bound with", "hebrews", "13", "3"],
  ["hebrews", "12", "7", "Ver. 7. \"Remember them which have the rule over you.\" This", "hebrews", "13", "7"],
  ["hebrews", "12", "11", "Ver. 11, 12. \"For the bodies of those beasts whose blood is", "hebrews", "13", "11"],
  ["hebrews", "12", "14", "Ver. 14, 15. \"For we have here no continuing city\" (he", "hebrews", "13", "14"],
  ["john", "1", "3", "Ver. 3. \"And when they wanted wine, His mother saith unto", "john", "2", "3"],
  ["john", "2", "3", "Ver. 3. \"Verily, verily, I say unto thee, Except a man be", "john", "3", "3"],
  ["john", "3", "4", "Ver. 4. \"And He must needs go through Samaria.\" Showing", "john", "4", "4"],
  ["john", "3", "5", "Ver. 5, 6. \"He cometh to a city of Samaria, which is called", "john", "4", "5"],
  ["john", "3", "6", "Ver. 6, 7, 8. \"Jesus therefore, being wearied with His", "john", "4", "6"],
  ["john", "3", "7", "Ver. 7. “There cometh a woman of Samaria to draw water.”", "john", "4", "7"],
  ["john", "3", "8", "Ver. 8. \"For His disciples were gone away into the city to", "john", "4", "8"],
  ["john", "3", "9", "Ver. 9. \"How is it that thou, being a Jew, askest drink of", "john", "4", "9"],
  ["john", "3", "10", "Ver. 10. \"If thou knewest the gift of God and who it is", "john", "4", "10"],
  ["john", "3", "11", "Ver. 11. \"Sir, thou hast nothing to draw with, and the well", "john", "4", "11"],
  ["john", "3", "12", "Ver. 12. \"Art thou greater than our father Jacob, which", "john", "4", "12"],
  ["john", "7", "13", "Ver. 13. \"Thou bearest record of thyself, thy record is not", "john", "8", "13"],
  ["john", "7", "14", "Ver. 14. \"Though I bear record of Myself, My record is", "john", "8", "14"],
  ["john", "7", "15", "Ver. 15. \"Ye judge after the flesh.\" As to live after the", "john", "8", "15"],
  ["john", "7", "16", "Ver. 16. \"And yet if I judge, My judgment is true.\" What He", "john", "8", "16"],
  ["john", "7", "17", "Ver. 17. “It is written in your Law, that the testimony of", "john", "8", "17"],
  ["john", "7", "18", "Ver. 18. \"I am One that bear witness of Myself; and the", "john", "8", "18"],
  ["john", "7", "19", "Ver. 19. \"Then said they unto Him, Who is thy father? Jesus", "john", "8", "19"],
  ["john", "9", "5", "Ver. 5. \"And a stranger will they not follow, for they know", "john", "10", "5"],
  ["john", "9", "6", "Ver. 6. \"This parable spake Jesus unto them, but they", "john", "10", "6"],
  ["john", "9", "8", "Ver. 8. \"All that ever came before Me are thieves and", "john", "10", "8"],
  ["john", "9", "9", "Ver. 9. \"I am the door, by Me if any man enter in, he shall", "john", "10", "9"],
  ["john", "9", "10", "Ver. 10. \"The thief cometh not but for to steal, and to", "john", "10", "10"],
  ["john", "9", "11", "Ver. 11. \"I am the good Shepherd.\" Here He next speaketh", "john", "10", "11"],
  ["john", "13", "2", "Ver. 2. \"In My Father's house are many mansions.\" As He", "john", "14", "2"],
  ["john", "13", "3", "Ver. 3. “That where I am, there ye may be also.” “So", "john", "14", "3"],
  ["john", "13", "4", "Ver. 4. \"And whither I go ye know, and the way ye know.\"", "john", "14", "4"],
  ["john", "13", "5", "Ver. 5. \"Lord, we know not whither Thou goest.\" \"The", "john", "14", "5"],
  ["john", "13", "7", "Ver. 7. \"If ye had known Me, ye should have known My Father", "john", "14", "7"],
  ["john", "15", "2", "Ver. 2. \"They shall put you out of the synagogues.\" (For", "john", "16", "2"],
  ["john", "15", "3", "Ver. 3. \"And these things will they do, because they have", "john", "16", "3"],
  ["john", "18", "6", "Ver. 6. \"Crucify him, crucify him.\" Then Pilate, seeing", "john", "19", "6"],
  ["john", "18", "7", "Ver. 7. \"We have,\" they said, \"a law, and by our law he", "john", "19", "7"],
  ["john", "18", "10", "Ver. 10. \"Knowest thou not that I have power to crucify", "john", "19", "10"],
  ["john", "18", "11", "Ver. 11. \"He that delivered Me unto thee hath the greater", "john", "19", "11"],
  ["john", "18", "12", "Ver. 12. \"If thou let this man go, thou art not Cæsar's", "john", "19", "12"],
  ["john", "20", "2", "Ver. 2. \"There were together Simon Peter, and Thomas, and", "john", "21", "2"],
  ["john", "20", "5", "Ver. 5. \"Have ye any meat?\" For a time He speaketh rather", "john", "21", "5"],
  ["john", "20", "12", "Ver. 12. \"Come,\" He saith, \"dine.\" \"And none of them durst", "john", "21", "12"],
  ["romans", "1", "2", "Ver. 2. \"For we are sure that the judgment of God is", "romans", "2", "2"],
  ["romans", "1", "3", "Ver. 3. \"And thinkest thou this\" (4 mss. om. this), \"O man,", "romans", "2", "3"],
  ["romans", "1", "4", "Ver. 4. \"Or despiseth thou the riches of His goodness and", "romans", "2", "4"],
  ["romans", "1", "5", "Ver. 5. \"But after thy hardness and impenitent heart", "romans", "2", "5"],
  ["romans", "1", "7", "Ver. 7. \"To them who by patient continuance in well doing", "romans", "2", "7"],
  ["romans", "1", "8", "Ver. 8. \"But unto them that are contentious,\" he says.", "romans", "2", "8"],
  ["romans", "1", "9", "Ver. 9. \"Indignation and wrath, tribulation and anguish,", "romans", "2", "9"],
  ["romans", "1", "10", "Ver. 10. \"But glory, honor, and peace to every man that", "romans", "2", "10"],
  ["romans", "1", "11", "Ver. 11. \"For there is no respect of persons with God.\" For", "romans", "2", "11"],
  ["romans", "1", "12", "Ver. 12. \"For as many,\" he says, \"as have sinned without", "romans", "2", "12"],
  ["romans", "1", "14", "Ver. 14. \"For when the Gentiles,\" he says, \"which have not", "romans", "2", "14"],
  ["romans", "1", "15", "Ver. 15. \"Which show the work of the Law written in their", "romans", "2", "15"],
  ["romans", "2", "2", "Ver. 2. \"Much every way: chiefly, because that they were", "romans", "3", "2"],
  ["romans", "2", "3", "Ver. 3. \"For what if some did not believe?\" And what comes", "romans", "3", "3"],
  ["romans", "2", "4", "Ver. 4. \"God forbid.\" The word episteuthesan, then,", "romans", "3", "4"],
  ["romans", "2", "5", "Ver. 5. “But if our unrighteousness commend the", "romans", "3", "5"],
  ["romans", "2", "6", "Ver. 6. \"God forbid.\" He solves one perplexity by another", "romans", "3", "6"],
  ["romans", "2", "7", "Ver. 7. \"For if the truth of God hath more abounded through", "romans", "3", "7"],
  ["romans", "4", "2", "Ver. 2. \"By Whom also we have access,\" he says, \"by faith", "romans", "5", "2"],
  ["romans", "4", "3", "Ver. 3. \"And not only so, but we glory in tribulations", "romans", "5", "3"],
  ["romans", "4", "4", "Ver. 4, 5. \"And patience experience, and experience hope;", "romans", "5", "4"],
  ["romans", "4", "9", "Ver. 9, 10. \"Much more then, being now justified by His", "romans", "5", "9"],
  ["romans", "5", "2", "Ver. 2. \"How shall we,\" he says, \"that are dead to sin,", "romans", "6", "2"],
  ["romans", "6", "2", "Ver. 2, 3. \"For the woman which hath an husband is bound by", "romans", "7", "2"],
  ["romans", "6", "5", "Ver. 5. \"For when we were in the flesh, the motions of", "romans", "7", "5"],
  ["romans", "6", "7", "Ver. 7. \"What then? is the Law sin? God forbid.\" Even", "romans", "7", "7"],
  ["romans", "6", "8", "Ver. 8. \"But sin, taking occasion by the commandment,", "romans", "7", "8"],
  ["romans", "6", "9", "Ver. 9. \"For I was alive without the Law once.\" When, pray,", "romans", "7", "9"],
  ["romans", "6", "11", "Ver. 11. \"For sin taking occasion by the commandment", "romans", "7", "11"],
  ["romans", "6", "12", "Ver. 12. \"Wherefore the law is holy, and the commandment", "romans", "7", "12"],
  ["romans", "7", "2", "Ver. 2. \"For the law of the Spirit of life hath made me", "romans", "8", "2"],
  ["romans", "7", "3", "Ver. 3. \"For what the Law could not do,\" he saith, \"in that", "romans", "8", "3"],
  ["romans", "7", "4", "Ver. 4. \"That the righteousness of the Law might be", "romans", "8", "4"],
  ["romans", "7", "5", "Ver. 5. \"For they that are after the flesh do mind the", "romans", "8", "5"],
  ["romans", "7", "6", "Ver. 6. \"For to be carnally minded is death.\" He does not", "romans", "8", "6"],
  ["romans", "7", "7", "Ver. 7. \"Because the carnal mind is enmity against God:\"", "romans", "8", "7"],
  ["romans", "7", "8", "Ver. 8. \"So then they that are in the flesh cannot please", "romans", "8", "8"],
  ["romans", "7", "9", "Ver. 9. \"But ye are not in the flesh, but in the Spirit.\"", "romans", "8", "9"],
  ["romans", "7", "10", "Ver. 10. \"And if Christ be in you.\" Again, what is good he", "romans", "8", "10"],
  ["romans", "14", "2", "Ver. 2. \"Let every one of us please his neighbor for his", "romans", "15", "2"],
  ["romans", "14", "3", "Ver. 3. \"For even Christ pleased not Himself.\" And this he", "romans", "15", "3"],
  ["romans", "14", "4", "Ver. 4. \"For whatsoever things were written aforetime,\" he", "romans", "15", "4"],
  ["romans", "14", "5", "Ver. 5. \"Now the God of patience and consolation grant you", "romans", "15", "5"],
  ["romans", "14", "6", "Ver. 6. \"That ye may with one mind,\" he says, \"and one", "romans", "15", "6"],
  ["romans", "15", "2", "Ver. 2. \"That ye receive her in the Lord, as becometh", "romans", "16", "2"],
  ["romans", "15", "4", "Ver. 4. \"Who for my life have laid down their own necks.\"", "romans", "16", "4"],
  ["titus", "2", "3", "Ver. 3. \"For we ourselves also were sometimes foolish.\"", "titus", "3", "3"],
  ["titus", "2", "4", "Ver. 4. \"But after that the kindness and love of God our", "titus", "3", "4"],
];

// St Gregory's Morals on Job standing in the wrong chapter, short and long alike, found the same day by
// reading each lemma against the app's Job (Brenton's Septuagint) and the World English Bible: a Morals
// book that runs into the next chapter, as Book 20 into Job 30, had parts filed under the chapter
// before, or two on. Each target was read by eye; where the Septuagint has no verse for his Latin
// lemma (Job 23:14), it stands with the verse that answers it (23:13, "he has both willed a thing and
// done it"). His lemmas follow the Latin Bible's numbering, so within a chapter some stand a verse from
// the Greek line they answer: those are not moved here, but for three whose words match the Greek line
// word for word (below).
const MOVES_JOB = [
  ["job", "3", "5", "But now it is come upon thee, and thou faintest: it", "job", "4", "5"],
  ["job", "5", "13", "In the horror of a vision of the night, when deep sleep", "job", "4", "13"],
  ["job", "6", "19", "Behold, this is the joy of his way, that out of the", "job", "8", "19"],
  ["job", "11", "4", "He that is mocked of his neighbour as I am, calleth", "job", "12", "4"],
  ["job", "14", "13", "Why dost thy spirit swell against God, that thou", "job", "15", "13"],
  ["job", "16", "7", "Mine eye is dim, for indignation, and all my members", "job", "17", "7"],
  ["job", "17", "15", "I have sewed sackcloth upon my skin, and covered my", "job", "16", "16"],
  ["job", "20", "22", "Shall any teach God knowledge? seeing that He judgeth", "job", "21", "22"],
  ["job", "22", "2", "Others remove the landmarks; they violently take away", "job", "24", "2"],
  ["job", "22", "8", "O that one would grant me that I might know and find", "job", "23", "3"],
  ["job", "22", "14", "The murderer rising with the light killeth the poor and", "job", "24", "14"],
  ["job", "24", "14", "For when He hath accomplished His will in me, there are", "job", "23", "13"],
  ["job", "26", "2", "Dominion and fear are with Him; Who maketh peace in His", "job", "25", "2"],
  ["job", "29", "5", "Who carrying these same off from the valleys, when they", "job", "30", "5"],
  ["job", "29", "10", "They abhor me, they flee far from me, and spare not to", "job", "30", "10"],
  ["job", "29", "14", "As by a wall being broken, and a door being opened,", "job", "30", "14"],
  ["job", "29", "15", "I was reduced to nought. 55. For in the reckoning of", "job", "30", "15"],
  ["job", "29", "19", "I was likened to mire, and became like dust and ashes.", "job", "30", "19"],
  ["job", "29", "24", "Howbeit Thou dost not put forth thine hand for the", "job", "30", "24"],
  ["job", "33", "12", "For truly God will not condemn without cause, nor will", "job", "34", "12"],
  ["job", "33", "16", "If then thou hast understanding, hear what is said, and", "job", "34", "16"],
  ["job", "33", "17", "Can he be healed that loveth not judgment? How dost", "job", "34", "17"],
  ["job", "34", "1", "Eliu therefore spake these words again. 14. Every one,", "job", "35", "1"],
  ["job", "34", "3", "For thou saidst, that which is right doth not please", "job", "35", "2"],
  ["job", "36", "16", "Dost thou know the mighty paths of the clouds, and", "job", "37", "16"],
  ["job", "38", "3", "They bow themselves for the birth, and bring forth, and", "job", "39", "3"],
  ["job", "39", "6", "Scatter the proud in thy wrath. 9. Thou understandest,", "job", "40", "6"],
  // Three that stand a verse from the Greek line their lemma answers word for word: his fury and the
  // gnashing of teeth is the app's 16:10, the wrinkles that testify its 16:9, and the earth from which
  // bread arose, turned up by fire, its 28:5.
  ["job", "16", "9", "He gathered his fury against me; and threatening me he", "job", "16", "10"],
  ["job", "16", "10", "My wrinkles speak a testimony against me. 10. What is", "job", "16", "9"],
  ["job", "28", "6", "The earth from which bread arose, is overturned in its", "job", "28", "5"],
];

const squash = (s) => s.replace(/\s+/g, " ").trim();
const fileOf = (book, chapter) => path.join(NOTES, book, `${chapter}.json`);
const docs = new Map();
function doc(book, chapter) {
  const key = `${book}/${chapter}`;
  if (!docs.has(key)) docs.set(key, { book, chapter, doc: JSON.parse(fs.readFileSync(fileOf(book, chapter), "utf8")), changed: false });
  return docs.get(key);
}
const findIn = (list, start) => (list ?? []).findIndex((note) => squash(note.text ?? "").startsWith(squash(start)));

export function moveAll(write) {
  let moved = 0;
  let already = 0;
  for (const [book, chapter, verse, start, toBook, toChapter, toVerse] of [...MOVES, ...MOVES_SHORT, ...MOVES_JOB]) {
    const from = doc(book, chapter);
    const to = doc(toBook, toChapter);
    const at = findIn(from.doc[verse], start);
    if (at < 0) {
      if (findIn(to.doc[toVerse], start) >= 0) {
        already += 1;
        continue;
      }
      throw new Error(`${book} ${chapter}:${verse}: no note begins "${start}", here or at ${toBook} ${toChapter}:${toVerse}`);
    }
    const [note] = from.doc[verse].splice(at, 1);
    if (from.doc[verse].length === 0) delete from.doc[verse];
    (to.doc[toVerse] ??= []).push(note);
    from.changed = to.changed = true;
    moved += 1;
    console.log(`${book} ${chapter}:${verse} -> ${toBook} ${toChapter}:${toVerse}  ${note.author}, ${note.work}`);
  }
  if (write) for (const { book, chapter, doc: d, changed } of docs.values()) if (changed) fs.writeFileSync(fileOf(book, chapter), `${JSON.stringify(d, null, 2)}\n`);
  console.log(`\n${moved} moved, ${already} moved already. ${write ? "Written." : "Nothing written: --write moves them."}`);
  return { moved, already };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) moveAll(process.argv.includes("--write"));
