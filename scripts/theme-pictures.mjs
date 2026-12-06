// The pictures of the looks (1.9): public/themes/.
//
// A look is one calm page and one sign (docs/1.9-build/notes/themes-fable.md,
// "The third set"). Its sign is a picture, and every one of them is made
// here, so it can be made again:
//
//   node scripts/theme-pictures.mjs            the drawings, as SVG
//   node scripts/theme-pictures.mjs --painted  those, and the eight painted by
//                                              the app's own quote-picture code
//   node scripts/theme-pictures.mjs --engraved the two made from a plate of a
//                                              book (the Holy Mountain, Forest)
//   node scripts/theme-pictures.mjs --kept     the pictures of the looks the
//                                              app no longer has (Galilee's
//                                              and Patmos's drawings, and
//                                              Fire's room), each into the
//                                              folder it is kept in
//   node scripts/theme-pictures.mjs --christmas 2026 Christmas's garland: Redouté's
//                                              holly and Forest's fir (2.0)
//
// The drawings need nothing but Node. Each is a few kilobytes: 390 wide, the
// width of a phone, laid at the foot of the screen at the page's width. No
// photograph, no grain, nothing that moves.
//
// The painted ones (Dawn, Blush and the three plants) need the native
// export in out/ (npm run build:android), because they are painted by
// lib/share/drawVerseCard.ts and lib/share/verseCard.ts themselves, turned
// to plain JavaScript and run in a page of the export on a canvas the shape
// of a phone. The plates are the public-domain ones of public/share/flowers
// (docs/licensing/SHARE_FLOWERS.md); what is made from them is recorded in
// docs/licensing/THEME_PICTURES.md. What this file adds is only where on a
// phone each picture stands.
//
// The Holy Mountain's and Forest's pictures are neither drawn nor painted:
// each is made from a plate of an old book (docs/licensing/plates/, recorded
// in THEME_PICTURES.md) by engraved() and plated() below, which need only
// sharp. The first pictures of the four land looks that stayed (a peak over
// still water, a line of firs, three dunes, rings on the water) came out on
// 2026-11-13 at the owner's word ("all the colors are nice it's just the
// designs at the bottom that dont look good"); their drawings are still here
// as EARLIER_DRAWINGS and --kept writes them to docs/1.9-build/kept/.
//
// Fire was the ninth painted one. The owner took the look out of the app on
// 2026-11-10 ("remove fire") and nothing made is deleted, so its painter is
// still here and --kept runs it: the picture goes to
// docs/1.9-build/kept/fire-look/, never to public/themes, which the apps
// carry (lib/reader/__tests__/themePictures.test.ts holds that folder to the
// looks the app has).
//
// Galilee and Patmos were two of the drawings. The owner took the two looks
// of the sea out of the app on 2026-11-13 ("remove the sea theme from the
// app", "Both"), so they are KEPT_DRAWINGS now, not DRAWINGS: the plain run
// no longer writes them, and --kept writes each to its own folder,
// docs/1.9-build/kept/galilee-look/ and docs/1.9-build/kept/patmos-look/
// (lib/reader/__tests__/retiredThemes.test.ts holds each file there to what
// its painter draws). Desert followed the same day (his "all recs"): its
// dunes are a KEPT_DRAWING too, written to docs/1.9-build/kept/desert-look/.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public", "themes");
/** Where a look the app no longer has keeps its picture, by the look's id. */
const KEPT = {
  fire: path.join(ROOT, "docs", "1.9-build", "kept", "fire-look"),
  galilee: path.join(ROOT, "docs", "1.9-build", "kept", "galilee-look"),
  patmos: path.join(ROOT, "docs", "1.9-build", "kept", "patmos-look"),
  desert: path.join(ROOT, "docs", "1.9-build", "kept", "desert-look"),
};
/** Where the first foot pictures of the land looks that stayed are kept: the looks are still in the app, so they are not among KEPT. */
const KEPT_ATHOS = path.join(ROOT, "docs", "1.9-build", "kept", "athos-look");
const KEPT_LAND = path.join(ROOT, "docs", "1.9-build", "kept", "land-looks");

// ── The drawings ────────────────────────────────────────────────────────

const rng = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const n1 = (v) => Math.round(v * 10) / 10;
const svg = (w, h, body, defs = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs ? `<defs>${defs}</defs>` : ""}${body}</svg>`;
const vgrad = (id, stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</linearGradient>`;

/** The Holy Mountain's first picture (kept, not shipped): Athos's peak over the sea at dusk, the water still. */
function athosPeak() {
  const H = 300;
  const defs =
    vgrad("sky", [[0, "#93a8de", 0], [0.55, "#93a8de", 0.05], [1, "#a9b6e2", 0.26]]) +
    vgrad("sea", [[0, "#1d2946"], [0.5, "#111a2e"], [1, "#0e1420"]]) +
    vgrad("mist", [[0, "#c9d6f5", 0], [0.7, "#c9d6f5", 0.13], [1, "#c9d6f5", 0.04]]);
  const body =
    `<rect width="390" height="189" fill="url(#sky)"/>` +
    // The long shoulder of the peninsula, then the peak.
    `<path d="M-10,189 L-10,173.7 C30,167.2 70,165.9 112,169.8 C150,173.7 178,169.8 205,154.2 C232,137.3 248,102.2 262,84 C268,77.5 273,78.8 278,86.6 C292,110 306,138.6 330,156.8 C352,172.4 376,177.6 400,180.2 L400,189 Z" fill="#2c3a5e"/>` +
    `<path d="M262,84 C268,77.5 273,78.8 278,86.6 C286,102.2 292,117.8 302,133.4 C290,123 280,112.6 270,107.4 C262,112.6 250,128.2 238,138.6 C248,120.4 254,99.6 262,84 Z" fill="#3a4a74" opacity="0.3"/>` +
    `<rect y="150" width="390" height="39" fill="url(#mist)"/>` +
    `<rect y="188" width="390" height="112" fill="url(#sea)"/>` +
    `<path d="M0,188.5 H390" stroke="#b9c8f0" stroke-opacity="0.3" stroke-width="1"/>`;
  return { svg: svg(390, H, body, defs), height: H };
}

function fir(x, base, h, w, r) {
  const n = Math.max(4, Math.round(h / 13));
  const left = [];
  const right = [];
  for (let i = 1; i <= n; i++) {
    const y = base - h + (h * i) / n;
    const hw = w * Math.pow(i / n, 0.9) * (0.88 + r() * 0.24);
    left.push([x - hw, y], [x - hw * 0.46, y - 1.2]);
    right.push([x + hw, y], [x + hw * 0.46, y - 1.2]);
  }
  let d = `M${n1(x)},${n1(base - h)}`;
  for (let i = 0; i < left.length - 1; i++) d += `L${n1(left[i][0])},${n1(left[i][1])}`;
  d += `L${n1(x - w * 0.12)},${n1(base)}L${n1(x - w * 0.12)},${n1(base + 40)}L${n1(x + w * 0.12)},${n1(base + 40)}L${n1(x + w * 0.12)},${n1(base)}`;
  for (let i = right.length - 2; i >= 0; i--) d += `L${n1(right[i][0])},${n1(right[i][1])}`;
  return d + "Z";
}

