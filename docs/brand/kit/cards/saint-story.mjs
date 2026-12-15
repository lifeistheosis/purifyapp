// A saint's story as a run of story cards (1080 x 1920 each), from a short spec of beats.
//
//   node docs/brand/kit/cards/saint-story.mjs daniel-the-stylite
//
// His word, 2026-12-11: "just tell their story simplified. Use however many cards as you need ... Ensure each card is
// like high retention. It's simple, and there's an icon of the saint to help visualize, or a photo, but preferably an
// icon. Visualize your story." Each card carries one beat: one short line, big, and a picture that shows it. The words
// are the saint's own life as the app tells it (lib/saints/saints.ts), shortened, with nothing added to it; the
// pictures are the app's own, each with its rights on record (lib/saints/iconRights.ts, docs/licensing/HISTORY_MEDIA.md).
// An icon is never shown larger than it stays sharp: most of the app's icons are about 320 pixels wide, so a plate is
// at most 1.25 times the picture's own size. The look is the story card template's (story-fall-of-constantinople.html,
// his yes of 2026-12-02): DM Sans, the app's Dark ground and ink, the mark at the top of the first and last card, no
// parchment, nothing laid over a picture, and everything between 276 and 1660 px, clear of a story's own controls.
// The pages go to stories/<slug>/NN.html; draw each with render.mjs, check each with ../check.mjs.
//
// From 2026-12-14 (his "yes to all four" on the brand set, brand-set.mjs): a story with a `group` (one of the six
// content groups) opens its first card with the group's icon and name, and is also written as a post, its slides at
// 1080 x 1350 in posts/<slug>/NN.html (draw with render.mjs posts/<slug>/NN <out.png> 1080x1350), the mark on the first
// and last slide. The stories made before then have no group, and their pages stay as they were sent.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { groupLine } from "./brand-set.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = "../../../../../../public"; // from stories/<slug>/ (and posts/<slug>/) to the app's public/

const pic = (src, w, h, alt, caption = "", crop = null) => ({ src, w, h, alt, caption, crop });
const DANIEL = pic("/saints/icons/daniel-the-stylite.jpg", 323, 420, "A monk with a long white beard in a dark hood marked with red crosses and a deep red mantle, holding a gold blessing cross and raising his left hand, standing in a pale octagonal pillar enclosure on a gold ground");
const SYMEON = pic("/saints/icons/symeon-the-stylite.jpg", 315, 420, "An elderly monk with a white beard in a black hood, hands raised palm outward in prayer, standing inside a red pillar enclosure with arched panels, on a plain gold ground");
const CITY = pic("/history/media/fall-of-constantinople-buondelmonti.v1.jpg", 801, 1200, "A hand-drawn map: the walled City with the dome of Hagia Sophia and the great columns among its houses, the land walls down its left side, and Pera across the blue water of the Golden Horn");

const SPYRIDON = pic("/saints/icons/spyridon-of-trimythous.v2.jpg", 315, 420, "An old bishop with a long grey beard in his woven shepherd's hat, red phelonion and white omophorion, blessing and holding a jewelled Gospel, seated on a gold throne with his name in red across the top");
const NICAEA = pic("/history/media/first-council-of-nicaea.v1.jpg", 941, 1200, "Icon of the First Ecumenical Council: the emperor Constantine enthroned among the bishops in their patterned vestments, the Gospel on a throne at the centre, and Arius below, bowed under an arch");
const NICAEA_HAT = { ...NICAEA, alt: "A detail of the icon of the First Ecumenical Council: a bishop in a woven shepherd's hat among the Fathers in their patterned vestments" };

const PHILEMON = pic("/saints/icons/philemon-apollonius-and-arrianus.jpg", 315, 420, "A black and white print of two young men standing side by side, each within a plain halo, the first in a light robe and dark mantle holding a small axe, the second in a dark mantle holding a small cross and a book, on a stippled grey ground");

