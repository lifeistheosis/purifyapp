// Plays the story on the screen (Purify Wrapped, N85): the clock, the stones and the order of the scenes. React draws the
// words around it (components/wrapped/WrappedPlayer.tsx) and is told only when a scene changes, never for a frame.
//
// It goes on by itself. A tap goes on at once, and the stones turn in the air towards what comes next from wherever they
// are. Held, all of it stands, and the stones under the finger rise to it: the wall turns a little as the finger goes.
// Where nothing is to move, there is no clock at all: each picture stands there, and waits.

import type { Beat, Scene } from "./story";
import { pavement } from "./stones/day";
import { flatPainter, NO_DAWN, stonePainter, type StoneColors, type StonePainter } from "./stones/draw";
import { eyeOf, type Stage } from "./stones/flight";
import type { Laid } from "./stones/lay";
import type { Hand, Picture } from "./stones/pictures";
import { BOX, placed } from "./stones/shapes";
import { Wall } from "./stones/wall";

/** The stones of a good phone, and of an old one: larger, and half as many. */
export const HANDS = { full: { pitch: 6.4, most: 2600 }, few: { pitch: 8.8, most: 1400 } } as const;

export type Place = { scene: number; beat: number };

/** The room the stones have: the whole stage, and where on it the pictures' box stands, `k` times its size. */
export type Room = { stage: Stage; k: number; x: number; y: number; dpr: number };

export function roomOf(whole: { width: number; height: number }, box: { left: number; top: number; width: number; height: number }, dpr: number): Room {
  const k = Math.max(0.2, Math.min(box.width / BOX.w, box.height / BOX.h));
  const x = box.left + (box.width - BOX.w * k) / 2;
  // On a tall phone it stands a little nearer to its words than to the tracks.
  const y = box.top + (box.height - BOX.h * k) * 0.6;
  return { stage: { w: whole.width, h: whole.height, cx: x + (BOX.w / 2) * k, cy: y + 205 * k }, k, x, y, dpr };
}

/** How the whole wall is turned at a moment: a little, always, as if the reader shifted their weight; further in a flight. */
export function leanOf(seconds: number, flight: number, side: 1 | -1): { yaw: number; pitch: number } {
  const air = Math.sin(Math.PI * Math.min(1, Math.max(0, flight)));
  return { yaw: 0.036 * Math.sin(seconds * 0.43) + 0.17 * air * side, pitch: 0.022 * Math.sin(seconds * 0.31 + 1) - 0.05 * air };
}

/** The stones pave the whole wall, and the light that turns it to another page goes up over it. */
const PAVE_MS = 1700;
const DAWN_MS = 720;
const TURN_MS = PAVE_MS + DAWN_MS;

/** Where the band of light is, so long after the stones were set. */
export const sweepOf = (since: number): number => (since > 0 && since < 1200 ? -0.15 + (since / 1200) * 1.3 : -1);

export type PlayOptions = {
  canvas: HTMLCanvasElement;
  /** What stands over the stones, in one layer: it is turned with the wall it stands in. */
  over: HTMLElement;
  story: readonly Scene[];
  family: string;
  /** Nothing moves: motion is off, or there is no clock to follow. */
  still: boolean;
  /** An old phone: fewer stones from the first. */
  slow: boolean;
  /** `before`: how long the wall takes to turn to another page first. */
  onPlace: (place: Place, before: number) => void;
  /** The wall is a white page from now on, or dark again (`on`: and turns once more, its reader has gone back meanwhile);
   *  and what its colors are on either. */
  onDay: (day: boolean, on: boolean) => void;
  colorsOf: (day: boolean) => StoneColors;
  /** How much of a scene has been told, 0 to 1: its thin track at the top. */
  onFill: (scene: number, share: number) => void;
  onTick: (strength: "light" | "medium") => void;
};