/** Forest's first picture (kept, not shipped). The forest of the north: two lines of firs, mist between them, the last light behind. */
function forest() {
  const H = 300;
  const r = rng(41);
  const defs =
    vgrad("sky", [[0, "#8fd0b0", 0], [0.5, "#8fd0b0", 0.04], [1, "#a6dcc0", 0.2]]) +
    vgrad("mist", [[0, "#cfeadd", 0], [0.6, "#cfeadd", 0.1], [1, "#cfeadd", 0]]) +
    vgrad("floor", [[0, "#0a1510"], [1, "#070f0b"]]);
  let far = "";
  for (let x = -6; x < 400; x += 15 + r() * 13) far += fir(x, 176 + r() * 6, 34 + r() * 46, 8 + r() * 5, r);
  let near = "";
  for (let x = -14; x < 410; x += 30 + r() * 30) near += fir(x, 232 + r() * 8, 78 + r() * 74, 15 + r() * 8, r);
  const body =
    `<rect width="390" height="182" fill="url(#sky)"/>` +
    `<path d="${far}" fill="#1b3528"/>` +
    `<rect y="176" width="390" height="124" fill="#1b3528"/>` +
    `<rect y="140" width="390" height="70" fill="url(#mist)"/>` +
    `<path d="${near}" fill="#08120d"/>` +
    `<rect y="236" width="390" height="64" fill="url(#floor)"/>`;
  return { svg: svg(390, H, body, defs), height: H };
}

/** Desert's picture (kept, not shipped: the look came out of the app on 2026-11-13, his "all recs"; KEPT_DRAWINGS). The desert: three dunes, one behind another, each a step deeper, in the last light. */
function desert() {
  const H = 270;
  const defs =
    vgrad("sky", [[0, "#d9977a", 0], [1, "#d9977a", 0.18]]) +
    vgrad("d1", [[0, "#ecd6c9"], [1, "#e6cab9"]]) +
    vgrad("d2", [[0, "#e3c4b1"], [1, "#dab49e"]]) +
    vgrad("d3", [[0, "#d7ad96"], [1, "#cb9a80"]]);
  const body =
    `<rect width="390" height="120" fill="url(#sky)"/>` +
    `<path d="M-10,118 C40,96 96,74 150,70 C196,68 226,86 262,100 C304,116 352,118 400,102 L400,270 L-10,270 Z" fill="url(#d1)"/>` +
    `<path d="M-10,164 C30,160 70,142 112,126 C140,116 160,116 184,126 C240,150 318,170 400,162 L400,270 L-10,270 Z" fill="url(#d2)"/>` +
    `<path d="M-10,214 C60,210 150,194 230,172 C268,162 296,158 322,162 C352,167 378,178 400,190 L400,270 L-10,270 Z" fill="url(#d3)"/>`;
  return { svg: svg(390, H, body, defs), height: H };
}

/** Jordan's first picture (kept, not shipped; the look has none now). The Jordan: the water, and the rings that go out over it from one place. */
function jordan() {
  const H = 280;
  const defs = vgrad("water", [[0, "#9fc9c7", 0], [0.5, "#9fc9c7", 0.2], [1, "#8fbfbe", 0.42]]);
  const rings = [
    [30, 0.95],
    [72, 0.8],
    [124, 0.62],
    [186, 0.46],
    [258, 0.32],
    [340, 0.2],
  ];
  const body =
    `<rect width="390" height="${H}" fill="url(#water)"/>` +
    rings.map(([rx, a]) => `<ellipse cx="195" cy="178" rx="${rx}" ry="${n1(rx * 0.3)}" fill="none" stroke="#3f8f95" stroke-opacity="${a}" stroke-width="1.1"/>`).join("") +
    `<ellipse cx="195" cy="178" rx="5" ry="1.6" fill="#3f8f95" opacity="0.55"/>`;
  return { svg: svg(390, H, body, defs), height: H };
}

/** The Sea of Galilee by night: the far hills, the water's edge, and the light lying on the water. Kept, not shipped (KEPT_DRAWINGS). */
function galilee() {
  const H = 300;
  const defs =
    vgrad("sky", [[0, "#7fd0d6", 0], [0.6, "#7fd0d6", 0.05], [1, "#9fe0e2", 0.24]]) +
    vgrad("water", [[0, "#103740"], [0.5, "#0a252c"], [1, "#06181d"]]) +
    `<filter id="soft" filterUnits="userSpaceOnUse" x="0" y="140" width="390" height="120"><feGaussianBlur stdDeviation="9"/></filter>`;
  const body =
    `<rect width="390" height="168" fill="url(#sky)"/>` +
    `<path d="M-10,168 L-10,141 C30,129 76,123 120,133 C160,142 190,139 230,125 C280,109 340,113 400,129 L400,168 Z" fill="#0d2f37"/>` +
    `<rect y="167" width="390" height="133" fill="url(#water)"/>` +
    `<ellipse cx="150" cy="188" rx="118" ry="13" fill="#bff3f2" opacity="0.2" filter="url(#soft)"/>` +
    `<path d="M0,167.5 H390" stroke="#a9eef0" stroke-opacity="0.34" stroke-width="1"/>` +
    // Three long glints on the water, each quieter than the last.
    `<path d="M92,176 H212" stroke="#dffbfa" stroke-opacity="0.4" stroke-width="1" stroke-linecap="round"/>` +
    `<path d="M178,186 H306" stroke="#dffbfa" stroke-opacity="0.26" stroke-width="1" stroke-linecap="round"/>` +
    `<path d="M54,195 H150" stroke="#dffbfa" stroke-opacity="0.17" stroke-width="1" stroke-linecap="round"/>`;
  return { svg: svg(390, H, body, defs), height: H };
}

/** Patmos: the white wall, and the sea beyond it. Two fields of colour and the line between them. Kept, not shipped (KEPT_DRAWINGS). */
function patmos() {
  const H = 220;
  const defs = vgrad("haze", [[0, "#7fa6ea", 0], [1, "#7fa6ea", 0.2]]) + vgrad("sea", [[0, "#2f63c8"], [0.4, "#2453b2"], [1, "#1b4296"]]);
  const body =
    `<rect width="390" height="88" fill="url(#haze)"/>` +
    `<rect y="88" width="390" height="132" fill="url(#sea)"/>` +
    `<path d="M0,88.5 H390" stroke="#a9c6f7" stroke-opacity="0.9" stroke-width="1"/>` +
    // Three long glints, each quieter than the last.
    `<path d="M214,101 H318" stroke="#ffffff" stroke-opacity="0.34" stroke-width="1" stroke-linecap="round"/>` +
    `<path d="M40,113 H126" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1" stroke-linecap="round"/>` +
    `<path d="M252,124 H352" stroke="#ffffff" stroke-opacity="0.14" stroke-width="1" stroke-linecap="round"/>`;
  return { svg: svg(390, H, body, defs), height: H };
}

