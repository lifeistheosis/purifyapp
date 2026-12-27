/**
 * How a gift's box opens (components/gifts/TiedBox.tsx): where each of its sides stands, where the reader stands, and
 * the pose of everything at each moment. docs/plans/v2.1/gift-box/README.md has the reasons.
 *
 * You stand in front of a box and above it. Its cord is untied, its lid lifts, and you lean over it as the card inside
 * comes up to you, until the card faces you at its own size. So the movement is one: your own.
 *
 * EVERY SIDE CARRIES ITS WHOLE TRANSFORM, where you stand and then where the side is, and they are painted in the order
 * they are listed. Nothing asks the browser to sort them (`preserve-3d`): Chromium sorts sides by cutting each along
 * the others' planes, and lost a piece of the lid as it left. This way nothing is cut, on any phone, and a side's edge
 * stays smooth as it turns.
 *
 * Lengths are CSS pixels at the card's own size. Pure: lib/gifts/__tests__/opening.test.ts.
 */

/** From the tap: the bow is pulled, the knot gives, and the cord leaves (app/globals.css, "Gift box"). The lid moves only after it. */
export const UNTIE_MS = 610;
/** Where in it the knot gives, which the phone's one soft tick is for. */
export const KNOT_GIVES_MS = 340;
/** Then the lid lifts, you lean over, and the card comes up. */
export const LIFT_MS = 920;

/** The box's walls. */
const DEPTH = 92;
/** The lid's own walls. */
const SKIRT = 27;
/** Between the card and the walls, all round. */
const ROOM = 7;
/** How thick a wall is, which is what the rim shows. */
const WALL = 3;
/** How far the lid stands out from the lining. */
const LIP = 6;
/** The floor of the box, behind the card as it rests in front of you at last: the card rises this far. */
const FLOOR = -64;
const RIM = FLOOR + DEPTH;
/** The top of the lid while it is on. */
export const LID_TOP = RIM + WALL;

/** How far away you stand. */
const EYE = 1300;
/** Before the box, looking down on it, and it a little turned. */
const TILT = 57;
const TURN = -24;
/** Over the open box you still stand this far before the middle of it, so its far wall shows more than the near one: a box, and not a picture's frame. */
const BEFORE = 260;

/** Tied and closed; the cord coming off; the lid lifting; and the card in front of its box, where it stays. */
export type BoxPhase = "sealed" | "untied" | "lifting" | "open";
export type Size = { w: number; h: number };
/** Where the closed box is drawn from: moved, and made smaller, from where the card will rest. */
export type Pose = { x: number; y: number; s: number };
export type Side = Size & { name: string; at: string; part: "inside" | "outside" | "lid" };

const px = (n: number) => `${+n.toFixed(2)}px`;
const deg = (n: number) => `${+n.toFixed(3)}deg`;
const put = (x: number, y: number, z: number, turn = "") => `translate3d(${px(x)},${px(y)},${px(z)})${turn && ` ${turn}`}`;

/** The box's sides round a card of this size, each centred on it, in the order they are painted. */
export function sides(card: Size): Side[] {
  const w = card.w + ROOM * 2;
  const h = card.h + ROOM * 2;
  const wall = FLOOR + DEPTH / 2;
  // The lid's own walls run a hair under its top, which is painted over them, or the red shows along the edge.
  const skirt = LID_TOP - SKIRT / 2 + 0.75;
  return [
    { name: "floor", part: "inside", w, h, at: put(0, 0, FLOOR) },
    { name: "back", part: "inside", w: w + 2, h: DEPTH, at: put(0, -h / 2, wall, "rotateX(-90deg)") },
    { name: "right", part: "inside", w: DEPTH, h: h + 2, at: put(w / 2, 0, wall, "rotateY(-90deg)") },
    { name: "left", part: "inside", w: DEPTH, h: h + 2, at: put(-w / 2, 0, wall, "rotateY(90deg)") },
    { name: "front", part: "inside", w: w + 2, h: DEPTH, at: put(0, h / 2, wall, "rotateX(90deg)") },
    { name: "outer-left", part: "outside", w: DEPTH, h: h + WALL * 2, at: put(-w / 2 - WALL, 0, wall, "rotateY(-90deg)") },
    // A hair wider than the box, over the corner it shares with the left wall, or the red floor shows through the seam.
    { name: "outer-front", part: "outside", w: w + WALL * 2 + 1.5, h: DEPTH, at: put(0, h / 2 + WALL, wall, "rotateX(-90deg)") },
    { name: "rim", part: "outside", w: w + WALL * 2, h: h + WALL * 2, at: put(0, 0, RIM) },
    { name: "lid-left", part: "lid", w: SKIRT + 1.5, h: h + LIP * 2, at: put(-w / 2 - LIP, 0, skirt, "rotateY(-90deg)") },
    { name: "lid-front", part: "lid", w: w + LIP * 2, h: SKIRT + 1.5, at: put(0, h / 2 + LIP, skirt, "rotateX(-90deg)") },
    { name: "lid-top", part: "lid", w: w + LIP * 2, h: h + LIP * 2, at: put(0, 0, LID_TOP) },
  ];
}

