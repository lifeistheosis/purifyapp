"use client";

import { useId, type ReactNode } from "react";

import { isSeasonFrame, seasonFrame } from "@/components/community/profile/art/frames";
import { LAMPADA_PATHS } from "@/components/ui/icons/Lampada";
import { isDecoration, type Decoration } from "@/lib/profile/cosmetics";

/**
 * The avatar frames, a Purify Plus cosmetic, after Discord's avatar
 * decorations but drawn from the Church's own visual language.
 *
 * Redrawn in 1.8 as the owner's sheet r3-28b draws them (notes 75 and 81,
 * Homebase/boards/purify-master/variants/r3-28b-plus-designs.html and its
 * kit, r3-28-kit.js): tooled metal lit and shaded, enamel between gold lines.
 * The six always there: the icon's halo, a string of pearls, the martyrs'
 * laurel, Purify's own lit candle, Paschal red with the three-bar cross, the
 * Theotokos' three stars. Of the four of the seasons the Paschal eggs and the
 * Theophany dove are here; the Nativity star and the Dormition lilies are
 * drawn in art/frames.ts (note 54). Gold is Plus only, and this is one of its places (the owner,
 * 2026-10-31: "gold is allowed for the community profiles by the way but only
 * exclusive to plus members"; lib/ui/__tests__/noGold.test.ts names this file).
 *
 * No light is pooled behind a stone, a cross or a star (.claude/rules/
 * design.md, "No spotlight, no glow").
 *
 * Drawn in-house as SVG over a 120 box whose middle circle (r 44) is the
 * avatar itself, so a frame never covers a face. The frame overhangs the
 * avatar by a fifth on every side, may reach past its box (a star's points),
 * and catches no pointer, so the avatar under it stays the thing tapped.
 *
 * A page of posts carries many of these, so each is a few lines of drawing and
 * no filter (N47): twenty-eight pearls are four rings of round dots, the leaves
 * of the laurel two paths.
 *
 * Only the candle moves, and only at a profile's head: its flame breathes a few
 * times as the profile comes and then stands (profile.css, .af-flame).
 */

const f2 = (n: number) => n.toFixed(2);

/** The gold, tooled: lit, shaded, lit again (r3-28-kit.js, STOPS.gold). */
const GOLD: readonly [number, string][] = [
  [0, "#fff1c9"],
  [0.2, "#ecca7c"],
  [0.45, "#b98a3d"],
  [0.66, "#f2d998"],
  [0.84, "#c49647"],
  [1, "#86602a"],
];
const LIGHT = "#fff3d2";
const DARK = "#5c4115";

type Pt = { x: number; y: number; a: number };

/** Points around the avatar: `n` of them on radius `r`, from `start` degrees across `span`. */
function ring(n: number, r: number, start = -90, span = 360): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = start + (span * i) / (span === 360 ? n : Math.max(1, n - 1));
    const rad = (a * Math.PI) / 180;
    out.push({ x: 60 + r * Math.cos(rad), y: 60 + r * Math.sin(rad), a });
  }
  return out;
}

/** An eight-pointed star centred on x, y. */
function star8(x: number, y: number, s: number, inner = 0.45): string {
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI / 8) * i - Math.PI / 2;
    const r = i % 2 === 0 ? s : s * inner;
    pts.push(`${f2(x + r * Math.cos(a))},${f2(y + r * Math.sin(a))}`);
  }
  return pts.join(" ");
}

/** The three-bar cross of Purify's mark, `h` tall, centred on x, y, its foot bar raised on the left. */
function Cross3({ x, y, h, fill, stroke }: { x: number; y: number; h: number; fill: string; stroke: string }) {
  const k = h / 176;
  return (
    <g transform={`translate(${f2(x - 50 * k)} ${f2(y - 88 * k)}) scale(${f2(k)})`} fill={fill} stroke={stroke} strokeWidth={f2(0.5 / k)}>
      <rect x="41" y="2" width="18" height="172" rx="2" />
      <rect x="22" y="20" width="56" height="15" rx="2" />
      <rect x="0" y="55" width="100" height="16" rx="2" />
      <rect x="22" y="131" width="56" height="15" rx="2" transform="rotate(18 50 138)" />
    </g>
  );
}