/** The mosaic: a band of tesserae along the foot of the wall, hand-set, with a pale row to close it. */
function mosaic() {
  const H = 150;
  const r = rng(7);
  const cell = 13;
  const cols = 30;
  const rows = 11;
  const deep = ["#15306b", "#1a3a7e", "#122a5c", "#1e4491", "#173672", "#1b4a86", "#12335f", "#183f7a"];
  const bright = ["#2d63b4", "#3a7fb8", "#5f93d6", "#9fbde9"];
  const edge = ["#9fbde9", "#d7e3f6", "#5f93d6", "#c3d5f1"];
  let tiles = "";
  for (let row = 0; row < rows; row++) {
    for (let c = 0; c < cols; c++) {
      const top = row === rows - 1;
      const color = top ? edge[Math.floor(r() * edge.length)] : row === rows - 2 ? deep[Math.floor(r() * 3)] : r() < 0.1 ? bright[Math.min(bright.length - 1, Math.floor(Math.pow(r(), 1.8) * bright.length))] : deep[Math.floor(r() * deep.length)];
      const x = c * cell + 0.9;
      const y = H - (row + 1) * cell + 0.9;
      const s = cell - 1.8;
      const j = () => (r() - 0.5) * 1.7;
      const pts = [
        [x + j(), y + j()],
        [x + s + j(), y + j()],
        [x + s + j(), y + s + j()],
        [x + j(), y + s + j()],
      ];
      tiles += `<path d="M${pts.map((q) => `${n1(q[0])},${n1(q[1])}`).join("L")}Z" fill="${color}"/>`;
    }
  }
  return { svg: svg(390, H, tiles), height: H };
}

/** A row of tesserae for the rule at a page's head. */
function mosaicRule() {
  const colors = ["#2d63b4", "#1e4491", "#5f93d6", "#1a3a7e", "#d7e3f6", "#1b4a86", "#3a7fb8", "#15306b", "#9fbde9", "#1e4491", "#2d63b4"];
  const tiles = colors.map((c, i) => `<rect x="${n1(i * 10.2 + 0.6)}" y="0.6" width="8.6" height="8.6" rx="1.1" fill="${c}" transform="rotate(${[-3, 2, -1, 3, 0, -2, 2, -3, 1, 2, -2][i]} ${n1(i * 10.2 + 4.9)} 4.9)"/>`).join("");
  return { svg: svg(112, 10, tiles), width: 112, height: 10 };
}

/** Stone: the foot of a monastery wall, its blocks of two heights, each a breath lighter or darker than the next. */
function stone() {
  const H = 200;
  const r = rng(23);
  const courses = [40, 27, 36, 25, 32, 24];
  let out = "";
  let y = H;
  courses.forEach((h, i) => {
    y -= h;
    const a = Math.max(0, 1 - i / 5.4);
    let x = -((i * 43) % 67) - 24;
    while (x < 390) {
      const w = (h > 30 ? 74 : 54) + r() * 52;
      const tone = r();
      out += `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${h}" fill="${tone < 0.55 ? "#4f483b" : "#ffffff"}" opacity="${n1((tone < 0.55 ? 0.03 + r() * 0.08 : 0.12 + r() * 0.2) * a)}"/>`;
      x += w;
      if (x > 0 && x < 390) out += `<path d="M${n1(x + 0.5)},${n1(y + 1)} V${n1(y + h)}" stroke="#7d7669" stroke-opacity="${n1(0.6 * a)}" stroke-width="1"/>`;
    }
    out += `<path d="M0,${n1(y + 0.5)} H390" stroke="#7d7669" stroke-opacity="${n1(0.66 * a)}" stroke-width="1"/>`;
  });
  return { svg: svg(390, H, out), height: H };
}

/** Damask: a woven ground of rings and small flowers, the cloth's own colour a step lighter. */
function damask() {
  const H = 300;
  const defs =
    `<pattern id="p" width="46" height="46" patternUnits="userSpaceOnUse">` +
    `<g fill="none" stroke="#6a2740" stroke-width="1.1">` +
    `<circle cx="23" cy="23" r="17.5"/><circle cx="23" cy="23" r="12"/>` +
    `<path d="M23,15 C26,19 26,27 23,31 C20,27 20,19 23,15 Z M15,23 C19,20 27,20 31,23 C27,26 19,26 15,23 Z"/>` +
    `<path d="M0,-4.6 L4.6,0 L0,4.6 L-4.6,0 Z M46,-4.6 L50.6,0 L46,4.6 L41.4,0 Z M0,41.4 L4.6,46 L0,50.6 L-4.6,46 Z M46,41.4 L50.6,46 L46,50.6 L41.4,46 Z"/>` +
    `</g><circle cx="23" cy="23" r="1.7" fill="#6a2740"/></pattern>` +
    vgrad("fade", [[0, "#ffffff", 0], [0.42, "#ffffff", 0.3], [1, "#ffffff", 1]]) +
    `<mask id="m"><rect width="390" height="${H}" fill="url(#fade)"/></mask>`;
  const body = `<rect width="390" height="${H}" fill="url(#p)" mask="url(#m)" transform="translate(-3 -1)"/>`;
  return { svg: svg(390, H, body, defs), height: H };
}

/** Incense: the smoke of the censer at the foot of the page, slow curves seen only as their softness. */
function incense() {
  const H = 350;
  const blur = (id, d) => `<filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="-40" width="390" height="${H + 80}"><feGaussianBlur stdDeviation="${d}"/></filter>`;
  const defs =
    blur("b1", 11) +
    blur("b2", 5) +
    blur("b3", 1.8) +
    // The plume is a wisp where words are read and comes into its strength
    // only at the foot, where the page's last lines are giving way to it:
    // above that it may add no more light than the look's faintest text can
    // stand on (scripts/scene-check.mjs). At its first strength it stood at
    // seven tenths behind the words, and a caption that crossed it was 2.8:1.
    vgrad("fade", [[0, "#ffffff", 0], [0.2, "#ffffff", 0.2], [0.52, "#ffffff", 0.27], [0.66, "#ffffff", 0.9], [0.8, "#ffffff", 1], [1, "#ffffff", 0.6]]) +
    `<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="390" height="${H}"><rect width="390" height="${H}" fill="url(#fade)"/></mask>`;
  const body =
    `<g mask="url(#m)" fill="none" stroke-linecap="round">` +
    `<path d="M300,318 C278,270 326,238 304,196 C284,158 238,148 252,102 C260,76 288,60 282,22" stroke="#b9aede" stroke-opacity="0.3" stroke-width="34" filter="url(#b1)"/>` +
    `<path d="M302,320 C284,274 320,242 302,200 C286,164 246,150 258,106 C266,82 286,64 282,28" stroke="#cdc4ea" stroke-opacity="0.34" stroke-width="12" filter="url(#b2)"/>` +
    `<path d="M304,322 C290,278 314,246 300,204 C288,170 254,152 264,110 C270,88 284,68 282,34" stroke="#e6e0f6" stroke-opacity="0.34" stroke-width="2.6" filter="url(#b3)"/>` +
    `<path d="M298,318 C262,286 306,236 274,200 C254,178 262,150 276,128" stroke="#cdc4ea" stroke-opacity="0.2" stroke-width="8" filter="url(#b2)"/>` +
    `</g>`;
  return { svg: svg(390, H, body, defs), height: H };
}