/** Where the cord lies: down the front wall and the lid's front, over the lid in two halves, and its bow. */
export function cord(card: Size) {
  const h = card.h + ROOM * 2;
  const edge = h / 2 + LIP;
  // From the foot of the lid's front it falls to the foot of the wall, which stands further in.
  const fall = LID_TOP - SKIRT - FLOOR;
  const back = (Math.atan2(LIP - WALL, fall) * 180) / Math.PI;
  return {
    wall: { w: 20, h: fall + 1, at: put(0, h / 2 + (LIP + WALL) / 2 + 1, FLOOR + fall / 2, `rotateX(${deg(-90 - back)})`) },
    skirt: { w: 20, h: SKIRT + 1, at: put(0, edge + 1, LID_TOP - SKIRT / 2, "rotateX(-90deg)") },
    lid: { w: card.w + ROOM * 2 + LIP * 2, h: edge * 2 + 1.5, at: put(0, 0.75, LID_TOP + 1) },
    shadow: put(0, 0, LID_TOP + 1),
    loops: [put(0, 0, LID_TOP + 5, "rotateX(-22deg) rotateY(14deg) rotateZ(-8deg)"), put(0, 0, LID_TOP + 5, "rotateX(-22deg) rotateY(-14deg) rotateZ(4deg)")],
    knot: put(0, 0, LID_TOP + 9),
  };
}

/** The card, lying on the floor and as it rests in front of you. */
export const CARD_IN = put(0, 0, FLOOR);
export const CARD_OUT = put(0, 0, 0);

const mix = (a: number, b: number, p: number) => a + (b - a) * p;
/** How much of a..b has gone by at t, from 0 to 1. */
const gone = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));

/** A cubic-bezier curve, as CSS reads one. */
export function curve(x1: number, y1: number, x2: number, y2: number): (x: number) => number {
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0;
    let hi = 1;
    let t = x;
    for (let i = 0; i < 24; i++) {
      t = (lo + hi) / 2;
      const u = 1 - t;
      if (3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t < x) lo = t;
      else hi = t;
    }
    const u = 1 - t;
    return 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t;
  };
}

/** Where you stand: 0 is before the closed box, 1 is over the open one. The same list of moves at both ends, so it runs evenly. */
export function view(p: Pose, lean = 0): string {
  const before = BEFORE * lean;
  return `${put(mix(p.x, 0, lean), mix(p.y, 0, lean) + before, 0)} perspective(${EYE}px) ${put(0, -before, 0)} scale(${+mix(p.s, 1, lean).toFixed(4)}) rotateX(${deg(mix(TILT, 0, lean))}) rotateZ(${deg(mix(TURN, 0, lean))})`;
}

const [turn, tilt] = [TURN, TILT].map((d) => (d * Math.PI) / 180);

/** How what lies on the closed lid is seen: where its own x and its own y fall on the screen. The cord is laid by it (./cord.ts). */
export const ON_LID = [Math.cos(turn), Math.sin(turn) * Math.cos(tilt), -Math.sin(turn), Math.cos(turn) * Math.cos(tilt)] as const;

