import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BAR_SOLID, watchBarOverPicture } from "@/components/mobile/barOverPicture";

/**
 * Gate 2.0-2, the export walk, 2026-12-05: Prayers opened with the bar solid
 * over the Pantocrator, at the top of the page, at random (in the walk, and in
 * one opening of two in a probe of the same export). Prayers draws the
 * computer's page under the phone's, hidden by CSS (app/(app)/prayers/page.tsx,
 * since 2026-11-29), and that page has the Pantocrator too. Both heroes told
 * the bar where their picture was; the hidden one has no box, so it read as a
 * picture gone up under the bar, and whichever spoke last decided.
 *
 * Here the two heroes are drawn as the browser reports them: the phone's
 * picture from 0 to 360 under a bar 65 tall, its verse at 171, and the
 * computer's with no box at all.
 */

const BAR = 65;

type Box = { top: number; bottom: number; shown: boolean };

class Picture {
  constructor(public box: Box) {}
  getBoundingClientRect() {
    const { top, bottom, shown } = this.box;
    return shown ? { top, bottom, height: bottom - top } : { top: 0, bottom: 0, height: 0 };
  }
  getClientRects() {
    return this.box.shown ? [this.getBoundingClientRect()] : [];
  }
}

const observers: Watcher[] = [];

/** An IntersectionObserver that speaks when told to, with what the browser would report then. */
class Watcher {
  targets: Picture[] = [];
  constructor(
    public heard: (entries: unknown[]) => void,
    public options: { rootMargin: string; threshold: number[] },
  ) {
    observers.push(this);
  }
  observe(target: Picture) {
    this.targets.push(target);
  }
  disconnect() {
    this.targets = [];
  }
  speak() {
    if (!this.targets.length) return;
    this.heard(
      this.targets.map((target) => {
        const box = target.getBoundingClientRect();
        const shown = target.getClientRects().length > 0;
        return { target, isIntersecting: shown && box.bottom > BAR, boundingClientRect: box, rootBounds: { top: BAR } };
      }),
    );
  }
}

let marks: Set<string>;
let barThere: boolean;
const solid = () => marks.has(BAR_SOLID);

