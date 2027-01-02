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
import { atOnce, type Laid, type Steps } from "./stones/lay";
import type { Rect } from "./stones/figures";
import { laidBy, type Hand } from "./stones/pictures";
import { FILM_FRAME } from "./stones/scenery";
import { BOX, placed } from "./stones/shapes";
import { leanOf, sweepOf, Wall } from "./stones/wall";

/** The stones of a good phone, and of an old one: larger, and half as many. */
export const HANDS = { full: { pitch: 6.4, most: 2600 }, few: { pitch: 8.8, most: 1400 } } as const;

export type Place = { scene: number; beat: number };

/** Where on the stage the pictures' box stands, `k` times its size. */
type Stands = { k: number; x: number; y: number };
/** The room the stones have: the whole stage, the box on it, the box where the words under it begin higher, and where the
 *  film's wall takes all there is. `rise`: how much higher words may begin under any picture, and none of it is covered. */
export type Room = Stands & { stage: Stage; dpr: number; raised: Stands; film: Stands; rise: number };
type Box = { left: number; top: number; width: number; height: number };

function stands({ left, top, width, height }: Box, { x, y, w, h }: Rect): Stands {
  const k = Math.max(0.2, Math.min(width / w, height / h));
  // On a tall phone it stands a little nearer to its words than to the tracks.
  return { k, x: left + (width - w * k) / 2 - x * k, y: top + (height - h * k) * 0.6 - y * k };
}

/** The wave of the last picture comes out of its box towards the eye. On a phone there is room over it; on a larger screen
 *  the box takes all there is, so the wave is given room of its own there, and stays clear of the tracks. */
const WAVE = { x: 0, y: -50, w: BOX.w, h: BOX.h + 50 };
const LARGE = 1.3;

/** `lift`: how much higher the words begin where something is done under them, as under the film. */
export function roomOf(whole: { width: number; height: number }, { left, top, width, height }: Box, lift: number, dpr: number): Room {
  const box = { x: 0, y: 0, ...BOX };
  const at = stands({ left, top, width, height }, box);
  const higher = { left, top, width, height: height - lift };
  return {
    ...at,
    stage: { w: whole.width, h: whole.height, cx: at.x + (BOX.w / 2) * at.k, cy: at.y + 205 * at.k },
    dpr,
    raised: stands(higher, at.k > LARGE ? WAVE : box),
    film: stands(higher, FILM_FRAME),
    rise: Math.max(0, Math.min((lift * 6) / 7, top + height - at.y - BOX.h * at.k)),
  };
}

/** What a room is to the stones, in tenths of a point. How fine the canvas is does not move them. */
const sizeOf = ({ k, x, y, film, stage }: Room): string => [k * 360, x, y, film.k * 360, film.x, film.y, stage.w, stage.h].map((n) => Math.round(n * 10)).join(" ");

