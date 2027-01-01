// What must be seen of each picture, as shares of its height (read off the rulers, shots/week/_rulers.png): a face from the crown to the beard's end, a cross from its top.
export const NEED = {
  "/icons/prayer/christ-pantocrator.v3.jpg": [0.08, 0.44, "His face"], "/saints/icons/gregory-palamas.v3.jpg": [0.135, 0.5, "St. Gregory's face"], "/covers/john.v1.jpg": [0.07, 0.5, "St. John's face"],
  "/covers/david.v1.jpg": [0.03, 0.43, "King David's face and crown"], "/saints/icons/mary-of-egypt.v3.jpg": [0.11, 0.42, "St. Mary's face"], "/today/pentecost.v1.webp": [0.29, 0.46, "the first Apostles' faces"],
  "/art/parish.v2.webp": [0.15, 0.5, "the church's cross"], "/today/evening.v2.webp": [0.392, 0.56, "the church on the rock, its cross"], "/art/history.v2.webp": [0.21, 0.5, "the dome and what stands on it"],
};
/** In the page: the share of the picture that is seen, top, foot, left, right. `object-fit: cover`, and the card's own edge. */
export const seen = (img) => {
  const b = img.getBoundingClientRect(), c = img.closest(".week-card").getBoundingClientRect(), cs = getComputedStyle(img); const W = img.naturalWidth, H = img.naturalHeight; const k = Math.max(b.width / W, b.height / H);
  const [px, py] = cs.objectPosition.split(" ").map(parseFloat); const ox = (b.width - W * k) * (px / 100), oy = (b.height - H * k) * (py / 100); const top = Math.max(b.top, c.top), foot = Math.min(b.bottom, c.bottom), l = Math.max(b.left, c.left), r = Math.min(b.right, c.right);
  return { src: img.getAttribute("src"), at: cs.objectPosition, top: (top - b.top - oy) / (H * k), foot: (foot - b.top - oy) / (H * k), left: (l - b.left - ox) / (W * k), right: (r - b.left - ox) / (W * k), x0: b.left + ox, y0: b.top + oy, k, box: [Math.round(b.width), Math.round(b.height)], card: [Math.round(c.width), Math.round(c.height)], natural: [W, H], fit: cs.objectFit };
};
/** What would be seen of another picture in the same box, by the sum alone. */
export const would = (box, natural, at) => { const k = Math.max(box[0] / natural[0], box[1] / natural[1]); const py = parseFloat(at.split(" ")[1]) / 100; const oy = (box[1] - natural[1] * k) * py; return { top: -oy / (natural[1] * k), foot: (box[1] - oy) / (natural[1] * k) }; };
export const cut = (src, s) => { const n = NEED[src]; if (!n) return null; const no = []; if (s.top > n[0] + 0.004) no.push(`cut from above (seen from ${(s.top * 100).toFixed(0)}%, needs ${(n[0] * 100).toFixed(0)}%)`); if (s.foot < n[1] - 0.004) no.push(`cut from below (seen to ${(s.foot * 100).toFixed(0)}%, needs ${(n[1] * 100).toFixed(0)}%)`); return no.length ? `${n[2]} ${no.join(" and ")}` : null; };

/** The face itself (skin, not hair), as an oval in shares of the picture: middle across, middle down, half its width, half its height. */
export const OVAL = { "/icons/prayer/christ-pantocrator.v3.jpg": [0.48, 0.285, 0.15, 0.115], "/saints/icons/gregory-palamas.v3.jpg": [0.505, 0.315, 0.1, 0.1], "/covers/john.v1.jpg": [0.74, 0.3, 0.12, 0.13], "/covers/david.v1.jpg": [0.555, 0.31, 0.085, 0.11], "/saints/icons/mary-of-egypt.v3.jpg": [0.535, 0.285, 0.115, 0.125] };
/** How much of the close's round (34 wide, in the middle of its 44) lies over the face: 0 is none. */
export const closeOver = (s, x) => { const o = OVAL[s.src]; if (!o || !x) return 0; let on = 0, n = 0; for (let a = -17; a <= 17; a += 1) for (let b = -17; b <= 17; b += 1) { if (a * a + b * b > 289) continue; n++; const px = (x.cx + a - s.x0) / (s.natural[0] * s.k), py = (x.cy + b - s.y0) / (s.natural[1] * s.k); if (((px - o[0]) / o[2]) ** 2 + ((py - o[1]) / o[3]) ** 2 <= 1) on++; } return on / n; };

/** Each eye, as an oval in shares of the picture, read off the rulers of January 1: middle across, middle down, half its width, half its height. */
export const EYES = { "/icons/prayer/christ-pantocrator.v3.jpg": [[0.36, 0.247, 0.045, 0.017], [0.52, 0.247, 0.045, 0.017]], "/saints/icons/gregory-palamas.v3.jpg": [[0.45, 0.305, 0.045, 0.02], [0.54, 0.305, 0.045, 0.02]], "/covers/john.v1.jpg": [[0.735, 0.248, 0.03, 0.014], [0.805, 0.286, 0.02, 0.012]], "/covers/david.v1.jpg": [[0.505, 0.245, 0.03, 0.014], [0.585, 0.245, 0.03, 0.014]], "/saints/icons/mary-of-egypt.v3.jpg": [[0.53, 0.25, 0.035, 0.018]] };
/** For each eye: how far its nearest point stands from the edge of the close's round, in the page's own pixels. Under 0 it lies beneath it. */
export const eyesFree = (s, x) => (EYES[s.src] ?? []).map(([cx, cy, hw, hh]) => { let d = 1e9; for (let a = 0; a < 360; a += 10) for (const q of [0, 0.5, 1]) { const px = s.x0 + (cx + Math.cos((a * Math.PI) / 180) * hw * q) * s.natural[0] * s.k, py = s.y0 + (cy + Math.sin((a * Math.PI) / 180) * hh * q) * s.natural[1] * s.k; d = Math.min(d, Math.hypot(px - x.cx, py - x.cy) - 17); } return Math.round(d * 10) / 10; });
