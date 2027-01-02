// A picture flown from one place on the screen to another (lib/ui/fly.ts; 2.2, N49): a chant's icon to its corner, the
// small player's picture up into the full one and back, the full player's into the corner of its words.
//
// What a reader would notice if this broke: a picture that jumps as it lifts or lands, two of it at once, one gone for
// good after the flight, a corner that lands too sharp, or a picture blurred on its way up.

import { afterEach, describe, expect, it, vi } from "vitest";

import { GLIDE_EASE } from "@/lib/ui/glide";
import { cornersAt, flyPicture, holdPicture, isHere, pictureIn, placeOf, setBack, setWordsBack, type Place } from "@/lib/ui/fly";

const small: Place = { left: 12, top: 780, width: 48, height: 60, corners: [14, 0, 0, 14] };
const large: Place = { left: 27, top: 120, width: 380, height: 475, corners: [22, 22, 22, 22] };

/** Where a point of a box goes by a transform of `translate(x, y) scale(a, b)`, from the box's own top left corner. */
function moved(transform: string, box: { left: number; top: number; width: number; height: number }) {
  const [, x, y, a, b] = /^translate\((-?[\d.]+)px, (-?[\d.]+)px\) scale\(([\d.]+)(?:, ([\d.]+))?\)$/.exec(transform)!.map(Number);
  return { left: box.left + x, top: box.top + y, width: box.width * a, height: box.height * (b || a) };
}

describe("where a flight starts", () => {
  it("lays what stands in one place exactly over another", () => {
    for (const [from, to] of [[small, large], [large, small]]) {
      const at = moved(setBack(from, to), to);
      expect(at.left).toBeCloseTo(from.left);
      expect(at.top).toBeCloseTo(from.top);
      expect(at.width).toBeCloseTo(from.width);
      expect(at.height).toBeCloseTo(from.height);
    }
  });

  it("lays words by their letters' size, middle on middle, since a line's box does not grow as its letters do", () => {
    const from = { box: { left: 27, top: 600, width: 300, height: 34 }, size: 28, lines: 1 };
    const to = { box: { left: 90, top: 60, width: 250, height: 20 }, size: 17, lines: 1 };
    const at = moved(setWordsBack(from, to), to.box);
    expect(at.width / to.box.width).toBeCloseTo(28 / 17);
    expect(at.left + at.width / 2).toBeCloseTo(from.box.left + 150);
    expect(at.top + at.height / 2).toBeCloseTo(from.box.top + 17);
  });

  it("writes a corner for the size it is drawn at, so it lands as round as what it lands on", () => {
    // The small player's 14, on a picture drawn at the large one's size and made smaller on the way.
    expect(cornersAt([14, 0, 0, 14], 380 / 48)).toBe("110.83px 0px 0px 110.83px");
    expect(cornersAt([22, 22, 22, 22], 1)).toBe("22px 22px 22px 22px");
  });
});

// A screen of a few boxes: enough for a flight, with its Web Animations kept to be read and ended by hand.
type Fake = Record<string, unknown> & { style: Record<string, string> & { removeProperty: (p: string) => void }; runs: { frames: Keyframe[]; o: KeyframeAnimationOptions; end: () => void }[]; kids: Fake[]; gone: boolean };
function fake(box = { left: 0, top: 0, width: 0, height: 0 }, more: Record<string, unknown> = {}): Fake {
  const el = {
    runs: [],
    kids: [],
    gone: false,
    dataset: {},
    attributes: {} as Record<string, string>,
    setAttribute(k: string, v: string) {
      (el.attributes as Record<string, string>)[k] = v;
    },
    removeAttribute() {},
    append: (...kids: Fake[]) => el.kids.push(...kids),
    appendChild: (kid: Fake) => el.kids.push(kid),
    remove: () => void (el.gone = true),
    getBoundingClientRect: () => box,
    offsetWidth: box.width,
    animate(frames: Keyframe[], o: KeyframeAnimationOptions) {
      let end = () => {};
      const finished = new Promise<void>((done) => (end = done));
      el.runs.push({ frames, o, end });
      return { finished, cancel() {} };
    },
    cloneNode: () => fake(box, { decode: () => Promise.resolve() }),
    ...more,
  } as unknown as Fake;
  el.style = { removeProperty: (p: string) => void delete el.style[p] } as Fake["style"];
  return el;
}