// Week one of the posts plan (docs/plans/posts/2026-12-16.md; his "Start week one", 2026-12-15). The words are the
// app's own, shortened, with nothing added: each saint's life in lib/saints/saints.ts, and where the app holds a fuller
// public-domain account (Alban Butler, data/saints/<slug>/), that account; Scripture in the app's Brenton; the mission
// to Alaska from the app's History (data/history/alaska-mission.json). Pictures are the app's own, with their rights on
// record (lib/saints/iconRights.ts, docs/licensing/HISTORY_MEDIA.md), their captions brief.
const THEOPHANO = pic("/saints/icons/theophano-the-empress.jpg", 315, 420, "An icon of St Theophano the Empress, crowned, in imperial robes");
const DANIEL_P = pic("/saints/icons/prophet-daniel.jpg", 315, 420, "An icon of the Prophet Daniel");
const SEBASTIAN = pic("/saints/icons/sebastian-and-companions.jpg", 267, 356, "An icon of the Martyr Sebastian");
const BONIFACE = pic("/saints/icons/boniface-of-tarsus.jpg", 315, 420, "An icon of the Martyr Boniface of Tarsus");
const IGNATIUS = pic("/saints/icons/ignatius-of-antioch.v2.jpg", 315, 420, "An icon of St Ignatius of Antioch, a bishop in his omophorion");
const RELICS = pic("/history/media/martyrdom-of-ignatius.v1.jpg", 1200, 800, "Miniature from the Menologion of Basil II: St Ignatius's relics carried in a casket on the shoulders of two men, a bishop with the Gospel and others with candles following, towards the gate of a walled city");
const JULIANA = pic("/saints/icons/juliana-of-nicomedia.jpg", 273, 364, "An icon of the Virgin-martyr Juliana of Nicomedia");
const NICOMEDIA = pic("/history/media/great-persecution.v1.jpg", 1200, 675, "Byzantine miniature: a church with a tiled roof stands in a ring of flames, the faces of the martyrs gathered inside looking out from its arches");
const ANASTASIA = pic("/saints/icons/anastasia-the-pharmakolytria.jpg", 315, 420, "An icon of the Great-martyr Anastasia, Deliverer from Poisons");
const CHRYSOGONUS = pic("/saints/icons/chrysogonus.jpg", 288, 384, "An icon of the Martyr Chrysogonus");
const HERMAN = pic("/saints/icons/herman-of-alaska.jpg", 252, 420, "An icon of St Herman of Alaska");
const CHAPEL = pic("/history/media/alaska-mission.v1.jpg", 760, 1200, "Black and white photograph of a small white wooden chapel with a pointed roof and a cross, wooden steps up to its door, among tall spruce trees");