/** The stones pave the whole wall, and the light that turns it to another page goes up over it. */
const PAVE_MS = 1700;
const DAWN_MS = 720;
const TURN_MS = PAVE_MS + DAWN_MS;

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
  /** Every stone of it lies. What they were laid with: a film is laid with the same (./film/prepare.ts). */
  onLanded: (place: Place, hand: Hand) => void;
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
  /** Every stone of this picture lies, and it was said (onLanded). */
  private landed = false;
  /** Once it lies, the wall stands quite still: the phone is busy with something else. */
  private rests = false;
  private ahead: Steps<Laid> | null = null;
  private aheadKey = "";
  private kept: Map<string, Laid>;
  /** How long the frames of a flight took, until there are enough of them to say whether this phone keeps up. */
  private took: number[] | null = [];
  readonly still: boolean;

  constructor(private readonly o: PlayOptions) {
    const base = o.slow ? HANDS.few : HANDS.full;
    this.hand = { ...base, family: o.family };
    this.kept = laidBy(this.hand);
    const live = o.still ? null : stonePainter(o.canvas, base.most);
    // A canvas that was asked for WebGL gives no plain one, so a phone without it stands still from the start.
    this.painter = live ?? flatPainter(o.canvas) ?? { paint: () => {}, size: () => {}, color: () => {}, dispose: () => {} };
    this.still = !live;
    this.painter.color(o.colorsOf(false));
  }

  /** Where the room is, at the start and each time it changes. */
  measure(room: Room): void {
    const first = !this.room;
    // A page says how large it is once more as soon as it is watched: with nothing moved, what flies goes on flying.
    if (this.room && sizeOf(this.room) === sizeOf(room)) return;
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
    this.wall.stand(this.laid(this.beat));
    this.clock = Math.max(this.clock, this.beat.ms);
    if (this.still) this.wall.draw({ seconds: 1 });
  }

  get measured(): boolean {
    return this.room !== null;
  }

  /** The year has been put together: the story that began with one stone goes on. One that is asked for again begins again. */
  tell(story: readonly Scene[]): void {
    const { scene, beat } = this.place;
    const was = this.o.story;
    this.o.story = story;
    if (!story[scene]?.beats[beat]) this.again();
    // Another stands in its place now.
    else if (story[scene].id !== was[scene].id) this.arrive(this.place);
    // It had ended on a picture that waited for the reader. They have answered, and it goes on.
    else if (scene === was.length - 1 && scene < story.length - 1 && beat === story[scene].beats.length - 1 && was[scene].beats[beat]?.hold === Infinity) this.step(1);
  }

  /** While something else needs the phone, no light goes over a wall that lies. */
  rest(on: boolean): void {
    this.rests = on;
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
    this.landed = false;
    this.side = this.side === 1 ? -1 : 1;
    const turns = !!this.beat.day !== this.day;
    if (this.still) {
      if (turns) this.turned();
      this.wall.stand(this.laid(this.beat));
      this.wall.draw({ seconds: 1 });
      queueMicrotask(() => this.lie());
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

  private lie(): void {
    if (this.landed) return;
    this.landed = true;
    this.o.onLanded(this.place, this.hand);
  }

  /** The stones set out for the picture of this place. */
  private begin(): void {
    const { scene, beat } = this.place;
    this.wall.go(this.laid(this.beat), this.beat.way, scene * 7 + beat + 3);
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
  private laid({ picture, framed, raised }: Beat): Laid {
    const room = this.room!;
    const r = framed ? room.film : raised ? room.raised : room;
    let l = this.kept.get(picture.key);
    if (!l) {
      l = atOnce(this.aheadKey === picture.key && this.ahead ? this.ahead : picture.steps(this.hand));
      this.kept.set(picture.key, l);
    }
    return placed(l, r.k, r.x, r.y);
  }

  /** What comes next is laid while this picture stands, in a third of each frame: on an older phone both are longer. */
  private layAhead(dt: number): void {
    const { scene, beat } = this.place;
    const next = this.o.story[scene].beats[beat + 1] ?? this.o.story[scene + 1]?.beats[0];
    if (!next || this.kept.has(next.picture.key)) return;
    if (this.aheadKey !== next.picture.key || !this.ahead) {
      this.aheadKey = next.picture.key;
      this.ahead = next.picture.steps(this.hand);
    }
    for (const until = performance.now() + Math.max(5, dt / 3); performance.now() < until; ) {
      const { done, value } = this.ahead.next();
      if (!done) continue;
      this.kept.set(next.picture.key, value);
      this.ahead = null;
      return;
    }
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
    if (touched || t < 1 || !this.wall.rests || since < 1400 || (!this.rests && this.frame % 2 === 0)) this.draw(t, since, dt);
    if (since > 60) {
      this.lie();
      this.layAhead(dt);
    }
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
    this.kept = laidBy(this.hand);
    this.ahead = null;
    this.room = { ...this.room, dpr: 1 };
    this.wall.resize(Math.round(this.room.stage.w), Math.round(this.room.stage.h), this.room.stage);
  }
}