export class Play {
  private readonly painter: StonePainter;
  private wall!: Wall;
  private hand: Hand;
  private room: Room | null = null;
  private place: Place = { scene: 0, beat: 0 };
  private clock = 0;
  private seconds = 0;
  private last = 0;
  private raf = 0;
  private frame = 0;
  private held = new Set<string>();
  private side: 1 | -1 = 1;
  /** A finger that rests on the wall: where it is, and how far it has gone since it came down. */
  private finger: { x: number; y: number; x0: number; y0: number; on: boolean } = { x: 0, y: 0, x0: 0, y0: 0, on: false };
  private rise = 0;
  private yaw = 0;
  private pitch = 0;
  /** How the wall is turned now: it follows its own slow turning, and never jumps when a tap cuts a flight short. */
  private lean = { yaw: 0, pitch: 0 };
  /** The wall is a white page; and how long it has been turning to the other, while it does. */
  private day = false;
  private turning: number | null = null;
  /** The light that comes up over it then, in the color of the page it leaves. */
  private dawn: { to: StoneColors["ground"]; at: number } | undefined;
  private ticked = false;
  private ahead: Generator<void, Laid, void> | null = null;
  private aheadKey = "";
  private readonly kept = new Map<string, Laid>();
  /** How long the frames of a flight took, until there are enough of them to say whether this phone keeps up. */
  private took: number[] | null = [];
  readonly still: boolean;

  constructor(private readonly o: PlayOptions) {
    const base = o.slow ? HANDS.few : HANDS.full;
    this.hand = { ...base, family: o.family };
    const live = o.still ? null : stonePainter(o.canvas, base.most);
    // A canvas that was asked for WebGL gives no plain one, so a phone without it stands still from the start.
    this.painter = live ?? flatPainter(o.canvas) ?? { paint: () => {}, size: () => {}, color: () => {}, dispose: () => {} };
    this.still = !live;
    this.painter.color(o.colorsOf(false));
  }

  /** Where the room is, at the start and each time it changes. */
  measure(room: Room): void {
    const first = !this.room;
    this.room = room;
    if (first) this.wall = new Wall(this.painter, this.hand.most, room.stage, this.hand.pitch * room.k);
    this.wall.resize(Math.round(room.stage.w * room.dpr), Math.round(room.stage.h * room.dpr), room.stage);
    if (first) {
      this.arrive({ scene: 0, beat: 0 });
      this.last = performance.now();
      if (!this.still) this.raf = requestAnimationFrame(this.tick);
      return;
    }
    // The phone was turned: the picture stands in its new place, on its own page, and the story goes on from there.
    if (this.turning !== null) this.turned();
    if (!!this.beat.day !== this.day) this.turned();
    this.wall.stand(this.laid(this.beat.picture));
    this.clock = Math.max(this.clock, this.beat.ms);
    if (this.still) this.wall.draw({ seconds: 1 });
  }

  get measured(): boolean {
    return this.room !== null;
  }

  /** The year has been put together: the story that began with one stone goes on. One that is asked for again begins again. */
  tell(story: readonly Scene[]): void {
    this.o.story = story;
    if (!story[this.place.scene]?.beats[this.place.beat]) this.again();
  }

  /** On by one picture, or back by one. */
  step(by: 1 | -1): void {
    const { scene, beat } = this.place;
    const { story } = this.o;
    if (by === 1) {
      if (beat + 1 < story[scene].beats.length) this.arrive({ scene, beat: beat + 1 });
      else if (scene + 1 < story.length) this.arrive({ scene: scene + 1, beat: 0 });
    } else if (beat) this.arrive({ scene, beat: beat - 1 });
    else if (scene) this.arrive({ scene: scene - 1, beat: story[scene - 1].beats.length - 1 });
    else this.arrive({ scene: 0, beat: 0 });
  }

  again(): void {
    this.arrive({ scene: 0, beat: 0 });
  }

  /** Held by a finger, by the button, or by a page that lies over it: it goes on once nobody holds it. */
  hold(by: string, on: boolean): void {
    if (on) this.held.add(by);
    else this.held.delete(by);
  }

  /** A finger came down on the wall, or goes over it. */
  touch(x: number, y: number): void {
    if (this.finger.on) Object.assign(this.finger, { x, y });
    else this.finger = { x, y, x0: x, y0: y, on: true };
  }

