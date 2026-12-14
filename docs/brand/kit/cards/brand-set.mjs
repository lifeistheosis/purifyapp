// Purify's brand set for Instagram, YouTube and TikTok: one design of each. His yes, 2026-12-14: "yes to all four"
// (reviewed at https://claude.ai/artifact/CCCyMQtbXCysFsNwCNL9Yi); its style card is purify-ads ssm/styles/CARD-KIT.md.
//
//   node docs/brand/kit/cards/brand-set.mjs                       writes the pages to brand/, and brand/pages.json
//   node docs/brand/kit/cards/render.mjs brand/<kind>/<page> <out.png> <W>x<H>
//
// His word, 2026-12-14: "we're gonna start off first with branding. So we need branding on our highlights, branding
// for our story cards, branding for the covers on our Instagram videos. Those same covers can also be used for
// YouTube ... TikTok also", and the posts: "slideshow photos ... saint of the day ... I think posts would be better".
// The look is the saint story cards' he said yes to (saint-story.mjs, 2026-12-11): DM Sans, the app's Dark ground and
// ink, the mark, no parchment, nothing laid over a picture, and no glow (his rule of 2026-10-27: he adds the glow
// himself). The October Highlights (purify-ads, CARD-MONO) are not followed where his later rules overturned them: no
// starry horizon (2026-11-30, "I don't like the galaxy thing"), no glow, and no spaced capitals (the kit's sentence
// case).
//
// The six content groups are his (2026-12-14: "explanatory content, saints, app, development, support,
// announcement"). Each has one icon from the app's own set (components/ui/icons, each drawing copied as it is there),
// and the App's is Purify's own mark. The icon stands small with its name on the first
// card of a Story, the first slide of a post and a video's cover, so a viewer knows the kind of thing at once and
// finds more of it under the Highlight of that name, which wears the group's picture (below).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = "../../../../../../public"; // from brand/<kind>/ to the app's public/
const MARK = { src: `${PUBLIC}/purify-cross-mark.png`, w: 177, h: 311 };

// The groups, in his words, and their icons as components/ui/icons draws them (viewBox 24, its own stroke).
export const GROUPS = {
  saints: { name: "Saints", icon: "HaloedHead", sw: 1.6, svg: '<circle cx="12" cy="8.5" r="4.7" stroke-opacity="0.55"/><circle cx="12" cy="8.5" r="2.7"/><path d="M5.4 20.5 C6.6 16.4 17.4 16.4 18.6 20.5"/>' },
  explained: { name: "Explained", icon: "Codex", sw: 1.6, svg: '<rect x="5" y="3.5" width="14" height="17" rx="0.6"/><line x1="5" y1="6" x2="19" y2="6"/><line x1="12" y1="8.5" x2="12" y2="17"/><line x1="10" y1="10" x2="14" y2="10"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="10.5" y1="15" x2="13.5" y2="14"/><line x1="9" y1="20.5" x2="9" y2="22.3"/><line x1="13.2" y1="20.5" x2="13.2" y2="22.7"/>' },
  app: { name: "App", mark: true },
  development: { name: "Development", icon: "Hourglass", sw: 1.6, svg: '<path d="M6 3 H18"/><path d="M6 21 H18"/><path d="M7.5 3 C7.5 8, 10.5 10, 12 12 C10.5 14, 7.5 16, 7.5 21"/><path d="M16.5 3 C16.5 8, 13.5 10, 12 12 C13.5 14, 16.5 16, 16.5 21"/><path d="M9.8 19 C10.5 17.8, 13.5 17.8, 14.2 19"/><path d="M12 13.5 v0.01"/><path d="M12 15.5 v0.01"/>' },
  support: { name: "Support", icon: "ChatBubble", sw: 1.6, svg: '<path d="M6 4.5h12a2.5 2.5 0 0 1 2.5 2.5v6.5a2.5 2.5 0 0 1-2.5 2.5h-6.2L7.5 19.8V16H6a2.5 2.5 0 0 1-2.5-2.5V7A2.5 2.5 0 0 1 6 4.5z"/>' },
  announcement: { name: "Announcement", icon: "Bell", sw: 1.8, svg: '<path d="M6 9a6 6 0 0 1 12 0c0 4.6 1.2 6.3 2 7H4c.8-.7 2-2.4 2-7Z"/><path d="M10 19a2 2 0 0 0 4 0"/>' },
};