/** The closed box on the screen at its card's own size: the corners of its lid and its foot, seen from where you stand. */
function outline(card: Size) {
  const w = card.w / 2 + ROOM + LIP;
  const h = card.h / 2 + ROOM + LIP;
  const seen = [-w, w].flatMap((x) =>
    [-h, h].flatMap((y) =>
      [FLOOR, LID_TOP].map((z) => {
        const x1 = x * Math.cos(turn) - y * Math.sin(turn);
        const y1 = x * Math.sin(turn) + y * Math.cos(turn);
        const near = EYE / (EYE - (y1 * Math.sin(tilt) + z * Math.cos(tilt)));
        return [x1 * near, (y1 * Math.cos(tilt) - z * Math.sin(tilt)) * near];
      }),
    ),
  );
  const xs = seen.map((p) => p[0]);
  const ys = seen.map((p) => p[1]);
  return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), foot: Math.max(...ys) };
}

/** The closed box, as wide as `room.w` or as high as `room.h` at most, its middle on the middle of where the card will rest. */
export function closedPose(card: Size, room: Size): Pose & { high: number } {
  const o = outline(card);
  const s = Math.min(room.w / (o.right - o.left), room.h / (o.foot - o.top), 1);
  return { x: (-s * (o.left + o.right)) / 2, y: (-s * (o.top + o.foot)) / 2, s, high: s * (o.foot - o.top) };
}

/** Between the closed box and its name, and the least over and under the two. */
const NAME_GAP = 40;
const EDGE = 28;
/** Between the name and the words under it (app/globals.css, .giftbox-sorry), and under those. */
const WORDS_GAP = 8;
const WORDS_EDGE = 12;

/**
 * Where the closed box and its name stand: the two as one, in the middle of what the window shows over its button and a
 * little high, which is where the eye puts the middle. A long line on the card makes a longer box, so the whole of it
 * is drawn smaller until it fits. Everything is measured from the top of the window; `rest` is the middle of the card
 * as it will lie open, and `name` is how tall the name is. `words` is how tall what may have to be said under it is, if
 * the box does not open: a window too small for them has a smaller box, so they never stand on the button.
 */
export function closedPlace(card: Size, seen: { top: number; foot: number }, rest: number, name: number, words = 0): { pose: Pose; name: number } {
  const tall = seen.foot - seen.top;
  const under = Math.max(EDGE, WORDS_GAP + words + WORDS_EDGE);
  const { high, ...pose } = closedPose(card, { w: card.w * 0.925, h: Math.max(80, tall - NAME_GAP - name - EDGE - under) });
  const left = tall - high - NAME_GAP - name;
  const top = seen.top + Math.max(EDGE, Math.min(left / 2 - tall * 0.02, left - under));
  return { pose: { ...pose, y: pose.y + top + high / 2 - rest }, name: top + high + NAME_GAP };
}

const LEAN = curve(0.5, 0, 0.14, 1);
const UP = curve(0.45, 0, 0.55, 1);
const AWAY = curve(0.5, 0, 0.75, 0.7);
const RISE = curve(0.4, 0, 0.2, 1);

/** The lid at t: straight up until it is clear of the walls, then back and out of sight, its front a little lower. */
function lid(t: number): string {
  const up = UP(gone(t, 0, 260));
  const away = AWAY(gone(t, 150, 640));
  return put(0, -880 * away, 40 * up + 90 * away, `rotateX(${deg(-10 * away)})`);
}

const STEPS = 46;

/** One side's keyframes for the whole lift, to be run evenly: every side is given the same moments, so they move as one. */
export function liftFrames(p: Pose, what: Side["part"] | "card", at = ""): Keyframe[] {
  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const t = (LIFT_MS * i) / STEPS;
    const you = view(p, LEAN(gone(t, 60, LIFT_MS)));
    if (what === "card") return { transform: `${you} ${put(0, 0, mix(FLOOR, 0, RISE(gone(t, 330, LIFT_MS - 20))))}` };
    if (what === "lid") return { transform: `${you} ${lid(t)} ${at}`, opacity: 1 - gone(t, 520, 640) };
    return { transform: `${you} ${at}` };
  });
}