const X = (x, y, s, color, w) => `<path d="M${n1(x)},${n1(y)} l${s},${s} M${n1(x + s)},${n1(y)} l${-s},${s}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;

/** Linen's rule under a page's bar: one row of cross stitches, a pattern that repeats along the line. */
function stitchLine(color = "#b21f2d") {
  const cell = 8;
  const body = X(2.3, 1.8, 3.4, color, 1.15);
  return { svg: svg(cell, 7, body), width: cell, height: 7 };
}

/** Linen's ornament at a chapter's head: a stitched diamond with a star in it, and a short row of stitches each side. */
function stitchHead(color = "#b21f2d", dark = "#2a2320") {
  const cell = 4;
  const N = 13;
  const W = 168;
  const Hh = N * cell;
  const x0 = (W - N * cell) / 2;
  let out = "";
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const d = Math.abs(x - 6) + Math.abs(y - 6);
      const star = (x === 6 && Math.abs(y - 6) <= 2) || (y === 6 && Math.abs(x - 6) <= 2) || (Math.abs(x - 6) === 1 && Math.abs(y - 6) === 1);
      if (d === 6 || star) out += X(x0 + x * cell + 0.8, y * cell + 0.8, cell - 1.6, d === 6 ? color : dark, 1.15);
      else if (d === 4 && (x + y) % 2 === 0) out += X(x0 + x * cell + 0.8, y * cell + 0.8, cell - 1.6, color, 1.15);
    }
  }
  const mid = 6 * cell;
  for (let i = 0; i < 6; i++) {
    out += X(x0 - 12 - i * 8 + 0.8, mid + 0.8, cell - 1.6, i % 2 ? dark : color, 1.15);
    out += X(x0 + N * cell + 8 + i * 8 + 0.8, mid + 0.8, cell - 1.6, i % 2 ? dark : color, 1.15);
  }
  return { svg: svg(W, Hh, out), width: W, height: Hh };
}


/**
 * Night sky's small stars, by the arithmetic of the Nativity card's night
 * (lib/reading/nativityStar.ts, NIGHT_STARS), carried over a whole screen:
 * each star's place, size and brightness from its number alone, so the sky is
 * the same every time. Thicker toward the top, thinning toward the foot.
 */
function stars() {
  const W = 400;
  const H = 900;
  const out = [];
  for (let i = 0; i < 110; i++) {
    const x = ((i * 71 + (i % 7) * 13) % (W - 12)) + 6;
    // Squared, so most stand in the upper sky.
    const t = ((i * 37 + (i % 5) * 29) % 100) / 100;
    const y = 8 + t * t * (H - 120) * 0.92 + (i % 3) * 7;
    const r = i % 11 === 0 ? 1.2 : i % 4 === 0 ? 0.9 : 0.65;
    const o = (0.2 + (i % 5) * 0.085) * (1 - 0.45 * (y / H));
    out.push(`<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" fill="#fff" opacity="${o.toFixed(2)}"/>`);
  }
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMin slice">${out.join("")}</svg>` };
}

/**
 * Night sky's star over the horizon, as components/today/NativityStarCard.tsx
 * draws it: the star of Bethlehem's eight points (the Octogram's two squares,
 * components/ui/icons/Octogram.tsx), the same halo and the same lit edge,
 * laid along the short rule at the head of a chapter.
 *
 * Never the four-point sparkle (CLAUDE.md, "No sparkle star"). It stood here
 * as two of them, one turned over the other, until build 93 note 7; the
 * card's own star was redrawn the same day. The light round it is a soft
 * pool, not rays.
 */
function horizon() {
  return {
    svg:
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 64"><defs>` +
      `<linearGradient id="e" x1="0" x2="300" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity="0.10"/><stop offset="0.72" stop-color="#fff" stop-opacity="0.95"/><stop offset="1" stop-color="#fff" stop-opacity="0.18"/></linearGradient>` +
      `<radialGradient id="h"><stop offset="0" stop-color="#fff" stop-opacity="0.5"/><stop offset="0.35" stop-color="#fff" stop-opacity="0.15"/><stop offset="0.7" stop-color="#fff" stop-opacity="0"/></radialGradient>` +
      `<radialGradient id="d"><stop offset="0" stop-color="#fff" stop-opacity="0.16"/><stop offset="0.6" stop-color="#fff" stop-opacity="0.05"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>` +
      `<ellipse cx="210" cy="50" rx="86" ry="13" fill="url(#d)"/>` +
      `<path d="M0 54 Q 150 38 300 54" fill="none" stroke="url(#e)" stroke-width="1.1"/>` +
      `<circle cx="216" cy="24" r="24" fill="url(#h)"/>` +
      `<g transform="translate(207 15) scale(0.75)"><rect x="5.6" y="5.6" width="12.8" height="12.8" fill="#fff"/>` +
      `<polygon points="12,2.5 21.5,12 12,21.5 2.5,12" fill="#fff"/></g></svg>`,
  };
}

/** Every drawing, by the name of its file. */
export const DRAWINGS = {
  "mosaic.svg": mosaic,
  "mosaic-rule.svg": mosaicRule,
  "stone.svg": stone,
  "damask.svg": damask,
  "incense.svg": incense,
  "linen-rule.svg": stitchLine,
  "linen-head.svg": stitchHead,
  "nightsky-stars.svg": stars,
  "nightsky-horizon.svg": horizon,
};

/** The drawings of the looks the app no longer has, by the name of the file kept for each (KEPT, by the look's id). */
export const KEPT_DRAWINGS = {
  "galilee.svg": galilee,
  "patmos.svg": patmos,
  "desert.svg": desert,
};

/** The first foot picture of a look the app still has, kept and not shipped, by the look's id. */
export const EARLIER_DRAWINGS = {
  athos: { dir: KEPT_ATHOS, file: "athos-peak.svg", draw: athosPeak },
  forest: { dir: KEPT_LAND, file: "forest-firs.svg", draw: forest },
  jordan: { dir: KEPT_LAND, file: "jordan-rings.svg", draw: jordan },
};

// ── The engraved one ────────────────────────────────────────────────────

/** The Holy Mountain's ground: the look's --color-night, which the picture is laid on and must end in. */
const ATHOS_GROUND = [14, 20, 32];
/** The light the plate is redrawn in: a cool silver, never the plate's own paper. */
const ATHOS_INK = [214, 224, 248];
const PLATE = path.join(ROOT, "docs", "licensing", "plates", "riley-1887-monastery-of-st-paul.jpg");

