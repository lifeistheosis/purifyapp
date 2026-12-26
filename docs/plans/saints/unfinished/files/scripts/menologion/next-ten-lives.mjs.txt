// The Lives of ten great saints (docs/plans/saints/README.md), for scripts/ingest-witness-lives.mjs: batch next-ten.
// Three hands typed them, each with its own books and notes, so each part stands in its own block.

export const LIVES = [];

/* ---------- St. Macrina, St. John Climacus, St. Andrew of Crete ---------- */
{
// Three of the ten great saints: St. Macrina the Younger, St. John Climacus and
// St. Andrew of Crete (docs/plans/saints/README.md). Read by
// scripts/ingest-witness-lives.mjs, as the months' Lives are: each work is one
// book on the saint's page, its sections the passages below, in order, word for
// word as the printed edition gives them. No prose of ours.

/** The words of a printing that is not cut from CCEL's files, settled on the page images. */
const typed = (scans, text, more) => ({ kind: "transcribed", text, scans, ...more });

/*
 * ST. MACRINA. Her brother's Life of her, whole, in the one English printing
 * that is in the public domain: St. Gregory of Nyssa, The Life of St. Macrina,
 * tr. W. K. Lowther Clarke (Early Church Classics; London: SPCK, 1916), pp. 17
 * to 79. archive.org has one scan of it (Columbia's). The words began as the
 * tertullian.org transcription (R. Pearse, 2003, given to the public domain),
 * were compared word for word with a second transcription of the same printing
 * (Fordham's sourcebook, used for the comparison alone) and with the scan's
 * text, and then every line of the 63 pages was read on the page image. What
 * the page mended in the transcription: "see the relics" (sec), "defiled with
 * unseemly tales" (denied), "Cæsarea", "what was coming" (coining), "his own
 * land" (hand), "our ears" (cars), "from the deep" (sleep), the heading "The
 * Story of a Scar" (missing), and two paragraphs run together.
 *
 * SECTIONS. One for each heading the edition prints; the headings are the
 * translator's ("a number of paragraph headings provided for the convenience of
 * the reader", p. 13), kept with their capitals. The sisters' lament is verse
 * on the page (pp. 59-60), one paragraph here for each of its lines.
 *
 * LEFT OUT. The translator's introduction (pp. 5 to 16), his footnotes and
 * their marks, Migne's column numbers in the margin, the running heads and page
 * numbers, and the line "[To the monk Olympius]" that stands over the first
 * page. Kept as printed: "the mother looked at the child eyes" (p. 77).
 */
const macrina = (title, pages, text) =>
  typed(["ldpd_11899093_000"], text, {
    title,
    author: "St. Gregory of Nyssa",
    citation: `St. Gregory of Nyssa, The Life of St. Macrina, ${pages}, tr. W. K. Lowther Clarke (London: SPCK, 1916)`,
  });

const MACRINA = [
  macrina("Introduction", "pp. 17-19", [
    "The form of this volume, if one may judge from its heading, is apparently epistolary, but its bulk exceeds that of a letter, extending as it does to the length of a book. My apology must be that the subject on which you bade me write is greater than can be compressed within the limits of a letter.",
    "I am sure you do not forget our meeting, when, on my way to Jerusalem in pursuance of a vow, in order to see the relics of the Lord’s sojourning in the flesh on the actual spots, I ran across you in the city of Antioch; and you must remember all the different talks we enjoyed, for it was not likely that our meeting would be a silent one, when your wit provided so many subjects for conversation. As often happens at such times, the talk flowed on until we came to discuss the life of some famous person. In this case it was a woman who provided us with our subject; if indeed she should be styled woman, for I do not know whether it is fitting to designate her by her sex, who so surpassed her sex. Our account of her was not based on the narrative of others, but our talk was an accurate description of what we had learned by personal experience, nor did it need to be authenticated by strangers. Nor even was the virgin referred to unknown to our family circle, to make it necessary to learn the wonders of her life through others, but she came from the same parents as ourselves, being, so to speak, an offering of first-fruits, since she was the earliest born of my mother’s womb. As then you have decided that the story of her noble career is worth telling, to prevent such a life being unknown to our time, and the record of a woman who raised herself by “philosophy” to the greatest height of human virtue passing into the shades of useless oblivion, I thought it well to obey you, and in a few words, as best I can, to tell her story in unstudied and simple style.",
  ]),
  macrina("Macrina’s Parents", "pp. 19-20", [
    "The virgin’s name was Macrina; she was so called by her parents after a famous Macrina some time before in the family, our father’s mother, who had confessed Christ like a good athlete in the time of the persecutions. This indeed was her name to the outside world, the one used by her friends. But another name had been given her privately, as the result of a vision before she was born into the world. For indeed her mother was so virtuous that she was guided on all occasions by the divine will. In particular she loved the pure and unstained mode of life so much that she was unwilling to be married. But since she had lost both her parents, and was in the very flower of her youthful beauty, and the fame of her good looks was attracting many suitors, and there was a danger that, if she were not mated to some one willingly, she might suffer some unwished-for violent fate, seeing that some men, inflamed by her beauty, were ready to abduct her—on this account she chose for her husband a man who was known and approved for the gravity of his conduct, and so gained a protector of her life.",
  ]),
  macrina("The Birth of Macrina", "pp. 20-21", [
    "At her first confinement she became the mother of Macrina. When the due time came for her pangs to be ended by delivery, she fell asleep and seemed to be carrying in her hands that which was still in her womb. And some one in form and raiment more splendid than a human being appeared and addressed the child she was carrying by the name of Thecla, that Thecla, I mean, who is so famous among the virgins. After doing this and testifying to it three times, he departed from her sight and gave her easy delivery, so that at that moment she awoke from sleep and saw her dream realised. Now this name was used only in secret. But it seems to me that the apparition spoke not so much to guide the mother to a right choice of name, as to forecast the life of the young child, and to indicate by the name that she would follow her namesake’s mode of life.",
  ]),
  macrina("Macrina’s Childhood", "pp. 21-23", [
    "Well, the child was reared. Although she had her own nurse, yet as a rule her mother did the nursing with her own hands. After passing the stage of infancy, she showed herself apt in acquiring childish accomplishments, and her natural powers were shown in every study to which her parents’ judgment directed her. The education of the child was her mother’s task; she did not, however, employ the usual worldly method of education, which makes a practice of using poetry as a means of training the early years of the child. For she considered it disgraceful and quite unsuitable, that a tender and plastic nature should be taught either those tragic passions of womanhood which afforded poets their suggestions and plots, or the indecencies of comedy, to be, so to speak, defiled with unseemly tales of “the harem.” But such parts of inspired Scripture as you would think were incomprehensible to young children were the subject of the girl’s studies; in particular the Wisdom of Solomon, and those parts of it especially which have an ethical bearing. Nor was she ignorant of any part of the Psalter, but at stated times she recited every part of it. When she rose from bed, or engaged in household duties, or rested, or partook of food, or retired from table, when she went to bed or rose in the night for prayer, the Psalter was her constant companion, like a good fellow-traveller that never deserted her.",
  ]),
  macrina("Her Betrothal", "pp. 23-24", [
    "Filling her time with these and the like occupations, and attaining besides a considerable proficiency in wool-work, the growing girl reached her twelfth year, the age when the bloom of adolescence begins to appear. In which connection it is noteworthy that the girl’s beauty could not be concealed in spite of efforts to hide it. Nor in all the countryside, so it seems, was there anything so marvellous as her beauty in comparison with that of others. So fair was she that even painters’ hands could not do justice to her comeliness; the art that contrives all things and essays the greatest tasks, so as even to model in imitation the figures of the heavenly bodies, could not accurately reproduce the loveliness of her form. In consequence a great swarm of suitors seeking her in marriage crowded round her parents. But her father—a shrewd man with a reputation for forming right decisions—picked out from the rest a young man related to the family, who was just leaving school, of good birth and remarkable steadiness, and decided to betroth his daughter to him, as soon as she was old enough. Meantime he aroused great hopes, and he offered to his future father-in-law his fame in public speaking, as it were one of the bridegroom’s gifts; for he displayed the power of his eloquence in forensic contests on behalf of the wronged.",
  ]),
  macrina("Death of the Young Man", "pp. 24-25", [
    "But Envy cut off these bright hopes by snatching away the poor lad from life. Now Macrina was not ignorant of her father’s schemes. But when the plan formed for her was shattered by the young man’s death, she said her father’s intention was equivalent to a marriage, and resolved to remain single henceforward, just as if the intention had become accomplished fact. And indeed her determination was more steadfast than could have been expected from her age. For when her parents brought proposals of marriage to her, as often happened owing to the number of suitors that came attracted by the fame of her beauty, she would say that it was absurd and unlawful not to be faithful to the marriage that had been arranged for her by her father, but to be compelled to consider another; since in the nature of things there was but one marriage, as there is one birth and one death. She persisted that the man who had been linked to her by her parents’ arrangement was not dead, but that she considered him who lived to God, thanks to the hope of the resurrection, to be absent only, not dead; it was wrong not to keep faith with the bridegroom who was away.",
  ]),
  macrina("Macrina resolves never to leave her Mother", "pp. 25-27", [
    "With such words repelling those who tried to talk her over, she settled on one safeguard of her good resolution, in a resolve not to be separated from her mother even for a moment of time. So that her mother would often say that she had carried the rest of her children in her womb for a definite time, but that Macrina she bore always, since in a sense she ever carried her about. But the daughter’s companionship was not a burden to her mother, nor profitless. For the attentions received from her daughter were worth those of many maidservants, and the benefits were mutual. For the mother looked after the girl’s soul, and the girl looked after her mother’s body, and in all respects fulfilled the required services, even going so far as to prepare meals for her mother with her own hands. Not that she made this her chief business. But after she had anointed her hands by the performance of religious duties—for she deemed that zeal for this was consistent with the principles of her life—in the time that was left she prepared food for her mother by her own toil. And not only this, but she helped her mother to bear her burden of responsibilities. For she had four sons and five daughters, and paid taxes to three different governors, since her property was scattered in as many districts. In consequence her mother was distracted with various anxieties, for her father had by this time departed this life. In all these matters she shared her mother’s toils, dividing her cares with her, and lightening her heavy load of sorrows. At one and the same time, thanks to her mother’s guardianship, she was keeping her own life blameless, so that her mother’s eye both directed and witnessed all she did; and also by her own life she instructed her mother greatly, leading her to the same mark, that of philosophy I mean, and gradually drawing her on to the immaterial and more perfect life.",
  ]),
  macrina("Basil returns from the University", "pp. 27-29", [
    "When the mother had arranged excellent marriages for the other sisters, such as was best in each case, Macrina’s brother, the great Basil, returned after his long period of education, already a practised rhetorician. He was puffed up beyond measure with the pride of oratory and looked down on the local dignitaries, excelling in his own estimation all the men of leading and position. Nevertheless Macrina took him in hand, and with such speed did she draw him also toward the mark of philosophy that he forsook the glories of this world and despised fame gained by speaking, and deserted it for this busy life where one toils with one’s hands. His renunciation of property was complete, lest anything should impede the life of virtue. But, indeed, his life and the subsequent acts, by which he became renowned throughout the world and put into the shade all those who have won renown for their virtue, would need a long description and much time. But I must divert my tale to its appointed task.",
    "Now that all the distractions of the material life had been removed, Macrina persuaded her mother to give up her ordinary life and all showy style of living and the services of domestics to which she had been accustomed before, and bring her point of view down to that of the masses, and to share the life of the maids, treating all her slave girls and menials as if they were sisters and belonged to the same rank as herself.",
    "But at this point I should like to insert a short parenthesis in my narrative and not to pass over unrelated such a matter as the following, in which the lofty character of the maiden is displayed.",
  ]),
  macrina("The Story of Naucratius", "pp. 29-31", [
    "The second of the four brothers, Naucratius by name, who came next after the great Basil, excelled the rest in natural endowments and physical beauty, in strength, speed and ability to turn his hand to anything. When he had reached his twenty-first year, and had given such demonstration of his studies by speaking in public, that the whole audience in the theatre was thrilled, he was led by a divine providence to despise all that was already in his grasp, and drawn by an irresistible impulse went off to a life of solitude and poverty. He took nothing with him but himself, save that one of the servants named Chrysapius followed him, because of the affection he had towards his master and the intention he had formed to lead the same life. So he lived by himself, having found a solitary spot on the banks of the Iris—a river flowing through the midst of Pontus. It rises actually in Armenia, passes through our parts, and discharges its stream into the Black Sea. By it the young man found a place with a luxuriant growth of trees and a hill nestling under the mass of the overhanging mountain. There he lived far removed from the noises of the city and the distractions that surround the lives both of the soldier and the pleader in the law courts. Having thus freed himself from the din of cares that impedes man’s higher life, with his own hands he looked after some old people who were living in poverty and feebleness, considering it appropriate to his mode of life to make such a work his care. So the generous youth would go on fishing expeditions, and since he was expert in every form of sport, he provided food to his grateful clients by this means. And at the same time by such exercises he was taming his own manhood. Besides this, he also gladly obeyed his mother’s wishes whenever she issued a command. And so in these two ways he guided his life, subduing his youthful nature by toils and caring assiduously for his mother, and thus keeping the divine commands he was travelling home to God.",
    "In this manner he completed the fifth year of his life as a philosopher, by which he made his mother happy, both by the way in which he adorned his own life by continence, and by the devotion of all his powers to do the will of her that bore him.",
  ]),
  macrina("The Tragic Death of Naucratius", "pp. 31-32", [
    "Then there fell on the mother a grievous and tragic affliction, contrived, I think, by the Adversary, which brought trouble and mourning upon all the family. For he was snatched suddenly away from life. No previous sickness had prepared them for the blow, nor did any of the usual and well-known mischances bring death upon the young man. Having started out on one of the expeditions, by which he provided necessaries for the old men under his care, he was brought back home dead, together with Chrysapius who shared his life. His mother was far away, three days distant from the scene of the tragedy. Some one came to her telling the bad news. Perfect though she was in every department of virtue, yet nature dominated her as it does others. For she collapsed, and in a moment lost both breath and speech, since her reason failed her under the disaster, and she was thrown to the ground by the assault of the evil tidings, like some noble athlete hit by an unexpected blow.",
  ]),
  macrina("Macrina the One Support of her Mother", "pp. 32-33", [
    "And now the virtue of the great Macrina was displayed. Facing the disaster in a rational spirit, she both preserved herself from collapse, and becoming the prop of her mother’s weakness, raised her up from the abyss of grief, and by her own steadfastness and imperturbability taught her mother’s soul to be brave. In consequence, her mother was not overwhelmed by the affliction, nor did she behave in any ignoble and womanish way, so as to cry out at the calamity, or tear her dress, or lament over the trouble, or strike up funeral chants with mournful melodies. On the contrary she resisted the impulses of nature, and quieted herself both by such reflections as occurred to her spontaneously, and those that were applied by her daughter to cure the ill. For then was the nobility of Macrina’s soul most of all conspicuous; since natural affection was making her suffer as well. For it was a brother, and a favourite brother, who had been snatched away by such a manner of death. Nevertheless, conquering nature, she so sustained her mother by her arguments that she, too, rose superior to her sorrow. Besides which, the moral elevation always maintained by Macrina’s life gave her mother the opportunity of rejoicing over the blessings she enjoyed rather than grieving over those that were missing.",
  ]),
  macrina("Mother and Daughter make Further Progress in the Ascetic Life", "pp. 34-36", [
    "When the cares of bringing up a family and the anxieties of their education and settling in life had come to an end, and the property—a frequent cause of worldliness—had been for the most part divided among the children, then, as I said above, the life of the virgin became her mother’s guide and led her on to this philosophic and spiritual manner of life. And weaning her from all accustomed luxuries, Macrina drew her on to adopt her own standard of humility. She induced her to live on a footing of equality with the staff of maids, so as to share with them in the same food, the same kind of bed, and in all the necessaries of life, without any regard to differences of rank. Such was the manner of their life, so great the height of their philosophy, and so holy their conduct day and night, as to make verbal description inadequate. For just as souls freed from the body by death are saved from the cares of this life, so was their life far removed from all earthly follies and ordered with a view of imitating the angelic life. For no anger or jealousy, no hatred or pride, was observed in their midst, nor anything else of this nature, since they had cast away all vain desires for honour and glory, all vanity, arrogance and the like. Continence was their luxury, and obscurity their glory. Poverty, and the casting away of all material superfluities like dust from their bodies, was their wealth. In fact, of all the things after which men eagerly pursue in this life, there were none with which they could not easily dispense. Nothing was left but the care of divine things and the unceasing round of prayer and endless hymnody, co-extensive with time itself, practised by night and day. So that to them this meant work, and work so called was rest. What human words could make you realise such a life as this, a life on the borderline between human and spiritual nature? For that nature should be free from human weaknesses is more than can be expected from mankind. But these women fell short of the angelic and immaterial nature only in so far as they appeared in bodily form, and were contained within a human frame, and were dependent upon the organs of sense. Perhaps some might even dare to say that the difference was not to their disadvantage. Since living in the body and yet after the likeness of the immaterial beings, they were not bowed down by the weight of the body, but their life was exalted to the skies and they walked on high in company with the powers of heaven.",
    "The period covered by this mode of life was no short one, and with the lapse of time their successes increased, as their philosophy continually grew purer with the discovery of new blessings.",
  ]),
  macrina("Peter, the Youngest Brother", "pp. 36-38", [
    "Macrina was helped most of all in achieving this great aim of her life by her own brother Peter. With him the mother’s pangs ceased, for he was the latest born of the family. At one and the same time he received the names of son and orphan, for as he entered this life his father passed away from it. But the eldest of the family, the subject of our story, took him soon after birth from the nurse’s breast and reared him herself and educated him on a lofty system of training, practising him from infancy in holy studies, so as not to give his soul leisure to turn to vain things. Thus having become all things to the lad—father, teacher, tutor, mother, giver of all good advice—she produced such results that before the age of boyhood had passed, when he was yet a stripling in the first bloom of tender youth, he aspired to the high mark of philosophy. And, thanks to his natural endowments, he was clever in every art that involves hand-work, so that without any guidance he achieved a completely accurate knowledge of everything that ordinary people learn by time and trouble. Scorning to occupy his time with worldly studies, and having in nature a sufficient instructor in all good knowledge, and always looking to his sister as the model of all good, he advanced to such a height of virtue that in his subsequent life he seemed in no whit inferior to the great Basil. But at this time he was all in all to his sister and mother, co-operating with them in the pursuit of the angelic life. Once when a severe famine had occurred and crowds from all quarters were frequenting the retreat where they lived, drawn by the fame of their benevolence, Peter’s kindness supplied such an abundance of food that the desert seemed a city by reason of the number of visitors.",
  ]),
  macrina("Death of the Mother", "pp. 38-39", [
    "It was about this time that the mother died, honoured by all, and went to God, yielding up her life in the arms of her two children. It is worth while to give the words of blessing which she used over her children, mentioning each of the absent ones in loving remembrance, so that no single one was deprived of the blessing, and commending especially to God in her prayers those who were present with her.",
    "For as these two sat by her on each side of the bed, she touched them with her hands, and uttered these prayers to God with her dying words—",
    "“To Thee, O Lord, I give the fruit of my womb as both first-fruits and tenths. For this my eldest is the first-fruits and this my last-born is the tenth. Each is sanctified to Thee by the Law, and they are votive offerings to Thee. Therefore let Thy sanctification descend on this my first and this my tenth.”",
    "As she spoke she indicated by gestures her daughter and son. Then, having ceased to bless, she ceased to live, having first bidden her children lay her body in their father’s grave. But they, having fulfilled the command, clave to philosophy with still loftier resolve, even striving against their own life and eclipsing their previous record by their subsequent successes.",
  ]),
  macrina("Basil Dies after a Noble Career", "pp. 39-41", [
    "Meanwhile Basil, the famous saint, had been elected bishop of the great church of Cæsarea. He advanced Peter to the sacred order of the priesthood, consecrating him in person with mystic ceremonial. And in this way a further advance in the direction of dignity and sanctity was made in their life, now that philosophy was enriched by the priesthood.",
    "Eight years after this, the world-renowned Basil departed from men to live with God, to the common grief of his native land and the whole world. Now when Macrina heard the news of the calamity in her distant retreat, she was distressed indeed in soul at so great a loss—for how could she not be distressed at a calamity, which was felt even by the enemies of the truth?—but just as they say that the testing of gold takes place in several furnaces, so that if any impurity escapes the first furnace, it may be separated in the second, and again in the last one all admixture of dross may be purged away—consequently it is the most accurate testing of pure gold if having gone through every furnace it shows no refuse. So it happened also in her case. When her noble character had been tested by these different accessions of trouble, in every respect the metal of her soul was proved to be unadulterated and undefiled. The first test was the loss of the one brother, the second the parting from her mother, the third was when the common glory of the family, great Basil, was removed from human life. So she remained, like an invincible athlete in no wise broken by the assault of troubles.",
  ]),
  macrina("Gregory resolves to Visit his Sister", "pp. 41-43", [
    "It was the ninth month or a little longer after this disaster, and a synod of bishops was gathered at Antioch, in which we also took part. And when we broke up, each to go home before the year was over, then I, Gregory, felt a desire to visit Macrina. For a long time had elapsed during which visits were prevented by the distraction of the troubles which I underwent, being constantly driven out from my own country by the leaders of heresy. And when I came to reckon the intervening time during which the troubles had prevented us meeting face to face, no less than eight years, or very nearly that period, seemed to have elapsed.",
    "Now when I had accomplished most of the journey and was one day’s journey distant, a vision appeared to me in a dream and filled me with anxious anticipations of the future. I seemed to be carrying martyrs’ relics in my hands; a light came from them, such as comes from a clear mirror when it is put facing the sun, so that my eyes were blinded by the brilliance of the rays. The same vision recurred three times that night. I could not clearly understand the riddle of the dream, but I saw trouble for my soul, and I watched carefully so as to judge the vision by events.",
    "When I approached the retreat in which Macrina led her angelic and heavenly life, first of all I asked one of the servants about my brother, whether he were at home. He told us that he had gone out four days ago now, and I understood, which indeed was the case, that he had gone to meet us by another way. Then I asked after the great lady. He said she was very ill, and I was the more eager to hurry on and complete the remainder of the journey, for a certain anxiety and premonitory fear of what was coming stole in and disquieted me.",
  ]),
  macrina("Gregory comes to the Monastery and finds Macrina on her Death Bed", "pp. 43-46", [
    "But when I came to the actual place, rumour had already announced my arrival to the brotherhood. Then the whole company of the men came streaming out to meet us from their apartments. For it was their custom to honour friends by meeting them. But the band of virgins on the women’s side modestly waited in the church for us to arrive. But when the prayers and the blessing were over, and the women, after reverently inclining their head for the blessing, retired to their own apartments, none of them were left with us. I guessed the explanation, that the abbess was not with them. A man led me to the house in which was my great sister, and opened the door. Then I entered that holy dwelling. I found her already terribly afflicted with weakness. She was lying not on a bed or couch, but on the floor; a sack had been spread on a board, and another board propped up her head, so contrived as to act as a pillow, supporting the sinews of the neck in slanting fashion, and holding up the neck comfortably. Now when she saw me near the door she raised herself on her elbow but could not come to meet me, her strength being already drained by fever. But by putting her hands on the floor and leaning over from the pallet as far as she could, she showed the respect due to my rank. I ran to her and embraced her prostrate form, and raising her, again restored her to her usual position. Then she lifted her hand to God and said—",
    "“This favour also Thou hast granted me, O God, and hast not deprived me of my desire, because Thou hast stirred up Thy servant to visit Thy handmaid.”",
    "Lest she should vex my soul she stilled her groans and made great efforts to hide, if possible, the difficulty of her breathing. And in every way she tried to be cheerful, both taking the lead herself in friendly talk, and giving us an opportunity by asking questions. When in the course of conversation mention was made of the great Basil, my soul was saddened and my face fell dejectedly. But so far was she from sharing in my affliction that, treating the mention of the saint as an occasion for yet loftier philosophy, she discussed various subjects, inquiring into human affairs and revealing in her conversation the divine purpose concealed in disasters. Besides this, she discussed the future life, as if inspired by the Holy Spirit, so that it almost seemed as if my soul were lifted by the help of her words away from mortal nature and placed within the heavenly sanctuary. And just as we learn in the story of Job that the saint was tormented in every part of his body with discharges owing to the corruption of his wounds, yet did not allow the pain to affect his reasoning power, but in spite of the pains in the body did not relax his activities nor interrupt the lofty sentiments of his discourse—similarly did I see in the case of this great woman. Fever was drying up her strength and driving her on to death, yet she refreshed her body as it were with dew, and thus kept her mind unimpeded in the contemplation of heavenly things, in no way injured by her terrible weakness. And if my narrative were not extending to an unconscionable length I would tell everything in order, how she was uplifted as she discoursed to us on the nature of the soul and explained the reason of life in the flesh, and why man was made, and how he was mortal, and the origin of death and the nature of the journey from death to life again. In all of which she told her tale clearly and consecutively as if inspired by the power of the Holy Spirit, and the even flow of her language was like a fountain whose water streams down uninterruptedly.",
  ]),
  macrina("She sends Gregory away to Rest Himself", "pp. 46-49", [
    "When our conversation was finished, she said—",
    "“It is time, brother, for you to rest your body awhile, since it is wearied with the great toil of your journey.”",
    "And though I found it a great and genuine rest to see her and hear her noble words, yet since she wanted it so much, that I might in every particular seem to obey my mistress, I found a pretty arbour prepared for me in one of the neighbouring gardens, and rested under the shade of the trailing vines. But it was impossible to have any feelings of enjoyment when my soul within me was constrained by gloomy anticipations, for the secret of the vision of my dream seemed to be now revealed to me by what I had seen. For the image I had seen was indeed true—the relics of a holy martyr which had been dead in sin, but now were resplendent with the indwelling power of the Spirit. I explained this to one of those who had heard me tell the dream before.",
    "We were, as one might guess, in a dejected state, expecting sad tidings, when Macrina, somehow or other divining our condition of mind, sent to us a messenger with more cheerful news, and bade us be of good cheer and have better hope for her, for she was feeling a change for the better. Now this was not said to deceive, but the message was actually true, though we did not know it at the time. For in very truth, just as a runner who has passed his adversary and already drawn near to the end of the stadium, as he approaches the judge’s seat and sees the crown of victory, rejoices inwardly as if he had already attained his object and announces his victory to his sympathisers among the spectators—in such a frame of mind did she, too, tell us to cherish better hopes for her, for she was already looking to the prize of her heavenly calling, and all but uttering the apostle’s words: “Henceforward is laid up for me the crown of righteousness, which the righteous Judge shall give me,” for “I have fought the good fight, I have finished the course, I have kept the faith.”",
    "Accordingly, feeling happy at the good news, we began to enjoy the sights that lay before us. For they were very varied and the arrangements gave much pleasure, since the great lady was careful even of these trifles.",
  ]),
  macrina("Gregory returns to Macrina, who recalls the Events of her Childhood", "pp. 49-52", [
    "But when we saw her again, for she did not allow us to spend time by ourselves in idleness, she began to recall her past life, beginning with childhood, and describing it all in order as in a history. She recounted as much as she could remember of the life of our parents, and the events that took place both before and after my birth. But her aim throughout was gratitude towards God, for she described our parents’ life not so much from the point of view of the reputation they enjoyed in the eyes of contemporaries on account of their riches, as an example of the divine blessing.",
    "My father’s parents had their goods confiscated for confessing Christ. Our maternal grandfather was slain by the imperial wrath, and all his possessions were transferred to other masters. Nevertheless their life abounded so in faith that no one was named above them in those times. And moreover, after their substance had been divided into nine parts according to the number of the children, the share of each was so increased by God’s blessing, that the income of each of the children exceeded the prosperity of the parents. But when it came to Macrina herself she kept nothing of the things assigned to her in the equal division between brothers and sisters, but all her share was given into the priest’s hands according to the divine command. Moreover her life became such by God’s help that her hands never ceased to work according to the commandment. Never did she even look for help to any human being, nor did human charity give her the opportunity of a comfortable existence. Never were petitioners turned away, yet never did she appeal for help, but God secretly blessed the little seeds of her good works till they grew into a mighty fruit.",
    "As I told my own trouble and all that I had been through, first my exile at the hands of the Emperor Valens on account of the faith, and then the confusion in the Church that summoned me to conflicts and trials, my great sister said—",
    "“Will you not cease to be insensible to the divine blessings? Will you not remedy the ingratitude of your soul? Will you not compare your position with that of your parents’? And yet, as regards worldly things, we make our boast of being well born and thinking we come of a noble family. Our father was greatly esteemed as a young man for his learning; in fact his fame was established throughout the law courts of the province. Subsequently, though he excelled all others in rhetoric, his reputation did not extend beyond Pontus. But he was satisfied with fame in his own land.",
    "“But you,” she said, “are renowned in cities and peoples and nations. Churches summon you as an ally and director, and do you not see the grace of God in it all? Do you fail to recognise the cause of such great blessings, that it is your parents’ prayers that are lifting you up on high, you that have little or no equipment within yourself for such success?”",
    "Thus she spoke, and I longed for the length of the day to be further extended, that she might never cease delighting our ears with sweetness. But the voice of the choir was summoning us to the evening service, and sending me to church, the great one retired once more to God in prayer. And thus she spent the night.",
  ]),
  macrina("The Events of the Next Day: Macrina’s Last Hours", "pp. 52-54", [
    "But when day came it was clear to me from what I saw that the coming day was the utmost limit of her life in the flesh, since the fever had consumed all her innate strength. But she, considering the weakness of our minds, was contriving how to divert us from our sorrowful anticipations, and once more with those beautiful words of hers poured out what was left of her suffering soul with short and difficult breathing. Many, indeed, and varied, were the emotions of my heart at what I saw. For nature herself was afflicting me and making me sad; as was only to be expected, since I could no longer hope ever to hear such a voice again. Nor as yet was I reconciled to the thought of losing the common glory of our family, but my mind, as it were inspired by the spectacle, supposed that she would actually rise superior to the common lot. For that she did not even in her last breath find anything strange in the hope of the Resurrection, nor even shrink at the departure from this life, but with lofty mind continued to discuss up to her last breath the convictions she had formed from the beginning about this life—all this seemed to me more than human. Rather did it seem as if some angel had taken human form with a sort of incarnation, to whom it was nothing strange that the mind should remain undisturbed, since he had no kinship or likeness with this life of flesh, and so the flesh did not draw the mind to think on its afflictions. Therefore I think she revealed to the bystanders that divine and pure love of the invisible bridegroom, which she kept hidden and nourished in the secret places of the soul, and she published abroad the secret disposition of her heart—her hurrying towards Him Whom she desired, that she might speedily be with Him, loosed from the chains of the body. For in very truth her course was directed towards virtue, and nothing else could divert her attention.",
  ]),
  macrina("Macrina’s Dying Prayer", "pp. 54-57", [
    "Most of the day had now passed, and the sun was declining towards the West. Her eagerness did not diminish, but as she approached her end, as if she discerned the beauty of the Bridegroom more clearly, she hastened towards the Beloved with the greater eagerness. Such thoughts as these did she utter, no longer to us who were present, but to Him in person on Whom she gazed fixedly. Her couch had been turned towards the East; and, ceasing to converse with us, she spoke henceforward to God in prayer, making supplication with her hands and whispering with a low voice, so that we could just hear what was said. Such was the prayer; we need not doubt that it reached God and that she, too, was hearing His voice.",
    "“Thou, O Lord, hast freed us from the fear of death. Thou hast made the end of this life the beginning to us of true life. Thou for a season restest our bodies in sleep and awakest them again at the last trump. Thou givest our earth, which Thou hast fashioned with Thy hands, to the earth to keep in safety. One day Thou wilt take again what Thou hast given, transfiguring with immortality and grace our mortal and unsightly remains. Thou hast saved us from the curse and from sin, having become both for our sakes. Thou hast broken the heads of the dragon who had seized us with his jaws, in the yawning gulf of disobedience. Thou hast shown us the way of resurrection, having broken the gates of hell, and brought to nought him who had the power of death—the devil. Thou hast given a sign to those that fear Thee in the symbol of the Holy Cross, to destroy the adversary and save our life. O God eternal, to Whom I have been attached from my mother’s womb, Whom my soul has loved with all its strength, to Whom I have dedicated both my flesh and my soul from my youth up until now—do Thou give me an angel of light to conduct me to the place of refreshment, where is the water of rest, in the bosom of the holy Fathers. Thou that didst break the flaming sword and didst restore to Paradise the man that was crucified with Thee and implored Thy mercies, remember me, too, in Thy kingdom; because I, too, was crucified with Thee, having nailed my flesh to the cross for fear of Thee, and of Thy judgments have I been afraid. Let not the terrible chasm separate me from Thy elect. Nor let the Slanderer stand against me in the way; nor let my sin be found before Thy eyes, if in anything I have sinned in word or deed or thought, led astray by the weakness of our nature. O Thou Who hast power on earth to forgive sins, forgive me, that I may be refreshed and may be found before Thee when I put off my body, without defilement on my soul. But may my soul be received into Thy hands spotless and undefiled, as an offering before Thee.”",
    "As she said these words she sealed her eyes and mouth and heart with the cross. And gradually her tongue dried up with the fever, she could articulate her words no longer, and her voice died away, and only by the trembling of her lips and the motion of her hands did we recognise that she was praying.",
    "Meanwhile evening had come and a lamp was brought in. All at once she opened the orb of her eyes and looked towards the light, clearly wanting to repeat the thanksgiving sung at the Lighting of the Lamps. But her voice failed and she fulfilled her intention in the heart and by moving her hands, while her lips stirred in sympathy with her inward desire. But when she had finished the thanksgiving, and her hand brought to her face to make the Sign had signified the end of the prayer, she drew a great deep breath and closed her life and her prayer together.",
  ]),
  macrina("Gregory performs the Last Offices", "p. 58", [
    "And now that she was breathless and still, remembering the command that she had given at our first meeting, telling me she wished her hands laid on her eyes, and the accustomed offices done for the body by me, I brought her hands, all numb with the disease, on to her holy face, only that I might not seem to neglect her bidding. For her eyes needed none to compose them, being covered gracefully by the lids, just as happens in natural sleep; the lips were suitably closed and the hands laid reverently on the breast, and the whole body had automatically fallen into the right position, and in no way needed the help of the layers-out.",
  ]),
  macrina("The Sisters’ Lament for their Abbess", "pp. 58-61", [
    "Now my mind was becoming unnerved in two ways, from the sight that met my gaze, and the sad wailing of the virgins that sounded in my ears. So far they had remained quiet and suppressed their grief, restraining their impulse to mourn for fear of her, as if they dreaded her rebuke even when her voice was silent, lest in any way a sound should break forth from them contrary to her command and their mistress be grieved in consequence. But when they could no longer subdue their anguish in silence, and grief like some inward fire was smouldering in their hearts, all at once a bitter and irrepressible cry broke out; so that my reason no longer remained calm, but a flood of emotion, like a watercourse in spate, swept it away, and so, neglecting my duties, I gave myself up to lamentation. Indeed, the cause for the maidens’ weeping seemed to me just and reasonable. For they were not bewailing the loss of human companionship and guidance, nor any other such thing as men grieve over when disaster comes. But it seemed as if they had been torn away from their hope in God and the salvation of their souls, and so they cried and bewailed in this manner—",
    "“The light of our eyes has gone out,",
    "The light that guided our souls has been taken away.",
    "The safety of our life is destroyed,",
    "The seal of immortality is removed,",
    "The bond of restraint has been taken away,",
    "The support of the weak has been broken,",
    "The healing of the sick removed.",
    "In thy presence the night became to us as day,",
    "Illumined with pure life,",
    "But now even our day will be turned to gloom.”",
    "Saddest of all in their grief were those who called on her as mother and nurse. These were they whom she picked up, exposed by the roadside in the time of famine. She had nursed and reared them, and led them to the pure and stainless life.",
    "But when, as it were from the deep, I recovered my thoughts, I looked towards that holy face and it seemed as if it rebuked me for the confusion of the noisy mourners. So I called to the sisters with a loud voice—",
    "“Look at her, and remember her commands, by which she trained you to be orderly and decent in everything. One occasion for tears did this divine soul ordain for us, recommending us to weep at the time of prayer. Which now we may do, by turning the lamentations into psalmody in the same strain.”",
  ]),
  macrina("Vestiana comes to help Gregory", "pp. 61-64", [
    "I had to shout in order to be heard above the noise of the mourners. Then I besought them to go away for awhile to the neighbouring house, but asked that some of those whose services she used to welcome when she was alive should stay behind.",
    "Among these was a lady of gentle birth, who had been famous in youth for wealth, good family, physical beauty and every other distinction. She had married a man of high rank and lived with him a short time. Then, with her body still young, she was released from marriage, and chose the great Macrina as protector and guardian of her widowhood, and spent her time mostly with the virgins, learning from them the life of virtue.",
    "The lady’s name was Vestiana, and her father was one of those who composed the council of senators. To her I said that there could be no objection now, at any rate, to putting finer clothing on the body and adorning that pure and stainless form with fair linen clothes. But she said one ought to learn what the saint had thought proper in these matters. For it was not right that anything at all should be done by us contrary to what she would have wished. But just what was dear and pleasing to God, would be her desire also.",
    "Now there was a lady called Lampadia, leader of the band of sisters, a deaconess in rank. She declared that she knew Macrina’s wishes in the matter of burial exactly. When I asked her about them (for she happened to be present at our deliberations), she said with tears—",
    "“The saint resolved that a pure life should be her adornment, that this should deck her body in life and her grave in death. But so far as clothes to adorn the body go, she procured none when she was alive, nor did she store them for the present purpose. So that not even if we want it will there be anything more than what we have here, since no preparation is made for this need.”",
    "“Is it not possible,” said I, “to find in the store-cupboard anything to make a fitting funeral?”",
    "“Store-cupboard indeed!” said she; “you have in front of you all her treasure. There is the cloak, there is the head-covering, there the well-worn shoes on the feet. This is all her wealth, these are her riches. There is nothing stored away in secret places beyond what you see, or put away safely in boxes or bedroom. She knew of one store-house alone for her wealth, the treasure in heaven. There she had stored her all, nothing was left on earth.”",
    "“Suppose,” said I, “I were to bring some of the things I have got ready for the funeral, should I be doing anything of which she would not have approved?”",
    "“I do not think,” said she, “that this would be against her wish. For had she been living, she would have accepted such honour from you on two grounds—your priesthood which she always prized so dear, and your relationship, for she would not have repudiated what came to her from her brother. This was why she gave commands that your hands were to prepare her body for burial.",
  ]),
  macrina("They find on the Body Marks of Macrina’s Sanctity", "pp. 64-65", [
    "When we had decided on this, and it was necessary for that sacred body to be robed in linen, we divided the work and applied ourselves to our different tasks. I ordered one of my men to bring the robe. But Vestiana above-mentioned was decking that holy head with her own hands, when she put her hand on the neck.",
    "“See,” she said, looking at me, “what sort of an ornament has hung on the saint’s neck!”",
    "As she spoke, she loosened the fastener behind, then stretched out her hand and showed us the representation of a cross of iron and a ring of the same material, both of which were fastened by a slender thread and rested continually on the heart.",
    "“Let us share the treasure,” I said. “You have the phylactery of the cross, I will be content with inheriting the ring”—for the cross had been traced on the seal of this too.",
    "Looking at it, the lady said to me again—",
    "“You have made no mistake in choosing this treasure; for the ring is hollow in the hoop, and in it has been hidden a particle of the Cross of Life, and so the mark on the seal above shows what is hidden below.”",
  ]),
  macrina("The Story of a Scar", "pp. 65-68", [
    "But when it was time that the pure body should be wrapped in its robes, the command of the great departed one made it necessary for me to undertake the ministry; but the sister who shared with me that great inheritance was present and joined in the work.",
    "“Do not let the great wonders accomplished by the saint pass by unnoticed,” she remarked, laying bare part of the breast.",
    "“What do you mean?” I said.",
    "“Do you see,” she said, “this small faint mark below the neck?” It was like a scar made by a small needle. As she spoke she brought the lamp near to the place she was showing me.",
    "“What is there surprising,” I said, “if the body has been branded with some faint mark in this place?”",
    "“This,” she replied, “has been left on the body as a token of God’s powerful help. For there grew once in this place a cruel disease, and there was a danger either that the tumour should require an operation, or that the complaint should become quite incurable, if it should spread to the neighbourhood of the heart. Her mother implored her often and begged her to receive the attention of a doctor, since the medical art, she said, was sent from God for the saving of men. But she judged it worse than the pain, to uncover any part of the body to a stranger’s eyes. So when evening came, after waiting on her mother as usual with her own hands, she went inside the sanctuary and besought the God of healing all night long. A stream of tears fell from her eyes on to the ground, and she used the mud made by the tears as a remedy for her ailment. Then when her mother felt despondent and again urged her to allow the doctor to come, she said it would suffice for the cure of her disease if her mother would make the holy seal on the place with her own hand. But when the mother put her hand within her bosom, to make the sign of the cross on the part, the sign worked and the tumour disappeared.",
    "“But this,” said she, “is the tiny trace of it; it appeared then in place of the frightful sore and remained until the end, that it might be, as I imagine, a memorial of the divine visitation, an occasion and reminder of perpetual thanksgiving to God.”",
    "When our work came to an end and the body had been decked with the best we had on the spot, the deaconess spoke again, maintaining that it was not fitting that she should be seen by the eyes of the virgins robed like a bride. “But I have,” she said, “laid by one of your mother’s dark-coloured robes which I think would do well laid over her, that this holy beauty be not decked out with the unnecessary splendour of clothing.”",
    "Her counsel prevailed, and the robe was laid upon the body. But she was resplendent even in the dark robe, divine power having added, as I think, this final grace to the body, so that, as in the vision of my dream, rays actually seemed to shine forth from her beauty.",
  ]),
  macrina("The All-night Vigil: a Crowd of Visitors arrives", "pp. 68-69", [
    "But while we were thus employed and the virgins’ voices singing psalms mingled with the lamentations were filling the place, somehow the news had quickly spread throughout the whole neighbourhood, and all the people that lived near were streaming towards the place, so that the entrance hall could no longer hold the concourse.",
    "When the all-night vigil for her, accompanied by hymn-singing, as in the case of martyrs’ festivals, was finished, and the dawn came, the multitude of men and women that had flocked in from all the neighbouring country were interrupting the psalms with wailings. But I, sick at heart though I was owing to the calamity, was yet contriving, so far as was possible with what we had, that no suitable accompaniment of such a funeral should be omitted.",
  ]),
  macrina("Gregory makes the Funeral Arrangements", "pp. 69-71", [
    "I divided the visitors according to sex, and put the crowds of women with the band of virgins, while the men folk I put in the ranks of the monks. I arranged that the psalms should be sung by both sexes in rhythmical and harmonious fashion, as in chorus singing, so that all the voices should blend suitably. But since the day was progressing, and the entire space of the retreat was getting crowded with the multitude of arrivals, the bishop of that district (Araxius by name, who had come with the entire complement of his priests) ordered the funeral procession to start slowly; for there was a long way to go, and the crowd seemed likely to impede brisk movement. At the same time as he gave this order he summoned to him all present who shared with him in the priesthood, that the body might be borne by them.",
    "When this had been settled and his directions were being carried out, I got under the bed and called Araxius to the other side; two other distinguished priests took the hinder part of the bed. Then I went forward, slowly as was to be expected, our progress being but gradual. For the people thronged round the bed and all were insatiable to see that holy sight, so that it was not easy for us to complete our journey. On either side we were flanked by a considerable number of deacons and servants, escorting the bier in order, all holding wax tapers.",
    "The whole thing resembled a mystic procession, and from beginning to end the voices blended in singing psalms, that, for example, that comes in the Hymn of the Three Children.",
    "Seven or eight stades intervened between the Retreat and the abode of the Holy Martyrs, in which also the bodies of our parents were laid. With difficulty did we accomplish the journey in the best part of a day, for the crowds that came with us and those that were constantly joining us did not allow our progress to be what we wished.",
  ]),
  macrina("Arrival at the Church: the Burial Service", "pp. 71-72", [
    "But when we got inside the church we laid down the bed and turned first to prayer. But our prayer was the signal for the people’s lamentations to start again. For when the voice of psalmody was still, and the virgins gazed on that holy face, and the grave of our parents was already being opened, in which it had been decided that Macrina should be laid, a woman cried out impulsively that after this hour we should see that divine face no more. Then the rest of the virgins cried out the same, and a disorderly confusion disturbed the orderly and solemn chanting of psalms, all being upset at the wailing of the virgins. With difficulty did we succeed in procuring silence by our gesture, and the precentor taking the lead and intoning the accustomed prayers of the Church, the people composed themselves at last to prayer.",
  ]),
  macrina("The Family Grave is opened", "pp. 72-73", [
    "When the prayer had come to its due close, fear entered my mind of transgressing the divine command, which forbids us to uncover the shame of father or mother. “And how,” said I, “shall I escape such condemnation if I gaze at the common shame of human nature made manifest in the bodies of my parents? Since they are all decayed and dissolved, as must be expected, and turned into foul and repulsive shapelessness.”",
    "As I thought of these things and the anger of Noah against his son was striking fear into me, the story of Noah advised me what was to be done. Before the lid of the grave was lifted sufficiently to reveal the bodies to our gaze, they were covered by a pure linen cloth stretched across from each end. And now that the bodies were hidden under the cloth, we—myself, that is, and the afore-mentioned bishop of the district—took up that holy body from the bed and laid it down by the side of the mother, thus fulfilling the common prayer of both. For both were with one voice asking God for this boon all their lives long, that their bodies should be mingled with one another after death, and that their comradeship in life should not even in death be broken.",
  ]),
  macrina("The Funeral over, Gregory returns Home", "pp. 73-74", [
    "But when we had completed all the accustomed funeral rites, and it became necessary to return home, I first threw myself on the grave and embraced the dust, and then I started on my way back, downcast and tearful, pondering over the greatness of my loss.",
    "On my way I met a distinguished soldier who had a military command in a little city of Pontus named Sebastopolis, and dwelt there with his subordinates. He met me in friendly fashion when I reached the town, and was greatly disturbed to hear of the calamity, for he was linked to us by ties both of relationship and friendship. He told me a story of a marvellous episode in her life, which I shall incorporate into my history and then close my tale. When we had ceased our tears and had entered into conversation, he said to me—",
    "“Learn what manner of goodness has been taken away from human life.”",
    "With this prelude he began his narrative.",
  ]),
  macrina("The Soldier’s Story", "pp. 74-78", [
    "“My wife and I once had an earnest desire to pay a visit to the school of virtue. For so I think the place ought to be called, in which that blessed soul had her abode. Now there lived with us also our little daughter, who had been left with an affliction of the eye after an infectious illness. And her appearance was hideous and pitiable, the membrane round the eye being enlarged and whitish from the complaint. But when we came inside that divine abode, my wife and I separated in our visit to those seekers after philosophy according to our sex. I went to the men’s department, presided over by Peter, your brother; while my wife went to the women’s side and conversed with the saint. And when a suitable interval had elapsed, we considered it time to depart from the Retreat, and already our preparations were being made for this, but kind protests were raised from both sides equally. Your brother was urging me to stay and partake of the philosophers’ table; and the blessed lady would not let my wife go, but holding our little girl in her bosom, said she would not give her up before she had prepared a meal for them and had entertained them with the riches of philosophy. And kissing the child, as was natural, and putting her lips to her eyes, she saw the complaint of the pupil and said—",
    "“‘If you grant me this favour and share our meal, I will give you in return a reward not unworthy of such an honour.’",
    "“‘What is that?’ said the child’s mother.",
    "“‘I have a drug,’ said the great lady, ‘which is powerful to cure eye complaints.’",
    "“And then news was brought me from the women’s apartments, telling me of this promise, and we gladly remained, thinking little of the pressing necessity of starting on our journey.",
    "“But when the feast came to an end and we had said the prayer, great Peter waiting on us with his own hands and cheering us, and when holy Macrina had dismissed my wife with all courtesy, then at last we went home together with glad and cheerful hearts, telling one another as we journeyed what had befallen us. I described to her what had happened in the men’s room, both what I had heard and seen. She told every detail as in a history, and thought nothing ought to be left out, even the smallest points. She told everything in order, keeping the sequence of the narrative. When she came to the point at which the promise was made to cure the child’s eyes, she broke off her tale.",
    "“‘Oh, what have we done?’ she cried. ‘How could we have neglected the promise, that salve-cure that the lady said she would give?’",
    "“I was vexed at the carelessness, and bade some one run back quickly to fetch it. Just as this was being done, the child, who was in her nurse’s arms, looked at her mother, and the mother looked at the child eyes.",
    "“‘Stop,’ she said, ‘being vexed at the carelessness,’—she cried aloud with joy and fright. ‘For, see! Nothing of what was promised us is lacking! She has indeed given her the true drug which cures disease; it is the healing that comes from prayer. She has both given it and it has already proved efficacious, and nothing is left of the affliction of the eye. It is all purged away by that divine drug.’",
    "“And as she said this, she took up the child and laid her in my arms. And I understood the marvels of the Gospel that hitherto had been incredible to me and said—",
    "“‘What is there surprising in the blind recovering their sight by the hand of God, when now His handmaiden, accomplishing those cures by faith in Him, has worked a thing not much inferior to those miracles?’”",
    "Such was his story; it was interrupted by sobs, and tears choked his utterance. So much for the soldier and his tale.",
  ]),
  macrina("Conclusion", "pp. 78-79", [
    "I do not think it advisable to add to my narrative all the similar things that we heard from those who lived with her and knew her life accurately. For most men judge what is credible in the way of a tale by the measure of their own experience. But what exceeds the capacity of the hearer, men receive with insult and suspicion of falsehood, as remote from truth. Consequently I omit that extraordinary agricultural operation in the famine time, how that the corn for the relief of need, though constantly distributed, suffered no perceptible diminution, remaining always in bulk the same as before it was distributed to the needs of the suppliants. And after this there are happenings still more surprising, of which I might tell. Healings of diseases, and castings out of demons, and true predictions of the future. All are believed to be true, even though apparently incredible, by those who have investigated them accurately.",
    "But by the carnally minded they are judged outside the possible. Those, I mean, who do not know that according to the proportion of faith so is given the distribution of spiritual gifts, little to those of little faith, much to those who have plenty of “sea-room” in their religion.",
    "And so, lest the unbeliever should be injured by being led to disbelieve the gifts of God, I have abstained from a consecutive narrative of these sublime wonders, thinking it sufficient to conclude my life of Macrina with what has been already said.",
  ]),
];

/*
 * ST. JOHN CLIMACUS. The Church's two hymns to him for the fourth Sunday of
 * Great Lent, which is his. Both typed from the page image, as printed.
 *
 * THE APOLYTIKION. The dismissal hymn of that Sunday in The Divine Liturgy of
 * St John Chrysostom: The Greek Text with a Rendering in English (London,
 * 1914), the English page 88, with the Greek beside it. The page names no tone;
 * Tone 8 is the Orthodox Church in America's for the same hymn, and the Russian
 * Church's. The collect of that Sunday is the Mother of God's, not his.
 *
 * THE KONTAKION. G. V. Shann, Euchology: A Manual of Prayers of the Holy
 * Orthodox Church (Kidderminster, 1891), p. 267, under "On the fourth Sunday of
 * the Fast". Read on CCEL's page image of a facsimile (archive.org's copy is
 * lent only to members, so it is no scan for the script: `scans` is empty). The
 * page prints Tone 3; the two Churches' pages have Tone 4, and the title follows
 * them. The same page has that Sunday's troparion in the Slavonic use (Tone 1,
 * "Thou, our God-bearing Father John, didst appear as a dweller in the desert"),
 * not taken.
 *
 * NOT HERE. His own Ladder: its first English, of 1858, could not be opened
 * anywhere, and the next is of 1959 and still in copyright. St. Gregory the
 * Great's letter to an abbot John of Mount Sinai (Register XI.1, of the year
 * 600), which the edition takes to be to him: most scholars now put the saint's
 * repose near 650, so it may be to another John, and it waits for a priest.
 */
const JOHN = [
  typed(
    ["divineliturgyofs0000orth_k2j5"],
    [
      "By the shedding of thy tears, thou hast rendered the barren desert fertile, and by thy deep-drawn sighs, hast increased an hundredfold the fruits of labour. Thou, O holy Father John, art become a torch-bearer enlightening the world by thy wonders. Do thou intercede with Christ, our God, to save our souls.",
    ],
    {
      title: "Apolytikion (Tone 8)",
      voice: "liturgical",
      citation: "The Divine Liturgy of St John Chrysostom, Greek and English (London, 1914), p. 88, the Dismissal Hymn of the 4th Sunday of the Fast",
    },
  ),
  typed(
    [],
    [
      "The Lord hath placed thee on the height of true abstinence, like a bright star shining unto the ends of the earth, thee, our Teacher and Father John.",
    ],
    {
      title: "Kontakion (Tone 4)",
      voice: "liturgical",
      citation: "G. V. Shann, Euchology (Kidderminster, 1891), p. 267, the Condakion of the fourth Sunday of the Fast",
    },
  ),
];

/*
 * ST. ANDREW OF CRETE. His own hymns, in the public-domain prose that could be
 * opened: three printings, each typed from its page images, as printed.
 *
 * THE IRMOI OF THE GREAT CANON. G. V. Shann, Euchology: A Manual of Prayers of
 * the Holy Orthodox Church (Kidderminster, 1891), pp. 267-269, under "On
 * Thursday of the fifth week". Read on CCEL's page images of a facsimile, and
 * the same in CCEL's text of those pages (archive.org's copy is lent only to
 * members, so it is no scan for the script: `scans` is empty). The numerals are
 * the page's, one for each of the nine odes. LEFT OUT: the Condakion printed
 * after the sixth ("My soul, my soul, arise!"), which is no irmos.
 *
 * THE EIGHTH ODE of the canon's first part, the part sung on Monday of the
 * first week. H. J. W. Tillyard, Byzantine Music and Hymnography (London,
 * 1923), p. 22. Read beside the Greek of W. Christ and M. Paranikas, Anthologia
 * graeca carminum christianorum (Leipzig, 1871), pp. 154-155: he leaves out two
 * of its stanzas and does not say so, the Jordan parted by Elijah's mantle and
 * the last, to the Mother of God. The quotation marks that open his paragraphs
 * are left out. "Elishah", "Gehennah" and "car" are the page's.
 *
 * THE FOUR STICHERA OF CHRISTMAS DAY. R. F. Littledale, Offices from the
 * Service-Books of the Holy Eastern Church (London, 1863), pp. 205-207, "Hymn
 * of Andrew of Jerusalem", with his note 62 (p. 282): "This is the writer better
 * known as S. Andrew of Crete." The same four stand under that name in the
 * Greek of Christ and Paranikas, pp. 97-98. The page sets them in lines, of what
 * his preface calls "rhythmical prose"; each is one paragraph here, its lines
 * run on with their capitals, as the app sets verse inside prose. The small
 * capitals (Christ, God, Lord, Word, Father) are set plain, and the heading
 * "The same." over the last three is left out. "O living City" has a small o on
 * the page, and "Thy flesh" a capital.
 *
 * NOT HERE. His canon for the Nativity of the Theotokos, in N. Orloff's Ferial
 * Menaion (London, 1900): archive.org has only a reprint lent to members. The
 * part of the Great Canon in J. M. Neale's General Introduction, vol. II (1850),
 * p. 876: only vol. I could be found. Neale's verse of 1862 is not used, since
 * there is prose.
 */
const ANDREW = [
  typed(
    [],
    [
      "I. A help and protection hath he become to me unto salvation, he is my God, and I will glorify him, my fathers’ God, and I will exalt him; for he hath triumphed gloriously.",
      "II. Give ear, O ye heavens, and I will speak, and I will sing Christ incarnate of the Virgin.",
      "See now, see now, that I am he, God, who of old did rain manna in the desert, and draw water from the rock for my people, by mine own right hand and power.",
      "III. O Lord, stablish my mind on the rock of thy commandments.",
      "O Lord, stablish my fainting heart on the rock of thy commandments; for thou alone art holy and the Lord.",
      "IV. The Prophet heard of thine advent, O Lord, and was afraid; for thou didst will to be born of a Virgin, and to appear unto men, and he cried, I have heard the report of thee, and I feared. Glory to thy might, O Lord.",
      "V. Rising early from the night, I pray thee, O Lover of mankind, to enlighten and instruct me in thy commandments, and to teach me, O Saviour, to do thy will.",
      "VI. I cried with my whole heart to the merciful God, and he heard me from the depths of hades, and raised my life from corruption.",
      "VII. We have sinned, we have prevaricated, we have been unrighteous before thee. We have neither loved, neither kept those things that thou hast commanded. Still, reject us not at the last, O God of our fathers.",
      "VIII. Him that heavenly Hosts glorify, and Cherubim and Seraphim fear, let every spirit and every creature sing, bless and set up for ever.",
      "IX. The unspeakable birth from a seedless conception of a husbandless mother is an incorruptible fruit; for the birth of God regenerateth nature. Then do all generations right-believingly magnify thee as the divine-bride Mother.",
    ],
    {
      title: "The Great Canon: Irmoi",
      voice: "saint",
      citation: "St. Andrew of Crete, The Great Canon, the irmoi (Tone 6), tr. G. V. Shann (Euchology, Kidderminster, 1891), pp. 267-269",
    },
  ),
  typed(
    ["byzantinemusichy00till", "byzantinemusichy0000hjwt", "byzantinemusichy0000till_z1y0"],
    [
      "Him, whom the legions of Heaven glorify, before whom Cherubim and Seraphim quake, let all life and creation praise, bless, and magnify for ever.",
      "I have sinned, Saviour, have mercy upon me; raise my heart to return unto Thee, receive me penitent, pity me when I cry: I have sinned against Thee, save me: I have transgressed, have mercy upon me.",
      "The charioteer Elijah, by his merits, mounted of yore upon the car and was borne up to heaven, far above earthly things. Do thou, my soul, imitate his ascent.",
      "Elishah of old, receiving the mantle of Elijah, gained a double grace from the Lord. But thou, my soul, hast no share in this grace for thine intemperance.",
      "The Shunammite in bygone days welcomed the righteous one with good intent, O my soul. But thou hast not received stranger nor wayfarer. Therefore in lamentation thou wilt be cast out from the bridegroom’s feast.",
      "My wretched soul, thou hast imitated at all times the disposition of Gehazi. Put off such greed, even in old age renounce thy sins and flee from the fire of Gehennah.",
    ],
    {
      title: "The Great Canon: Ode 8",
      voice: "saint",
      // Left out: the stanza to the Trinity, the last he gives. The Greek (Anthologia, p. 155) calls on each Person
      // twice, "Father without beginning, Son without beginning with him, good Comforter, upright Spirit; Begetter
      // of the Word of God, Word of the Father without beginning, Spirit living and creating". His English, "Father,
      // who art from everlasting with the Son, Blessed Comforter, Spirit Divine, Begetter of the Word of God", does
      // not call on the Son there, and can be read as if the Spirit begot the Word. It waits for a priest.
      // The page has "I have sinned"; all three scans read the opening mark and the I as a T.
      ocr: [["I", "i have sinned saviour"]],
      citation: "St. Andrew of Crete, The Great Canon, Ode 8 of its first part, tr. H. J. W. Tillyard (Byzantine Music and Hymnography, London: The Faith Press, 1923), p. 22",
    },
  ),
  typed(
    ["officesfromserv00unkngoog", "officesfromserv00churgoog"],
    [
      "Exult, ye Just, ye Heavens, rejoice, Ye mountains, bound, for Christ is born. The Virgin sits, and like the Cherubim She beareth in her bosom God, The Word Incarnate. The Shepherds glorify the Child, The Magi bring gifts to their Lord, The Angels chant in song: “Glory to Thee, O uncontained God!”",
      "The Father willed it, and the Word Did flesh become, The Virgin bore the God Who put on Man. The Star reveals, the Magi worship Him, The Shepherds wonder, and Creation joys.",
      "O Maiden, God’s own Mother, Who hast the Saviour borne, Thou hast reversed the ancient curse of Eve. For thou hast been a Mother, As was the Father’s will, Bearing in thy bosom God, the Incarnate Word. The mystery is past searching out, We glorify it all by faith alone, Crying with thee and saying: “Glory to Thee, Inexplicable Lord!”",
      "O come and let us sing The Mother of the Saviour, who is still After His birth a Maid; Rejoice, o living City of our King And God, where Christ was laid, And wrought salvation for us from all ill. With Gabriel in hymns we greet thee, And with the Shepherds magnify, Crying: “God’s Mother, we intreat thee, Intercede with Him on high, Who took Thy flesh, that our souls may be saved.”",
    ],
    {
      title: "The Nativity of Christ",
      voice: "saint",
      citation: "St. Andrew of Crete, Stichera at the Praises of Christmas Day (Tone 4), tr. R. F. Littledale (Offices from the Service-Books of the Holy Eastern Church, London: Williams and Norgate, 1863), pp. 205-207",
    },
  ),
];
LIVES.push(
  {
    saint: "macrina-the-younger",
    slug: "life-of-macrina",
    title: "The Life of St. Macrina",
    subtitle: "Written by her brother, St. Gregory of Nyssa",
    originalLanguage: "grc",
    source:
      "St. Gregory of Nyssa, The Life of St. Macrina, a letter to the monk Olympius, whole, tr. W. K. Lowther Clarke (Early Church Classics; London: Society for Promoting Christian Knowledge, 1916), public domain. In a few places, the translator says, he left out a synonym or recast a sentence (pp. 11-12). The tertullian.org transcription was read word for word against the printed pages and a second transcription, and where they differ the page is followed. The translator's introduction, his footnotes and the numbers in the margin are left out; the section titles are his. Kept as printed: \"the child eyes\" (p. 77), and a speech whose closing mark is missing (p. 64).",
    method:
      "Not cut from CCEL. The words are the tertullian.org transcription of the 1916 printing, compared word for word with Fordham University's transcription of the same printing and with the text of archive.org's one scan (ldpd_11899093_000), then read line by line on the 63 page images; every difference was settled on the page. One scan alone cannot settle a word by itself, so each difference below is a doubt, and each was looked at on the image: all are the scan's own misreadings, most of them on pages 71 to 74, where its type is broken. The paragraphs were counted against the indents on the page images.",
    passages: MACRINA,
  },
  {
    saint: "john-climacus",
    slug: "hymns-to-john-climacus",
    title: "Hymns to St. John Climacus",
    subtitle: "For March 30 and his Sunday of Great Lent",
    originalLanguage: "grc",
    source:
      "The apolytikion in the public-domain English of The Divine Liturgy of St John Chrysostom: The Greek Text with a Rendering in English (London: Williams & Norgate, 1914); the kontakion in that of G. V. Shann, Euchology: A Manual of Prayers of the Holy Orthodox Church (Kidderminster, 1891). Both are typed from the page image, as printed. The book of 1914 names no tone, and Shann's prints Tone 3 over the kontakion; the tones given here are the Orthodox Church in America's for these two hymns, the first on March 30, the second on this Sunday.",
    method:
      "Typed from the page images. The apolytikion: archive.org's one scan of the 1914 book (divineliturgyofs0000orth_k2j5, n184, the English page 88), with the Greek of the facing page (n183) read beside it. The kontakion: the page image CCEL shows of a facsimile of the 1891 book (ccel.org/ccel/shann/euchology, page 267), compared with CCEL's own text of that page, which has the same words; no open scan of it stands on archive.org, so the script compares the first hymn only.",
    passages: JOHN,
  },
  {
    saint: "andrew-of-crete",
    slug: "great-canon-and-other-hymns",
    title: "From the Great Canon and Other Hymns",
    subtitle: "For Great Lent and the Nativity of Christ",
    originalLanguage: "grc",
    source:
      "Three public-domain printings, each typed from its pages. The irmoi of the Great Canon: G. V. Shann, Euchology: A Manual of Prayers of the Holy Orthodox Church (Kidderminster, 1891), where the numerals stand for the canon's nine odes; the kontakion printed after the sixth is left out. They are sung also, he notes, at Great Compline on the first four days of the Fast. The eighth ode of the canon's first part, which is sung on Monday of the first week of Great Lent: H. J. W. Tillyard, Byzantine Music and Hymnography (London: The Faith Press, 1923), with his quotation marks left out and his spelling of Elisha and Gehenna kept. He passes over two stanzas of the Greek, one on the Jordan parted by Elijah's mantle and the last, to the Mother of God; the stanza to the Trinity, which he does give, is left out here, since his English does not call on the Son where the Greek does. The four stichera at the Praises of Christmas Day: R. F. Littledale, Offices from the Service-Books of the Holy Eastern Church (London: Williams and Norgate, 1863), which gives them, as the Greek does, under the name Andrew of Jerusalem, and says in a note that he is St. Andrew of Crete; the lines of each hymn are run on, with their capitals, and his small capitals are set plain.",
    method:
      "Typed from the page images. The irmoi: the images CCEL shows of a facsimile of the 1891 book (ccel.org/ccel/shann/euchology, pages 267 to 269), compared with CCEL's own text of those pages, which has the same words; no open scan of it stands on archive.org, so the script compares the other two only. The eighth ode: page 22 (byzantinemusichy00till, n33), compared with three scans of the printing and read beside the Greek in W. Christ and M. Paranikas, Anthologia graeca carminum christianorum (Leipzig, 1871), pages 154 and 155 (anthologiagraeca00chri). The stichera: pages 205 to 207 (officesfromserv00unkngoog, n223 to n225), compared with that scan and with the scan of a facsimile of the same printing; the Greek of the same four is on pages 83 and 84 of the book, and on pages 97 and 98 of the Anthologia.",
    passages: ANDREW,
  },
);
}