beforeEach(() => {
  marks = new Set();
  barThere = true;
  observers.length = 0;
  const root = {
    setAttribute: (name: string) => marks.add(name),
    removeAttribute: (name: string) => marks.delete(name),
    hasAttribute: (name: string) => marks.has(name),
  };
  const bar = { getBoundingClientRect: () => ({ height: BAR, top: 0, bottom: BAR }) };
  vi.stubGlobal("document", { documentElement: root, querySelector: (sel: string) => (sel === "[data-tab-topbar]" && barThere ? bar : null) });
  vi.stubGlobal("IntersectionObserver", Watcher);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

/** Prayers as a phone draws it: the phone's hero, and the computer's under it with no box. */
const prayers = () => ({
  phone: { picture: new Picture({ top: 0, bottom: 360, shown: true }), words: new Picture({ top: 171, bottom: 290, shown: true }) },
  computer: { picture: new Picture({ top: 0, bottom: 0, shown: false }), words: new Picture({ top: 0, bottom: 0, shown: false }) },
});

describe("the bar over Prayers' picture, with the computer's page drawn hidden under the phone's", () => {
  it("is clear at the top of the page, whichever hero is set up last", () => {
    for (const order of [
      ["phone", "computer"],
      ["computer", "phone"],
    ] as const) {
      marks.clear();
      observers.length = 0;
      const page = prayers();
      for (const which of order) watchBarOverPicture(page[which].picture as unknown as HTMLElement, page[which].words as unknown as HTMLElement);
      expect(solid(), `set up ${order.join(", then ")}`).toBe(false);
      // The observers' first word, a frame later, in either order.
      for (const o of observers) o.speak();
      expect(solid()).toBe(false);
      for (const o of [...observers].reverse()) o.speak();
      expect(solid()).toBe(false);
    }
  });

  it("is solid once the phone's picture has gone up under it, and clear again back at the top", () => {
    const page = prayers();
    watchBarOverPicture(page.phone.picture as unknown as HTMLElement, page.phone.words as unknown as HTMLElement);
    watchBarOverPicture(page.computer.picture as unknown as HTMLElement, page.computer.words as unknown as HTMLElement);
    const [phone, computer] = observers;
    page.phone.picture.box = { top: -400, bottom: -40, shown: true };
    page.phone.words.box = { top: -229, bottom: -110, shown: true };
    phone.speak();
    computer.speak();
    expect(solid()).toBe(true);
    page.phone.picture.box = { top: 0, bottom: 360, shown: true };
    page.phone.words.box = { top: 171, bottom: 290, shown: true };
    phone.speak();
    computer.speak();
    expect(solid()).toBe(false);
  });

  it("is solid as soon as the verse on the picture reaches it, though the picture is still there", () => {
    const page = prayers();
    watchBarOverPicture(page.phone.picture as unknown as HTMLElement, page.phone.words as unknown as HTMLElement);
    watchBarOverPicture(page.computer.picture as unknown as HTMLElement, page.computer.words as unknown as HTMLElement);
    page.phone.picture.box = { top: -120, bottom: 240, shown: true };
    page.phone.words.box = { top: 51, bottom: 170, shown: true };
    for (const o of observers) o.speak();
    expect(solid()).toBe(true);
  });

  it("is left alone by the hidden hero when the page goes, and taken back by the one that spoke", () => {
    const page = prayers();
    const phoneGoes = watchBarOverPicture(page.phone.picture as unknown as HTMLElement, page.phone.words as unknown as HTMLElement);
    const computerGoes = watchBarOverPicture(page.computer.picture as unknown as HTMLElement, page.computer.words as unknown as HTMLElement);
    page.phone.picture.box = { top: -400, bottom: -40, shown: true };
    observers[0].speak();
    expect(solid()).toBe(true);
    computerGoes();
    expect(solid()).toBe(true);
    // Taken back though the picture has already left the page and has no box.
    page.phone.picture.box = { top: 0, bottom: 0, shown: false };
    phoneGoes();
    expect(solid()).toBe(false);
  });

  it("hears a hidden hero once it has a box (a window made narrow or wide)", () => {
    const page = prayers();
    watchBarOverPicture(page.computer.picture as unknown as HTMLElement, page.computer.words as unknown as HTMLElement);
    observers[0].speak();
    expect(solid()).toBe(false);
    page.computer.picture.box = { top: -500, bottom: -60, shown: true };
    page.computer.words.box = { top: -300, bottom: -200, shown: true };
    observers[0].speak();
    expect(solid()).toBe(true);
  });
});

describe("the bar over one picture, as it was", () => {
  it("is solid at once over a page come back to scrolled down, before the observer speaks", () => {
    const picture = new Picture({ top: -500, bottom: -100, shown: true });
    watchBarOverPicture(picture as unknown as HTMLElement, null);
    expect(solid()).toBe(true);
  });

  it("stays solid where there is no way to know, and is taken back when the page goes", () => {
    barThere = false;
    const goes = watchBarOverPicture(new Picture({ top: 0, bottom: 360, shown: true }) as unknown as HTMLElement, null);
    expect(solid()).toBe(true);
    goes();
    expect(solid()).toBe(false);
    const none = watchBarOverPicture(null, null);
    expect(solid()).toBe(true);
    none();
    expect(solid()).toBe(false);
  });

  it("is watched at the bar's foot, at the two edges", () => {
    watchBarOverPicture(new Picture({ top: 0, bottom: 360, shown: true }) as unknown as HTMLElement, null);
    expect(observers[0].options).toEqual({ rootMargin: `-${BAR}px 0px 0px 0px`, threshold: [0, 1] });
  });
});