/**
 * The Holy Mountain: the monastery of St Paul under the mountain, from the
 * wood engraving in Athelstan Riley's "Athos, or the Mountain of the Monks"
 * (London, 1887), redrawn as a night scene.
 *
 * A plate laid whole under a page is a grain behind the words, so only three
 * things are taken from it, and each is calm:
 *   the ridge   the plate's own skyline, found column by column, with one
 *               soft light low behind it (no hatching: the sky is drawn)
 *   the land    the plate's tones, softened until no line of the hatching is
 *               left, and kept a step above the ground: darkest at the
 *               heights, so the ridge is a clean shape, and going out at the
 *               foot, where the bars stand
 *   the house   the monastery's walls alone, as the engraver cut them: the
 *               one lit thing
 * The picture is laid on the look's own ground and ends in it at the top, so
 * it needs no transparency and is a tenth of the size.
 */
async function engraved() {
  const sharp = (await import("sharp")).default;
  const W = 900;
  const plate = () => sharp(PLATE).greyscale().resize({ width: W });
  const fine = await plate().raw().toBuffer({ resolveWithObject: true });
  const EH = fine.info.height;
  const soft = await plate().blur(3).raw().toBuffer();
  const wide = await plate().blur(5).raw().toBuffer();
  // The skyline: in each column, the first place the plate turns darker than its own sky and stays so.
  const found = [];
  for (let x = 0; x < W; x++) {
    let sky = 0;
    let n = 0;
    for (let y = Math.round(EH * 0.03); y < Math.round(EH * 0.07); y++, n++) sky += wide[y * W + x];
    sky /= n;
    let at = Math.round(EH * 0.3);
    for (let y = Math.round(EH * 0.07); y < EH * 0.5; y++) {
      let holds = true;
      for (let j = 0; j < 10; j += 2) if (!(wide[(y + j) * W + x] < sky * 0.86)) holds = false;
      if (holds) {
        at = y;
        break;
      }
    }
    found.push(at);
  }
  const line = found.map((_, x) => {
    const near = found.slice(Math.max(0, x - 12), x + 13).sort((a, b) => a - b);
    return near[near.length >> 1];
  });
  const PAD = Math.round(W * 0.16); // sky above the plate's own, for the light to go out in
  const H = EH + PAD;
  const ss = (a, b, v) => {
    const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const tone = (d) => Math.pow(Math.min(1, Math.max(0, (d - 40) / 150)), 1.05);
  const low = Math.max(...line) + PAD;
  const SKY = 0.105; // held by scripts/scene-check.mjs: the look's faintest words lie over it
  const LAND = 0.2;
  const HOUSE = 0.7;
  const [cx, cy, rx, ry] = [0.525, 0.5, 0.19, 0.105]; // where the monastery stands in the plate
  const out = Buffer.alloc(W * H * 3);
  for (let y = 0; y < H; y++) {
    const ey = y - PAD;
    const fy = ey / EH;
    const light = SKY * ss(0, low, y) ** 1.4;
    for (let x = 0; x < W; x++) {
      const edge = line[x] + PAD;
      let a = light;
      if (y >= edge - 1.5) {
        const near = 1 - ss(0.75, 1.2, Math.hypot((x / W - cx) / rx, (fy - cy) / ry));
        const foot = 1 - 0.75 * ss(0.6, 1, fy);
        const rise = 0.35 + 0.65 * ss(0.05, 0.45, fy);
        const land = LAND * rise * foot * tone(soft[ey * W + x]);
        const walls = HOUSE * ss(0.42, 0.95, tone(fine.data[ey * W + x]));
        const t = ss(edge - 1.5, edge + 1.5, y);
        a = Math.max(land, walls * near) * t + light * (1 - t);
      }
      const i = (y * W + x) * 3;
      for (let c = 0; c < 3; c++) out[i + c] = Math.round(ATHOS_GROUND[c] + a * (ATHOS_INK[c] - ATHOS_GROUND[c]));
    }
  }
  return sharp(out, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 86, effort: 6, smartSubsample: true }).toBuffer();
}

const FIR_PLATE = path.join(ROOT, "docs", "licensing", "plates", "kohler-medizinal-pflanzen-54-abies-alba.jpg");
/** The two pieces of the plate, each by its outline on the plate at 900 wide: the bough (A) and the cone on its twig (B). */
const FIR_CUTS = {
  bough: [[330,300],[335,255],[400,235],[420,150],[460,75],[525,70],[540,130],[505,250],[560,330],[625,415],[700,500],[755,555],[775,600],[852,640],[852,835],[772,835],[748,690],[690,640],[600,600],[480,570],[390,530],[340,480]],
  cone: [[140,525],[205,500],[218,468],[330,468],[348,700],[332,792],[418,794],[552,850],[552,1000],[430,1042],[335,1000],[205,1052],[62,1135],[18,1092],[100,960],[130,700]],
};
/** The plate's paper, and the look's two greens the pieces are redrawn in (no brown, and no yellow of the pollen). */
const FIR_PAPER = [250, 232, 200];
const FIR_GREENS = [[38, 66, 50], [176, 214, 190]];

/**
 * Forest: a bough of silver fir at one corner of the foot and its cone at
 * the other, from plate 54 (Abies alba Miller) of Köhler's Medizinal-Pflanzen,
 * volume 1 (Gera-Untermhaus, 1883 to 1887).
 *
 * The way the Garden's flowers stand: small, real, at the two corners over
 * the tab bar, so nothing lies behind a line being read. Each piece is cut
 * by its outline (the plate's numbered details are left on the plate), its
 * paper is taken out pixel by pixel (the share of a pixel that is not paper
 * is how much of it is kept), and it is redrawn in the look's own greens.
 */
async function plated() {
  const sharp = (await import("sharp")).default;
  const meta = await sharp(FIR_PLATE).metadata();
  const k = meta.width / 900;
  const piece = async (name, height) => {
    const pts = FIR_CUTS[name].map(([x, y]) => [x * k, y * k]);
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const box = { left: Math.floor(Math.min(...xs)), top: Math.floor(Math.min(...ys)) };
    box.width = Math.ceil(Math.max(...xs)) - box.left;
    box.height = Math.ceil(Math.max(...ys)) - box.top;
    const outline = `<svg xmlns="http://www.w3.org/2000/svg" width="${box.width}" height="${box.height}"><polygon points="${pts.map(([x, y]) => `${n1(x - box.left)},${n1(y - box.top)}`).join(" ")}" fill="#fff"/></svg>`;
    const mask = await sharp(Buffer.from(outline)).blur(2).greyscale().raw().toBuffer();
    const data = await sharp(FIR_PLATE).extract(box).removeAlpha().raw().toBuffer();
    const out = Buffer.alloc(box.width * box.height * 4);
    const [dark, light] = FIR_GREENS;
    for (let i = 0; i < box.width * box.height; i++) {
      const [r, g, b] = [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]];
      const kept = Math.max(0, 1 - r / FIR_PAPER[0], 1 - g / FIR_PAPER[1], 1 - b / FIR_PAPER[2]);
      const a = Math.min(1, Math.max(0, (kept - 0.1) / 0.3)) * (mask[i] / 255);
      const t = Math.min(1, Math.max(0, ((0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 - 0.12) / 0.62)) ** 0.9;
      for (let c = 0; c < 3; c++) out[i * 4 + c] = Math.round(dark[c] + t * (light[c] - dark[c]));
      out[i * 4 + 3] = Math.round(255 * a * 0.92);
    }
    // Turned over, so each grows from its own corner toward the middle.
    return sharp(out, { raw: { width: box.width, height: box.height, channels: 4 } }).flop().resize({ height }).png().toBuffer({ resolveWithObject: true });
  };
  const W = 900; // 390 wide on a phone
  const H = 400; // 173px there: both end under the place words are still read whole (scripts/scene-check.mjs)
  const bough = await piece("bough", 350);
  const cone = await piece("cone", 385);
  return sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([
      { input: bough.data, left: -30, top: H - bough.info.height },
      { input: cone.data, left: W - cone.info.width + 20, top: H - cone.info.height + 10 },
    ])
    .webp({ quality: 80, alphaQuality: 88, effort: 6 })
    .toBuffer();
}

