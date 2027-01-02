// A film with everything in it ready to be drawn (Purify Wrapped, N85): its stones laid, its words and its icons as
// pictures. So it can be handed to a worker, which has no letters and no page. And where things stand on the film's stage.

import type { StoneColors } from "../stones/draw";
import type { Rect } from "../stones/figures";
import type { Stage, Way } from "../stones/flight";
import type { Laid } from "../stones/lay";
import { BOX } from "../stones/shapes";
import { FILM } from "./plan";

/** A picture of something that is not made of stones, and its place on the stage, in points. */
export type Plate = { at: Rect; of: ImageBitmap };

export type ReelShot = {
  laid: Laid;
  way: Way;
  from: number;
  ms: number;
  to: number;
  sweep: boolean;
  words: Plate;
  /** What stands over the stones, and is turned with them. */
  over: Plate[];
};

export type Reel = {
  ms: number;
  shots: ReelShot[];
  /** Whose film it is, at its foot, in every picture. */
  sign: Plate;
  colors: StoneColors;
  /** How many stones there are, and how large one is. */
  most: number;
  grain: number;
};

/** What every line begins at. Two thirds of the way down the words are clear of what other apps lay over a film. */
export const SIDE = 29;
export const WORDS_TOP = 456;
export const SIGN_TOP = 590;

/** Where the pictures' box stands, and how large. */
const K = (FILM.w - SIDE * 2) / BOX.w;
export const ROOM = { k: K, x: SIDE, y: 76 } as const;
export const STAGE: Stage = { w: FILM.w, h: FILM.h, cx: ROOM.x + (BOX.w / 2) * K, cy: ROOM.y + 205 * K };
export const placedOver = ({ x, y, w, h }: Rect): Rect => ({ x: ROOM.x + x * K, y: ROOM.y + y * K, w: w * K, h: h * K });

/** How many pictures it has. */
export const framesOf = (ms: number): number => Math.ceil((ms * FILM.fps) / 1000);