// The pictures: the app's own, with their rights on record.
const pic = (src, w, h, alt, crop = null) => ({ src: `${PUBLIC}${src}`, w, h, alt, crop });
const PHILEMON = pic("/saints/icons/philemon-apollonius-and-arrianus.jpg", 315, 420, "A black and white print of two young men standing side by side, each within a plain halo, the first in a light robe and dark mantle holding a small axe, the second in a dark mantle holding a small cross and a book, on a stippled grey ground");
// Saint Catherine's Monastery, Sinai, 6th century, public domain (lib/prayers/icons.ts): his head and shoulders.
const PANTOCRATOR = pic("/icons/prayer/christ-pantocrator.v2.jpg", 392, 766, "The icon of Christ Pantocrator from Sinai: his face, the halo behind it and his dark robe", { x: 0, y: 0, w: 392, h: 520 });

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const u = (n) => `calc(${Math.round(n)} * var(--u))`;
// A group's icon at a size, in the ink given; the App's is the mark, never larger than 1.25 times its own size.
export function glyph(g, px, ink = "var(--k-ink)") {
  const G = GROUPS[g];
  if (G.mark) {
    const h = Math.min(px, MARK.h * 1.25), w = (h * MARK.w) / MARK.h;
    return `<img class="glyph" src="${MARK.src}" alt="${esc(G.name)}" style="width:${u(w)};height:${u(h)}">`;
  }
  return `<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${G.sw}" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${esc(G.name)}" style="width:${u(px)};height:${u(px)};color:${ink}">${G.svg}</svg>`;
}
export const groupLine = (g) => `<p class="group">${glyph(g, 40, "var(--k-ink-2)")}<span>${esc(GROUPS[g].name)}</span></p>`;
// A picture on its plate, never larger than 1.25 times its own size (or the part of it shown), within the room given.
function plate(p, maxW, maxH) {
  const w = p.crop ? p.crop.w : p.w, h = p.crop ? p.crop.h : p.h;
  const k = Math.min(1.25, maxW / w, maxH / h);
  const img = p.crop
    ? `<img class="part" src="${p.src}" alt="${esc(p.alt)}" style="width:${u(p.w * k)};height:${u(p.h * k)};left:${u(-p.crop.x * k)};top:${u(-p.crop.y * k)}">`
    : `<img src="${p.src}" alt="${esc(p.alt)}">`;
  return `<div class="plate" style="width:${u(w * k)};height:${u(h * k)}">${img}</div>`;
}