/* ---------- St. Olga, St. Vladimir, Sts. Joachim and Anna ---------- */
{
// The Lives of three of the ten great saints (docs/plans/saints/README.md):
// St. Olga of Kiev, St. Vladimir of Kiev, Sts. Joachim and Anna.
//
// Read by scripts/ingest-witness-lives.mjs, as the months' Lives are: each
// Life is one work of the saint's, its sections the passages below, in order,
// each the witness's words as the printed edition gives them, under its book
// and place. No prose of ours: a section's title names the place in the book,
// the reader names the witness (`author`), and the citation names the edition.

/** archive.org's scans of each printed volume. */
const SCAN = {
  // The item is catalogued under the volume's first study, Frederick W. C.
  // Lieder's The Don Carlos Theme (pp. 1-73); Cross's Chronicle is the second
  // (pp. 75-320). Page image n = printed page + 13. No second scan of the 1930
  // printing was found on archive.org (2026-12-25): the 1953 volume and its
  // reprints are another, revised edition and were not used.
  cross: ["doncarlosthemeha0000fred"],
  // Mary H. Allies's St. John Damascene on Holy Images (London: Thomas Baker,
  // 1898): the two scans the library's own copy of the three sermons was read
  // against (december-works.mjs). Page image n of the second = printed page + 15.
  allies: ["stjohndamasceneo00john", "stjohndamasceneo00alliuoft"],
  // NPNF II 9: Cornell's copy (1899) and Wellesley's (1908, from the same
  // plates). The Damascene's own page 85 is page image 458 and 460.
  npnf209: ["cu31924103070110", "selectlibraryofn09scha"],
  // The Divine Liturgy of St John Chrysostom, Greek and English (1914): one
  // scan. A Greek page and the English facing it bear one number: p. 109 is
  // page images 225 and 226, p. 110 is 227 and 228, p. 155 is 317 and 318.
  lit1914: ["divineliturgyofs0000orth_k2j5"],
};

const ED = {
  // As the app's History cites it (data/history/conversion-of-kievan-rus.json).
  cross: "tr. S. H. Cross, Harvard Studies and Notes in Philology and Literature 12, 1930",
  // As the library's own copy of the sermons cites it (december-works.mjs).
  allies: "tr. Mary H. Allies (St. John Damascene on Holy Images, London: Thomas Baker, 1898)",
  npnf209: "tr. S. D. F. Salmond (NPNF II 9, 1899)",
  // As the app's other hymns from the book are cited (St. Spyridon's).
  lit1914: "The Divine Liturgy of St John Chrysostom, Greek and English (London, 1914)",
};
const CROSS_WHOLE =
  "tr. Samuel H. Cross (The Russian Primary Chronicle, Laurentian Text, in Harvard Studies and Notes in Philology and Literature 12, Cambridge, Mass.: Harvard University Press, 1930), public domain";
const CROSS_READ =
  "Typed from the printed pages and compared word for word with the text of the one scan there is. The numbers the translator sets in brackets for the pages of the Slavonic text are left out; italics are set plain, and the paragraphs are as printed. The references to Scripture in parentheses, and the years beside the Chronicle's own, are the edition's.";
const CROSS_METHOD =
  "**How this was read.** There is no transcription of this printing, and archive.org has one scan of it, so nothing here rests on two copies. Every sentence was typed from the page images (image n is the printed page plus 13), and the tool then compared each word with the scan's own machine text. Each doubt listed below was looked at again on the page image: the page has the word as we have it every time. What this cannot catch is a slip of the reader's that the machine made too.";

const cross = (years, ad, pages, title, text, more = {}) => ({
  kind: "transcribed",
  text,
  scans: SCAN.cross,
  title,
  author: "The Russian Primary Chronicle",
  citation: `The Russian Primary Chronicle, s.a. ${years} (${ad}), ${pages}, ${ED.cross}`,
  ...more,
});

const damascene = (title, citation, more) => ({ title, author: "St. John of Damascus", citation, ...more });

/** A hymn of the Church, typed from the page image of the 1914 book. */
const hymn = (title, place, text) => ({
  kind: "transcribed",
  voice: "liturgical",
  text: [text],
  scans: SCAN.lit1914,
  title,
  citation: `${ED.lit1914}, ${place}`,
});
LIVES.push(
  {
    saint: "olga-of-kiev",
    slug: "life-of-olga-of-kiev",
    title: "The Life of St. Olga of Kiev",
    subtitle: "Passages from the Russian Primary Chronicle",
    originalLanguage: "orv",
    source: `The Russian Primary Chronicle, under the years 6456-6463 (948-955) and 6477 (969), pp. 168-173, ${CROSS_WHOLE}. ${CROSS_READ} Tsargrad is Constantinople. The Chronicle names the Emperor Tzimiskes, who reigned only from 969; its word is kept. Left out are what it tells of her rule before her baptism, chiefly her vengeance on the Derevlians, who had killed her husband; the Emperor's later message asking for gifts; her son's wars; and the siege of Kiev in 968, in which she was shut up with her grandsons. The page prints "reconcilation" (p. 173); it is kept.`,
    method: CROSS_METHOD,
    passages: [
      cross("6456-6463", "948-955", "pp. 168-169", "948-955, her baptism", [
        "6456–6463 (948–955). Olga went to Greece, and arrived at Tsargrad. The reigning Emperor was named Tzimiskes. Olga came before him, and when he saw that she was very fair of countenance and wise as well, the Emperor wondered at her intellect. He conversed with her and remarked that she was worthy to reign with him in his city. When Olga heard his words, she replied that she was still a pagan, and that if he desired to baptize her, he should perform this function himself; otherwise, she was unwilling to accept baptism. The Emperor, with the assistance of the Patriarch, accordingly baptized her.",
        "When Olga was enlightened, she rejoiced in soul and body. The Patriarch, who instructed her in the faith, said to her, “Blessed art thou among the women of Rus, for thou hast loved the light, and quit the darkness. The sons of Rus shall bless thee to the last generation of thy descendants.” He taught her the doctrine of the church, and instructed her in prayer and fasting, in almsgiving, and in the maintenance of chastity. She bowed her head, and like a sponge absorbing water, she eagerly drank in his teachings. The princess bowed before the Patriarch, saying, “Through thy prayers, Holy Father, may I be preserved from the crafts and assaults of the devil!” At her baptism she was christened Helena, after the ancient Empress, mother of Constantine the Great. The Patriarch then blessed her and dismissed her.",
        "After her baptism, the Emperor summoned Olga and made known to her that he wished her to become his wife. But she replied, “How can you marry me, after yourself baptizing me and calling me your daughter? For among Christians that is unlawful, as you yourself must know.” Then the Emperor said, “Olga, you have outwitted me.” He gave her many gifts of gold, silver, silks, and various vases, and dismissed her, still calling her his daughter.",
        "Since Olga was anxious to return home, she went to the Patriarch to request his benediction for the homeward journey, and said to him, “My people and my son are heathen. May God protect me from all evil!” The Patriarch replied, “Child of the faith, thou hast been baptized in Christ and hast put on Christ. Christ shall therefore save thee. Even as he saved Enoch in the early ages and Noah in the Ark, even as he saved Abraham from Abimelech, Lot from the Sodomites, Moses from Pharaoh, David from Saul, the Three Children from the fiery furnace, and Daniel from the wild beasts, he will preserve thee likewise from the devil and his snares.” So the Patriarch blessed her, and she returned in peace to her own country, and arrived in Kiev.",
        "Thus it was when the Queen of Ethiopia came to Solomon, wishing to hear his words of wisdom, and beheld much wisdom and many wonders. Even so, the sainted Olga sought the blessed wisdom of God. But the Queen sought human wisdom, while Olga sought divine wisdom. For those who seek for wisdom shall find it. “Wisdom is celebrated in the places of concourse, she lifteth up her voice in the streets; she crieth at the entrance to the walls, at the gates of cities she uttereth speech. For as many years as the just cleave to wisdom, they shall not be ashamed.” (Prov. i, 20–22.)",
        "From her youth up, the sainted Olga always sought wisdom in this world, and she found a pearl of great price, which is Christ. For Solomon has said, “The accomplished desire of the faithful is sweet to the soul,” (Prov. xiii, 19); and, “Incline thine heart to wisdom; I love them that love me, and those that seek me shall find me.” (Ibid., xi, 2.) And the Lord said, “He who cometh to me I will not cast out.” (John, vi, 38.)",
      ]),
      cross("6456-6463", "948-955", "p. 170", "948-955, her son", [
        "Now Olga dwelt with her son Svyatoslav, and she urged him to be baptized, but he would not listen to her suggestion, though when any man wished to be baptized, he was not hindered, but only mocked. For to the infidels, the Christian faith is foolishness. They do not comprehend it, because they walk in darkness and do not see the glory of God. Their hearts are hardened, and they can neither hear with their ears nor see with their eyes. For Solomon has said, “The deeds of the unrighteous are far from wisdom. Inasmuch as I have called you, and ye heard me not, I sharpened my words, and ye understood not. But ye have set at nought all my counsel, and would have none of my reproach. For they have hated knowledge, and the fear of Jehovah they have not chosen. They would none of my counsel, but despised all my reproof.” (Prov. i, 24–31.)",
        "Olga remarked oftentimes, “My son, I have learned to know God, and am glad for it. If you know him, you too will rejoice.” But he did not heed her exhortation, answering, “How shall I alone accept another faith? My followers will laugh at that.” But his mother replied, “If you are converted, all your subjects will perforce follow your example.” Svyatoslav did not heed his mother, but followed heathen usages, for he did not know that whoever does not obey his mother shall come to distress. For it is written, “Whosoever heedeth not his father or his mother shall suffer death.” (Exod. xxi, 17.) But he was incensed at his mother for this reason. As Solomon has said, “He that correcteth the unrighteous getteth to himself reviling, and he that reproveth a wicked man getteth himself a blot. Rebuke not the evil, lest he hate thee.” (Prov. ix, 7–8.) For rebuke addressed to evildoers provokes offence.",
        "But notwithstanding, Olga loved her son Svyatoslav, and said, “So be the will of God. If God wishes to have pity upon my kin and upon the land of Rus, let him lead my son’s heart to return to God, even as God has granted me to do.” Thus saying, she prayed night and day for her son and for the people, while she brought him up to manhood and adult age.",
      ]),
      cross("6477", "969", "pp. 172-173", "969, her repose", [
        "6477 (969). Svyatoslav announced to his mother and his boyars, “I do not care to remain in Kiev, but should prefer to live in Pereyaslavetz on the Danube, since that is the centre of my realm, where all riches are concentrated: gold, silks, wine, and various fruits from Greece, silver and horses from Hungary and Bohemia, and from Rus furs, wax, honey, and slaves.” But Olga made reply, “You behold me in my weakness. Why do you desire to depart from me?” For she was already in precarious health. She thus remonstrated with him and begged him first to bury her and then to go wheresoever he would. Three days later Olga died. Her son wept for her with great mourning, as did likewise her grandsons and all the people. They thus carried her out, and buried her in her tomb. Olga had given command not to hold a funeral feast for her, for she had a priest who performed the last rites over the sainted Princess.",
      ]),
      cross("6477", "969", "p. 173", "969, the praise of her", [
        "Olga was the precursor of the Christian land, even as the dayspring precedes the sun and as the dawn precedes the day. For she shone like the moon by night, and she was radiant among the infidels like a pearl in the mire, since the people were soiled, and not yet purified of their sin by holy baptism. But she herself was cleansed by this sacred purification. She put off the sinful garments of the old Adam, and was clad in the new Adam, which is Christ. Thus we say to her, “Rejoice in the Russes’ knowledge of God,” for we were the first fruits of their reconcilation with Him.",
        "She was the first from Rus to enter the kingdom of God, and the sons of Rus thus praise her as their leader, for since her death she has interceded with God in their behalf. The souls of the righteous do not perish. As Solomon has said, “The nations rejoice in the praise of the righteous, for his memory is eternal, since it is acknowledged by God and men.” (Prov. xxix, 2; Wisdom, iii, 4.) For all men glorify her, as they behold her lying there in the body for many years. As the prophet has said, “I will glorify them that glorify me.” (I Sam. ii, 30.) Of such persons David also said, “The righteous shall be had in everlasting remembrance, he shall not be afraid of evil tidings. His heart is fixed, trusting in Jehovah, his heart is fixed, and will not be moved.” (Ps. cxii, 7–8.) And Solomon said, “The righteous live forever, and they have reward from God and grace from the Most High. Therefore shall they receive the kingdom of beauty, and the crown of goodness from the hand of the Lord. With his right hand will he cover them, and with his arm will he protect them.” (Wis. v, 16–17.) For he protected the sainted Olga from the devil, our adversary and our foe.",
      ]),
    ],
  },
  {
    saint: "vladimir-of-kiev",
    slug: "life-of-vladimir-of-kiev",
    title: "The Life of St. Vladimir of Kiev",
    subtitle: "Passages from the Russian Primary Chronicle",
    originalLanguage: "orv",
    source: `The Russian Primary Chronicle, under the years 6495-6497 (987-989), 6502-6504 (994-996) and 6523 (1015), pp. 199-214, ${CROSS_WHOLE}. ${CROSS_READ} Kherson is the Greek city in the Crimea, and the feast of the Assumption is the Dormition. The first section begins inside the envoys' speech, where they come to the Greeks. Left out are what the Chronicle tells of him before that, with the idols he set up, his many wives and the killing of his brother; the creed and the teaching given him after his baptism; the leaving of Kherson and the casting down of the idols; the schools, his twelve sons, his new towns and his wars; and the years between his alms and his last illness. Yaroslav, Boris and Svyatopolk are his sons. As its own words show, the praise was written before the Church had numbered him with the saints. The page prints "whoseover" (p. 209); it is kept.`,
    method: CROSS_METHOD,
    passages: [
      cross("6495", "987", "p. 199", "987, the envoys", [
        "Then we went on to Greece, and the Greeks led us to the edifices where they worship their God, and we knew not whether we were in heaven or on earth. For on earth there is no such splendor or such beauty, and we are at a loss how to describe it. We only know that God dwells there among men, and their service is fairer than the ceremonies of other nations. For we cannot forget that beauty. Every man, after tasting something sweet, is afterward unwilling to accept that which is bitter, and therefore we cannot dwell longer here.” Then the vassals spoke and said, “If the Greek faith were evil, it would not have been adopted by your grandmother Olga, who was wiser than all other men.” Vladimir then inquired where they should all accept baptism, and they replied that the decision rested with him.",
      ]),
      cross("6496", "988", "pp. 199-201", "988, Kherson", [
        "After a year had passed, in 6496 (988), Vladimir marched with an armed force against Kherson, a Greek city, and the people of Kherson barricaded themselves therein. Vladimir halted at the farther side of the city beside the bay, a bowshot from the town, and the inhabitants resisted energetically while Vladimir besieged the town. Eventually, however, they became exhausted, and Vladimir warned them that if they did not surrender, he would remain on the spot for three years. When they failed to heed this threat, Vladimir marshaled his troops and ordered the construction of an earthwork in the direction of the city. While this work was under construction, the inhabitants dug a tunnel under the city-wall, stole the heaped-up earth, and carried it into the city, where they piled it up in the centre of the town. But the soldiers kept on building, and Vladimir persisted. Then a man of Kherson, Anastasius by name, shot into the Russ camp an arrow on which he had written, “There are springs behind you to the east, from which water flows in pipes. Dig down and cut them off.” When Vladimir received this information, he raised his eyes to heaven and vowed that if this hope was realized, he would be baptized. He gave orders straightway to dig down above the pipes, and the water-supply was thus cut off. The inhabitants were accordingly overcome by thirst, and surrendered.",
        "Vladimir and his retinue entered the city, and he sent messages to the Emperors Basil and Constantine, saying, “Behold, I have captured your glorious city. I have also heard that you have an unwedded sister. Unless you give her to me to wife, I shall deal with your own city as I have with Kherson.” When the Emperors heard this message, they were troubled, and replied, “It is not meet for Christians to give in marriage to pagans. If you are baptized, you shall have her to wife, inherit the kingdom of God, and be our companion in the faith. Unless you do so, however, we cannot give you our sister in marriage.” When Vladimir learned their response, he directed the envoys of the Emperors to report to the latter that he was willing to accept baptism, having already given some study to their religion, and that the Greek faith and ritual, as described by the emissaries sent to examine it, had pleased him well. When the Emperors heard this report, they rejoiced, and persuaded their sister Anna to consent to the match. They then requested Vladimir to submit to baptism before they should send their sister to him, but Vladimir desired that the princess should herself bring priests to baptize him. The Emperors complied with his request, and sent forth their sister, accompanied by some dignitaries and priests. Anna, however, departed with reluctance. “It is as if I were setting out into captivity,” she lamented; “better were it for me to die here.” But her brothers protested, “Through your agency God turns the land of Rus to repentance, and you will relieve Greece from the danger of grievous war. Do you not see how much evil the Russes have already brought upon the Greeks? If you do not set out, they may bring on us the same misfortunes.” It was thus that they overcame her hesitation only with great difficulty. The Princess embarked upon a ship, and after tearfully embracing her kinsfolk, she set forth across the sea and arrived at Kherson. The natives came forth to greet her, and conducted her into the city, where they settled her in the palace.",
        "By divine agency, Vladimir was suffering at that moment from a disease of the eyes, and could see nothing, being in great distress. The Princess declared to him that if he desired to be relieved of this disease, he should be baptized with all speed, otherwise it could not be cured. When Vladimir heard her message, he said, “If this proves true, then of a surety is the God of the Christians great,” and gave order that he should be baptized. The Bishop of Kherson, together with the Princess’s priests, after announcing the tidings, baptized Vladimir, and as the Bishop laid his hand upon him, he straightway received his sight. Upon experiencing this miraculous cure, Vladimir glorified God, saying, “I have now perceived the one true God.” When his followers beheld this miracle, many of them were also baptized.",
        "Vladimir was baptized in the Church of St Basil, which stands at Kherson upon a square in the centre of the city, where the Khersonians trade. The palace of Vladimir stands beside this church to this day, and the palace of the Princess is behind the altar. After his baptism, Vladimir took the Princess in marriage. Those who do not know the truth say he was baptized in Kiev, while others assert this event took place in Vasiliev, while still others mention other places.",
      ]),
      cross("6496", "988", "pp. 204-205", "988, Kiev", [
        "Thereafter Vladimir sent heralds throughout the whole city to proclaim that if any inhabitant, rich or poor, did not betake himself to the river, he would risk the Prince’s displeasure. When the people heard these words, they wept for joy, and exclaimed in their enthusiasm, “If this were not good, the Prince and his boyars would not have accepted it.” On the morrow, the Prince went forth to the Dnieper with the priests of the Princess and those from Kherson, and a countless multitude assembled. They all went into the water: some stood up to their necks, others to their breasts, the younger near the bank, some of them holding children in their arms, while the adults waded farther out. The priests stood by and offered prayers. There was joy in heaven and upon earth to behold so many souls saved. But the devil groaned, lamenting, “Woe is me! how am I driven out hence! For I thought to have my dwelling-place here, since the apostolic teachings do not abide in this land. Nor did this people know God, but I rejoiced in the service they rendered unto me. But now I am vanquished by the ignorant, not by apostles and martyrs, and my reign in these regions is at an end.”",
        "When the people were baptized, they returned each to his own abode. Vladimir, rejoicing that he and his subjects now knew God himself, looked up to heaven and said, “Oh God, who hast created heaven and earth, look down, I beseech thee, on this thy new people, and grant them, oh Lord, to know thee as the true God, even as the other Christian nations have known thee. Confirm in them the true and inalterable faith, and aid me, oh Lord, against the hostile adversary, so that, hoping in thee and in thy might, I may overcome his malice.” Having spoken thus, he ordained that churches should be built and established where pagan idols had previously stood. He thus founded the Church of St Basil on the hill where the idol of Perun and the other images had been set, and where the Prince and the people had offered their sacrifices. He began to found churches and to assign priests throughout the cities, and to invite the people to accept baptism in all the cities and towns.",
      ]),
      cross("6497", "989", "p. 207", "989, his church", [
        "6497 (989). After these events, Vladimir lived in the Christian faith. With the intention of building a church dedicated to the Holy Virgin, he sent and imported artisans from Greece. After he had begun to build, and the structure was completed, he adorned it with images, and entrusted it to Anastasius of Kherson. He appointed Khersonian priests to serve in it, and bestowed upon this church all the images, vessels, and crosses which he had taken in that city.",
      ]),
      cross("6502-6504", "994-996", "pp. 209-210", "994-996, his alms", [
        "6502–6504 (994–996). Vladimir, upon seeing his church completed, entered it and prayed to God, saying, “Lord God! Look down from heaven, behold and visit thy vineyard, and perfect what thy right hand has begun. Make these new people, whose heart thou hast turned unto wisdom, to know thee as the true God. Look upon this thy church which I, thine unworthy servant, have builded in the name of the Ever-Virgin Mother of God who bore thee. Through the intercession of the Immaculate Virgin, hear the supplication of whoseover shall pray in this church.” After he had offered this prayer, he added, “I bestow upon this church of the Holy Virgin a tithe of my property and of my cities.” Then he wrote out a donation and deposited it in the church, declaring, “If anyone violates this promise, may he be accursed.” So he gave the tithe to Anastasius of Kherson, and made a great festival on that day for the boyars and elders of the people, distributing also much largess to the poor.",
        "Then the Pechenegs came to Vasiliev, and Vladimir went forth against them with a small company. When the troops met, he could not withstand the enemy, so he fled, and took position under a bridge, where he concealed himself with difficulty from the foe. Then the Prince vowed to build a church of the Sacred Transfiguration in Vasilievo, for it was upon the day of the Lord’s Transfiguration that this battle took place. After he had thus escaped, Vladimir founded the church, and made ready a great festival, for which he caused to be brewed three hundred kettles of mead. He summoned his boyars, his lieutenants, the elders throughout the cities, and many other people, and distributed to the poor the sum of three hundred grivni. When the Prince had thus celebrated for eight days, he returned to Kiev on the feast of the Assumption of the Holy Mother of God. There also he held a great festival, and gathered together a countless multitude of people.",
        "When he saw that the people were Christians, he rejoiced in soul and body, and celebrated likewise every year. For he loved the words of the Scriptures, and on one occasion he had heard read in the Gospel, “Blessed are the merciful, for they shall obtain mercy” (Matt. v, 7); and further, “Lay not up for yourselves treasures upon earth, where moth corrupts and thieves steal; but lay up for yourselves treasures in heaven, where neither moth corrupts nor thieves steal.” (Ibid. vi, 19.) And David said, “Blessed is he that considereth the poor.” (Ps. xli, 1.) Vladimir listened also to the words of Solomon: “He that giveth unto the poor lendeth unto the Lord.” (Prov. xix, 17.) When he heard these words, he invited each beggar and poor man to come to the Prince’s palace and receive whatever he needed, both food and drink, and marten-skins from the treasury.",
        "With the thought that the weak and the sick could not easily reach his palace, he arranged that wagons should be brought in, and after having them loaded with bread, meat, fish, various fruits, mead in casks, and kvass, he ordered them driven out through the city. The drivers were under instruction to call out, “Where is there a poor man or a beggar who cannot walk?” To such they distributed according to their necessities.",
      ]),
      cross("6523", "1015", "pp. 212-213", "1015, his repose", [
        "6523 (1015). While Vladimir was desirous of attacking Yaroslav, the latter sent overseas and imported Varangian reinforcements, since he feared his father’s advance. But God will not give the devil any satisfaction. For when Vladimir fell ill, Boris was with him at the time. Since the Pechenegs were attacking the Russes, he sent Boris out against them, for he himself was very sick, and of this illness he died on July 15. Now he died at Berestovoye, but his death was kept secret, for Svyatopolk was in Kiev. But at night his companions took up the flooring between two rooms, and after wrapping the body in a rug, they let it down to the earth with ropes. After they had placed it upon a sledge, they took it away and buried it in the Church of the Virgin that Vladimir himself had built.",
        "When the people heard of this, they assembled in multitudes and mourned him, the boyars as the defender of their country, the poor as their protector and benefactor. They laid him in a marble coffin, and preserved the body of the blessed Prince amid their mourning.",
      ]),
      cross("6523", "1015", "pp. 213-214", "1015, the praise of him", [
        "He is the new Constantine of mighty Rome, who baptized himself and his subjects; for the Prince of Rus imitated the acts of Constantine himself. Even if he was formerly given to evil lusts, he afterward consecrated himself to repentance, according to the teaching of the Apostle that “when sin increases, there grace abounds the more.” (Rom. v, 20.) Even if he had previously committed other crimes in his ignorance, he subsequently distinguished himself in repentance and almsgiving. As it is written, “As I shall find you, so shall I judge you.” (Wis. xi, 17.) Thus the Prophet says, “As I the Lord Adonai live, I desire not the death of a sinner, but rather that he shall turn from his way and live; turn in repentance from your wicked way.” (Ezek. xxxiii, 11.) For many of those who act justly and live in righteousness turn from the virtuous road to death and are destroyed; while others live unrighteously, yet are admonished before their deaths, and atone for their sins through laudable repentance.",
        "Thus the Prophet says, “The righteousness of the righteous shall not save him in the day of his transgression. When I say to the righteous man, ‘Thou shalt live,’ if he trust to his righteousness and commit iniquity, all his righteousness shall not be remembered, and he shall die in the iniquity that he hath committed. And when I say to the wicked, ‘Thou shalt die the death,’ if he turn from his sin and perform equity and justice, restore his pledge, and give back what he hath stolen, then all his sins that he hath committed shall not be remembered, because he performed equity and justice, and in them shall he live. I shall judge each of you according to his way, oh house of Israel.” (Ezek. xxxiii, 12–16, 20.)",
        "Vladimir died in the orthodox faith. He effaced his sins by repentance and by almsgiving, which is better than all things else. For the Lord says, “I desire alms, and not a sacrifice.” (Matt. ix, 13.) Alms are better and more exalted than all other things, since they lead us into the presence of God, even to heaven itself; as the angel said to Cornelius, “Thy prayers and thy almsgivings are remembered before God.” (Acts, x, 4.)",
        "It is indeed marvelous what benefits Vladimir conferred upon the land of Rus by its conversion. But we, though Christians, do not render him honor in proportion to this benefaction. For if he had not converted us, we should now be a prey to the crafts of the devil, even as our ancestors perished. If we had been zealous for him, and had offered our prayers to God in his behalf upon the day of his death, then God, beholding our zeal, would have glorified him. It is fitting for us to pray God for his sake, inasmuch as through him we have come to know God. But may God grant thee according to thy heart’s desire and fulfill all thy requests, giving thee the kingdom of heaven which thou didst desire! May God confer upon thee the crown among the righteous, happiness in paradisial sustenance, and association with Abraham and the other patriarchs! As Solomon said, “When a righteous man dieth, his hope is not lost.” (Prov. xi, 7.) The people of Rus, mindful of their holy baptism, hold this Prince in pious memory, and glorify God in prayers and hymns and psalms, singing to God as his new people, enlightened by his Holy Spirit, maintaining the hope of our great God and of our Savior Jesus Christ, that He will give each one of us joy ineffable according to his labors. And may such be the lot of all Christians!",
      ]),
    ],
  },
  {
    // A Father's words and not the apocryphal Protevangelium. The Orthodox
    // Church does not hold the Latin teaching of an immaculate conception, and
    // no sentence given here speaks of how their daughter was conceived.
    saint: "joachim-and-anna",
    slug: "life-of-joachim-and-anna",
    title: "The Life of Sts. Joachim and Anna",
    subtitle: "From St. John of Damascus, with their hymns",
    originalLanguage: "grc",
    source: `St. John of Damascus, Sermon I on the Dormition, ${ED.allies}, pp. 154-157, and An Exact Exposition of the Orthodox Faith IV.14, ${ED.npnf209}, p. 85 of its second part; the hymns from The Divine Liturgy of St John Chrysostom: The Greek Text with a Rendering in English (London: Williams & Norgate, 1914); public domain. The English of 1898 calls the feast the Assumption, and the Church keeps it as the Dormition. Given is what St. John says of the two and of the birth of their daughter. Left out are what follows in the sermon, on her betrothal and the Annunciation, and in the chapter the line of Joseph, which stands between the two passages, and what follows them, on the house by the Sheep-gate and on her own life. The sermon in Project Gutenberg's transcription (ebook 49917) and the chapter in CCEL's were read word for word against two scans of each printing, and the hymns typed from the printed pages. The translators' footnotes and their marks are left out, and italics are set plain. The English of 1898, and the hymn of July 25, write Anne for Anna. The book of 1914 calls the apolytikion the Dismissal Hymn and the kontakion the Collect. In the kontakion of September 9 "the most holy Child" is their daughter, in its Greek "the all-pure one"; in that of July 25 the Greek has "them" after "glorify".`,
    method:
      "**How this was read.** The passage of the sermon is cut from Project Gutenberg's transcription and the two of the chapter from CCEL's, and each is compared below with two scans of its printing; the printed pages were looked at too (Allies, pp. 154 to 157; NPNF II 9, the Damascene's p. 85, in both scans). All three are the same words as the library's own copies of the two works (`data/saints/john-of-damascus/sermons-on-the-dormition.json` and `exact-exposition-of-the-orthodox-faith.json`). The four hymns were typed from the page images of the one scan of the 1914 book, with the Greek beside them.",
    passages: [
      damascene("The parents of Mary", `St. John of Damascus, Sermon I on the Dormition, ${ED.allies}, pp. 154-157`, {
        vol: "gutenberg:49917",
        from: "Joachim and Anne were the parents of Mary.",
        to: "In the fulness of time, as the divine apostle says",
        paras: [0, 1],
        endAfter: "withdrawn from frivolous society.",
        scans: SCAN.allies,
        expect: 2,
      }),
      damascene("Of the line of David", `St. John of Damascus, An Exact Exposition of the Orthodox Faith IV.14, ${ED.npnf209}, second part, p. 85`, {
        vol: "npnf209",
        from: "Born then of the line of Nathan, the son of David, Levi begat Melchi",
        to: "Joachim then [2448] took to wife",
        // CCEL leaves the caret of a note's mark in the text ("God ^[2446] .").
        endAfter: "Joachim begat the holy Mother of God ^.",
        fix: [["Mother of God ^.", "Mother of God."]],
        scans: SCAN.npnf209,
        expect: 1,
      }),
      // It ends before "Further, Joachim was born in the house of the
      // Probatica, and was brought up to the temple": the Greek says it of the
      // Mother of God, born in Joachim's house there and brought to the temple.
      damascene("Anna's prayer", `St. John of Damascus, An Exact Exposition of the Orthodox Faith IV.14, ${ED.npnf209}, second part, p. 85`, {
        vol: "npnf209",
        from: "Joachim then [2448] took to wife",
        to: "Moreover, since the enemy of our salvation was keeping a watchful eye",
        endAfter: "in becoming the Mother of the Creator).",
        scans: SCAN.npnf209,
        expect: 1,
      }),
      hymn(
        "Apolytikion, September 9",
        "p. 109, the Dismissal Hymn for September 9",
        "We celebrate, O Lord, the memory of Thy just and blessed forefathers, and through them we implore Thee: Save our souls.",
      ),
      hymn(
        "Kontakion, September 9",
        "pp. 109-110, the Collect (kontakion) for September 9",
        "Now Anna rejoices that she is set free from the bonds of her barrenness, and she nourishes the most holy Child. She calls together all people to praise Him, Who from her womb gave to mortals the only Virgin Mother.",
      ),
      hymn(
        "Apolytikion, July 25",
        "p. 155, the Dismissal Hymn for July 25",
        "Thou, O holy Anne, didst bear the bearer of Life, the pure mother of God. Wherefore now, that by Heaven's decree, rejoicing in glory, thou hast gone over to where the blessed dwell, thou dost entreat for mercy for transgressions unto those who with desire honour thee, O blessed Saint.",
      ),
      hymn(
        "Kontakion, July 25",
        "p. 155, the Collect (kontakion) for July 25",
        "Let us celebrate the memory of the ancestors of Christ, and faithfully entreat their help, that all may be delivered from all tribulation, who cry: God be with us, Thou Who dost glorify according to Thy good pleasure.",
      ),
    ],
  },
);
}