  letGo(): void {
    this.finger.on = false;
  }

  stop(): void {
    cancelAnimationFrame(this.raf);
    this.painter.dispose();
  }

  private get beat(): Beat {
    return this.o.story[this.place.scene].beats[this.place.beat];
  }

  private arrive(place: Place): void {
    this.place = place;
    this.clock = 0;
    this.ticked = false;
    this.side = this.side === 1 ? -1 : 1;
    const turns = !!this.beat.day !== this.day;
    if (this.still) {
      if (turns) this.turned();
      this.wall.stand(this.laid(this.beat.picture));
      this.wall.draw({ seconds: 1 });
    } else if (this.turning === null) {
      if (turns) this.pave();
      else this.begin();
    } else if (!turns && this.turning < PAVE_MS) {
      // Back again before the light came: the stones turn round in the air.
      this.turning = null;
      this.dawn = undefined;
      this.begin();
    } // Otherwise it turns to its end, and goes on to wherever the reader is by then.
    const { beats } = this.o.story[place.scene];
    for (let i = 0; i < this.o.story.length; i++) this.o.onFill(i, i < place.scene ? 1 : i > place.scene ? 0 : this.still ? (place.beat + 1) / beats.length : place.beat / beats.length);
    this.o.onPlace(place, this.turning === null ? 0 : TURN_MS - this.turning + (turns ? 0 : TURN_MS));
  }

  /** The stones set out for the picture of this place. */
  private begin(): void {
    const { scene, beat } = this.place;
    this.wall.go(this.laid(this.beat.picture), this.beat.way, scene * 7 + beat + 3);
  }

  /** The stones pave the whole wall, and the light will come up over it. */
  private pave(): void {
    this.turning = 0;
    this.dawn = { to: this.o.colorsOf(!this.day).ground, at: NO_DAWN };
    this.wall.go(pavement(this.room!.stage, this.hand.most), "pave", 4);
  }

  /** The other page: the stones that covered it are gone with the old one, and nothing of it was seen. */
  private turned(): void {
    this.turning = null;
    this.dawn = undefined;
    this.day = !this.day;
    this.o.onDay(this.day, !!this.beat.day !== this.day);
    this.painter.color(this.o.colorsOf(this.day));
    this.wall.clear();
  }

  private turn(dt: number): void {
    const now = (this.turning = this.turning! + dt);
    if (now < TURN_MS) {
      this.wall.move(Math.min(1, now / PAVE_MS), this.seconds);
      this.dawn!.at = NO_DAWN + (Math.max(0, now - PAVE_MS) / DAWN_MS) * 1.45;
    } else {
      this.turned();
      if (!!this.beat.day === this.day) this.begin();
      else this.pave();
    }
    this.draw(0, 0, dt);
  }

  /** A picture as it stands in the room. Laid now when it was not laid ahead. */
  private laid(picture: Picture): Laid {
    const r = this.room!;
    let l = this.kept.get(picture.key);
    if (!l) {
      const steps = this.aheadKey === picture.key && this.ahead ? this.ahead : picture.steps(this.hand);
      for (;;) {
        const { done, value } = steps.next();
        if (done) {
          l = value;
          break;
        }
      }
      this.kept.set(picture.key, l);
    }
    return placed(l, r.k, r.x, r.y);
  }

  /** What comes next is laid while this picture stands, a little in each frame. */
  private layAhead(): void {
    const { scene, beat } = this.place;
    const next = this.o.story[scene].beats[beat + 1] ?? this.o.story[scene + 1]?.beats[0];
    if (!next || this.kept.has(next.picture.key)) return;
    if (this.aheadKey !== next.picture.key || !this.ahead) {
      this.aheadKey = next.picture.key;
      this.ahead = next.picture.steps(this.hand);
    }
    const { done, value } = this.ahead.next();
    if (!done) return;
    this.kept.set(next.picture.key, value);
    this.ahead = null;
  }