// Each beat: its pictures (one, or two side by side), the line, and a quiet line under it. The last card names the
// saint and says where his life is read (`endWords` for saints spoken of together).
export const STORIES = {
  "theophano-the-empress": {
    name: "St Theophano the Empress",
    day: "16 December",
    group: "saints",
    endWords: "Her life is in Purify",
    cards: [
      { pics: [THEOPHANO], mark: true, line: "An empress who never remembered an injury.", quiet: "St Theophano the Empress · 16 December" },
      { pics: [THEOPHANO], line: "She was the wife of the emperor Leo VI, the Wise.", quiet: "Crowned by his father, Basil the Macedonian" },
      { pics: [THEOPHANO], line: "She was charitable and devout, and free of jealousy." },
      { pics: [THEOPHANO], line: "Miracles began a few days after her death.", quiet: "She died about 894" },
      { pics: [THEOPHANO], line: "Leo built a church in her honour." },
      { pics: [THEOPHANO], mark: true, end: true },
    ],
  },
  "prophet-daniel": {
    name: "The Prophet Daniel",
    day: "17 December",
    group: "saints",
    cards: [
      { pics: [DANIEL_P], mark: true, line: "Cast into a den of lions, he was delivered.", quiet: "The Prophet Daniel · 17 December" },
      { pics: [DANIEL_P], line: "He was carried to Babylon, and taught the learning of the Chaldeans.", quiet: "With Ananias, Azarias and Misael, of the children of Juda" },
      { pics: [DANIEL_P], line: "His three companions would not worship the king's golden image." },
      { pics: [DANIEL_P], line: "They were cast into the burning fiery furnace." },
      { pics: [DANIEL_P], line: "“I see four men loose, and walking in the midst of the fire.”", quiet: "The king, at the furnace · Daniel 3:92" },
      { pics: [DANIEL_P], line: "The angel of the Lord had come down to them." },
      { pics: [DANIEL_P], line: "Daniel, a governor under Darius the Mede, was cast to the lions.", quiet: "And he was delivered" },
      { pics: [DANIEL_P], mark: true, end: true },
    ],
  },
  "sebastian-and-companions": {
    name: "Martyr Sebastian of Rome",
    day: "18 December",
    group: "saints",
    cards: [
      { pics: [SEBASTIAN], mark: true, line: "Shot with arrows and left for dead, he was found alive.", quiet: "Martyr Sebastian of Rome · 18 December" },
      { pics: [SEBASTIAN], line: "A soldier of Milan, he commanded the first cohort.", quiet: "Martyred at Rome under Diocletian" },
      { pics: [SEBASTIAN], line: "Zoë, who had lost her speech for six years, spoke when he signed her mouth with the cross." },
      { pics: [SEBASTIAN], line: "Her husband Nicostratus believed, and was martyred too." },
      { pics: [SEBASTIAN], line: "Diocletian gave him to archers to be shot to death." },
      { pics: [SEBASTIAN], line: "A pious woman, Irene, found him alive and healed him." },
      { pics: [SEBASTIAN], line: "Arrested again, he was beaten to death with clubs.", quiet: "In the Hippodrome" },
      { pics: [SEBASTIAN], line: "The matron Lucina buried him in the catacombs." },
      { pics: [SEBASTIAN], mark: true, end: true },
    ],
  },
  "boniface-of-tarsus": {
    name: "Martyr Boniface of Tarsus",
    day: "19 December",
    group: "saints",
    cards: [
      { pics: [BONIFACE], mark: true, line: "He went east to bring back a martyr's relics. He came back as one.", quiet: "Martyr Boniface of Tarsus · 19 December" },
      { pics: [BONIFACE], line: "He was steward to Aglaë, a rich lady of Rome, and they lived in sin.", quiet: "About the beginning of the fourth century" },
      { pics: [BONIFACE], line: "Yet he was known for his hospitality, liberality and compassion." },
      { pics: [BONIFACE], line: "Touched by grace, Aglaë sent him east for the relics of martyrs." },
      { pics: [BONIFACE], line: "“…what if my own body should be brought to you for that of a martyr?”", quiet: "His jest, as he left Rome" },
      { pics: [BONIFACE], line: "All the long way east, he ate no meat and drank no wine.", quiet: "He was now entirely a new man" },
      { pics: [BONIFACE], line: "At Tarsus he was tortured, and beheaded for Christ.", quiet: "Under the governor Simplicius" },
      { pics: [BONIFACE], line: "Aglaë met his body half a mile out of Rome, with tapers.", quiet: "She lived in penance fifteen years more" },
      { pics: [BONIFACE], mark: true, end: true },
    ],
  },
  "ignatius-of-antioch": {
    name: "St Ignatius of Antioch",
    day: "20 December",
    group: "saints",
    cards: [
      { pics: [IGNATIUS], mark: true, line: "Taken in chains to Rome, to be thrown to wild beasts.", quiet: "St Ignatius of Antioch · 20 December" },
      { pics: [IGNATIUS], line: "He was a disciple of the Apostle John.", quiet: "And the second bishop of Antioch" },
      { pics: [IGNATIUS], line: "Along the road, he wrote seven letters.", quiet: "They have shaped the Church ever since" },
      { pics: [IGNATIUS], line: "“I am the wheat of God, and let me be ground by the teeth of the wild beasts,”" },
      { pics: [IGNATIUS], line: "“that I may be found the pure bread of Christ.”", quiet: "St Ignatius, Letter to the Romans 4" },
      { pics: [{ ...RELICS, caption: "The translation of St Ignatius's relics · Menologion of Basil II, about 985" }], line: "By the end of the fourth century, his relics rested again in Antioch.", quiet: "St John Chrysostom preached on his feast" },
      { pics: [IGNATIUS], mark: true, end: true },
    ],
  },
  "juliana-of-nicomedia": {
    name: "Virgin-martyr Juliana of Nicomedia",
    day: "21 December",
    group: "saints",
    endWords: "Her life is in Purify",
    cards: [
      { pics: [JULIANA], mark: true, line: "A Christian maiden who would not marry a heathen.", quiet: "Virgin-martyr Juliana of Nicomedia · 21 December" },
      { pics: [JULIANA], line: "She was born of heathen parents." },
      { pics: [JULIANA], line: "She would not marry the prefect Eleusius." },
      { pics: [JULIANA], line: "After many torments, she was beheaded at Nicomedia.", quiet: "Under Galerius, in the persecution of Diocletian" },
      { pics: [{ ...NICOMEDIA, caption: "The 20,000 martyrs of Nicomedia · Menologion of Basil II, about 985" }], line: "A hundred and thirty other Christians are said to have died with her." },
      { pics: [JULIANA], line: "In the sixth century, her relics were taken to Puteoli, near Naples." },
      { pics: [JULIANA], mark: true, end: true },
    ],
  },
  "anastasia-the-pharmakolytria": {
    name: "Great-martyr Anastasia",
    day: "22 December",
    group: "saints",
    endWords: "Her life is in Purify",
    cards: [
      { pics: [ANASTASIA], mark: true, line: "They call her the Deliverer from Poisons.", quiet: "Great-martyr Anastasia · 22 December" },
      { pics: [{ ...CHRYSOGONUS, caption: "St Chrysogonus" }], line: "Her teacher in the faith was St Chrysogonus." },
      { pics: [{ ...CHRYSOGONUS, caption: "Chrysogonus" }, { ...ANASTASIA, caption: "Anastasia" }], line: "When he was taken away a prisoner, she followed him." },
      { pics: [ANASTASIA], line: "She was seized, tortured, and burned alive.", quiet: "In 304, under Diocletian" },
      { pics: [ANASTASIA], line: "Her relics were brought to Constantinople." },
      { pics: [ANASTASIA], mark: true, end: true },
    ],
  },
  // The Explained post for 16 December: the mission to Alaska, from the app's History, its two pictures the app's own.
  "alaska-mission": {
    name: "The mission to Alaska",
    day: "24 September 1794",
    group: "explained",
    endWords: "Its story is in Purify",
    cards: [
      { pics: [{ ...CHAPEL, caption: "The chapel of Sts Sergius and Herman, Spruce Island", crop: { x: 0, y: 230, w: 760, h: 760 } }], mark: true, line: "In 1794 a mission of monks landed in Alaska. One of them became St Herman.", quiet: "The mission to Alaska · 1794" },
      { pics: [{ ...CHAPEL, caption: "Spruce Island, Alaska" }], line: "In 1793 Catherine II granted a request for missionaries.", quiet: "Abbot Nazarius of Valaam chose them" },
      { pics: [{ ...CHAPEL, caption: "Spruce Island, Alaska" }], line: "They crossed Siberia to Irkutsk and Okhotsk.", quiet: "March to July 1794" },
      { pics: [{ ...CHAPEL, caption: "Spruce Island, Alaska" }], line: "On 24 September 1794, they landed on Kodiak." },
      { pics: [{ ...HERMAN, caption: "St Herman of Alaska" }], line: "Herman outlived them all, on Spruce Island." },
      { pics: [{ ...CHAPEL, caption: "Spruce Island, Alaska" }], mark: true, end: true },
    ],
  },
  // His word, 2026-12-14: "send me all the cards ... from now on, just send me the photos and I'm gonna post it ...
  // because I can add audio." Of the day's two commemorations in the app (data/calendar/daily-saints.json, 12-14), these
  // are the ones with a story to tell: the words are the app's own (lib/saints/saints.ts, and Alban Butler's account in
  // data/saints/philemon-apollonius-and-arrianus, public domain), shortened, the quotations as Butler gives them.
  "philemon-apollonius-and-arrianus": {
    name: "Sts Philemon, Apollonius and Arrianus",
    day: "14 December",
    endWords: "Their story is in Purify",
    cards: [
      { pics: [PHILEMON], mark: true, line: "A famous musician came to mock a Christian in chains.", quiet: "Sts Philemon, Apollonius and Arrianus · 14 December" },
      { pics: [PHILEMON], line: "The prisoner was Apollonius, taken at Antinoe in Egypt.", quiet: "In the persecution of Diocletian" },
      { pics: [PHILEMON], line: "“My son, may God have mercy on thee, and not lay these reproaches to thy charge.”", quiet: "Apollonius's only answer" },
      { pics: [PHILEMON], line: "Moved by his meekness, Philemon confessed himself a Christian." },
      { pics: [PHILEMON], line: "At the fire, Apollonius prayed, and a cloud of dew put it out.", quiet: "They had been condemned to be burnt alive" },
      { pics: [PHILEMON], line: "Arrianus, the judge who had tortured them, believed.", quiet: "“The God of the Christians is the great and only God”" },
      { pics: [PHILEMON], line: "The prefect had all three thrown into the sea at Alexandria.", quiet: "Their bodies were found on the shore, and laid in one tomb" },
      { pics: [PHILEMON], mark: true, end: true },
    ],
  },
  // His word, 2026-12-12, 3:30 am: "that's the saint that takes place today ... post it now". The words are the app's own
  // life of him (lib/saints/saints.ts), shortened; the council's picture is the app's own (Michael Damaskinos, 1591,
  // public domain, docs/licensing/HISTORY_MEDIA.md), its caption brief (CLAUDE.md, "Captions in advertising: brief").
  "spyridon-of-trimythous": {
    name: "St Spyridon of Trimythous",
    day: "12 December",
    cards: [
      { pics: [SPYRIDON], mark: true, line: "He was a shepherd before he was a bishop.", quiet: "St Spyridon of Trimythous · 12 December" },
      { pics: [SPYRIDON], line: "In the great persecution he lost his right eye.", quiet: "A Confessor, bishop of Trimythous in Cyprus" },
      { pics: [{ ...NICAEA_HAT, caption: "The Council of Nicaea, 325 · Michael Damaskinos, 1591 (detail)", crop: { x: 0, y: 520, w: 470, h: 560 } }], line: "At the Council of Nicaea he came in his shepherd's clothes.", quiet: "Some of the learned bishops looked down on him" },
      { pics: [{ ...NICAEA, caption: "The Council of Nicaea, 325 · Michael Damaskinos, 1591" }], line: "He took a brick into his hand and made the sign of the Cross." },
      { pics: [SPYRIDON], line: "Fire shot up, water dripped down, and clay stayed in his palm.", quiet: "Three natures, held in one substance" },
      { pics: [{ ...NICAEA_HAT, caption: "Michael Damaskinos, 1591 (detail)", crop: { x: 0, y: 560, w: 310, h: 420 } }], line: "His relics rest on Corfu, incorrupt to this day." },
      { pics: [SPYRIDON], mark: true, end: true },
    ],
  },
  "daniel-the-stylite": {
    name: "St Daniel the Stylite",
    day: "11 December",
    cards: [
      { pics: [DANIEL], mark: true, line: "He lived on top of a pillar for more than 30 years.", quiet: "St Daniel the Stylite · 11 December" },
      { pics: [{ ...SYMEON, caption: "St Symeon the Stylite" }], line: "As a young monk in Syria, he went to see Symeon." },
      { pics: [{ ...SYMEON, caption: "Symeon" }, { ...DANIEL, caption: "Daniel" }], line: "That one visit shaped the rest of his life." },
      { pics: [{ ...CITY, caption: "Constantinople, Buondelmonti's map, 1420s" }], line: "He took to a pillar of his own, near Constantinople." },
      { pics: [DANIEL], line: "Two emperors came to his pillar for counsel.", quiet: "Leo and Zeno" },
      // The City itself, closer: the walled City from the same map, so the story does not show his icon five times.
      { pics: [{ ...CITY, caption: "Constantinople, Buondelmonti's map, 1420s", crop: { x: 0, y: 420, w: 801, h: 780 } }], line: "He came down only once, when the city was in crisis." },
      { pics: [DANIEL], mark: true, end: true },
    ],
  },
};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
// A plate's size: the picture's own (or the part of it shown), at most 1.25 times it, no taller than the room the
// card has for it.
function size(p, n, post = false, end = false) {
  const w = p.crop ? p.crop.w : p.w, h = p.crop ? p.crop.h : p.h;
  // A post's last slide keeps its picture a little lower, for the name and the app under it (brand-set.mjs).
  const most = post ? (n === 1 ? (h > w ? (end ? 520 : 560) : 420) : 360) : n === 1 ? (h > w ? 840 : 560) : 420;
  const k = Math.min(1.25, most / h, (n === 1 ? 900 : 440) / w);
  return { w: Math.round(w * k), h: Math.round(h * k), k };
}