const HOLLY_PLATE = path.join(ROOT, "docs", "licensing", "plates", "redoute-ilex-aquifolium.jpg");
/**
 * The whole bough on the plate as kept (500 wide), from its top leaf's tip to its stem's cut end; the
 * plate's small details and its words below are left out. Nothing of a leaf is cut: the first look cut
 * the bough in two by straight lines, and he saw the leaves sliced flat ("its cropped here", 2026-12-06).
 */
const HOLLY_BOUGH = [[70, 84], [428, 84], [428, 557], [70, 557]];
/** The plate's paper (a pale blue-white), taken out pixel by pixel; the holly keeps its own colours. */
const HOLLY_PAPER = [231, 237, 235];
/** Forest's fir bough, under the holly, in two greens drawn from the holly's own leaves (no brown, no pollen's yellow). */
const CHRISTMAS_FIR_GREENS = [[24, 50, 44], [150, 182, 168]];
/**
 * Where each piece lies on the picture (900 by 448), as the turned piece's centre: the two fir boughs
 * along the foot, their cut ends off the screen's sides, and over them the two holly boughs, the
 * berries clear of the tab bar. Nothing reaches the picture's top edge (checked below).
 */
const CHRISTMAS_LAYOUT = [
  { piece: "fir", scale: 0.43, rotate: -52, cx: 115, cy: 262 },
  { piece: "fir", scale: 0.43, rotate: 52, flop: true, cx: 785, cy: 262 },
  { piece: "holly", scale: 0.92, rotate: 108, cx: 250, cy: 236 },
  { piece: "holly", scale: 0.9, rotate: -104, flop: true, cx: 655, cy: 236 },
];

/**
 * Christmas (2.0, the season's look; his word, 2026-12-06, "Christmas themed is snowy White, Green,
 * Red", and on its first drawing "make it even more christmasy"): a garland of holly and fir across the
 * foot. The holly is Pierre-Joseph Redouté's plate of Ilex aquifolium (Houx commun) for the Traité des
 * arbres et arbustes (the Nouveau Duhamel, Paris, 1800 to 1819), the whole bough twice, in the plate's
 * own green and red; the fir is Forest's bough from Köhler's Medizinal-Pflanzen (plate 54, 1883 to
 * 1887), redrawn in two greens taken from the holly's leaves so the two plates sit together. Each piece
 * is cut by its outline and its paper taken out pixel by pixel, as Forest's are (plated(), above).
 *
 * 448 high, 194px on a phone: under the look's --foot-clear of 270px at 72 percent, where the faintest
 * words are still read whole (scripts/scene-check.mjs). The tab bar stands over its lowest 84px, so the
 * berries lie above that.
 */