  /** How far the wall answers a finger now: it comes to it, and goes back, in its own time. */
  private answer(dt: number): boolean {
    const { on, x, y, x0, y0 } = this.finger;
    const w = this.room?.stage.w ?? 1;
    const go = (from: number, to: number, ms: number) => from + (to - from) * (1 - Math.exp(-dt / ms));
    this.rise = go(this.rise, on ? 1 : 0, on ? 150 : 110);
    this.yaw = go(this.yaw, on ? Math.max(-0.5, Math.min(0.5, ((x - x0) / w) * 0.9)) : 0, 90);
    this.pitch = go(this.pitch, on ? Math.max(-0.4, Math.min(0.4, ((y0 - y) / w) * 0.7)) : 0, 90);
    return on || this.rise > 0.004 || Math.abs(this.yaw) + Math.abs(this.pitch) > 0.001;
  }

  private draw(t: number, since: number, dt: number): void {
    const { stage } = this.room!;
    const to = leanOf(this.seconds, t, this.side);
    const near = 1 - Math.exp(-dt / 70);
    this.lean = { yaw: this.lean.yaw + (to.yaw - this.lean.yaw) * near, pitch: this.lean.pitch + (to.pitch - this.lean.pitch) * near };
    const yaw = this.lean.yaw + this.yaw;
    const pitch = this.lean.pitch + this.pitch;
    this.wall.draw({ seconds: this.seconds, yaw, pitch, sweep: this.beat.sweep && !this.dawn ? sweepOf(since) : -1, finger: [this.finger.x, this.finger.y, this.rise], dawn: this.dawn });
    // In the same space as the stones: the same eye, and the same turn about the same middle.
    this.o.over.style.transform = `perspective(${eyeOf(stage)}px) rotateX(${pitch}rad) rotateY(${yaw}rad)`;
  }

  private readonly tick = (now: number): void => {
    this.raf = requestAnimationFrame(this.tick);
    const dt = Math.min(50, Math.max(0, now - this.last));
    this.last = now;
    const touched = this.answer(dt);
    const beat = this.beat;
    if (this.held.size) {
      if (touched) this.draw(this.clock / beat.ms, this.clock - beat.ms, dt);
      return;
    }
    this.seconds += dt / 1000;
    if (this.turning !== null) return this.turn(dt);
    this.clock += dt;
    const t = this.clock / beat.ms;
    const since = this.clock - beat.ms;
    if (t < 1) this.watch(dt);
    this.wall.move(t, this.seconds);
    if (!this.ticked && t > 0.96) {
      this.ticked = true;
      if (beat.tick) this.o.onTick(beat.tick);
    }
    // While only the light moves, every second frame is enough.
    this.frame++;
    if (touched || t < 1 || !this.wall.rests || since < 1400 || this.frame % 2 === 0) this.draw(t, since, dt);
    if (since > 60) this.layAhead();
    const { beats } = this.o.story[this.place.scene];
    const whole = beats.reduce((sum, b) => sum + b.ms + Math.min(b.hold, 4000), 0);
    const told = beats.slice(0, this.place.beat).reduce((sum, b) => sum + b.ms + Math.min(b.hold, 4000), 0);
    this.o.onFill(this.place.scene, Math.min(1, (told + this.clock) / whole));
    // The last picture stands for as long as the reader looks at it.
    if (since >= beat.hold && !(this.place.scene === this.o.story.length - 1 && this.place.beat === beats.length - 1)) this.step(1);
  };

  /** A phone that cannot keep up is given fewer, larger stones from the next picture on, and a coarser canvas at once. */
  private watch(dt: number): void {
    if (!this.took || dt <= 0) return;
    this.took.push(dt);
    if (this.took.length < 60) return;
    const middle = this.took.sort((a, b) => a - b)[30];
    this.took = null;
    if (middle < 27 || !this.room) return;
    this.hand = { ...HANDS.few, family: this.hand.family };
    this.kept.clear();
    this.ahead = null;
    this.room = { ...this.room, dpr: 1 };
    this.wall.resize(Math.round(this.room.stage.w), Math.round(this.room.stage.h), this.room.stage);
  }
}