// ── The geometry, worked out once ─────────────────────────────────────────

/** Round dots on a ring as one line: `count` of them on radius `r`. */
const beads = (r: number, count: number) => ({ fill: "none", strokeLinecap: "round" as const, strokeDasharray: `0 ${((Math.PI * 2 * r) / count).toFixed(4)}` });
const HALO_RINGS = ring(12, 49.6, -90).map((p) => `M${f2(p.x - 1.25)} ${f2(p.y)}a1.25 1.25 0 1 0 2.5 0a1.25 1.25 0 1 0 -2.5 0`).join("");
/** A pearl in four rounds, each smaller, lighter and nearer the light than the one it lies on. */
const PEARL: readonly [width: number, toLight: number, color: string][] = [[6.7, 0, "#8f8b97"], [5.9, 0.28, "#cdcad4"], [4.5, 0.62, "#f3f1f6"], [1.7, 1.08, "#ffffff"]];

/**
 * The martyrs' crown: two branches of pointed leaves rising from a bow at the foot, their tips meeting over the brow with
 * a berry between them. It stood open at the top by an eighth of the ring, and round a small picture that read as cut (N44).
 *
 * A leaf is its two halves, parted by the rib: the half that faces the light is bright and the other in shade, as in
 * worked metal. All of them together are two lines of drawing, where each leaf was two with a gradient of its own (N47).
 */
const LAUREL = (() => {
  const R = 50.6;
  const on = (a: number, r = R) => ({ x: 60 + r * Math.cos((a * Math.PI) / 180), y: 60 + r * Math.sin((a * Math.PI) / 180) });
  let lit = "";
  let shade = "";
  let berries = "";
  const leaf = ({ x, y }: { x: number; y: number }, turn: number, s: number) => {
    const c = Math.cos((turn * Math.PI) / 180);
    const n = Math.sin((turn * Math.PI) / 180);
    const p = (u: number, v: number) => `${f2(x + u * s * c - v * s * n)} ${f2(y + u * s * n + v * s * c)}`;
    const half = (v: number) => `M${p(0, 0)}C${p(0.2, v)} ${p(0.7, v * 0.95)} ${p(1, 0)}z`;
    const first = 0.8 * c - 0.6 * n > 0;
    lit += half(first ? -0.42 : 0.36);
    shade += half(first ? 0.36 : -0.42);
  };
  const berry = ({ x, y }: { x: number; y: number }, r: number) => (berries += `M${f2(x - r)} ${f2(y)}a${r} ${r} 0 1 0 ${f2(r * 2)} 0a${r} ${r} 0 1 0 ${f2(-r * 2)} 0`);
  for (const k of [1, -1]) {
    const LEAVES = 15;
    const from = k > 0 ? 102 : 78;
    const step = (k * 158) / (LEAVES - 1);
    for (let i = 0; i < LEAVES; i++) {
      const a = from + step * i;
      const s = 11.4 - (i / (LEAVES - 1)) * 3.6;
      leaf(on(a), a + k * 52, s);
      if (i < LEAVES - 1) leaf(on(a + step * 0.5), a + step * 0.5 + k * 118, s * 0.86);
      if (i % 4 === 2) berry(on(a + step * 0.25, R * 0.95), 1.15);
    }
    leaf(on(from + k * 159.5), from + k * 159.5 + k * 92, 7.4);
  }
  berry(on(270, R + 0.3), 1.5);
  const arc = (a1: number, a2: number, sweep: 0 | 1) => `M${f2(on(a1).x)} ${f2(on(a1).y)}A${R} ${R} 0 0 ${sweep} ${f2(on(a2).x)} ${f2(on(a2).y)}`;
  return { lit, shade, berries, stems: arc(99, 264, 1) + arc(81, -84, 0) };
})();

