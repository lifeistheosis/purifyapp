// N38 (2.1): what floats over a page goes as gently as it came. The player's bar, the Copy pill, a post's menu and its
// tray, the tools over chosen words, the readings' bar and a photo over the page each left in one frame.
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GONE_MS, goSoftly, wholeGround } from "@/lib/ui/goesSoftly";
import { beginNav, resetRouteMotionForTests } from "@/lib/ui/routeMotion";

/** As much of a page as the copy needs: what stands in what, its style and its attributes. */
class Part {
  parentElement: Part | null = null;
  children: Part[] = [];
  attrs = new Map<string, string>();
  style: Record<string, string> = {};
  className = "";
  inert = false;
  onfinish: (() => void) | null = null;
  frames: Keyframe[] = [];
  ms = 0;
  constructor(public words = "", private looks: { opacity?: string; zIndex?: string; visibility?: string } = {}) {}
  get classList() {
    return { contains: (c: string) => this.className.split(" ").includes(c) };
  }
  get isConnected(): boolean {
    return this === page || Boolean(this.parentElement?.isConnected);
  }
  matches(sel: string) {
    return sel === '[class*="backdrop-blur"]' && (this.attrs.get("class") ?? "").includes("backdrop-blur");
  }
  get seen() {
    return { backgroundColor: "rgba(17, 17, 19, 0.95)", opacity: "1", zIndex: "auto", visibility: "visible", ...this.looks };
  }
  append(...kids: Part[]) {
    for (const kid of kids) kid.parentElement = this;
    this.children.push(...kids);
  }
  remove() {
    if (this.parentElement) this.parentElement.children = this.parentElement.children.filter((k) => k !== this);
    this.parentElement = null;
  }
  cloneNode(): Part {
    const copy = new Part(this.words, this.looks);
    copy.attrs = new Map(this.attrs);
    copy.append(...this.children.map((k) => k.cloneNode()));
    return copy;
  }
  all(): Part[] {
    return [this, ...this.children.flatMap((k) => k.all())];
  }
  querySelectorAll(sel: string) {
    return sel === "*" ? this.all().slice(1) : [];
  }
  setAttribute(name: string, v: string) {
    this.attrs.set(name, v);
  }
  removeAttribute(name: string) {
    this.attrs.delete(name);
  }
  getBoundingClientRect() {
    return { left: 12, top: 700, width: 300, height: 56, right: 312, bottom: 756 };
  }
  animate(frames: Keyframe[], o: { duration: number }) {
    this.frames = frames;
    this.ms = o.duration;
    return { set onfinish(f: () => void) { going = f; }, set oncancel(_: () => void) {} };
  }
}
let page = new Part();
let reduced = false;
let going: () => void = () => {};
const copies = () => page.all().filter((n) => n.className.startsWith("gone-softly"));
/** Puts it on the page, lets it go, and waits for React to be done. */
async function gone(el: Part, home = page, off = true) {
  home.append(el);
  if (home !== page && !home.parentElement) page.append(home);
  goSoftly(el as unknown as HTMLElement);
  if (off) el.remove();
  await Promise.resolve();
}

beforeEach(() => {
  page = new Part();
  reduced = false;
  const root = { style: { setProperty() {}, removeProperty() {} }, dataset: {}, getAttribute: () => (reduced ? "reduce" : null), hasAttribute: () => false };
  vi.stubGlobal("window", { innerHeight: 900, matchMedia: () => ({ matches: reduced }), location: { pathname: "/", search: "" }, addEventListener() {} });
  vi.stubGlobal("document", { body: page, documentElement: root, createElement: () => new Part(), querySelectorAll: () => [] });
  vi.stubGlobal("getComputedStyle", (n: Part) => n.seen);
});
afterEach(() => {
  resetRouteMotionForTests();
  vi.unstubAllGlobals();
});

describe("a floating thing goes as gently as it came", () => {
  it("leaves a copy where it stood, at its own height, which fades and is taken away", async () => {
    await gone(new Part("Wind", { zIndex: "55" }));
    const [frame] = copies();
    expect(frame.children[0].words).toBe("Wind");
    expect([frame.style.left, frame.style.top, frame.style.width, frame.style.height, frame.style.zIndex]).toEqual(["12px", "700px", "300px", "56px", "55"]);
    expect(frame.ms).toBe(GONE_MS);
    expect(frame.frames.map((f) => f.opacity)).toEqual([1, 0]);
    going();
    expect(copies()).toEqual([]);
  });

  it("stands on its whole ground: a fading thing has no blur behind it, and the page's words would show through at once", async () => {
    const card = new Part("Highlight these words");
    card.setAttribute("class", "rounded bg-night/95 backdrop-blur");
    const el = new Part("");
    el.append(card);
    await gone(el);
    const copy = copies()[0].children[0];
    expect(copy.children[0].style.backgroundColor).toBe("rgba(17, 17, 19)");
    expect(copy.style.backgroundColor).toBeUndefined();
    expect(wholeGround("oklab(0.17 0 0 / 0.95)")).toBe("oklab(0.17 0 0)");
    for (const as of ["rgb(17, 17, 19)", "rgba(0, 0, 0, 0.4)", "rgba(0, 0, 0, 0)"]) expect(wholeGround(as)).toBe(as);
  });

  it("is a picture and nothing else: no tap, no voice, no name the app finds a live one by", async () => {
    const el = new Part("Wind");
    for (const name of ["id", "role", "data-screen-edge", "data-foot-bar", "class"]) el.setAttribute(name, "x");
    await gone(el);
    const [frame] = copies();
    expect(frame.attrs.get("aria-hidden")).toBe("true");
    expect(frame.inert).toBe(true);
    expect([...frame.children[0].attrs.keys()]).toEqual(["class"]);
  });

  it("goes from as much of it as was seen", async () => {
    await gone(new Part("Wind", { opacity: "0.5" }));
    expect(copies()[0].frames[0].opacity).toBe(0.5);
  });

  it("leaves nothing for what is still there, what was not seen, or a page that is arriving", async () => {
    await gone(new Part("stays"), page, false);
    await gone(new Part("unseen"), new Part("", { opacity: "0" }));
    await gone(new Part("hidden"), new Part("", { visibility: "hidden" }));
    beginNav("forward");
    await gone(new Part("with its page"));
    resetRouteMotionForTests();
    expect(copies()).toEqual([]);
    await gone(new Part("alone"));
    expect(copies()).toHaveLength(1);
  });

  it("is what each of them goes by", () => {
    for (const f of ["components/prayers/NowPlayingBar.tsx", "components/native/PressToCopy.tsx", "components/community/ActionMenu.tsx", "components/community/ResponseButtons.tsx", "components/reading/SelectionTools.tsx", "components/flow/FlowBarShell.tsx", "components/shop/ReviewPhotos.tsx"]) {
      expect(readFileSync(f, "utf8"), f).toMatch(/= useGoesSoftly(<\w+>)?\(/);
    }
    const css = readFileSync("app/globals.css", "utf8");
    expect(css).toMatch(/\.gone-softly \*[^{]*\{\s*animation: none !important;\s*transition: none !important;\s*view-transition-name: none !important;/);
    // The card alone stands on the tabs' ground: the pill, under which there are no tabs, does not.
    expect(css).toMatch(/\[data-mini-player\]\[data-drawn\] \.mini-player-seat \{\s*opacity: 0;/);
  });
});