/* ---------- St. Demetrius, St. Panteleimon, and St. Charalampus or St. Blaise where a witness was found ---------- */
{
// The Lives of the martyrs among the ten saints, in the witnesses' own words: St. Demetrius of Thessalonica and
// St. Panteleimon. St. Charalampus and St. Blaise have none here: no public-domain English witness was found, so
// their entries stand alone (docs/editorial/menologion-month.md).
//
// Read by scripts/ingest-witness-lives.mjs, as the months' Lives are (november-lives.mjs says how a passage is
// cut and read). No prose of ours: a section's title names the book or the matter, the reader names the witness,
// and the citation names the edition. No one has transcribed these books, so every passage is typed from the page
// images (`kind: "transcribed"`) and compared word for word with archive.org's text of the scans named beside it.
//
// The words were read on these images: Baring-Gould XI, TheLivesOfTheSaintsV11, title n15, pp. 165-166 = n201-n202;
// Hapgood, servicebookofhol00orth_1, pp. 342, 608, 609 = n383, n649, n650, and "confliet" on the Cornell copy too
// (cu31924029363128, n648); Procopius, cu31924028534224, title n12, pp. 32-33 = n59-n60, and the same pages of the
// reissue, p2libraryofpales01paleuoft, title n48 (1896), n89-n90.

/** archive.org's scans of each printing, two copies or more of it, from different libraries. */
const SCAN = {
  // vol. XI, October, Part I: Cornell's copy and Brigham Young's (title pages MDCCCXCVIII).
  baringGould11: ["cu31924026082630", "livesofsaints11bari"],
  // Cornell's copy, Princeton's and the Boston Public Library's.
  hapgood: ["cu31924029363128", "servicebookofhol00orth_1", "servicebookofhol00orth_0"],
  // Cornell's copy of the printing of 1888, and Toronto's of the reissue of 1896, page for page the same.
  procopius: ["cu31924028534224", "p2libraryofpales01paleuoft"],
};

const ED = {
  baringGould11: "S. Baring-Gould, The Lives of the Saints XI, October, Part I (London: John C. Nimmo, 1898)",
  hapgood:
    "Isabel F. Hapgood, Service Book of the Holy Orthodox-Catholic Apostolic (Greco-Russian) Church (Boston and New York: Houghton, Mifflin and Company, 1906)",
  procopius: "Procopius, Of the Buildings of Justinian, tr. Aubrey Stewart (London: Palestine Pilgrims' Text Society, 1888)",
};

/** The words every source line ends with, saying how the text was read. */
const READ =
  "Typed from the printed pages and compared word for word with the text of their scans. The marks of the notes are left out and small capitals are set plain; the paragraphs are as printed.";
LIVES.push(
  {
    saint: "demetrius-of-thessalonica",
    slug: "martyrdom-of-demetrius",
    title: "The Martyrdom of St. Demetrius",
    subtitle: "As Baring-Gould and Hapgood tell it, with his hymn",
    source: `${ED.baringGould11}, October 8, pp. 165-166; and ${ED.hapgood}, pp. 608-609 and 342; public domain. ${READ} Baring-Gould sets the saint on October 8, his day in the West, and tells his martyrdom from the oldest Passion, by a Greek writer whose name is not known, which he thinks was composed in the sixth century. The sentence after his passage, which finds St. Nestor's asking of the blessing only in the later Passions, is left out; the note and the hymn that follow tell of it. The note prints "confliet" for conflict; it is kept.`,
    passages: [
      {
        kind: "transcribed",
        text: [
          "Maximianus Galerius was at Thessalonica about the year 306, where he amused his leisure with gladiatorial fights in the amphitheatre. He had a favourite gladiator, named Lyæus, a man large of body, powerful and agile; he had been the death of so many men, that scarce any could be found who would meet him in the arena. One day, Maximian went to the amphitheatre accompanied by Lyæus, when he was met on the road by his officers, conveying Demetrius, a Christian, whom they had apprehended, to prison. Maximian halted, and ordered him to be thrust into a room in the public baths till he returned from the sports, when he would examine him himself. Then he strode on and took his accustomed place in the circus. Lyæus stood forth in the arena, and defied all men to contend with him. No one accepted the challenge. Then Maximian offered large rewards to the man who would fight with Lyæus. Instantly a young man named Nestor jumped into the middle of the lists, and offered to fight the practised gladiator. Maximian hesitated, then called the youth up to him and said, “Hark ye, I know that you have challenged Lyæus because you are needy; and you think, if you kill him, you will gain great rewards; and if you die—well, there is an end to poverty and misery. But, young man, I have pity on your youth, and I will give you a present because of your pluck in defying this champion of mine.” “Sire,” answered Nestor, “I have not challenged him for reward, but for the honour of fighting so redoubted a gladiator.”",
          "So they met, and Lyæus was prostrated at one blow and killed. Maximian was angry at having lost his favourite fighting-man. He rose from his seat, and left the amphitheatre without rewarding Nestor. He was in this mood, when the officers stood before him on his way home and asked what was to be done with Demetrius.",
          "“Run him through with your spears,” said the angry tyrant. And Demetrius, unheard, was thus privately despatched in a room of the baths. When persecution ceased, Leontius, Christian prefect of Illyria, purged the baths, and erected over the scene of the martyrdom and the body of the martyr, a Christian church, which he also richly endowed, in honour of the martyr Demetrius.",
        ],
        scans: SCAN.baringGould11,
        // The scans' text misreads the ligature ("Lyseus"), and p. 165 ends in the middle of "Max-imian", with a
        // footnote of the life before between its halves; the page has both words as they stand here.
        ocr: ["Lyæus", ["Maximian", "one day maximian went to the"]],
        title: "The Lives of the Saints",
        author: "S. Baring-Gould",
        citation: `${ED.baringGould11}, October 8, pp. 165-166`,
      },
      {
        kind: "transcribed",
        text: [
          "The Great Martyr, Demetrius († at Thessalonica, A. D. 306), whose bones still exude chrism, and are famous throughout the Orient as healing to the sick. Nestor was a young Christian of Thessalonica who visited St. Demetrius in prison (where the latter was suffering for the faith) to receive his blessing before engaging in confliet with the Emperor’s favourite gladiator. Demetrius predicted that Nestor would conquer, but would suffer martyrdom in consequence; and so it came to pass.",
        ],
        scans: SCAN.hapgood,
        title: "The Service Book's note",
        author: "Isabel F. Hapgood",
        citation: "Hapgood, Service Book (1906), pp. 608-609, note 4 to the Office of Holy Unction",
      },
      {
        kind: "transcribed",
        voice: "liturgical",
        text: [
          "The world hath found in thee a champion great in affliction, O Endurer of Pain, who didst put to flight the heathen. For like as thou didst humble Lyæus’ pride, and encourage Nestor in his striving for the prize, even so, O Saint Demetrius, pray thou unto Christ our God, that he will grant unto us great mercy.",
        ],
        scans: SCAN.hapgood,
        title: "Apolytikion (Tone 3)",
        citation: "Hapgood, Service Book (1906), p. 342, among the hymns of the Office of Holy Unction, Tone III",
      },
    ],
  },
  {
    saint: "panteleimon-the-healer",
    slug: "panteleimon-in-the-witnesses",
    title: "The Church and Hymn of St. Panteleimon",
    subtitle: "From Procopius and the Church's Service Book",
    source: `${ED.hapgood}, pp. 609 and 342; and ${ED.procopius}, Book I, chapter 9, pp. 32-33; public domain. ${READ} The year 296 is Hapgood's; the Russian calendar has 305. Procopius wrote in Greek about the year 560. Only his sentence on the martyr's church is given, with the name spelled as on the page; "this place" is the convent of which the chapter has just told, on the shore of the Bosphorus. Procopius names also a monastery of St. Panteleimon in the desert of Jordan, which Justinian restored (Book V, chapter 9, p. 147).`,
    passages: [
      {
        kind: "transcribed",
        text: [
          "St. Panteleimon, of Nicomedia, was a Christian physician, who suffered martyrdom for the faith A. D. 296. He performed many miraculous cures during his lifetime, and was beheaded, after many vain efforts to kill him by various torturing assaults, in which God protected him from harm.",
        ],
        scans: SCAN.hapgood,
        title: "The Service Book's note",
        author: "Isabel F. Hapgood",
        citation: "Hapgood, Service Book (1906), p. 609, note 5 to the Office of Holy Unction",
      },
      {
        kind: "transcribed",
        text: [
          "As one sails from this place towards the Euxine Sea, there is a lofty promontory jutting out from the shore of the strait, upon which stood a Church of the Martyr St. Pantelëemon, which, having been originally carelessly built, and having been much ruined by lapse of time, was taken down by the Emperor Justinian, who built the church which now stands there with the greatest magnificence, and both preserved the honour due to the martyr and added beauty to the strait by building on each side of it the churches which I have mentioned.",
        ],
        scans: SCAN.procopius,
        title: "Procopius, on his church",
        author: "Procopius of Caesarea",
        citation:
          "Procopius, Of the Buildings of Justinian I.9, pp. 32-33, tr. Aubrey Stewart (Palestine Pilgrims' Text Society, 1888)",
      },
      {
        kind: "transcribed",
        voice: "liturgical",
        text: [
          "O holy Endurer of Pain, and Healer, Panteleimon, beseech thou the merciful God that he will grant remission of sins unto our souls.",
        ],
        scans: SCAN.hapgood,
        title: "Apolytikion (Tone 3)",
        citation: "Hapgood, Service Book (1906), p. 342, among the hymns of the Office of Holy Unction, Tone III",
      },
    ],
  },
);
}