const EGGS = ring(5, 50.5, 56, 68);
const STAR_POINTS = [ring(1, 49.2, -90)[0], ring(1, 49.2, 140)[0], ring(1, 49.2, 40)[0]];

/** The waters of the Jordan round the ring: thirty small waves. */
const JORDAN_WAVE = (() => {
  let d = "";
  for (let i = 0; i <= 240; i++) {
    const a = (i / 240) * Math.PI * 2;
    const r = 52.6 + 0.9 * Math.sin(a * 30);
    d += `${i ? "L" : "M"}${f2(60 + r * Math.cos(a))} ${f2(60 + r * Math.sin(a))}`;
  }
  return `${d}Z`;
})();

const DOVE = "M0 -1.5 C -3 -6, -9 -7, -12 -3.5 C -8 -4, -5 -2.5, -3 0 C -4 2.5, -3 5, 0 6.5 C 3 5, 4 2.5, 3 0 C 5 -2.5, 8 -4, 12 -3.5 C 9 -7, 3 -6, 0 -1.5 Z";

// ── The drawing ───────────────────────────────────────────────────────────

function Stops({ stops }: { stops: readonly [number, string][] }) {
  return (
    <>
      {stops.map(([o, c]) => (
        <stop key={o} offset={o} stopColor={c} />
      ))}
    </>
  );
}

/** The lilies as they were before note 54, for as long as a priest has not read the new drawing's source (art/frames.ts, DRAW). */
function Lily({ a, flip, gold }: { a: number; flip: boolean; gold: string }) {
  const p = ring(1, 50.2, a)[0];
  return (
    <g transform={`translate(${f2(p.x)} ${f2(p.y)}) rotate(${flip ? -22 : 22}) scale(1.55)`}>
      <path d="M0 9 C0 4 .4 1 0 -2" stroke="#7a9566" strokeWidth="1" fill="none" />
      <path d="M0 6 C-3 5 -5 3 -6 .5 C-3 1.5 -1.5 3 0 5" fill="#8aa676" opacity="0.9" />
      <path d="M0 -2 C -2.4 -6, -6.4 -6.8, -7.4 -10.2 C -3.4 -9.4, -1.2 -8.4, 0 -6 Z" fill="#fbf8f0" stroke="#c9bf9f" strokeWidth="0.35" />
      <path d="M0 -2 C 2.4 -6, 6.4 -6.8, 7.4 -10.2 C 3.4 -9.4, 1.2 -8.4, 0 -6 Z" fill="#fbf8f0" stroke="#c9bf9f" strokeWidth="0.35" />
      <path d="M0 -2 C -1.6 -7.2, -1.1 -11.4, 0 -13.6 C 1.1 -11.4, 1.6 -7.2, 0 -2 Z" fill="#fff" stroke="#c9bf9f" strokeWidth="0.35" />
      <path d="M0 -5 l-1.6 -3.4 M0 -5 l1.6 -3.4 M0 -5 v-4" stroke="#b98a3d" strokeWidth="0.45" />
      <circle cx="-1.6" cy="-8.5" r="0.6" fill={gold} />
      <circle cx="1.6" cy="-8.5" r="0.6" fill={gold} />
      <circle cx="0" cy="-9.2" r="0.6" fill={gold} />
    </g>
  );
}

