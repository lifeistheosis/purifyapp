// Week one, 16 to 22 December 2026 (docs/plans/posts/2026-12-16.md): each post's slides, each in its own design.
// The words are the story cards' own (docs/brand/kit/cards/saint-story.mjs), unchanged; two of St Sebastian's lines share
// a slide, and St Ignatius's words are one slide. His yes to the look: 2026-12-15, "Yes send all photos".
//
//   node docs/brand/kit/editor/draw.mjs docs/brand/kit/editor/weeks/2026-12-16.mjs <out dir> [slug,slug]
import { KIT, SITE } from "../designs.mjs";

const ICON = (f) => `/saints/icons/${f}`;
const S = { head: "Saint of the day" };

export const WEEK = {
  "theophano-the-empress": [{ ...S, day: "16 December", end: "Her life is in the app." }, [
    ["SCENE", { text: "An empress who never remembered an injury.", ref: "St Theophano the Empress · 16 December", picture: KIT + "theophano-menologion.jpg", focus: 0.45 }],
    ["PLATE", { text: "She was the wife of the emperor Leo VI, the Wise.", who: "St Theophano the Empress", quiet: "Crowned by his father, Basil the Macedonian", picture: ICON("theophano-the-empress.jpg") }],
    ["TITLE", { text: "She was charitable and devout, and free of jealousy." }],
    ["LIGHT", { text: "Miracles began a few days after her death.", ref: "She died about 894" }],
    ["LEFT", { text: "Leo built a church in her honour." }],
  ]],
  "alaska-mission": [{ head: "Explained", day: "24 September 1794", end: "Its story is in the app." }, [
    ["SCENE", { text: "In 1794 a mission of monks landed in Alaska. One of them became St Herman.", ref: "The chapel of Sts Sergius and Herman, Spruce Island", picture: SITE + "/history/media/alaska-mission.v1.jpg", focus: 0.5 }],
    ["LEFT", { text: "In 1793 Catherine II granted a request for missionaries.", ref: "Abbot Nazarius of Valaam chose them" }],
    ["FRAME", { text: "They crossed Siberia to Irkutsk and Okhotsk.", who: "The mission to Alaska", quiet: "March to July 1794" }],
    ["TITLE", { text: "On 24 September 1794, they landed on Kodiak." }],
    ["PLATE", { text: "Herman outlived them all, on Spruce Island.", who: "St Herman of Alaska", picture: ICON("herman-of-alaska.jpg") }],
  ]],
  "prophet-daniel": [{ ...S, day: "17 December", end: "His life is in the app." }, [
    ["SCENE", { text: "Cast into a den of lions, he was delivered.", ref: "The Prophet Daniel · 17 December", picture: SITE + "/covers/daniel.v1.jpg", focus: 0.4 }],
    ["PLATE", { text: "He was carried to Babylon, and taught the learning of the Chaldeans.", who: "The Prophet Daniel", quiet: "With Ananias, Azarias and Misael, of the children of Juda", picture: ICON("prophet-daniel.jpg") }],
    ["LEFT", { text: "His three companions would not worship the king's golden image." }],
    ["FIRE", { text: "They were cast into the burning fiery furnace.", who: "Ananias, Azarias and Misael" }],
    ["SEAL", { text: "I see four men loose, and walking in the midst of the fire.", who: "The king, at the furnace", quiet: "Daniel 3:92" }],
    ["LIGHT", { text: "The angel of the Lord had come down to them." }],
    ["TITLE", { text: "Daniel, a governor under Darius the Mede, was cast to the lions.", ref: "And he was delivered" }],
  ]],
  "sebastian-and-companions": [{ ...S, day: "18 December", end: "His life is in the app." }, [
    ["SCENE", { text: "Shot with arrows and left for dead, he was found alive.", ref: "Martyr Sebastian of Rome · 18 December", picture: KIT + "sebastian-print.jpg", focus: 0.2 }],
    ["FRAME", { text: "A soldier of Milan, he commanded the first cohort.", who: "Martyr Sebastian of Rome", quiet: "Martyred at Rome under Diocletian" }],
    ["LIGHT", { text: "Zoë, who had lost her speech for six years, spoke when he signed her mouth with the cross.", ref: "Her husband Nicostratus believed, and was martyred too." }],
    ["TITLE", { text: "Diocletian gave him to archers to be shot to death." }],
    ["PLATE", { text: "A pious woman, Irene, found him alive and healed him.", who: "Martyr Sebastian of Rome", picture: ICON("sebastian-and-companions.jpg") }],
    ["TITLE_LEFT", { text: "Arrested again, he was beaten to death with clubs.", ref: "In the Hippodrome" }],
    ["LEFT", { text: "The matron Lucina buried him in the catacombs." }],
  ]],
  "boniface-of-tarsus": [{ ...S, day: "19 December", end: "His life is in the app." }, [
    ["SCENE", { text: "He went east to bring back a martyr's relics. He came back as one.", ref: "Martyr Boniface of Tarsus · 19 December", picture: KIT + "boniface-korin.jpg", focus: 0.25 }],
    ["PLATE", { text: "He was steward to Aglaë, a rich lady of Rome, and they lived in sin.", who: "Martyr Boniface of Tarsus", quiet: "About the beginning of the fourth century", picture: ICON("boniface-of-tarsus.jpg") }],
    ["LEFT", { text: "Yet he was known for his hospitality, liberality and compassion." }],
    ["LIGHT", { text: "Touched by grace, Aglaë sent him east for the relics of martyrs." }],
    ["SEAL", { text: "…what if my own body should be brought to you for that of a martyr?", who: "Martyr Boniface of Tarsus", quiet: "His jest, as he left Rome", picture: ICON("boniface-of-tarsus.jpg"), ring: "Martyr Boniface of Tarsus · 19 December" }],
    ["TITLE_LEFT", { text: "All the long way east, he ate no meat and drank no wine.", ref: "He was now entirely a new man" }],
    ["FRAME", { text: "At Tarsus he was tortured, and beheaded for Christ.", who: "Martyr Boniface of Tarsus", quiet: "Under the governor Simplicius" }],
    ["TITLE", { text: "Aglaë met his body half a mile out of Rome, with tapers.", ref: "She lived in penance fifteen years more" }],
  ]],
  "ignatius-of-antioch": [{ ...S, day: "20 December", end: "His life is in the app." }, [
    ["SCENE", { text: "Taken in chains to Rome, to be thrown to wild beasts.", ref: "St Ignatius of Antioch · 20 December", picture: SITE + "/covers/authors/ignatius-of-antioch.v1.jpg", focus: 0.3 }],
    ["FRAME", { text: "He was a disciple of the Apostle John.", who: "St Ignatius of Antioch", quiet: "And the second bishop of Antioch" }],
    ["LEFT", { text: "Along the road, he wrote seven letters.", ref: "They have shaped the Church ever since" }],
    ["FACE", { text: "I am the wheat of God, and let me be ground by the teeth of the wild beasts, that I may be found the pure bread of Christ.", who: "St Ignatius of Antioch", quiet: "Letter to the Romans 4", slug: "ignatius-of-antioch" }],
    ["PLATE", { text: "By the end of the fourth century, his relics rested again in Antioch.", who: "The translation of his relics", quiet: "Menologion of Basil II, about 985", picture: SITE + "/history/media/martyrdom-of-ignatius.v1.jpg" }],
  ]],
  "juliana-of-nicomedia": [{ ...S, day: "21 December", end: "Her life is in the app." }, [
    ["SCENE", { text: "A Christian maiden who would not marry a heathen.", ref: "Virgin-martyr Juliana of Nicomedia · 21 December", picture: KIT + "juliana-print.jpg", focus: 0.2 }],
    ["LEFT", { text: "She was born of heathen parents." }],
    ["TITLE", { text: "She would not marry the prefect Eleusius." }],
    ["FRAME", { text: "After many torments, she was beheaded at Nicomedia.", who: "Virgin-martyr Juliana of Nicomedia", quiet: "Under Galerius, in the persecution of Diocletian" }],
    ["PLATE", { text: "A hundred and thirty other Christians are said to have died with her.", who: "The 20,000 martyrs of Nicomedia", quiet: "Menologion of Basil II, about 985", picture: SITE + "/history/media/great-persecution.v1.jpg" }],
    ["TITLE_LEFT", { text: "In the sixth century, her relics were taken to Puteoli, near Naples." }],
  ]],
  "anastasia-the-pharmakolytria": [{ ...S, day: "22 December", end: "Her life is in the app." }, [
    ["COVER_PLATE", { text: "They call her the Deliverer from Poisons.", who: "Great-martyr Anastasia", picture: ICON("anastasia-the-pharmakolytria.jpg") }],
    ["FRAME", { text: "Her teacher in the faith was St Chrysogonus.", who: "Great-martyr Anastasia" }],
    ["LEFT", { text: "When he was taken away a prisoner, she followed him." }],
    ["FIRE", { text: "She was seized, tortured, and burned alive.", who: "Great-martyr Anastasia", quiet: "In 304, under Diocletian" }],
    ["TITLE", { text: "Her relics were brought to Constantinople." }],
  ]],
};
