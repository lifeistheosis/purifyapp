// Week one, 16 to 22 December 2026 (docs/plans/posts/2026-12-16.md): each post's slides, each with its art and its
// design. The words are the story cards' own (docs/brand/kit/cards/saint-story.mjs), unchanged; two of St Sebastian's
// lines share a slide, and St Ignatius's words are one slide. Art on every slide: his word, 2026-12-15, "make every
// photo has a image/art". A picture not of the saint carries what it is in its slide's quiet line.
//
//   node docs/brand/kit/editor/draw.mjs docs/brand/kit/editor/weeks/2026-12-16.mjs <out dir> [slug,slug]
import { KIT, SITE } from "../designs.mjs";

const ICON = (f) => `/saints/icons/${f}`;
const S = { head: "Saint of the day" };

export const WEEK = {
  "theophano-the-empress": [{ ...S, day: "16 December", end: "Her life is in the app.", endPicture: ICON("theophano-the-empress.jpg") }, [
    ["SCENE", { text: "An empress who never remembered an injury.", ref: "St Theophano the Empress · 16 December", picture: KIT + "theophano-menologion.jpg", focus: 0.45, story: { design: "COVER_PLATE", who: "St Theophano the Empress", point: [0.5, 0.45] } }],
    ["PLATE", { text: "She was the wife of the emperor Leo VI, the Wise.", who: "St Theophano the Empress", quiet: "Crowned by his father, Basil the Macedonian", picture: ICON("theophano-the-empress.jpg") }],
    ["SCENE_LEFT", { text: "She was charitable and devout, and free of jealousy.", picture: KIT + "theophano-mid.jpg", focus: 0.4 }],
    ["PLATE_CAPS", { text: "Miracles began a few days after her death.", who: "St Theophano the Empress", quiet: "She died about 894", picture: KIT + "theophano-palace.jpg", point: [0.4, 0.5] }],
    ["SCENE", { text: "Leo built a church in her honour.", ref: "An emperor offers his church · Hagia Sophia, mosaic of about 1000", picture: SITE + "/history/media/foundation-of-constantinople.v1.jpg", focus: 0.4, story: { design: "PLATE", who: "St Theophano the Empress", quiet: "An emperor offers his church · Hagia Sophia, mosaic of about 1000", point: [0.5, 0.45] } }],
  ]],
  "alaska-mission": [{ head: "Explained", day: "24 September 1794", end: "Its story is in the app.", endPicture: ICON("herman-of-alaska.jpg") }, [
    ["SCENE", { text: "In 1794 a mission of monks landed in Alaska. One of them became St Herman.", ref: "The chapel of Sts Sergius and Herman, Spruce Island", picture: SITE + "/history/media/alaska-mission.v1.jpg", focus: 0.5 }],
    ["PLATE", { text: "In 1793 Catherine II granted a request for missionaries.", who: "The mission to Alaska", quiet: "Abbot Nazarius of Valaam chose them", picture: KIT + "alaska-roof.jpg", point: [0.5, 0.35] }],
    ["SCENE_LEFT", { text: "They crossed Siberia to Irkutsk and Okhotsk.", ref: "March to July 1794", picture: KIT + "alaska-steps.jpg", focus: 0.5 }],
    ["PLATE_CAPS", { text: "On 24 September 1794, they landed on Kodiak.", who: "The mission to Alaska", picture: ICON("herman-of-alaska.jpg") }],
    ["FACE", { text: "Herman outlived them all, on Spruce Island.", who: "St Herman of Alaska", quiet: "The chapel on Spruce Island", picture: SITE + "/history/media/alaska-mission.v1.jpg", point: [0.5, 0.35] }],
  ]],
  "prophet-daniel": [{ ...S, day: "17 December", end: "His life is in the app.", endPicture: ICON("prophet-daniel.jpg") }, [
    ["SCENE", { text: "Cast into a den of lions, he was delivered.", ref: "The Prophet Daniel · 17 December", picture: SITE + "/covers/daniel.v1.jpg", focus: 0.4 }],
    ["PLATE", { text: "He was carried to Babylon, and taught the learning of the Chaldeans.", who: "The Prophet Daniel", quiet: "With Ananias, Azarias and Misael, of the children of Juda", picture: ICON("prophet-daniel.jpg") }],
    ["FACE", { text: "His three companions would not worship the king's golden image.", who: "The Prophet Daniel", picture: SITE + "/covers/daniel.v1.jpg", point: [0.35, 0.25] }],
    ["PLATE_FIRE", { text: "They were cast into the burning fiery furnace.", who: "Ananias, Azarias and Misael", quiet: "The Three Holy Youths · icon, 16th century", picture: SITE + "/covers/feelings/fear.v1.jpg", point: [0.5, 0.4] }],
    ["PLATE", { text: "“I see four men loose, and walking in the midst of the fire.”", who: "The king, at the furnace", quiet: "Daniel 3:92", picture: KIT + "youths-angel.jpg", point: [0.5, 0.4] }],
    ["PLATE_CAPS", { text: "The angel of the Lord had come down to them.", who: "The Three Holy Youths", quiet: "Icon, 16th century", picture: KIT + "youths-angel-top.jpg", point: [0.5, 0.4] }],
    ["SCENE_LEFT", { text: "Daniel, a governor under Darius the Mede, was cast to the lions.", ref: "And he was delivered", picture: KIT + "daniel-lower.jpg", focus: 0.4, story: { picture: SITE + "/covers/daniel.v1.jpg", focus: 0.4 } }],
  ]],
  "sebastian-and-companions": [{ ...S, day: "18 December", end: "His life is in the app.", endPicture: ICON("sebastian-and-companions.jpg") }, [
    ["SCENE", { text: "Shot with arrows and left for dead, he was found alive.", ref: "Martyr Sebastian of Rome · 18 December", picture: KIT + "sebastian-print.jpg", focus: 0.2 }],
    ["PLATE", { text: "A soldier of Milan, he commanded the first cohort.", who: "Martyr Sebastian of Rome", quiet: "Martyred at Rome under Diocletian", picture: ICON("sebastian-and-companions.jpg") }],
    ["FACE", { text: "Zoë, who had lost her speech for six years, spoke when he signed her mouth with the cross.", who: "Martyr Sebastian of Rome", quiet: "Her husband Nicostratus believed, and was martyred too", picture: KIT + "sebastian-whole.jpg", point: [0.5, 0.12] }],
    ["PLATE_CAPS", { text: "Diocletian gave him to archers to be shot to death.", who: "Martyr Sebastian of Rome", picture: KIT + "sebastian-face.jpg", point: [0.5, 0.4] }],
    ["BLEED", { text: "A pious woman, Irene, found him alive and healed him.", picture: KIT + "sebastian-whole.jpg", focus: 0.15 }],
    ["PLATE", { text: "Arrested again, he was beaten to death with clubs.", who: "Martyr Sebastian of Rome", quiet: "In the Hippodrome", picture: KIT + "sebastian-hands.jpg", point: [0.5, 0.4] }],
    ["SCENE_LEFT", { text: "The matron Lucina buried him in the catacombs.", picture: KIT + "sebastian-print.jpg", focus: 0.2 }],
  ]],
  "boniface-of-tarsus": [{ ...S, day: "19 December", end: "His life is in the app.", endPicture: ICON("boniface-of-tarsus.jpg") }, [
    ["SCENE", { text: "He went east to bring back a martyr's relics. He came back as one.", ref: "Martyr Boniface of Tarsus · 19 December", picture: KIT + "boniface-korin.jpg", focus: 0.25 }],
    ["PLATE", { text: "He was steward to Aglaë, a rich lady of Rome, and they lived in sin.", who: "Martyr Boniface of Tarsus", quiet: "About the beginning of the fourth century", picture: ICON("boniface-of-tarsus.jpg") }],
    ["SCENE_LEFT", { text: "Yet he was known for his hospitality, liberality and compassion.", picture: KIT + "boniface-lower.jpg", focus: 0.4, story: { picture: KIT + "boniface-korin.jpg", focus: 0.25 } }],
    ["PLATE_CAPS", { text: "Touched by grace, Aglaë sent him east for the relics of martyrs.", who: "Martyr Boniface of Tarsus", picture: KIT + "boniface-cross.jpg", point: [0.5, 0.4] }],
    ["SEAL", { text: "…what if my own body should be brought to you for that of a martyr?", who: "Martyr Boniface of Tarsus", cite: "His jest, as he left Rome", picture: KIT + "boniface-face.jpg", point: [0.5, 0.42], ring: "Martyr Boniface of Tarsus · 19 December" }],
    ["FACE", { text: "All the long way east, he ate no meat and drank no wine.", who: "Martyr Boniface of Tarsus", quiet: "He was now entirely a new man", picture: KIT + "boniface-korin.jpg", point: [0.5, 0.28] }],
    ["PLATE", { text: "At Tarsus he was tortured, and beheaded for Christ.", who: "Martyr Boniface of Tarsus", quiet: "Under the governor Simplicius", picture: KIT + "boniface-hand.jpg", point: [0.5, 0.5] }],
    ["SCENE_LEFT", { text: "Aglaë met his body half a mile out of Rome, with tapers.", ref: "She lived in penance fifteen years more", picture: KIT + "boniface-korin.jpg", focus: 0.3 }],
  ]],
  "ignatius-of-antioch": [{ ...S, day: "20 December", end: "His life is in the app.", endPicture: ICON("ignatius-of-antioch.v2.jpg") }, [
    ["COVER_PLATE", { text: "Taken in chains to Rome, to be thrown to wild beasts.", who: "St Ignatius of Antioch", picture: SITE + "/covers/authors/ignatius-of-antioch.v1.jpg", point: [0.5, 0.35] }],
    ["SCENE_LEFT", { text: "He was a disciple of the Apostle John.", ref: "St John the Apostle", picture: SITE + "/covers/saints/apostle-john.v1.jpg", focus: 0.3 }],
    ["PLATE", { text: "Along the road, he wrote seven letters.", who: "St Polycarp of Smyrna", quiet: "One of them was to him", picture: SITE + "/covers/authors/polycarp-of-smyrna.v1.jpg", point: [0.5, 0.35] }],
    ["FACE", { text: "I am the wheat of God, and let me be ground by the teeth of the wild beasts, that I may be found the pure bread of Christ.", who: "St Ignatius of Antioch", cite: "Letter to the Romans 4", slug: "ignatius-of-antioch" }],
    ["PLATE", { text: "By the end of the fourth century, his relics rested again in Antioch.", who: "The translation of his relics", quiet: "Menologion of Basil II, about 985", picture: SITE + "/history/media/martyrdom-of-ignatius.v1.jpg", point: [0.5, 0.5] }],
  ]],
  "juliana-of-nicomedia": [{ ...S, day: "21 December", end: "Her life is in the app.", endPicture: ICON("juliana-of-nicomedia.jpg") }, [
    ["SCENE", { text: "A Christian maiden who would not marry a heathen.", ref: "Virgin-martyr Juliana of Nicomedia · 21 December", picture: KIT + "juliana-print.jpg", focus: 0.2 }],
    ["PLATE", { text: "She was born of heathen parents.", who: "Virgin-martyr Juliana of Nicomedia", picture: ICON("juliana-of-nicomedia.jpg") }],
    ["BLEED", { text: "She would not marry the prefect Eleusius.", picture: KIT + "juliana-whole.jpg", focus: 0.15 }],
    ["PLATE_CAPS", { text: "After many torments, she was beheaded at Nicomedia.", who: "Virgin-martyr Juliana of Nicomedia", quiet: "Under Galerius, in the persecution of Diocletian", picture: KIT + "juliana-face.jpg", point: [0.5, 0.4] }],
    ["SCENE_LEFT", { text: "A hundred and thirty other Christians are said to have died with her.", ref: "The 20,000 martyrs of Nicomedia · Menologion of Basil II, about 985", picture: SITE + "/history/media/great-persecution.v1.jpg", focus: 0.5, story: { design: "PLATE", who: "The 20,000 martyrs of Nicomedia", quiet: "Menologion of Basil II, about 985", point: [0.5, 0.5] } }],
    ["FACE", { text: "In the sixth century, her relics were taken to Puteoli, near Naples.", who: "Virgin-martyr Juliana of Nicomedia", picture: KIT + "juliana-whole.jpg", point: [0.5, 0.12] }],
  ]],
  "anastasia-the-pharmakolytria": [{ ...S, day: "22 December", end: "Her life is in the app.", endPicture: ICON("anastasia-the-pharmakolytria.jpg") }, [
    ["COVER_PLATE", { text: "They call her the Deliverer from Poisons.", who: "Great-martyr Anastasia", picture: ICON("anastasia-the-pharmakolytria.jpg") }],
    ["SCENE_LEFT", { text: "Her teacher in the faith was St Chrysogonus.", picture: KIT + "chrysogonus-print.jpg", focus: 0.2 }],
    ["PLATE", { text: "When he was taken away a prisoner, she followed him.", who: "St Chrysogonus", quiet: "Her teacher, taken prisoner", picture: ICON("chrysogonus.jpg") }],
    ["PLATE_FIRE", { text: "She was seized, tortured, and burned alive.", who: "Great-martyr Anastasia", quiet: "In 304, under Diocletian", picture: ICON("anastasia-the-pharmakolytria.jpg") }],
    ["SCENE", { text: "Her relics were brought to Constantinople.", ref: "Constantinople · Buondelmonti's map, 1420s", picture: SITE + "/history/media/fall-of-constantinople-buondelmonti.v1.jpg", focus: 0.4 }],
  ]],
};
