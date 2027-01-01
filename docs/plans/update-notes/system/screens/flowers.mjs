// flowers.mjs <app tree> : the four flower plates of the quote pictures, cut again so that each stands whole by itself.
// They were cut for a picture whose edge hides their foot (docs/licensing/SHARE_FLOWERS.md): two roses lost a leaf's tip to a straight line, the olive and the
// lavender have straight steps where a plate's numbers were painted out. Here each of those leaves ends in its own tip again. Nothing is drawn: paper is laid
// outside the new edge, and the edge gets the thin dark line the other leaves have. Same size, same places, so the quote pictures do not change.
// The build takes the full scans named in SHARE_FLOWERS.md where it can: they have the true tips.
// Last, the dust of the old print goes: every loose speck that touches no flower (two stood beside the roses and were seen at a page's end).
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
const [tree] = process.argv.slice(2); const sharp = createRequire(`${tree}/package.json`)("sharp"); const dir = `${tree}/public/share/flowers`;
const PLATES = {
  "rose-centifolia": { paper: ["M330,643 V596 L344,599 Q366,632 419,641 V643 Z", "M419,643 V641 Q441,632 446,598 H462 V643 Z", "M276,643 V630 L300,641 V643 Z"], edge: ["M344,599 Q366,632 419,641 Q441,632 446,598"], ink: "#33420f" },
  "rose-regalis": { paper: ["M112,723 V697 L125.5,696 Q127,713 136.5,721 V723 Z", "M136.5,723 V721 Q143,713 148,702 H166 V723 Z", "M254,723 V715 L274,721 V723 Z"], edge: ["M125.5,696 Q127,713 136.5,721"], ink: "#16240f" },
  olive: { paper: ["M68,403 V364 L97,369 Q84,380 79.5,396 V403 Z", "M79.5,403 V396 Q91,399.5 104,394.5 V403 Z", "M108,413 V400.5 L114,399.5 Q138,400 170,405 V413 Z"], edge: ["M97,369 Q84,380 79.5,396 Q91,399.5 104,394.5", "M114,399.5 Q138,400 170,405"], ink: "#4d6a2c" },
  lavender: { paper: ["M178,438 V434.5 L184,432.5 L190,428 L196,425 L198,432 L192,438 Z", "M175,453 V437 L170.5,441.5 Q173,446 167,449.5 L170,453 Z", "M141.5,498 L142,486 L131,495.5 V498 Z", "M131.2,496 H147 V529 L150.5,538.5 Q140,531.5 131.2,533 Z", "M0,505 H8 V516 H0 Z"], edge: [], ink: "#000" },
};
/** White over each small piece of ink that stands 7 pixels or more from the flower. A petal's own stray line, close by, stays. */
async function dust(buf) { const { data, info } = await sharp(buf).greyscale().raw().toBuffer({ resolveWithObject: true }); const W = info.width, H = info.height, seen = new Uint8Array(W * H), whole = new Uint8Array(W * H), small = [];
  for (let i = 0; i < W * H; i++) { if (seen[i] || data[i] >= 244) continue; const todo = [i], all = []; seen[i] = 1; let n = 0, x0 = W, x1 = 0, y0 = H, y1 = 0;
    while (todo.length) { const k = todo.pop(), x = k % W, y = (k / W) | 0; n++; all.push(k); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const q = Y * W + X; if (!seen[q] && data[q] < 244) { seen[q] = 1; todo.push(q); } } }
    if (n <= 40 && x1 - x0 < 12 && y1 - y0 < 12) small.push([x0, y0, x1, y1]); else for (const k of all) whole[k] = 1; }
  const alone = ([x0, y0, x1, y1]) => { for (let y = Math.max(0, y0 - 7); y <= Math.min(H - 1, y1 + 7); y++) for (let x = Math.max(0, x0 - 7); x <= Math.min(W - 1, x1 + 7); x++) if (whole[y * W + x]) return false; return true; };
  const spots = small.filter(alone).map(([x0, y0, x1, y1]) => [x0 - 2, y0 - 2, x1 - x0 + 5, y1 - y0 + 5]);
  const over = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><g fill="#fff">${spots.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`).join("")}</g></svg>`;
  return { out: await sharp(buf).composite([{ input: Buffer.from(over) }]).png().toBuffer(), n: spots.length }; }
for (const [name, p] of Object.entries(PLATES)) { const file = path.join(dir, `${name}.webp`); const { width, height } = await sharp(file).metadata();
  const over = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><g fill="#fff">${p.paper.map((d) => `<path d="${d}"/>`).join("")}</g><g fill="none" stroke="${p.ink}" stroke-width="1.1" stroke-opacity=".75" stroke-linejoin="round">${p.edge.map((d) => `<path d="${d}"/>`).join("")}</g></svg>`;
  const clean = await dust(await sharp(file).composite([{ input: Buffer.from(over) }]).png().toBuffer()); const out = await sharp(clean.out).webp({ quality: 82, effort: 6 }).toBuffer(); fs.writeFileSync(file, out); console.log(name, width, height, clean.n, "specks gone,", Math.round(out.length / 1024) + " KB"); }
