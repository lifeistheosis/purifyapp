// Draws the film, picture after picture (Purify Wrapped, N85), with the hand that plays the story on the screen: the same
// stones, the same flights, the same lean and light (../stones/wall.ts). It knows no clock: it is told which picture to draw.

import { stonePainter } from "../stones/draw";
import { leanOf, sweepOf, Wall } from "../stones/wall";
import { FILM } from "./plan";
import { platePainter, type PlatePainter } from "./plates";
import { STAGE, type Plate, type Reel, type ReelShot } from "./reel";

/** As on the screen (components/wrapped/wrapped.css): the words come when the stones begin to lie, and go at once. */
const COMES = { words: 0.58, over: 0.78, ms: 320, from: 9 };
const GOES_MS = 130;

const share = (v: number) => Math.min(1, Math.max(0, v));
/** Swift, then long into rest. */
const settle = (v: number) => 1 - (1 - share(v)) ** 3;

export class FilmPainter {
  private readonly wall: Wall;
  private readonly plates: PlatePainter;
  private now = -1;

  constructor(canvas: HTMLCanvasElement | OffscreenCanvas, private readonly reel: Reel, scale: number) {
    const stones = stonePainter(canvas, reel.most);
    if (!stones) throw new Error("no WebGL");
    this.wall = new Wall(stones, reel.most, STAGE, reel.grain);
    this.wall.resize(FILM.w * scale, FILM.h * scale, STAGE);
    stones.color(reel.colors);
    const plates = platePainter(canvas, STAGE);
    if (!plates) throw new Error("no WebGL 2");
    this.plates = plates;
  }

  /** Each in its turn, from the first: a flight begins where the one before it ended. */
  draw(picture: number): void {
    const t = (picture * 1000) / FILM.fps;
    const { shots, sign } = this.reel;
    while (shots[this.now + 1]?.from <= t) {
      // It is landed first, where its last picture fell between two of the film's.
      if (this.now >= 0) this.wall.move(1, t / 1000);
      if (this.now > 0) this.forget(shots[this.now - 1]);
      this.now++;
      this.wall.go(shots[this.now].laid, shots[this.now].way, this.now * 7 + 3);
    }
    const shot = shots[this.now];
    const since = t - shot.from;
    const flown = since / shot.ms;
    const seconds = t / 1000;
    this.wall.move(flown, seconds);
    const turn = leanOf(seconds, flown, this.now % 2 ? 1 : -1);
    this.wall.draw({ seconds, ...turn, sweep: shot.sweep ? sweepOf(since - shot.ms) : -1 });

    const before = shots[this.now - 1];
    const left = 1 - share(since / GOES_MS);
    if (before && left > 0) {
      for (const plate of before.over) this.plates.paint(plate, left, -3 * (1 - left), turn);
      this.plates.paint(before.words, left, -3 * (1 - left));
    }
    const come = (plate: Plate, when: number, turned?: typeof turn) => {
      const seen = settle((since - shot.ms * when) / COMES.ms);
      this.plates.paint(plate, seen, COMES.from * (1 - seen), turned);
    };
    for (const plate of shot.over) come(plate, COMES.over, turn);
    come(shot.words, COMES.words);
    this.plates.paint(sign, 1);
  }

  dispose(): void {
    this.wall.dispose();
  }

  private forget({ words, over }: ReelShot): void {
    for (const plate of [words, ...over]) {
      this.plates.forget(plate);
      plate.of.close();
    }
  }
}
