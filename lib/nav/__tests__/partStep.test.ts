// A step inside a book is heard in the moment it is made, and it is known whether it went on to a new chapter or back to
// where the reader was (lib/nav/partStep.ts). What a reader met while it was heard a task later (the check of Android 130,
// 2027-01-02): a canon tapped in a council's contents, Back a moment after, and the page stood 300 to 1,100px from the
// canon they had tapped, in every Father's book and every council's document.
//
// The window here does what a browser does with such a step, in its order: the address, `popstate`, the page set to the
// number it kept, and `hashchange` in a task of its own.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { onPartStep, resetPartStepForTests, stepTo, steppedThrough } from "../partStep";
import { noteLinkTap, resetReturnPlaceForTests, returnToPart } from "@/lib/ui/returnPlace";

const BOOK = "/councils/ancyra-314/the-twenty-five-canons/";

type Link = { href: string; top: number; parentElement: null; getAttribute(name: string): string | null; closest(): Link; getBoundingClientRect(): { top: number }; getClientRects(): unknown[] };

let win: EventTarget & { location: { pathname: string; search: string; hash: string }; scrollBy: (to: { top: number }) => void };
let links: Link[];
let rows: Map<string, number>;
let scrollY: number;
/** The browser's history of this page: each entry's # and the number it keeps. */
let entries: { hash: string; y: number }[];
let at: number;
let tasks: (() => void)[];
let frames: (() => void)[];
let said: string[];

function link(href: string, top: number): Link {
  const el: Link = {
    href,
    top,
    parentElement: null,
    getAttribute: (name) => (name === "href" ? href : null),
    closest: () => el,
    getBoundingClientRect: () => ({ top: el.top - scrollY }),
    getClientRects: () => [{}],
  };
  return el;
}

/** The browser goes to an entry: a new one (`push`), or one of those it has. */
function goTo(hash: string, push: boolean, by = 0) {
  entries[at].y = scrollY;
  if (push) {
    entries = [...entries.slice(0, at + 1), { hash, y: 0 }];
    at += 1;
  } else at += by;
  win.location = { ...win.location, hash: entries[at].hash };
  watchHash();
  said.push("popstate");
  win.dispatchEvent(new Event("popstate"));
  if (!push) scrollY = entries[at].y;
  tasks.push(() => {
    said.push("hashchange");
    win.dispatchEvent(new Event("hashchange"));
  });
}
const back = () => goTo("", false, -1);
const forward = () => goTo("", false, 1);

/** `location.hash = …` is a step to a new entry. */
function watchHash() {
  let hash = entries[at].hash;
  Object.defineProperty(win.location, "hash", {
    configurable: true,
    enumerable: true,
    get: () => hash,
    set: (to: string) => {
      hash = to;
      goTo(to, true);
    },
  });
}

const run = (queue: (() => void)[]) => {
  while (queue.length) queue.shift()!();
};