// A card of a Story (1080 x 1920), or a slide of a post (1080 x 1350).
export function page(story, card, i, total, post = false) {
  const H = post ? 1350 : 1920;
  const pics = card.pics.map((p) => {
    const s = size(p, card.pics.length, post, !!card.end);
    // A part of a picture: the whole picture at the plate's scale, moved so that part fills the plate.
    const img = p.crop
      ? `<img class="part" src="${PUBLIC}${p.src}" alt="${esc(p.alt)}" style="width:calc(${Math.round(p.w * s.k)} * var(--u));height:calc(${Math.round(p.h * s.k)} * var(--u));left:calc(${-Math.round(p.crop.x * s.k)} * var(--u));top:calc(${-Math.round(p.crop.y * s.k)} * var(--u))">`
      : `<img src="${PUBLIC}${p.src}" alt="${esc(p.alt)}">`;
    return `<figure><div class="plate" style="width:calc(${s.w} * var(--u));height:calc(${s.h} * var(--u))">${img}</div>${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ""}</figure>`;
  }).join("");
  const words = card.end
    ? `<h1>${esc(story.name)}</h1><p class="quiet">${esc(story.day)} · ${esc(story.endWords || "His life is in Purify")}</p><p class="site"><b>Purify: Orthodox Hub</b> · Out now on iOS and Android</p>`
    : `<h2>${esc(card.line)}</h2>${card.quiet ? `<p class="quiet">${esc(card.quiet)}</p>` : ""}`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(story.name)}, ${post ? "slide" : "card"} ${i + 1} of ${total}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap">
