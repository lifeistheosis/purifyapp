// flowers.mjs <app tree> : the four flower plates of the quote pictures, cut again so that each stands whole by itself.
// They were cut for a picture whose edge hides their foot (docs/licensing/SHARE_FLOWERS.md): two roses lost a leaf's tip to a straight line, the olive and the
// lavender have straight steps where a plate's numbers were painted out. Here each of those leaves ends in its own tip again. Nothing is drawn: paper is laid
// outside the new edge, and the edge gets the thin dark line the other leaves have. Same size, same places, so the quote pictures do not change.
// The build takes the full scans named in SHARE_FLOWERS.md where it can: they have the true tips.
import path from "node:path"; import { createRequire } from "node:module";
const [tree] = process.argv.slice(2); const sharp = createRequire(`${tree}/package.json`)("sharp"); const dir = `${tree}/public/share/flowers`;
const PLATES = {
  "rose-centifolia": { paper: ["M330,643 V596 L344,599 Q366,632 419,641 V643 Z", "M419,643 V641 Q441,632 446,598 H462 V643 Z", "M276,643 V630 L300,641 V643 Z"], edge: ["M344,599 Q366,632 419,641 Q441,632 446,598"], ink: "#33420f" },
  "rose-regalis": { paper: ["M112,723 V697 L125.5,696 Q127,713 136.5,721 V723 Z", "M136.5,723 V721 Q143,713 148,702 H166 V723 Z", "M254,723 V715 L274,721 V723 Z"], edge: ["M125.5,696 Q127,713 136.5,721"], ink: "#16240f" },
  olive: { paper: ["M68,403 V364 L97,369 Q84,380 79.5,396 V403 Z", "M79.5,403 V396 Q91,399.5 104,394.5 V403 Z", "M108,413 V400.5 L114,399.5 Q138,400 170,405 V413 Z"], edge: ["M97,369 Q84,380 79.5,396 Q91,399.5 104,394.5", "M114,399.5 Q138,400 170,405"], ink: "#4d6a2c" },
  lavender: { paper: ["M178,438 V434.5 L184,432.5 L190,428 L196,425 L198,432 L192,438 Z", "M175,453 V437 L170.5,441.5 Q173,446 167,449.5 L170,453 Z", "M141.5,498 L142,486 L131,495.5 V498 Z", "M131.2,496 H147 V529 L150.5,538.5 Q140,531.5 131.2,533 Z", "M0,505 H8 V516 H0 Z"], edge: [], ink: "#000" },
};
for (const [name, p] of Object.entries(PLATES)) { const file = path.join(dir, `${name}.webp`); const { width, height } = await sharp(file).metadata();
  const over = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><g fill="#fff">${p.paper.map((d) => `<path d="${d}"/>`).join("")}</g><g fill="none" stroke="${p.ink}" stroke-width="1.1" stroke-opacity=".75" stroke-linejoin="round">${p.edge.map((d) => `<path d="${d}"/>`).join("")}</g></svg>`;
  const out = await sharp(file).composite([{ input: Buffer.from(over) }]).webp({ quality: 82, effort: 6 }).toBuffer(); await sharp(out).toFile(file); console.log(name, width, height, Math.round(out.length / 1024) + " KB"); }