/** The defs a kind draws with, and its art. `fine` draws a season's frame in full. */
function frameArt({ kind, id, fine }: { kind: Decoration; id: string; fine: boolean }): { defs: ReactNode; art: ReactNode } {
  if (isSeasonFrame(kind)) return { defs: null, art: <g dangerouslySetInnerHTML={{ __html: seasonFrame(kind, fine, id) }} /> };
  const M = `url(#${id}m)`;
  switch (kind as Exclude<Decoration, "nativity-star">) {
    case "halo":
      // The nimbus of an icon: tooled gold, finer punched dots, an engraved edge.
      return {
        defs: null,
        art: (
          <>
            <circle cx="60" cy="60" r="49.6" fill="none" stroke={M} strokeWidth="5.4" />
            <circle cx="60" cy="60" r="46.75" fill="none" stroke={DARK} strokeWidth="0.6" opacity="0.85" />
            <circle cx="60" cy="60" r="52.45" fill="none" stroke={DARK} strokeWidth="0.55" opacity="0.8" />
            <circle cx="60" cy="60" r="49.6" stroke={LIGHT} strokeWidth="1.24" opacity="0.95" {...beads(49.6, 48)} />
            <path d={HALO_RINGS} fill="none" stroke={DARK} strokeWidth="0.35" opacity="0.7" />
          </>
        ),
      };
    case "pearls":
      // Twenty-eight pearls, each catching its own light, small gold beads between.
      return {
        defs: null,
        art: (
          <>
            <circle cx="60" cy="60" r="50" fill="none" stroke={M} strokeWidth="0.7" opacity="0.9" />
            {PEARL.map(([w, up, color]) => (
              <circle key={color} cx={60 - up} cy={60 - up} r="50" stroke={color} strokeWidth={w} {...beads(50, 28)} />
            ))}
            <circle cx="60" cy="60" r="50" stroke="#e3bd70" strokeWidth="1.9" transform={`rotate(${f2(180 / 28)} 60 60)`} {...beads(50, 28)} />
          </>
        ),
      };
    case "laurel":
      // The martyrs' crown, closed over the brow, tied with a bow at the foot.
      return {
        defs: null,
        art: (
          <g>
            <path d={LAUREL.stems} fill="none" stroke="#8b6427" strokeWidth="1.15" />
            <path d={LAUREL.shade} fill="#9a6f2e" stroke={DARK} strokeWidth="0.3" />
            <path d={LAUREL.lit} fill={M} stroke={DARK} strokeWidth="0.3" />
            <path d={LAUREL.berries} fill={M} stroke={DARK} strokeWidth="0.25" />
            <path
              d="M60 110.4 c-3.6-4.2-8.4-3.6-7 .5 c1.1 3 5.4 1.1 7-.5 z M60 110.4 c3.6-4.2 8.4-3.6 7 .5 c-1.1 3-5.4 1.1-7-.5 z"
              fill={M}
              stroke={DARK}
              strokeWidth="0.35"
            />
            <path d="M58.6 111.3 l-3 6.6 M61.4 111.3 l3 6.6" stroke={M} strokeWidth="1.7" strokeLinecap="round" />
            <circle cx="60" cy="110.8" r="1.9" fill={M} stroke={DARK} strokeWidth="0.35" />
          </g>
        ),
      };
    case "candle":
      // Purify's own lit candle (components/ui/icons/Lampada.tsx) standing on
      // a gold ring. Its flame breathes.
      return {
        defs: (
          <linearGradient id={`${id}t`} x1="0" y1="0" x2="1" y2="0">
            <Stops stops={[[0, "#ffffff"], [0.6, "#ecebef"], [1, "#bdbcc4"]]} />
          </linearGradient>
        ),
        art: (
          <>
            <circle cx="60" cy="60" r="49.3" fill="none" stroke={M} strokeWidth="2" />
            <circle cx="60" cy="60" r="51.8" fill="none" stroke={M} strokeWidth="0.6" opacity="0.55" />
            <circle cx="60" cy="60" r="47.4" fill="none" stroke={DARK} strokeWidth="0.5" opacity="0.7" />
            {/* The candle at the lower right: 98.2 across, standing on 92.6, 1.75 times the icon. */}
            <g transform="translate(77.2 55.85) scale(1.75)">
              <path d={`${LAMPADA_PATHS.taper} Z`} fill={`url(#${id}t)`} stroke="#8d8c95" strokeWidth="0.3" />
              <path d={LAMPADA_PATHS.wick} stroke="#3a3a40" strokeWidth="0.55" strokeLinecap="round" />
              <path className="af-flame" d={LAMPADA_PATHS.flame} fill="#fff" />
              <path d="M8.6 21 H15.4" stroke={M} strokeWidth="1.1" strokeLinecap="round" />
            </g>
          </>
        ),
      };
    case "paschal":
      // Paschal red in enamel between two gold lines, the three-bar cross at the brow.
      return {
        defs: (
          <linearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="1">
            <Stops stops={[[0, "#e0525a"], [0.45, "#a71f28"], [1, "#5f0d14"]]} />
          </linearGradient>
        ),
        art: (
          <>
            <circle cx="60" cy="60" r="49.2" fill="none" stroke={`url(#${id}r)`} strokeWidth="5.6" />
            <circle cx="60" cy="60" r="51.3" fill="none" stroke="#ff9a9a" strokeWidth="0.45" opacity="0.55" />
            <circle cx="60" cy="60" r="46.1" fill="none" stroke="#2a0306" strokeWidth="0.6" opacity="0.9" />
            <circle cx="60" cy="60" r="45.5" fill="none" stroke={M} strokeWidth="0.55" />
            <circle cx="60" cy="60" r="52.6" fill="none" stroke={M} strokeWidth="0.8" />
            <g>
              <Cross3 x={60} y={10.5} h={21} fill={M} stroke={DARK} />
            </g>
          </>
        ),
      };
    case "stars":
      // The Theotokos' veil in blue enamel: a star at the brow and one on each shoulder.
      return {
        defs: (
          <linearGradient id={`${id}v`} x1="0" y1="0" x2="1" y2="1">
            <Stops stops={[[0, "#4d76bd"], [0.45, "#24447a"], [1, "#11234a"]]} />
          </linearGradient>
        ),
        art: (
          <>
            <circle cx="60" cy="60" r="49.2" fill="none" stroke={`url(#${id}v)`} strokeWidth="6" />
            <circle cx="60" cy="60" r="51.6" fill="none" stroke="#a9c4f2" strokeWidth="0.45" opacity="0.6" />
            <circle cx="60" cy="60" r="46.1" fill="none" stroke="#050b1c" strokeWidth="0.6" opacity="0.9" />
            <circle cx="60" cy="60" r="45.5" fill="none" stroke={M} strokeWidth="0.55" />
            <circle cx="60" cy="60" r="52.7" fill="none" stroke={M} strokeWidth="0.8" />
            <g>
              {STAR_POINTS.map((p, i) => (
                <polygon key={i} points={star8(p.x, p.y, i === 0 ? 8.6 : 7)} fill={M} stroke={DARK} strokeWidth="0.35" />
              ))}
            </g>
          </>
        ),
      };
    case "pascha-eggs":
      // Red eggs gathered at the foot, as they are brought to be blessed on the night of Pascha.
      return {
        defs: (
          <>
            <linearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="1">
              <Stops stops={[[0, "#e0525a"], [0.45, "#a71f28"], [1, "#5f0d14"]]} />
            </linearGradient>
            <radialGradient id={`${id}e`} cx="0.35" cy="0.3" r="0.85">
              <Stops stops={[[0, "#f26a62"], [0.5, "#b3242b"], [1, "#5e0c12"]]} />
            </radialGradient>
          </>
        ),
        art: (
          <>
            <circle cx="60" cy="60" r="49.2" fill="none" stroke={`url(#${id}r)`} strokeWidth="4" />
            <circle cx="60" cy="60" r="51.7" fill="none" stroke={M} strokeWidth="0.7" />
            <g>
              {EGGS.map((p, i) => (
                <g key={i} transform={`rotate(${f2(p.a - 90)} ${f2(p.x)} ${f2(p.y)})`}>
                  <ellipse
                    cx={f2(p.x)}
                    cy={f2(p.y + (i === 2 ? 1.2 : 0))}
                    rx={i === 2 ? 5.2 : 4.5}
                    ry={i === 2 ? 6.6 : 5.8}
                    fill={`url(#${id}e)`}
                    stroke="#4a0a0f"
                    strokeWidth="0.35"
                  />
                  <path d={`M${f2(p.x - 3.8)} ${f2(p.y + 0.6)} q1.9-1.7 3.8 0 t3.8 0`} fill="none" stroke="#f3d68a" strokeWidth="0.65" opacity="0.95" />
                  <ellipse cx={f2(p.x - 1.4)} cy={f2(p.y - 2.6)} rx="1.1" ry="1.7" fill="#fff" opacity="0.45" />
                </g>
              ))}
              <Cross3 x={60} y={10.5} h={16} fill={M} stroke={DARK} />
            </g>
          </>
        ),
      };
    case "theophany-dove":
      // The Spirit descending as a dove over the waters of the Jordan.
      return {
        defs: (
          <linearGradient id={`${id}j`} x1="0" y1="0" x2="1" y2="1">
            <Stops stops={[[0, "#d6eefc"], [0.45, "#8fc3e6"], [1, "#4f8ab7"]]} />
          </linearGradient>
        ),
        art: (
          <>
            <circle cx="60" cy="60" r="49.2" fill="none" stroke={`url(#${id}j)`} strokeWidth="3.8" />
            <circle cx="60" cy="60" r="46.9" fill="none" stroke="#fff" strokeWidth="0.4" opacity="0.35" />
            <path d={JORDAN_WAVE} fill="none" stroke="#dcefff" strokeWidth="0.7" opacity="0.8" />
            <g transform="translate(60 10.8) scale(1.38)">
              <path d={DOVE} fill="#fff" stroke="#9fc4e0" strokeWidth="0.45" />
              <circle cx="0" cy="-1.6" r="0.55" fill="#3a5a78" />
            </g>
          </>
        ),
      };
    case "dormition-lilies":
      // The white lilies of the Theotokos rising at both sides of a soft gold ring.
      return {
        defs: null,
        art: (
          <>
            <circle cx="60" cy="60" r="49.2" fill="none" stroke={M} strokeWidth="2.8" />
            <circle cx="60" cy="60" r="51.8" fill="none" stroke="#f3eee2" strokeWidth="0.7" opacity="0.75" />
            <circle cx="60" cy="60" r="46.9" fill="none" stroke={DARK} strokeWidth="0.45" opacity="0.7" />
            <g>
              <Lily a={156} flip={false} gold={M} />
              <Lily a={24} flip gold={M} />
            </g>
          </>
        ),
      };
  }
}

/** A picture this wide or wider shows a season's frame in full. */
const FINE_FROM = 56;

/** The frame alone, sized to sit over an avatar `size` pixels wide. */
export function AvatarFrame({ decoration, size }: { decoration: string | null | undefined; size: number }) {
  const raw = useId();
  if (!isDecoration(decoration)) return null;
  // React ids carry characters that url(#...) does not accept.
  const id = `af${raw.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const outer = size * (120 / 88);
  const inset = (outer - size) / 2;
  const fine = size >= FINE_FROM;
  const { defs, art } = frameArt({ kind: decoration, id, fine });
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={outer}
      height={outer}
      viewBox="0 0 120 120"
      className="pointer-events-none absolute"
      style={{ left: -inset, top: -inset, overflow: "visible" }}
      data-frame={decoration}
      // Said to the guardrails' measure (scripts/mock-check.mjs), which reads only what the page says.
      data-mock-allow="gold mirror"
      data-mock-why="a Plus avatar frame: gold is allowed on a Plus member's profile (noGold.test.ts), and a frame is drawn art centred on the face, the same in Arabic"
    >
      <defs>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="1" y2="1">
          <Stops stops={GOLD} />
        </linearGradient>
        {defs}
      </defs>
      {art}
    </svg>
  );
}