function page({ title, W, H, body, css = "" }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap">
<style>
/* ${esc(title)} (${W} x ${H}): made by brand-set.mjs (see its head for why each choice). */
:root {
  --u: calc(100vw / ${W});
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
body { width: 100vw; height: ${u(H)}; overflow: hidden; background: var(--k-ground); color: var(--k-ink); font-family: var(--k-font); -webkit-font-smoothing: antialiased; }
.card { position: relative; width: 100%; height: 100%; overflow: hidden; text-align: center; }
img.glyph { display: block; filter: var(--k-mark-filter); }
svg.glyph { display: block; flex: none; }
.mark { position: absolute; inset-inline: 0; display: flex; justify-content: center; }
.mark img { height: ${u(50)}; width: auto; display: block; filter: var(--k-mark-filter); }
.stack { position: absolute; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.group { display: flex; align-items: center; justify-content: center; gap: ${u(14)}; margin: 0 0 ${u(36)}; font-size: ${u(30)}; font-weight: 600; color: var(--k-ink-2); }
.plate { position: relative; border-radius: ${u(28)}; overflow: hidden; border: 1px solid var(--k-line); flex: none; }
.plate img.part { position: absolute; max-width: none; object-fit: fill; }
.plate img { width: 100%; height: 100%; object-fit: cover; display: block; }
h2 { margin: ${u(72)} 0 0; max-width: ${u(880)}; font-size: ${u(66)}; line-height: 1.08; font-weight: 700; letter-spacing: -0.022em; color: var(--k-ink); text-wrap: balance; }
h1 { margin: ${u(64)} 0 0; max-width: ${u(880)}; font-size: ${u(72)}; line-height: 1.02; font-weight: 700; letter-spacing: -0.025em; color: var(--k-ink); text-wrap: balance; }
.quiet { margin: ${u(28)} 0 0; font-size: ${u(30)}; font-weight: 500; color: var(--k-ink-2); }
.site { margin: ${u(40)} 0 0; font-size: ${u(30)}; color: var(--k-ink-2); }
.site b { color: var(--k-ink); font-weight: 600; }
${css}
</style>
</head>
<body>
<div class="card">
${body}
</div>
</body>
</html>
`;
}

// ---------------------------------------------------------------- the pieces
const pages = [];
const add = (kind, name, W, H, title, body, css) => pages.push({ kind, name, W, H, title, html: page({ title, W, H, body, css }) });

// 1. Highlight covers (1080 x 1080). His word on the icon covers, 2026-12-14, seeing them full size on his phone: "find
// better icon images (do not draw)". Each group's cover is a picture of Purify's own (Silver Night, the app's pictures
// for its places, each his pick of 2026-11-27: docs/brand/art/PICKED.md), cut to a square around its subject and
// nothing in it redrawn; Instagram shows the circle inside the square. Where the app has a picture for the same thing,
// it is that one. A cover is shown about a fingertip wide, so the square is enlarged past the kit's 1.25 times: the
// masters are 1024 wide. No word inside: Instagram writes the Highlight's name under the circle.
const ART = "../../../../art/mist/picked"; // from brand/highlights/ to docs/brand/art/mist/picked
export const HIGHLIGHT_ART = {
  saints: { file: "discover-saints.jpg", w: 1024, h: 572, x: 520, y: 80, s: 420, alt: "Saints with soft halos walking in a line along a misty ridge at dusk" },
  explained: { file: "discover-theology.jpg", w: 1024, h: 572, x: 316, y: 0, s: 400, alt: "A stone dome seen from below, a stair winding up to the round window of light at its top" },
  app: { file: "discover-start.jpg", w: 1024, h: 765, x: 235, y: 40, s: 600, alt: "An arched door in a stone chapel standing open, light spilling down its steps into the mist" },
  development: { file: "plus-library.jpg", w: 1024, h: 572, x: 260, y: 10, s: 560, alt: "A long vaulted library hall, lamps hanging down its length and a monk walking towards the light" },
  support: { file: "discover-chat.jpg", w: 1024, h: 572, x: 320, y: 10, s: 560, alt: "People sitting and talking on benches under a great tree at night, a lantern hanging from its branch" },
  announcement: { file: "email-release.jpg", w: 1024, h: 506, x: 375, y: 50, s: 400, alt: "The domes and crosses of a monastery rising out of a sea of mist" },
};
for (const g of Object.keys(GROUPS)) {
  const a = HIGHLIGHT_ART[g], k = 1080 / a.s;
  add("highlights", g, 1080, 1080, `Highlight cover: ${GROUPS[g].name}`,
    `<img class="art" src="${ART}/${a.file}" alt="${esc(a.alt)}" style="width:${u(a.w * k)};height:${u(a.h * k)};left:${u(-a.x * k)};top:${u(-a.y * k)}">`,
    `.art { position: absolute; max-width: none; display: block; }`);
}

// 2. A Story's first card (1080 x 1920): the saint story look he said yes to, with the group's icon and name above
// the picture, everything between 276 and 1660, clear of a Story's own controls.
add("story", "saints-1", 1080, 1920, "Story, first card: Saints",
  `<div class="mark" style="top:${u(316)}"><img src="${MARK.src}" alt="Purify"></div>
<div class="stack" style="top:${u(400)};bottom:${u(260)};inset-inline:${u(72)}">${groupLine("saints")}${plate(PHILEMON, 900, 760)}<h2>A famous musician came to mock a Christian in chains.</h2><p class="quiet">Sts Philemon, Apollonius and Arrianus · 14 December</p></div>`);

// 3. A video's cover (1080 x 1920): the group, the video's own picture and its title, all inside the middle 1080 x
// 1350 that the profile grid and the feed show, so the same cover reads in the Reels tab, the grid and TikTok. No mark:
// the profile already says Purify, and the room goes to the picture and the title. The example is a Reel posted on
// TikTok (AD 6, "Jesus said He was God in two words"), with the Sinai icon of Christ.
add("covers", "reel-two-words", 1080, 1920, "Video cover: Jesus said He was God in two words",
  `<div class="stack" style="top:${u(285)};bottom:${u(285)};inset-inline:${u(72)}">${groupLine("explained")}${plate(PANTOCRATOR, 900, 660)}<h2 class="title">Jesus said He was God in two words</h2></div>`,
  `.title { font-size: ${u(84)}; margin-top: ${u(64)}; }`);
// The same cover for YouTube (1280 x 720): the picture at the start, the group and the title beside it, big enough
// to read at a thumbnail's size.
add("covers", "youtube-two-words", 1280, 720, "YouTube thumbnail: Jesus said He was God in two words",
  `<div class="row">${plate(PANTOCRATOR, 520, 600)}<div class="words">${groupLine("explained")}<h2 class="title">Jesus said He was God in two words</h2></div></div>`,
  `.row { position: absolute; inset: ${u(60)} ${u(72)}; display: flex; align-items: center; gap: ${u(64)}; text-align: start; }
.words { display: flex; flex-direction: column; align-items: flex-start; }
.words .group { justify-content: flex-start; margin-bottom: ${u(28)}; }
.title { margin: 0; font-size: ${u(84)}; line-height: 1.04; max-width: ${u(600)}; text-wrap: balance; }`);

// 4. A post (1080 x 1350, a carousel): the Story's beats, one a slide, at Instagram's tall post size, which X,
// Threads and Facebook show whole too. The first slide carries the mark and the group, the last the app.
add("posts", "saints-1", 1080, 1350, "Post, slide 1: Saints",
  `<div class="mark" style="top:${u(88)}"><img src="${MARK.src}" alt="Purify"></div>
<div class="stack" style="top:${u(170)};bottom:${u(80)};inset-inline:${u(72)}">${groupLine("saints")}${plate(PHILEMON, 900, 560)}<h2>A famous musician came to mock a Christian in chains.</h2><p class="quiet">Sts Philemon, Apollonius and Arrianus · 14 December</p></div>`);
add("posts", "saints-3", 1080, 1350, "Post, slide 3: Saints",
  `<div class="stack" style="top:${u(80)};bottom:${u(80)};inset-inline:${u(72)}">${plate(PHILEMON, 900, 560)}<h2>“My son, may God have mercy on thee, and not lay these reproaches to thy charge.”</h2><p class="quiet">Apollonius's only answer</p></div>`);
add("posts", "saints-8", 1080, 1350, "Post, last slide: Saints",
  `<div class="mark" style="top:${u(88)}"><img src="${MARK.src}" alt="Purify"></div>
<div class="stack" style="top:${u(170)};bottom:${u(80)};inset-inline:${u(72)}">${plate(PHILEMON, 900, 520)}<h1>Sts Philemon, Apollonius and Arrianus</h1><p class="quiet">14 December · Their story is in Purify</p><p class="site"><b>Purify: Orthodox Hub</b> · Out now on iOS and Android</p></div>`);

if (fileURLToPath(import.meta.url) === path.resolve(process.argv[1] || "")) {
  const dir = path.join(here, "brand");
  for (const p of pages) {
    fs.mkdirSync(path.join(dir, p.kind), { recursive: true });
    fs.writeFileSync(path.join(dir, p.kind, `${p.name}.html`), p.html);
  }
  fs.writeFileSync(path.join(dir, "pages.json"), `${JSON.stringify(pages.map(({ kind, name, W, H, title }) => ({ page: `brand/${kind}/${name}`, W, H, title })), null, 2)}\n`);
  console.log(`${pages.length} pages: ${path.relative(process.cwd(), dir)}`);
}