<style>
/* ${esc(story.name)}, card ${i + 1} of ${total}: made by saint-story.mjs (see its head for why each choice). */
:root {
  --u: calc(100vw / 1080);
  --k-ground: #101013;
  --k-ink-base: #ffffff;
  --k-ink-2-share: 75%;
  --k-ink-3-share: 55%;
  --k-line-share: 10%;
  --k-mark-filter: none;
  --k-ink: var(--k-ink-base);
  --k-ink-2: color-mix(in srgb, var(--k-ink-base) var(--k-ink-2-share), transparent);
  --k-ink-3: color-mix(in srgb, var(--k-ink-base) var(--k-ink-3-share), transparent);
  --k-line: color-mix(in srgb, var(--k-ink-base) var(--k-line-share), transparent);
  --k-font: "DM Sans", system-ui, -apple-system, "Segoe UI", sans-serif;
}
:root[data-theme="light"], :root[data-reading-mode="parchment"] {
  --k-ground: #ffffff;
  --k-ink-base: #49424e;
  --k-ink-2-share: 90%;
  --k-ink-3-share: 80%;
  --k-line-share: 16%;
  --k-mark-filter: invert(1) brightness(0.35);
}
html, body { margin: 0; padding: 0; }
body { width: 100vw; height: calc(${H} * var(--u)); overflow: hidden; background: var(--k-ground); color: var(--k-ink); font-family: var(--k-font); -webkit-font-smoothing: antialiased; }
.card { position: relative; width: 100%; height: 100%; overflow: hidden; text-align: center; }
.mark { position: absolute; top: calc(${post ? 88 : 316} * var(--u)); inset-inline: 0; display: flex; justify-content: center; }
.mark img { height: calc(50 * var(--u)); width: auto; display: block; filter: var(--k-mark-filter); }
/* The beat, centred in the room the story's controls leave: 276 to 1660, below the mark when there is one. */
.stack { position: absolute; top: calc(${post ? (card.mark ? 170 : 80) : card.mark ? 400 : 276} * var(--u)); bottom: calc(${post ? 80 : 260} * var(--u)); inset-inline: calc(72 * var(--u)); display: flex; flex-direction: column; align-items: center; justify-content: center; }
.pics { display: flex; gap: calc(40 * var(--u)); align-items: flex-end; justify-content: center; }
figure { margin: 0; display: flex; flex-direction: column; align-items: center; }
.plate { position: relative; border-radius: calc(28 * var(--u)); overflow: hidden; border: 1px solid var(--k-line); }
.plate img.part { position: absolute; max-width: none; object-fit: fill; }
.plate img { width: 100%; height: 100%; object-fit: cover; display: block; }
figcaption { margin-top: calc(20 * var(--u)); font-size: calc(24 * var(--u)); color: var(--k-ink-3); }
h2 { margin: calc(72 * var(--u)) 0 0; max-width: calc(880 * var(--u)); font-size: calc(66 * var(--u)); line-height: 1.08; font-weight: 700; letter-spacing: -0.022em; color: var(--k-ink); text-wrap: balance; }
h1 { margin: calc(64 * var(--u)) 0 0; max-width: calc(880 * var(--u)); font-size: calc(72 * var(--u)); line-height: 1.02; font-weight: 700; letter-spacing: -0.025em; color: var(--k-ink); text-wrap: balance; }
.quiet { margin: calc(28 * var(--u)) 0 0; font-size: calc(30 * var(--u)); font-weight: 500; color: var(--k-ink-2); }
/* The group's icon and name, on the first card (brand-set.mjs, his yes of 2026-12-14). */
.group { display: flex; align-items: center; justify-content: center; gap: calc(14 * var(--u)); margin: 0 0 calc(36 * var(--u)); font-size: calc(30 * var(--u)); font-weight: 600; color: var(--k-ink-2); }
img.glyph { display: block; filter: var(--k-mark-filter); }
svg.glyph { display: block; flex: none; }
.site { margin: calc(40 * var(--u)) 0 0; font-size: calc(30 * var(--u)); color: var(--k-ink-2); }
.site b { color: var(--k-ink); font-weight: 600; }
</style>
</head>
<body>
<div class="card">
  ${card.mark ? `<div class="mark"><img src="${PUBLIC}/purify-cross-mark.png" alt="Purify"></div>` : ""}
  <div class="stack">${story.group && i === 0 ? groupLine(story.group) : ""}<div class="pics">${pics}</div>${words}</div>
</div>
</body>
</html>
`;
}

const slug = process.argv[2];
if (fileURLToPath(import.meta.url) === path.resolve(process.argv[1] || "")) {
  const story = STORIES[slug];
  if (!story) { console.error(`usage: node saint-story.mjs <${Object.keys(STORIES).join(" | ")}>`); process.exit(2); }
  for (const [kind, post] of story.group ? [["stories", false], ["posts", true]] : [["stories", false]]) {
    const dir = path.join(here, kind, slug);
    fs.mkdirSync(dir, { recursive: true });
    story.cards.forEach((c, i) => fs.writeFileSync(path.join(dir, `${String(i + 1).padStart(2, "0")}.html`), page(story, c, i, story.cards.length, post)));
    console.log(`${story.cards.length} ${post ? "slides" : "cards"}: ${path.relative(process.cwd(), dir)}`);
  }
}
