// The Golden Chain's small slips: words the scanner of a web page misread, or left a stray letter in.
//
// Each row is a few words of a note with "[what the page had>what the printed book has]" in them, by book and
// chapter, and each was read in the scans of the volumes of 1841 to 1845. A row changes every note of its chapter that
// holds those words (in Mark a passage's notes stand at its first verse and its last).
// Used by scripts/mend-catena-notes.mjs. What only sounds older in the book ("thee", "hath") is not here.
export const SLIPS = {
  "matthew 1": [
    'again, "Isaac [began>begat] Jacob;"', "Joram, [moveover>moreover],", "thereby declaring that [is>it] was for her sake",
    "at some [times>time] or other to dine", "could say any [futher>further].", "not only [be>by] revealing to him",
    "a weak faith not to believe [i>in] Christ", "preached by the [Apostle>Apostles] might not be contemned",
  ],
  "matthew 2": ["an army [(or>(of] martyrs)", "the figurative [intepretation>interpretation] holds"],
  "matthew 3": [
    "others shewed [after>afar] off", "had [must>much] effect; for now", "the use of all [thing>things] lawful",
    "the like might even [how>now] happen", "ever doubted that [is>it] was seen", "[Chris>Christ] after He had been once born",
  ],
  "matthew 4": ["should find Him [and>to] try Him", "write that [is>it] was said to both", "that [is>it] might redound to the blasphemy", "we know, been [make>made] kings of God", "condemned tree, and the [lie>like];"],
  "matthew 5": [
    "that they who [is>in] spirit approached", "It [cause>causes] a thought how", "the [hand>land] of the living,", "to be sought the [praised>praises] of men",
    "[afficted>afflicted] with any [sort>sore] disease, hath [ho>no] hunger", "Who writing of himself [say>says],", "were [figure>figures] of things to come", "masters [unto>under] the Old Testament",
    "And see how [ever>even] herein", "on the road [to>of] life, lest", "before peace [by>be] joined between us", "he may [see>say] that the Lord has spoken",
    "that first manner [than>then], which", "smitten [of>on] the face", "a difficulty that John [say>says],",
  ],
  "matthew 6": [
    "enduring warmth [the>of] heart Him", "[Mary>Many] things were said", "cannot fix their [thought>thoughts] on", "beyond the [boundry>boundary] of",
    "pains taken with [her>his] person", "so widely [so>do] our clothes", "add [not>no] further weight",
  ],
  "matthew 7": ["there is difficulty [is>in] what follows", "their casting [our>out] daemons"],
  "matthew 8": [
    "then [be>he] sent to say", "When the [Lords>Lord] marvels", "marvel who [know>knew] all things", "which is [at>as] it were the mother",
    "if any shall [content>contend] that", '"And, [to>lo], they cried out', "clemency of Christ next [in>to] His",
  ],
  "matthew 9": [
    '"And, [to>lo], they bring unto', "whom He also [name>named] Apostles", "shew that [is>it] was in Levi's", "[Prophyry>Porphyry] and the Emperor",
    "He means [thus>this]; The present", "to be called [in>to] life again", "Marcion and [Manichaeaus>Manichaeus],",
  ],
  "matthew 10": ["treasure on earth [in>is] hurtful", 'He [add>adds], "Be ye therefore wise', "first [passing>passed] into Greece", "what bounty [be>he] shewed him"],
  "matthew 11": [
    "no need of a [forerunnner>forerunner] thither", "taketh away the [sine>sins] of the world", "that the [Manichaens>Manichaeans] would", "Tyre and [Simon>Sidon] would fall",
    "Thou hast hid [thee>these] things", "knoweth the Father [bet>but] the Son", "fully teaches [as>us] cannot be", "boils or [swellinga>swellings]", "burden, [tberefore>therefore] He adds",
  ],
  "matthew 12": [
    "The Pharisees [sent>went] out and", "enemy break the [lair>law],", "Until he [shalt>shall] send forth", "[Jon>John] 20:22]", '"[Whosoever>Whosesoever] sins ye forgive',
    "habitation neither [uncover>under] the plea", "He had a [deamon>daemon]", "one night those [thee>three] hours", "should [he>be] poured forth", "possession of the [goal>soul],",
    "told him, Who [in>is] my mother", "my Father which [it>is] in heaven",
  ],
  "matthew 13": [
    "by the sea [aide>side]", '"[Thai>That] there might be fulfilled', "because that [Elias>Esaias] said again", "in the midst of [he>the] wheat", "what is not [in>so] let him bear",
    "But [1>I] hardly think", '"[These>Thus] shall it be in the end', "did He desire to shew [Aug. whom>whom]", "concerning the [tenor>terror] of punishment", "abstained from [worlds>works] of divine",
  ],
  "matthew 14": [
    "as it [followers>follows]; \"And he saith", "gave the loaves to [hie>his] disciples", "the [flood>food] of eternal life", "whence [if,>it] follows", "the sins of [a11>all];", '"And [where>when] the men of that place',
  ],
  "matthew 15": ["hands that are to [he>be] washed", "their heart is far [frost>from] me", "so that [where>when] they would not receive"],
  "matthew 16": ["there shall no sign [he>be] given it", "this is only [any>my] explanation", "beaten or [addicted>afflicted] in"],
  "matthew 17": ["There are [inane>many] reasons", "[whiter>whither] he was gone up", "those [whore>whom] He ought", 'It [followers>follows], "And they knew him not'],
  "matthew 18": ['"[Forgive>Forgiving] one another, if any'],
  "matthew 19": ["the Pharisees [cause>came] to him", "a rich man to [eater>enter] into", '"When the [Soul>Son] of Man', "because they [where>were] already"],
  "matthew 20": ["for whom it [was>is] prepared;", "the two blind [linen>men] whom"],
  "matthew 21": ["saying, [Hosannna>Hosanna] to the Son", "it [behaved>behoved] that He should", "authority doest thou [thee>these] things"],
  "matthew 22": ["we understand [that>the] Romans", '"He [it>is] not the God of the dead', "the five [boots>books] of Moses"],
  "matthew 23": [
    "others right, [be>he] himself halts", "The Lord [bad>had] charged", "but [be>he] who takes occasion", "And [be>he] becomes the child", "not to speak [light>right] things",
    "not by [bearing>hearing] the words of the Law", "that is, [be>he] owes nothing", "by which [be>he] had sworn", "but if [be>he] swore by the gift", "hell which He [bad>had] threatened",
  ],
  "matthew 24": [
    'How means He [Hom. this>this], "that one stone [shalt>shall] not', "the frost of sins[.,>,] or in", "sins in which [be>he] once was", "things which are [bidden>hidden] from us",
    "because [be>He] does not make men", "know unless [be>he] is illuminated", "if he had watched [be>he] would", "unawares, [be>he] would meet Him", "because [be>he] appropriates", "So that when [be>he] said",
  ],
  "matthew 25": ["himself which [be>he] does to others when [be>he] has heard"],
  "matthew 26": ["John shews when [be>he] says", "the Lord[`>']s Body", "if [be>he] had made all three", "because [be>he] had most loudly", "to which He [drunk>drank] the cup", '"[The>This] fellow also was'],
  "matthew 27": ["and that [be>he] would have straightway", "Chief Priests and [Priests>Elders] He refused", "as though [be>he] had said", "Not the [bidden>hidden] meaning", "He took and [drunk>drank] it"],
  "mark 1": [
    "unless he [though>thought] that", "is [call>called] an angel", "What have we to do [we>with] Thee", "from the heat of [it>its] concupiscence", "miracles, [He>His] teaching would", "was to [proved>prove] that He could",
  ],
  "mark 2": ["there were a [neccesity>necessity]"],
  "mark 4": ["Lest at any [times>time] they", "disciples are [stuck>struck] with amazement"],
  "mark 6": ["excuses [the>his] wickedness by", "the Evangelist [say>says], \"And when the day", "He departed [against>again] into a", "about to put [and>an] end"],
  "mark 7": ["that [is>it] may be able to speak"],
  "mark 8": ["He [exorts>exhorts] them", "As [is>if] He would say", "who shall [leave>have] confessed"],
  "mark 9": ["was against them. [Be>But] because they forbade", "the man who [if>is] offended", "office should [hole>hold] him out"],
  "mark 10": ["which children [hate>have] by nature", "he had great [possession>possessions]", "and [given>give] them a reason", "there shall be [not>no] marriage", "These persons do [no>not] perceive", "for to [site>sit] on", "for he [follow>follows] Jesus"],
  "mark 11": ["the Evangelist [say>says], \"And when they came", "to shew that [is>it] was stripped"],
  "mark 12": ["not as [thought>though] He were", "when some [on>one], who is", "in respect [to>of] the Divine power", "in two [way>ways] ordered", "[Where>Wherefore] there follows"],
  "mark 13": ["The [Lords>Lord] shews how", "or, [to>lo], he is there", "deceive mortal [sense>senses]", "But He [teach>teaches] us"],
  "mark 14": ["when they [throw>threw] aside leaven", "other three [Evangelist>Evangelists] would", "what to [answers>answer] Him", "Iscariot, [on>one] of the twelve", "Before the cock [crew>crow] twice"],
  "mark 15": ["satisfied with [Him>His] pains", '"put [of>on] Him a scarlet', '"I am not [along>alone]', "saying, Let [along>alone]; let us"],
  "mark 16": ["[I>It] goes on: \"For it was very great", "not expressly [name>named] him", "that [is>it] might be shewn", "their [eye>eyes] were holden", "something of every [creatures>creature]"],
  "luke 1": [
    "i. [c>e]. of a foreign king", "was a mere [presence>pretence] carried on", "done by [all>an] angel, for the Law", "espoused to a [mall>man],", "if they should [seen>seem] to have",
    "of a virgin [gin’ that>that] He might", "Divine Wisdom[;;>;] hence", "For [whet>what] does regarded", "who were [roughs>brought] low by", "to [out>our] father Abraham; for", "sign of [hi>his] future life",
    "found them His own[,,>,] but", "shone forth in [trim>him];", "by the [month>mouth] of his holy", "Christ was to [he>be] born", "benefits, [seen>seem] to be so", "Hence it is [laid>said], And you, child", "of the whole [hole human>human] race",
    "Whoever then [loses>loves] God",
  ],
  "luke 2": [
    "the house of [c bread>bread]", "that were [s true>true] of heart", "angels [commended c men>commanded men] to do", "We can not [here fore>therefore] say", "opposition to [Manichaus>Manichaeus] and", "commanded men [not, only>not only] to observe",
    "rise again [anti>and] manifest",
  ],
  "luke 3": [
    "sinned less, [anti>and] the man", "So then it is [lightly>rightly] said", "shoes [latched>latchet] I am not", "And [be>he] shall gather the wheat", "saw [so man>so many] flock", "he says, [fitting>being] baptized", "He was [Clod>God], but",
    "the [dignify>dignity] of Prophecy", "Arphaxad is [states>stated] to have",
  ],
  "luke 4": ["nourishment of [tile>the] good man", "Elisha [feel>fed] his companions", "he had not [y et>yet] related any of those [things v>things]", "there was [as famine>a famine]"],
  "luke 5": ["came to him the [disciple>disciples] of John", "But our Lord [c refutes>refutes]", "is the same, [vet>yet] so much", "But [be>he] said, No man puts", "when [hen by>by] touching it"],
  "luke 6": [
    "the grace of the [wolf>work]", "refreshed by [tile>the] dew", "what [hat humility>humility]", "enemies in the [ram: of>rank of] our friends", "because [mans>man] consists", "[C Now>Now] He said not, Bear", "refresh your capital[,,>,] and",
    "every tree is [know>known] by its",
  ],
  "luke 7": [
    "wishing to [spear;>speak] briefly", "weeping for [tile>the] spiritual extinction", "consoled by [tile>the] hope", "is crushed who [ho endeavoring>endeavoring] to", "begin to [spear; the>speak the] words of life", "hope of [baring>having] children",
    "seen with [out>our] eyes", "to and [from>fro] by a restless", "correspond [wit>with] the conditions", "These words were [ere spoken>spoken]", "comes a calm[,,>,] so", "I suppose, that [be>he] to whom", "be understood [tile>the] mystery", "so that [sue>she] knew not",
  ],
  "luke 8": [
    "every thing that we [dive>live] upon", "what was [spokes>spoken] mystically", "through the [vale>vail] of the flesh", "then [beans>bears] fruit", "And [be>he] went up into the ship", "nations were [ere descended>descended]", "the robber lies [ill>in] wait", "perish amidst [tile>the] waves",
    "by [too. early>too early] wishing to [he>be] with Christ", "And when [be>he] came into the house",
  ],
  "luke 9": [
    "sent them to [teach>preach] the kingdom", "must be shaken [oil>off];", "a desert place [c that>that] no", "seas, as [weld>well] as the dry", "the nature and [tile>the] name", "upon the earth, [end>and] a manful", "[T here>There] was only one",
    "deaf in not [hearings>hearing] the very", "father of the Church.[ 43b. - But while they wondered every one at all things which Jesus did, he said to his disciples,>]", "We must first set [abort>about] the",
  ],
  "luke 10": [
    "presbyters, [troth also c ailed>both also called] bishops", "As then the [husbandmen>husbandman] goes out", "by His [saving>saying] that the Lord", "so that they [went>vent] forth their", "the Gospel, [Ho>He] proceeds", "but also [thanks airing>thanksgiving], as", "what [hat the>the] wise knew not",
    "nor conquered, (or [rasher>rather],", "wishing therefore to be [led>fed],",
  ],
  "luke 11": [
    "For [sin since>since] He says", "the highest of [e all>all] good", "by his [oven>own] prayers", "to abstain, [anti>and] within", "keep us, we are [ill>in] danger", "the faithful watch [etch which>which] angels", "afterwards [arcs in>in] baptism", "return to [tile>the] same course",
    "if it [Met profited>profited] Mary", "light of the body [its>is] the eye", "not only their [v works>works],", "The light of [tile>the] body", "you are not [commended>commanded] to give alms", "about to come, [form>from] fear",
  ],
  "luke 12": [
    "insomuch that they [bode>trode] upon", "the leaven of [tile>the] Pharisees", "except we [e know>know] that", "to repentance [ho>he] could be forgiven by God, [hut>but] that we", "as the rulers of [tile>the] Jews", "[Bull>Pull] down your barns", "his purpose, that [be>he] might receive", "see even [tile>the] next day",
    "their young, to [who>whom] in a", "instruction about [c food>food]", "[Bu>But] seek you first", "[Bu>By] the little flock", "to the [husbandmen>husbandman] the abundant",
  ],
  "luke 13": ["hardness of [bears>heart] and pride", "treachery; [y et>yet] these", "the [husbandmen>husbandman] who intercedes", "do not each [on>one] of you", "to birds in [n the>the] net"],
  "luke 14": [
    "But [the>they], who were asked", "day, [wily>why] did they watch", "the gout, but [refilled>refused] to cure", "so much [c the>the] more", "taste which is [forma>found] to be", "preserve [e them>them] from", "nor yet [to>for] the dunghill",
  ],
  "luke 15": [
    "there are [v very>very] many", "is added, [y>If] she lose", "The [women>woman] lighted a candle", "must a man [seer; for>seek for] the lost", "seems to [lee>be] a prince", "And when [be>he] came to himself", "this father [c must>must] be", "described by [you>the] name of heaven",
    "nor says [be>he] all that", "calf must be [frilled>killed]", "Man [shell>then] is restored", "nothing with [w ant>want]", "bringing out the [weaning>meaning] which",
  ],
  "luke 16": [
    "hundred measures of [w heat>wheat]", "you, [d/lake>Make] to yourselves friends of the [man>mammon] of", "had his [hears>heart] full towards", "bestow benefits upon [he>the] needy", "make a [presence>pretence] of righteousness", "could always [he>be] prophesied", "And [be>he] was clothed in purple",
  ],
  "luke 17": [
    "woe to him through [when>whom] they", "he fears to [he>be] destroyed", "Fear [us>is] a weak", "the same thing to [shun>sin] against God", "For we [have>more] readily give ear", "which was [impaled>imputed] to them", "we come [spiritual>spiritually] to the priests", "and He [lightly>rightly] says, one day", "to [fool;>look] without alarm",
    "these [mattershe>matters he] has",
  ],
  "luke 18": ["be no question [n about>about] the number", "Jesus passing [try>by]"],
  "luke 19": ["cause you to [sky>slip]", "the hearts of [tile>the] lowly", "without excuse to whom [tile>the] law", "refused the [S preaching>preaching]", "their hearts, [whole>whom] with", "the Church. [Put>But] inasmuch", "confession of their [sills>sins]"],
  "luke 20": [
    "and that [resides>besides] Isaiah", "He whom you confess [bad>had] his", "the [husbandmen>husbandman] is wont to dig", "as the [stray>straw] from", "immediately upon [bearing>hearing] it", "But he [its>is] not a God", "as in that of [in>the] God of Abraham", "make a [presence>pretence] of prayer", "by their [presences>pretences], supposing",
  ],
  "luke 21": ["shall be in [diverse>divers] places", "they shall [met>meet] with from", "but [e en>even] the slightest", "said to [govern; ourselves>govern ourselves], we begin to possess [you>that] very thing"],
  "luke 22": [
    "As if to [sad>say], We have", "mysteries to [was>His] disciples", "And he [look>took] bread", "glory of a heavenly life, [w herewith>wherewith] they", "Observe what the [lay,>law] was which", "the shepherd and the [Hock>flock]", "after [Adam s fall tile>Adam’s fall the] passage", "He [v. as>was] sad for", "which should [How>flow] from",
    "light of the world, is in [wherewith>darkness]", "And Peter said, [know>Man,] I know not", "And immediately, while [be>he] yet",
  ],
  "luke 23": [
    "but the Jews [s His>His] accusers", "about to prefer [t the>to the] true", "third time against [to be>Christ,] that by", "approve the murder to [e their>be their] own", "when He went [froth>forth] to", "He has called Himself [>the green wood and us the dry, for He has in Himself ]the life and strength of the Divine",
    "do not depart [form>from] the world", "speaking of His [remote place,>resurrection.] For death", "that he seek [no>not] the appliances", "waiting, namely, for [an>the] end", "for a like [clime>crime] to his", "may hang up the new [walls>veils] of faith",
  ],
  "luke 24": [
    "the [Lord s>Lord’s] day", "wherein [herein the>the] mysteries", "The disciples therefore as [the>they], walk", "inwardly in [tile>the] eyes", "them that were with [them.,>them,]", "I will go before [ore you>you]", "And the [e Lord>Lord] Himself", "And to rise [form>from] the dead", "conflict before [tile>the] descent",
  ],
  "john 1": ["from whom He [its>is], the One", "was not [anything>any] thing made", "be enlightened, [v ere>were] we not"],
  "john 2": ["confirmation of the [a faith>faith]"],
  "john 3": ["but of [tile>the] Jewish race", "to visit with [in His>His] enlightening", "in heaven is [form>from] the power", "because he sinned; [out>our] Lord", "to those who [obey obeyed>obeyed] it"],
  "john 6": [
    "possessed [which>with] human notions", "There [its>is] a lad here", "easily recognizing a [c voice>voice]", "Whoso eats My [flash>flesh]", "[Ho>He] adds, For My flesh [its>is] meat indeed, and My blood [its>is] drink", "manifested Himself to [tile>the] world",
  ],
  "john 7": ["may see the [storks>works] that you do", "however [ever any>any] heresy", "some of them would [haze>have] taken"],
  "john 8": ["He that [sells>sent] Me is true: as [If>if] to say"],
  "john 9": ["seem to see, [hare>have] had", "that which is [two>true] of Christ"],
  "john 11": ["Jesus was [t coming>coming]", "But because [use of>of] the people"],
  "john 12": ["of more [that>than] human greatness"],
  "john 13": ["doctrines which [be>he] was afterwards"],
  "john 14": ["agree [w with>with] the one penny", "by falsehoods; [not>nor] does He", "do not [spear;>speak] of one person", "suggest all [stings>things] to you"],
  "john 15": ["produced [form>from] one love"],
  "john 19": ["reading is, [Accepy eam disciplus>Accepit eam discipulus] in suam", "with [tile>the] spirit of the living", "salvation of the world; [end>and] perhaps", "as towards [here>her] only most beloved"],
  "john 20": ["the [y younger>younger] of the two", "represented: for [s though>though] the", "as regards the [w worship>worship] of", "admitted to the [ram;>rank] of government"],
  "john 21": ["for whatever is born [cries>dies]"],
};

/** The rows of a chapter ("luke 10") as the words the page had and the words of the book. */
export const slipsOf = (chapter) =>
  (SLIPS[chapter] ?? []).map((row) => ({
    row,
    was: row.replace(/\[([^>\]]*)>([^\]]*)\]/g, "$1"),
    now: row.replace(/\[([^>\]]*)>([^\]]*)\]/g, "$2"),
  }));

/** Whether a slip still stands in these words: "great possession" does not where the note says "great possessions". */
export const slipIn = (text, { was, now }) => (now.includes(was) ? text.split(now).join("\0") : text).includes(was);

/** A note's words with its chapter's slips put right; words that are right stay as they are. */
export const righted = (text, chapter) =>
  slipsOf(chapter).reduce((t, slip) => (slipIn(t, slip) ? t.replace(slip.was, () => slip.now) : t), text);
