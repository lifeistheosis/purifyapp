// The pictures of Purify Wrapped (N85), each in a box of 360 by 440 points: what the stones lay (./shapes.ts). Drawn here
// by hand, in a few lines each, so the apps carry no file for them.

import { Pile, type Laid } from "./lay";
import { BOX, laying, lineLayers, MARBLE, sizeFor, type Ink, type Layer } from "./shapes";

/** What a picture is laid with: the letters it uses, how large its stones are, and how many there are. */
export type Hand = { family: string; pitch: number; most: number };

/** A picture, laid step by step so that the screen is never held. `key` names it: what was laid once is kept. */
export type Picture = { key: string; steps: (hand: Hand) => Generator<void, Laid, void> };

const LAID = new Map<string, Map<string, Laid>>();
/** All that one hand has laid so far, by its key. The screen and the film share it: nothing is laid twice. */
export function laidBy({ pitch, most }: Hand): Map<string, Laid> {
  const hand = `${pitch}.${most}`;
  const all = LAID.get(hand) ?? new Map<string, Laid>();
  LAID.set(hand, all);
  return all;
}

const CX = BOX.w / 2;

const drawn = (key: string, layers: (hand: Hand) => Layer[], grain = 1): Picture => ({
  key,
  steps: (hand) => laying(layers(hand), hand.pitch * grain, hand.most),
});

/** Stones set by a rule, not out of a drawing. */
const set = (key: string, by: (pile: Pile, hand: Hand) => void): Picture => ({
  key,
  *steps(hand) {
    const pile = new Pile();
    by(pile, hand);
    return pile.laid();
  },
});

const circle = (c: Ink, x: number, y: number, r: number) => {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
};

/** What is drawn now is cut out of what is there. */
const cut = (c: Ink, by: () => void) => {
  c.globalCompositeOperation = "destination-out";
  by();
  c.globalCompositeOperation = "source-over";
};

/** One stone, alone. */
export const oneStone = (): Picture => set("one", (pile) => pile.put(CX, 200, 0.12, 30, 30, 1, 0, 0, 0));

/** The year, two and two: as large as the box. */
export const year = (told: number): Picture =>
  drawn(`year-${told}`, ({ family }) => {
    const text = String(told);
    const size = 292;
    return [text.slice(0, 2), text.slice(2)].flatMap((two, i) => lineLayers(two, { cx: CX, base: 211 + i * 222, size, family, cell: 0.625 }));
  });

/** The year on one line, for the door: a strip 360 by 126. */
export const YEAR_STRIP = { w: 360, h: 126 } as const;
export const yearStrip = (told: number): Picture =>
  drawn(`strip-${told}`, (hand) => lineLayers(String(told), { cx: CX, base: 116, size: 150, family: hand.family, cell: 0.6 }).map((l) => ({ ...l, grain: finer(150, hand) })));

/** A number, as large as the box lets it be. */
export const number = (text: string): Picture =>
  drawn(`number-${text}`, (hand) => {
    const { family } = hand;
    const size = Math.min(292, sizeFor(text, { family }, 350, 220));
    return lineLayers(text, { cx: CX, base: 200 + size * 0.35, size, family }).map((l) => ({ ...l, grain: finer(size, hand) }));
  });

/** Small letters have thin strokes: their stones are smaller, so that four rows still follow each. */
export const finer = (size: number, { pitch }: Hand) => Math.min(1, Math.max(0.62, (size * 0.142) / 4 / pitch));

/** The first year's badge: a round of marble, and the one in it. */
export const firstYear = (told: number): Picture =>
  drawn(`first-year-${told}`, ({ family }) => {
    const cy = 204;
    const one = { cx: CX - 6, base: cy + 66, size: 226, family };
    const foot = { cx: CX, base: cy + 116, size: 46, family, weight: 800 };
    const write = (c: Ink, { cx, base, size, weight = 850 }: { cx: number; base: number; size: number; weight?: number }, text: string, wide: number) => {
      c.font = `${weight} ${size}px ${family}`;
      c.textAlign = "center";
      c.lineWidth = wide;
      c.fillText(text, cx, base);
      c.strokeText(text, cx, base);
    };
    return [
      {
        area: [0, cy - 180, 360, 360],
        draw: (c) => {
          circle(c, CX, cy, 176);
          cut(c, () => circle(c, CX, cy, 156));
        },
      },
      {
        area: [20, cy - 160, 320, 320],
        tones: MARBLE.dark,
        draw: (c) => {
          circle(c, CX, cy, 153);
          cut(c, () => {
            write(c, one, "1", 7);
            write(c, foot, String(told), 6);
          });
        },
      },
      ...lineLayers("1", one),
      ...lineLayers(String(told), foot).map((l) => ({ ...l, grain: 0.72 })),
    ];
  });
