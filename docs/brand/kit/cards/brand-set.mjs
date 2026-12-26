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
// announcement"). Each has one icon, drawn by no one here: Development, Support and Announcement from the app's own set
// (components/ui/icons, each drawing copied as it is there), Saints and Explained premade symbols from Phosphor and
// Lucide (2026-12-15, below), and the App's Purify's own mark. The icon fills its Highlight cover, and stands small with
// its name on the first card of a Story, the first slide of a post and a video's cover, so a viewer knows the kind of
// thing at once and finds more of it under the Highlight with the same icon.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = "../../../../../../public"; // from brand/<kind>/ to the app's public/
const MARK = { src: `${PUBLIC}/purify-cross-mark.png`, w: 177, h: 311 };

// The groups, in his words, and their icons as components/ui/icons draws them (viewBox 24, its own stroke).
export const GROUPS = {
  // Saints and Explained are premade symbols from two open icon libraries, as their makers drew them, in our ink (his
  // word, 2026-12-15, on the app's HaloedHead and Codex, which he saw as a face and a board: "find premade symbols for
  // the other two and match it with our colors"). Their notices are in licenses/.
  // Phosphor Icons, crown-cross, regular (MIT, Copyright (c) 2023 Phosphor Icons): the saints' crown, with the cross.
  saints: { name: "Saints", icon: "Phosphor crown-cross", vb: "0 0 256 256", fill: true, svg: '<path d="M180,56c-17.74,0-33.21,6.48-44,17.16V40h16a8,8,0,0,0,0-16H136V8a8,8,0,0,0-16,0V24H104a8,8,0,0,0,0,16h16V73.16C109.21,62.48,93.74,56,76,56a60.07,60.07,0,0,0-60,60c0,29.86,14.54,48.85,26.73,59.52A90.48,90.48,0,0,0,64,189.34V208a16,16,0,0,0,16,16h96a16,16,0,0,0,16-16V189.34a90.48,90.48,0,0,0,21.27-13.82C225.46,164.85,240,145.86,240,116A60.07,60.07,0,0,0,180,56Zm1.47,120.41A8,8,0,0,0,176,184v24H80V184a8,8,0,0,0-5.47-7.59C74.1,176.27,32,161.7,32,116A44.05,44.05,0,0,1,76,72c25.5,0,44,16.82,44,40v64a8,8,0,0,0,16,0V112c0-23.18,18.5-40,44-40a44.05,44.05,0,0,1,44,44C224,161.4,183.18,175.83,181.47,176.41Z"/>' },
  // Lucide, book-open-text (ISC, Copyright (c) 2026 Lucide Icons and Contributors): an open book, at our line's weight.
  explained: { name: "Explained", icon: "Lucide book-open-text", sw: 1.7, svg: '<path d="M12 5v16"/><path d="M16 13h2"/><path d="M16 9h2"/><path d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z"/><path d="M6 13h2"/><path d="M6 9h2"/>' },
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
  // A filled drawing (Phosphor's, its line already shaped) takes our ink as its fill; a stroked one as its line.
  const paint = G.fill ? 'fill="currentColor"' : `fill="none" stroke="currentColor" stroke-width="${G.sw}" stroke-linecap="round" stroke-linejoin="round"`;
  return `<svg class="glyph" viewBox="${G.vb || "0 0 24 24"}" ${paint} role="img" aria-label="${esc(G.name)}" style="width:${u(px)};height:${u(px)};color:${ink}">${G.svg}</svg>`;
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

// 1. Highlight covers (1080 x 1920): the group's icon alone, at the middle of the circle Instagram shows. No word:
// Instagram writes the Highlight's name under the circle, and a word inside a circle that small cannot be read. His word,
// 2026-12-15, on the six: "stick with these covers" (App, Development, Support, Announcement), with Saints and Explained
// the premade symbols above. The Silver Night picture covers tried on 2026-12-14 are in the Vault (commit a5f7c7814).
for (const g of Object.keys(GROUPS)) {
  add("highlights", g, 1080, 1920, `Highlight cover: ${GROUPS[g].name}`,
    `<div class="stack" style="inset:0">${glyph(g, 400)}</div>`);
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