async function christmasGarland() {
  const sharp = (await import("sharp")).default;
  const cut = async (file, base, outline, paper, threshold, colour) => {
    const meta = await sharp(file).metadata();
    const k = meta.width / base;
    const pts = outline.map(([x, y]) => [x * k, y * k]);
    const xs = pts.map((q) => q[0]);
    const ys = pts.map((q) => q[1]);
    const box = { left: Math.floor(Math.min(...xs)), top: Math.floor(Math.min(...ys)) };
    box.width = Math.ceil(Math.max(...xs)) - box.left;
    box.height = Math.ceil(Math.max(...ys)) - box.top;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${box.width}" height="${box.height}"><polygon points="${pts.map(([x, y]) => `${n1(x - box.left)},${n1(y - box.top)}`).join(" ")}" fill="#fff"/></svg>`;
    const mask = await sharp(Buffer.from(svg)).blur(1.5).greyscale().raw().toBuffer();
    const data = await sharp(file).extract(box).removeAlpha().raw().toBuffer();
    const out = Buffer.alloc(box.width * box.height * 4);
    for (let i = 0; i < box.width * box.height; i++) {
      const [r, g, b] = [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]];
      const kept = Math.max(0, 1 - r / paper[0], 1 - g / paper[1], 1 - b / paper[2]);
      const a = Math.min(1, Math.max(0, (kept - threshold) / 0.3)) * (mask[i] / 255);
      const c = colour(r, g, b);
      for (let ch = 0; ch < 3; ch++) out[i * 4 + ch] = c[ch];
      out[i * 4 + 3] = Math.round(255 * a);
    }
    return sharp(out, { raw: { width: box.width, height: box.height, channels: 4 } }).png().toBuffer();
  };
  // The holly in the plate's own colours, a little deepened for a white page.
  const holly = await cut(HOLLY_PLATE, 500, HOLLY_BOUGH, HOLLY_PAPER, 0.14, (r, g, b) => [Math.round(r * 0.92), Math.round(g * 0.94), Math.round(b * 0.92)]);
  const [dark, light] = CHRISTMAS_FIR_GREENS;
  const fir = await cut(FIR_PLATE, 900, FIR_CUTS.bough, FIR_PAPER, 0.1, (r, g, b) => {
    const t = Math.min(1, Math.max(0, ((0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 - 0.12) / 0.62)) ** 0.9;
    return dark.map((d, ch) => Math.round(d + t * (light[ch] - d)));
  });
  const W = 900;
  const H = 448;
  const pieces = { holly, fir };
  const layers = [];
  for (const it of CHRISTMAS_LAYOUT) {
    const m = await sharp(pieces[it.piece]).metadata();
    let img = await sharp(pieces[it.piece]).resize({ width: Math.round(m.width * it.scale) }).png().toBuffer();
    if (it.flop) img = await sharp(img).flop().png().toBuffer();
    const turned = await sharp(img).rotate(it.rotate, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer({ resolveWithObject: true });
    const left = Math.round(it.cx - turned.info.width / 2);
    const top = Math.round(it.cy - turned.info.height / 2);
    // Only what falls on the picture is laid (the sides and the foot run off the screen).
    const x0 = Math.max(0, -left);
    const y0 = Math.max(0, -top);
    const width = Math.min(turned.info.width, W - left) - x0;
    const height = Math.min(turned.info.height, H - top) - y0;
    layers.push({ input: await sharp(turned.data).extract({ left: x0, top: y0, width, height }).png().toBuffer(), left: left + x0, top: top + y0 });
  }
  const picture = await sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(layers).png().toBuffer();
  // The picture's top edge is in the middle of the screen: a leaf that reached it would be cut straight across there.
  const { data } = await sharp(picture).raw().toBuffer({ resolveWithObject: true });
  for (let x = 0; x < W * 4; x++) if (data[x * 4 + 3] > 0) throw new Error("christmas-2026.webp: a piece reaches the picture's top edge");
  // Encoded light enough to keep the apps under their packed ceiling (lib/build/exportSize.ts), no lighter.
  return sharp(picture).webp({ quality: 76, alphaQuality: 84, effort: 6 }).toBuffer();
}

async function writeEngraved() {
  for (const [name, make] of [["athos.webp", engraved], ["forest.webp", plated]]) {
    const file = path.join(OUT, name);
    fs.writeFileSync(file, await make());
    console.log(`  ${name} ${(fs.statSync(file).size / 1024).toFixed(1)} KB`);
  }
}

function writeEarlierDrawings() {
  for (const { dir, file, draw } of Object.values(EARLIER_DRAWINGS)) {
    fs.mkdirSync(dir, { recursive: true });
    const { svg: text } = draw();
    fs.writeFileSync(path.join(dir, file), text + "\n");
    console.log(`  ${file} ${(text.length / 1024).toFixed(1)} KB`);
  }
}

function writeDrawings() {
  fs.mkdirSync(OUT, { recursive: true });
  for (const [file, draw] of Object.entries(DRAWINGS)) {
    const { svg: text } = draw();
    fs.writeFileSync(path.join(OUT, file), text + "\n");
    console.log(`  ${file} ${(text.length / 1024).toFixed(1)} KB`);
  }
}

/** A kept look's drawing goes to its own folder; nothing of it is written where the apps would carry it. */
function writeKeptDrawings() {
  for (const [file, draw] of Object.entries(KEPT_DRAWINGS)) {
    const dir = KEPT[file.replace(/\.svg$/, "")];
    if (!dir) throw new Error(`${file}: not a kept look`);
    const { svg: text } = draw();
    fs.writeFileSync(path.join(dir, file), text + "\n");
    console.log(`  ${path.relative(ROOT, path.join(dir, file))} ${(text.length / 1024).toFixed(1)} KB`);
  }
}

// ── The painted ones ────────────────────────────────────────────────────

/** The painted pictures of the looks the app has; with `kept`, only those of a look it no longer has. */
async function writePainted({ kept = false } = {}) {
  const ts = (await import("typescript")).default;
  const { openPhone } = await import("./mock-check.mjs");
  const { go } = await import("./lib/shell-server.mjs");
  // The app's two modules as the browser can load them: types off, nothing else changed.
  const plain = (file) =>
    ts
      .transpileModule(fs.readFileSync(path.join(ROOT, "lib", "share", file), "utf8"), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } })
      .outputText.replace(/from "\.\/verseCard"/g, 'from "./verseCard.js"');
  const modules = { "verseCard.js": plain("verseCard.ts"), "drawVerseCard.js": plain("drawVerseCard.ts") };

  const { browser, ctx, page } = await openPhone({ scale: 1, set: { "purify.motion": "off" } });
  await ctx.route("**/__paint/*.js", (route) => {
    const name = path.basename(new URL(route.request().url()).pathname);
    route.fulfill({ contentType: "text/javascript", body: modules[name] ?? "" });
  });
  page.on("pageerror", (e) => console.log("page error:", String(e).slice(0, 200)));
  await go(page, "/");
  await page.waitForTimeout(2500);

  const made = await page.evaluate(async (keptOnly) => {
  const draw = await import("/__paint/drawVerseCard.js");
  const verse = await import("/__paint/verseCard.js");
  const W = 1080;
  const H = Math.round((W * innerHeight) / innerWidth);
  const mk = (w, h) => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    return { canvas, ctx: canvas.getContext("2d", { willReadFrequently: true }) };
  };
  const load = (src) =>
    new Promise((done, fail) => {
      const img = new Image();
      img.onload = () => done(img);
      img.onerror = () => fail(new Error(`could not load ${src}`));
      img.src = src;
    });
  // The picture's grain, as drawVerseCard.ts lays it: noise 240 square, by a soft light.
  let noise = null;
  const grain = (c, w, h, amount) => {
    if (!amount) return;
    if (!noise) {
      const layer = mk(240, 240);
      const data = layer.ctx.createImageData(240, 240);
      let s = 11;
      for (let i = 0; i < data.data.length; i += 4) {
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
        const v = s >>> 24;
        data.data[i] = data.data[i + 1] = data.data[i + 2] = v;
        data.data[i + 3] = 255;
      }
      layer.ctx.putImageData(data, 0, 0);
      noise = layer.canvas;
    }
    c.save();
    c.globalAlpha = amount;
    c.globalCompositeOperation = "soft-light";
    c.fillStyle = c.createPattern(noise, "repeat");
    c.fillRect(0, 0, w, h);
    c.restore();
  };
  const plates = {};
  for (const [name, p] of Object.entries(verse.FLOWER_PLATES)) plates[name] = await load(p.src);
  const hex = (d) => "#" + [d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, "0")).join("");
  const at = (c, x, y) => hex(c.getImageData(Math.round(x), Math.round(y), 1, 1).data);
  // The tab bar's own height on this screen, in the picture's pixels: a look's flowers are planted on it, not under it.
  const bar = document.querySelector("[data-tab-bar]")?.getBoundingClientRect();
  const lift = Math.round((((bar ? innerHeight - bar.top : 83) + 0) * W) / innerWidth);

  const out = {};
  const keep = (id, name, canvas, quality = 0.86) => ((out[id] ??= {})[name] = canvas.toDataURL("image/webp", quality));

  // Fire (kept, not shipped): the look's own ground, standing in the lower seven tenths of the screen, the dark of its own top above it.
  if (keptOnly) {
    const look = verse.quoteLookOf("fire");
    const Hf = Math.round(H * 0.7);
    const f = mk(W, Hf);
    draw.paintQuoteGround(f.ctx, look, W, Hf, "portrait", 1);
    const room = mk(W, H);
    room.ctx.fillStyle = at(f.ctx, W / 2, 2);
    room.ctx.fillRect(0, 0, W, H);
    // The embers go quiet as they rise: the fire's own picture comes in from nothing over its upper half.
    f.ctx.globalCompositeOperation = "destination-in";
    const fm = f.ctx.createLinearGradient(0, 0, 0, Hf);
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      fm.addColorStop(0.12 + t * 0.5, `rgba(0, 0, 0, ${(t * t * (3 - 2 * t)).toFixed(3)})`);
    }
    fm.addColorStop(0, "rgba(0, 0, 0, 0)");
    fm.addColorStop(1, "rgba(0, 0, 0, 1)");
    f.ctx.fillStyle = fm;
    f.ctx.fillRect(0, 0, W, Hf);
    f.ctx.globalCompositeOperation = "source-over";
    room.ctx.drawImage(f.canvas, 0, H - Hf);
    grain(room.ctx, W, H, look.grain);
    keep("fire", "room", room.canvas);
    return { W, H, lift, out };
  }

  // Dawn: the night above, and the look's own sky before sunrise coming up under it.
  {
    const look = verse.quoteLookOf("dawn");
    const room = mk(W, H);
    const g = room.ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#070919");
    g.addColorStop(0.5, "#0b0e26");
    g.addColorStop(1, "#11143a");
    room.ctx.fillStyle = g;
    room.ctx.fillRect(0, 0, W, H);
    // The sunrise keeps to the foot of the screen, a little over a quarter of
    // it: at 0.32 its light reached the lines still being read, and the look's
    // faintest text was 3:1 on it a finger above the foot (scripts/scene-check.mjs).
    const Hd = Math.round(H * 0.27);
    const d = mk(W, Hd);
    draw.paintQuoteGround(d.ctx, look, W, Hd, "portrait", 1);
    d.ctx.globalCompositeOperation = "destination-in";
    const m = d.ctx.createLinearGradient(0, 0, 0, Hd);
    // The sunrise comes in by an eased share, so the night gives way with no line.
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      m.addColorStop(t * 0.7, `rgba(0, 0, 0, ${(t * t * (3 - 2 * t)).toFixed(3)})`);
    }
    m.addColorStop(1, "rgba(0, 0, 0, 1)");
    d.ctx.fillStyle = m;
    d.ctx.fillRect(0, 0, W, Hd);
    room.ctx.drawImage(d.canvas, 0, H - Hd);
    grain(room.ctx, W, H, look.grain);
    keep("dawn", "room", room.canvas);
  }

  // The papers: Blush alone, and Roses, Lavender and Olive with their flowers growing from the tab bar's corners.
  for (const id of ["blush", "rose", "lavender", "olive"]) {
    const look = verse.quoteLookOf(id);
    const room = mk(W, H);
    draw.paintQuoteGround(room.ctx, look, W, H, "portrait", 1);
    const floor = H - lift;
    const k = 0.62;
    for (const f of verse.flowerBeds(look, W, floor, "both").flowers) {
      const cx = f.cx < W / 2 ? f.cx * k : W - (W - f.cx) * k;
      const cy = floor - (floor - f.cy) * k;
      room.ctx.save();
      room.ctx.globalCompositeOperation = "multiply";
      room.ctx.translate(cx, cy);
      room.ctx.rotate(f.rotate);
      room.ctx.drawImage(plates[f.plate], (-f.width * k) / 2, (-f.height * k) / 2, f.width * k, f.height * k);
      room.ctx.restore();
    }
    grain(room.ctx, W, H, look.grain);
    keep(id, "room", room.canvas);
  }

  // A plate with its white paper taken out, so it stands on any light page with no blend.
  const cut = (img) => {
    const c = mk(img.naturalWidth, img.naturalHeight);
    c.ctx.drawImage(img, 0, 0);
    const d = c.ctx.getImageData(0, 0, c.canvas.width, c.canvas.height);
    for (let i = 0; i < d.data.length; i += 4) {
      const [r, g, b] = [d.data[i], d.data[i + 1], d.data[i + 2]];
      const a = 255 - Math.min(r, g, b);
      if (a === 0) {
        d.data[i + 3] = 0;
        continue;
      }
      d.data[i] = Math.max(0, Math.round(((r - (255 - a)) * 255) / a));
      d.data[i + 1] = Math.max(0, Math.round(((g - (255 - a)) * 255) / a));
      d.data[i + 2] = Math.max(0, Math.round(((b - (255 - a)) * 255) / a));
      d.data[i + 3] = a;
    }
    c.ctx.putImageData(d, 0, 0);
    return c.canvas;
  };
  const clear = {};
  for (const [name, img] of Object.entries(plates)) clear[name] = cut(img);

  // The flowers at the head of a chapter, in the place of the short rule: 348 by 132, three times over.
  const head = (id, place) => {
    const S = 3, w = 348, h = 132;
    const c = mk(w * S, h * S);
    c.ctx.scale(S, S);
    for (const p of place) {
      const img = clear[p.plate];
      const part = p.keep ?? 1;
      const ph = p.height;
      const pw = (ph * img.width) / (img.height * part);
      c.ctx.save();
      c.ctx.translate(p.x, p.y);
      c.ctx.rotate(p.rotate ?? 0);
      if (p.flip) c.ctx.scale(-1, 1);
      c.ctx.drawImage(img, 0, 0, img.width, img.height * part, -pw / 2, -ph / 2, pw, ph);
      c.ctx.restore();
    }
    // A plate cut at its foot goes soft there, so the cut is never a line.
    if (place.some((p) => p.keep)) {
      c.ctx.globalCompositeOperation = "destination-in";
      const g = c.ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "rgba(0, 0, 0, 1)");
      g.addColorStop(0.78, "rgba(0, 0, 0, 1)");
      g.addColorStop(1, "rgba(0, 0, 0, 0)");
      c.ctx.fillStyle = g;
      c.ctx.fillRect(0, 0, w, h);
      c.ctx.globalCompositeOperation = "source-over";
    }
    keep(id, "head", c.canvas, 0.84);
  };
  head("rose", [
    { plate: "rose-centifolia", x: 128, y: 70, height: 128, rotate: -0.16 },
    { plate: "rose-regalis", x: 222, y: 68, height: 132, rotate: 0.14 },
  ]);
  head("lavender", [{ plate: "lavender", x: 174, y: 66, height: 128, keep: 0.8 }]);
  head("olive", [{ plate: "olive", x: 174, y: 66, height: 190, rotate: -1.12 }]);

  return { W, H, lift, out };
}, kept);


  for (const [id, set] of Object.entries(made.out)) {
    // A kept look's picture goes to its own folder; nothing of it is written where the apps would carry it.
    if (kept !== Boolean(KEPT[id])) throw new Error(`${id}: ${kept ? "not a kept look" : "a kept look, painted without --kept"}`);
    for (const [name, value] of Object.entries(set)) {
      const file = path.join(KEPT[id] ?? OUT, `${id}-${name}.webp`);
      fs.writeFileSync(file, Buffer.from(value.split(",")[1], "base64"));
      console.log(`  ${path.basename(file)} ${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
    }
  }
  await browser.close();
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log("the drawings:");
  writeDrawings();
  if (process.argv.includes("--painted")) {
    console.log("the painted ones:");
    await writePainted();
  }
  if (process.argv.includes("--engraved")) {
    console.log("the two made from a plate:");
    await writeEngraved();
  }
  if (process.argv.includes("--christmas")) {
    console.log("the season's look:");
    const file = path.join(OUT, "christmas-2026.webp");
    fs.writeFileSync(file, await christmasGarland());
    console.log(`  christmas-2026.webp ${(fs.statSync(file).size / 1024).toFixed(1)} KB`);
  }
  if (process.argv.includes("--kept")) {
    console.log("kept, not shipped:");
    writeEarlierDrawings();
    // The drawings need nothing but Node; Fire's room is painted on the export, as the painted ones are.
    writeKeptDrawings();
    await writePainted({ kept: true });
  }
}