describe("the flight", () => {
  afterEach(() => vi.unstubAllGlobals());

  function screen() {
    const made: Fake[] = [];
    const body = fake();
    vi.stubGlobal("getComputedStyle", () => ({ objectPosition: "50% 18%" }));
    vi.stubGlobal("document", { body, createElement: () => (made.push(fake(large)), made.at(-1)) });
    return { body, flightOf: () => made[0] };
  }

  it("goes at the larger of its two sizes, by transform and opacity alone, in one place at a time", async () => {
    const { body, flightOf } = screen();
    const [lifted, landed] = [fake(small), fake(large)];
    const done = vi.fn();
    const img = fake(large, { complete: true, naturalWidth: 800 });
    flyPicture(img as unknown as HTMLImageElement, small, large, { ms: 380, layer: 1, hides: [lifted as never, null, landed as never], done });
    const flight = flightOf();
    expect(body.kids).toEqual([flight]);
    expect(flight.attributes).toMatchObject({ "aria-hidden": "true", inert: "" });
    expect(flight.style).toMatchObject({ position: "fixed", width: "380px", height: "475px", left: "27px", top: "120px", pointerEvents: "none", zIndex: "1" });
    // Both ends are unseen while it flies.
    expect([lifted.style.visibility, landed.style.visibility]).toEqual(["hidden", "hidden"]);
    const way = flight.runs[0];
    expect(way.o).toMatchObject({ duration: 380, easing: GLIDE_EASE, fill: "both" });
    expect(way.frames).toEqual([{ transform: setBack(small, large) }, { transform: setBack(large, large) }]);
    // Two copies, the corners it leaves passing into those it comes to, by opacity.
    expect(flight.kids).toHaveLength(2);
    for (const copy of flight.kids) for (const f of copy.runs[0].frames) expect(Object.keys(f).filter((k) => k !== "offset")).toEqual(["opacity"]);
    expect((flight.kids[0].style as unknown as { cssText: string }).cssText).toContain(`border-radius:${cornersAt(small.corners, 380 / 48)}`);
    expect((flight.kids[1].style as unknown as { cssText: string }).cssText).toContain("border-radius:22px 22px 22px 22px");
    expect((flight.kids[1].style as unknown as { cssText: string }).cssText).toContain("object-position:50% 18%");
    // Landed: what it hid is shown, and nothing of it is left.
    way.end();
    await Promise.resolve();
    await Promise.resolve();
    expect(flight.gone).toBe(true);
    expect([lifted.style.visibility, landed.style.visibility]).toEqual([undefined, undefined]);
    expect(done).toHaveBeenCalledTimes(1);
  });

  it("turns back from where it is, and ends once however it is ended", async () => {
    const { flightOf } = screen();
    const end = fake(small);
    const done = vi.fn();
    const flight = flyPicture(fake(large, { complete: true, naturalWidth: 800 }) as unknown as HTMLImageElement, large, small, { ms: 380, hides: [end as never], done });
    expect(flight.at()).toMatchObject({ left: large.left, width: large.width, corners: small.corners });
    flight.end();
    expect(flightOf().gone).toBe(true);
    expect(end.style.visibility).toBeUndefined();
    flightOf().runs[0].end();
    await Promise.resolve();
    await Promise.resolve();
    expect(done).toHaveBeenCalledTimes(1);
  });

  it("takes the copies made ready before it, so it has its picture in its first frame, and makes its own where none are", () => {
    screen();
    const img = fake(large, { complete: true, naturalWidth: 800 });
    const clone = vi.fn(img.cloneNode as () => Fake);
    img.cloneNode = clone;
    holdPicture(img as unknown as HTMLImageElement);
    holdPicture(img as unknown as HTMLImageElement);
    expect(clone).toHaveBeenCalledTimes(2);
    flyPicture(img as unknown as HTMLImageElement, small, large, { ms: 380 });
    expect(clone).toHaveBeenCalledTimes(2);
    flyPicture(img as unknown as HTMLImageElement, small, large, { ms: 380 });
    expect(clone).toHaveBeenCalledTimes(4);
    // A picture that has not come makes no copy of nothing.
    const waiting = fake(large, { complete: false, naturalWidth: 0 });
    waiting.cloneNode = clone;
    holdPicture(waiting as unknown as HTMLImageElement);
    expect(clone).toHaveBeenCalledTimes(4);
  });
});

describe("what it reads of the page", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("gives a place its corners as they are drawn there: smaller where what holds them is drawn smaller, and never past half", () => {
    const corner = (r: string) => ({ borderTopLeftRadius: r, borderTopRightRadius: r, borderBottomRightRadius: r, borderBottomLeftRadius: r });
    vi.stubGlobal("getComputedStyle", () => corner("14px"));
    // The small player drawn in: 60 tall, drawn at 0.7143 of it.
    const drawn = fake({ left: 0, top: 0, width: 34.3, height: 42.9 }, { offsetWidth: 48 });
    expect(placeOf(drawn as unknown as Element)!.corners[0]).toBeCloseTo(10.0, 1);
    vi.stubGlobal("getComputedStyle", () => corner("50%"));
    expect(placeOf(fake({ left: 0, top: 0, width: 36, height: 36 }) as unknown as Element)!.corners).toEqual([18, 18, 18, 18]);
    vi.stubGlobal("getComputedStyle", () => corner("9999px"));
    expect(placeOf(fake({ left: 0, top: 0, width: 36, height: 36 }) as unknown as Element)!.corners).toEqual([18, 18, 18, 18]);
    expect(placeOf(fake() as unknown as Element)).toBeNull();
    expect(placeOf(null)).toBeNull();
  });

  it("takes the last picture of a box that has come, a small one under the large standing in for it until then", () => {
    const [tile, whole] = [fake(large, { complete: true, naturalWidth: 224 }), fake(large, { complete: false, naturalWidth: 0 })];
    const box = { querySelectorAll: () => [tile, whole] } as unknown as Element;
    expect(pictureIn(box)).toBe(tile);
    Object.assign(whole, { complete: true, naturalWidth: 800 });
    expect(pictureIn(box)).toBe(whole);
    expect(isHere(null)).toBe(false);
    expect(pictureIn(null)).toBeNull();
  });
});
