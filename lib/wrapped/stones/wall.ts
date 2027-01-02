// The wall: the stones as they stand now, and the flight they are on (Purify Wrapped, N85). The screen and the video each
// hold one. It knows no clock either: whoever holds it says what moment it is.

import type { Laid } from "./lay";
import type { Light, StonePainter } from "./draw";
import { copyStones, Flight, inTheDark, type Stage, type Stones, type Way } from "./flight";

export class Wall {
  private stones: Stones;
  private flight: Flight | null = null;
  /** Every stone has been set. */
  private landed = false;
  /** They have moved since they were last drawn. */
  private moved = true;

  constructor(
    private readonly painter: StonePainter,
    readonly most: number,
    private stage: Stage,
    private readonly grain: number,
  ) {
    this.stones = inTheDark(most, stage, grain);
  }

  /** The room changed its size (a phone turned on its side): the next picture is told to stand there. */
  resize(width: number, height: number, stage: Stage): void {
    this.stage = stage;
    this.painter.size(width, height, stage);
    this.moved = true;
  }

  /** Begin a flight, from wherever the stones are now. */
  go(target: Laid, way: Way, seed?: number): void {
    this.flight = new Flight(copyStones(this.stones), target, way, this.stage, seed);
    this.landed = false;
  }

  /** The picture stands there, and no flight was seen. */
  stand(target: Laid): void {
    this.stones = inTheDark(this.most, this.stage, this.grain);
    this.go(target, "gather");
    this.move(1, 0);
  }

  /** All of them in the dark again, and nothing was seen of it: the page they lay on is another. */
  clear(): void {
    this.stones = inTheDark(this.most, this.stage, this.grain);
    this.flight = null;
    this.moved = true;
  }

  /** Put the stones where they are at `t` of their flight; `seconds` moves what lives in the picture. */
  move(t: number, seconds: number): void {
    if (!this.flight || this.rests) return;
    this.flight.at(Math.min(1, t), this.stones, seconds);
    this.landed = t >= 1;
    this.moved = true;
  }

  /** Nothing in it moves but the light. */
  get rests(): boolean {
    return this.landed && !this.flight?.lives;
  }

  draw(light: Light): void {
    this.painter.paint(this.stones, light, this.moved);
    this.moved = false;
  }

  dispose(): void {
    this.painter.dispose();
  }
}