beforeEach(() => {
  vi.spyOn(performance, "now").mockReturnValue(1000);
  links = [];
  rows = new Map();
  scrollY = 0;
  tasks = [];
  frames = [];
  said = [];
  entries = [{ hash: "", y: 0 }];
  at = 0;
  win = Object.assign(new EventTarget(), {
    location: { pathname: BOOK, search: "", hash: "" },
    scrollBy: ({ top }: { top: number }) => void (scrollY += top),
    getComputedStyle: () => ({ position: "static", transform: "none", translate: "none" }),
    requestAnimationFrame: (f: () => void) => frames.push(f),
    cancelAnimationFrame: () => void (frames.length = 0),
  }) as typeof win;
  watchHash();
  vi.stubGlobal("window", win);
  vi.stubGlobal("document", {
    get links() {
      return links;
    },
    body: null,
    querySelector: (selector: string) => {
      const top = rows.get(selector);
      return top === undefined ? null : { parentElement: null, getBoundingClientRect: () => ({ top: top - scrollY }), getClientRects: () => [{}] };
    },
  });
});
afterEach(() => {
  resetReturnPlaceForTests();
  resetPartStepForTests();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

/**
 * The book's page as React draws it: its own page with the contents, or a chapter, drawn in the moment a step is told and
 * the reader put back in it (components/saints/useWorkPlace.ts, useLanding). `taller`: how much longer the book's own page
 * stands over the same link when it comes back.
 */
function book({ taller = 0 } = {}) {
  let drawn = "";
  let visits = 0;
  const draw = () => {
    drawn = win.location.hash;
    if (drawn === "") links = ["#s1", "#s2", "#s3", "#s4"].map((href, i) => link(href, 900 + 60 * i + (visits > 0 ? taller : 0)));
    else links = [link(`#s${Number(drawn.slice(2)) + 1}`, 5200)];
    visits += 1;
  };
  draw();
  const stop = onPartStep(BOOK, () => {
    if (win.location.hash === drawn) return;
    draw();
    if (steppedThrough()) returnToPart();
    else scrollY = 0;
  });
  return { stop, drawn: () => drawn };
}

/** A finger on a link of the page, and the page's own step for it. */
function tap(href: string) {
  noteLinkTap({ target: links.find((l) => l.href === href) as unknown as EventTarget });
  stepTo(href, () => null);
}

describe("Back inside a book, by a finger that does not wait", () => {
  it("is heard before the browser sets its number, and the page is the one behind by then", () => {
    const page = book();
    scrollY = 560;
    tap("#s2");
    run(tasks);
    expect([page.drawn(), scrollY]).toEqual(["#s2", 0]);
    said = [];
    back();
    // The browser has told the half of it: `hashchange` is still waiting behind a busy page.
    expect(said).toEqual(["popstate"]);
    expect(page.drawn()).toBe("");
    expect(links.find((l) => l.href === "#s2")!.getBoundingClientRect().top).toBe(960 - 560);
  });

  it("puts the canon that was tapped under the finger again, though the page over it has grown", () => {
    book({ taller: 130 });
    scrollY = 560;
    tap("#s3");
    run(tasks);
    back();
    run(tasks);
    run(frames);
    expect(links.find((l) => l.href === "#s3")!.getBoundingClientRect().top).toBe(1020 - 560);
  });

  it("comes back to the foot of the chapter before, and not to its top", () => {
    const page = book();
    tap("#s1");
    run(tasks);
    scrollY = 4700;
    tap("#s2");
    run(tasks);
    expect(scrollY).toBe(0);
    back();
    run(tasks);
    run(frames);
    expect([page.drawn(), scrollY]).toEqual(["#s1", 4700]);
  });

  it("comes back to the paragraph that was read, where no link of the page was tapped", () => {
    book();
    tap("#s1");
    run(tasks);
    rows.set('[data-place="1:7"]', 2600);
    scrollY = 2300;
    // The pill's arrow: nothing of the page was tapped.
    stepTo("#s2", () => ({ selector: '[data-place="1:7"]', top: 300 }));
    run(tasks);
    rows.set('[data-place="1:7"]', 2650);
    back();
    run(tasks);
    run(frames);
    expect(scrollY).toBe(2350);
  });
});

describe("whether a step went on, or through what was read", () => {
  it("a chapter asked for is a new one; Back is not, nor Forward to it again", () => {
    book();
    tap("#s2");
    expect(steppedThrough()).toBe(false);
    run(tasks);
    back();
    expect(steppedThrough()).toBe(true);
    run(tasks);
    forward();
    expect(steppedThrough()).toBe(true);
    run(tasks);
    tap("#s3");
    expect(steppedThrough()).toBe(false);
  });

  it("a link of the page that the browser follows by itself is a new one too, and its place is kept", () => {
    const page = book();
    scrollY = 500;
    noteLinkTap({ target: links.find((l) => l.href === "#s4") as unknown as EventTarget });
    goTo("#s4", true);
    expect(steppedThrough()).toBe(false);
    run(tasks);
    back();
    run(tasks);
    run(frames);
    expect([page.drawn(), scrollY]).toEqual(["", 500]);
  });

  it("is the same for everything on the page that hears it", () => {
    const heard: boolean[] = [];
    onPartStep(BOOK, () => void heard.push(steppedThrough()));
    onPartStep(BOOK, () => void heard.push(steppedThrough()));
    stepTo("#s2", () => null);
    run(tasks);
    back();
    run(tasks);
    expect(heard).toEqual([false, false, false, false, true, true, true, true]);
  });
});

describe("a step to another page", () => {
  it("is not this page's: the one being left is not drawn anew for it", () => {
    const heard = vi.fn();
    // The page being left still hears, and the address is the other page's already.
    const stop = onPartStep("/saints/anthony-the-great/life-of-antony/", heard);
    win.dispatchEvent(new Event("popstate"));
    expect(heard).not.toHaveBeenCalled();
    stop();
  });

  it("and a page that has gone hears nothing", () => {
    const heard = vi.fn();
    onPartStep(BOOK, heard)();
    stepTo("#s2", () => null);
    run(tasks);
    expect(heard).not.toHaveBeenCalled();
  });
});
