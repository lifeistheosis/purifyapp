// A page just wide enough for the real Community and the real react-dom: elements with their attributes and children, an
// address with a history behind it, a window that scrolls, and a clock the test moves. For what happens when a finger
// comes down. What merely stands on the screen is drawn by ./drawn.ts.

import { PathnameContext, SearchParamsContext } from "next/dist/shared/lib/hooks-client-context.shared-runtime";
import { createElement, useSyncExternalStore, type ReactNode } from "react";
import { vi } from "vitest";

type Box = { top: number; left: number; width: number; height: number };

/** One part of a selector: `button`, `.ui-card`, `[data-post]`, `[role="tab"]`, `#top`, `:not(...)`. Anything else is refused, so a test cannot pass on a question nobody answered. */
function fits(el: El, part: string): boolean {
  let rest = part;
  const not = /:not\(([^)]*)\)/.exec(rest);
  if (not) {
    if (not[1].split(",").some((p) => fits(el, p.trim()))) return false;
    rest = rest.replace(not[0], "");
  }
  const bits = rest.match(/^[a-z][a-z0-9]*|\*|:disabled|\.[\w-]+|#[\w-]+|\[[^\]]+\]/gi) ?? [];
  if (bits.join("") !== rest) throw new Error(`the stand-in page does not know the selector ${part}`);
  return bits.every((b) => {
    if (b === "*") return true;
    if (b === ":disabled") return el.hasAttribute("disabled");
    if (b[0] === ".") return (el.getAttribute("class") ?? "").split(/\s+/).includes(b.slice(1));
    if (b[0] === "#") return el.getAttribute("id") === b.slice(1);
    if (b[0] !== "[") return el.tagName.toLowerCase() === b.toLowerCase();
    const [, name, how, , value] = /^\[([\w-]+)(?:([\^$*]?=)(["']?)(.*)\3)?\]$/.exec(b) ?? [];
    const has = el.getAttribute(name);
    if (has === null) return false;
    return !how || (how === "=" ? has === value : how === "^=" ? has.startsWith(value) : how === "$=" ? has.endsWith(value) : has.includes(value));
  });
}

type Listener = Parameters<EventTarget["addEventListener"]>[1];
type How = Parameters<EventTarget["addEventListener"]>[2];
const onTheWayDown = (how?: How) => (typeof how === "object" ? how.capture === true : how === true);

/** What listens for an event on its way down is kept apart from what listens on its way up, so each is told in a browser's order. */
class Hears extends EventTarget {
  first = new EventTarget();
  addEventListener(type: string, run: Listener, how?: How) {
    if (onTheWayDown(how)) this.first.addEventListener(type, run, how);
    else super.addEventListener(type, run, how);
  }
  removeEventListener(type: string, run: Listener, how?: How) {
    if (onTheWayDown(how)) this.first.removeEventListener(type, run, how);
    else super.removeEventListener(type, run, how);
  }
  dispatchEvent(event: Event) {
    this.first.dispatchEvent(event);
    return super.dispatchEvent(event);
  }
  /** Only what listens on the way up. */
  tell(event: Event) {
    super.dispatchEvent(event);
  }
}

/** As much of an element as react-dom and Community touch. */
export class El extends Hears {
  nodeType = 1;
  parentNode: El | null = null;
  childNodes: (El | Words)[] = [];
  attributes = new Map<string, string>();
  namespaceURI = "http://www.w3.org/1999/xhtml";
  style: Record<string, unknown> & { setProperty(name: string, value: string): void; removeProperty(name: string): void };
  dataset: Record<string, string | undefined>;
  /** Where the test says it stands on the screen. */
  box: Box = { top: 0, left: 0, width: 44, height: 44 };
  /** Every time it was asked to come into sight. */
  shown: unknown[] = [];
  scrollTop = 0;
  scrollLeft = 0;
  scrollHeight = 0;
  scrollWidth = 0;
  value = "";
  selectionStart = 0;
  selectionEnd = 0;
  constructor(
    public tagName: string,
    public ownerDocument: unknown,
  ) {
    super();
    const style: Record<string, unknown> = {};
    this.style = Object.assign(style, { setProperty: (name: string, value: string) => void (style[name] = value), removeProperty: (name: string) => void delete style[name] });
    const name = (k: string) => `data-${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
    this.dataset = new Proxy({} as Record<string, string | undefined>, {
      get: (_, k) => this.getAttribute(name(String(k))) ?? undefined,
      set: (_, k, v) => (this.setAttribute(name(String(k)), String(v)), true),
      has: (_, k) => this.hasAttribute(name(String(k))),
      deleteProperty: (_, k) => (this.removeAttribute(name(String(k))), true),
    });
  }
  get nodeName() {
    return this.tagName;
  }
  get parentElement() {
    return this.parentNode;
  }
  get children() {
    return this.childNodes.filter((c): c is El => c instanceof El);
  }
  get firstChild(): El | Words | null {
    return this.childNodes[0] ?? null;
  }
  get lastChild(): El | Words | null {
    return this.childNodes.at(-1) ?? null;
  }
  get isConnected(): boolean {
    return this.tagName === "HTML" || (this.parentNode?.isConnected ?? false);
  }
  get hidden() {
    return this.hasAttribute("hidden");
  }
  set hidden(on: boolean) {
    this.toggleAttribute("hidden", on);
  }
  get id() {
    return this.getAttribute("id") ?? "";
  }
  get href() {
    return this.getAttribute("href") ?? "";
  }
  get offsetWidth() {
    return this.box.width;
  }
  get offsetHeight() {
    return this.box.height;
  }
  get clientWidth() {
    return this.box.width;
  }
  get clientHeight() {
    return this.box.height;
  }
  setAttribute(k: string, v: string) {
    this.attributes.set(k, String(v));
  }
  getAttribute(k: string) {
    return this.attributes.get(k) ?? null;
  }
  removeAttribute(k: string) {
    this.attributes.delete(k);
  }
  hasAttribute(k: string) {
    return this.attributes.has(k);
  }
  toggleAttribute(k: string, on = !this.hasAttribute(k)) {
    if (on) this.setAttribute(k, "");
    else this.removeAttribute(k);
    return on;
  }
  removeChild(c: El | Words) {
    this.childNodes.splice(this.childNodes.indexOf(c), 1);
    c.parentNode = null;
    return c;
  }
  insertBefore(c: El | Words, before: El | Words | null) {
    c.parentNode?.removeChild(c);
    this.childNodes.splice(before ? this.childNodes.indexOf(before) : this.childNodes.length, 0, c);
    c.parentNode = this;
    return c;
  }
  appendChild(c: El | Words) {
    return this.insertBefore(c, null);
  }
  remove() {
    this.parentNode?.removeChild(this);
  }
  get textContent(): string {
    return this.childNodes.map((c) => c.textContent).join("");
  }
  set textContent(v: string) {
    this.childNodes = v ? [new Words(v, this.ownerDocument)] : [];
  }
  all(): El[] {
    return this.children.flatMap((c) => [c, ...c.all()]);
  }
  contains(other: unknown): boolean {
    for (let at = other as El | null; at; at = at.parentNode) if (at === this) return true;
    return false;
  }
  matches(selector: string): boolean {
    return selector.split(/,(?![^(]*\))/).some((one) => {
      const parts = one.trim().split(/\s+(?![^[]*\])/);
      if (!fits(this, parts.pop()!)) return false;
      let at = this.parentNode;
      for (let part = parts.pop(); part; part = parts.pop()) {
        // A `>`: in what holds it, and no further up.
        const next = part === ">";
        if (next) part = parts.pop()!;
        while (at && !next && !fits(at, part)) at = at.parentNode;
        if (!at || !fits(at, part)) return false;
        at = at.parentNode;
      }
      return true;
    });
  }
  querySelectorAll(selector: string): El[] {
    return this.all().filter((e) => e.matches(selector));
  }
  querySelector(selector: string): El | null {
    return this.querySelectorAll(selector)[0] ?? null;
  }
  closest(selector: string): El | null {
    return this.matches(selector) ? this : (this.parentNode?.closest(selector) ?? null);
  }
  getBoundingClientRect() {
    const { top, left, width, height } = this.box;
    return { top, left, width, height, x: left, y: top, bottom: top + height, right: left + width };
  }
  getClientRects() {
    return hidden(this) ? [] : [this.getBoundingClientRect()];
  }
  scrollIntoView(how?: unknown) {
    this.shown.push(how);
  }
  scrollTo() {}
  focus() {
    here.doc.activeElement = this;
  }
  blur() {
    here.doc.activeElement = here.doc.body;
  }
  setSelectionRange(from: number, to: number) {
    this.selectionStart = from;
    this.selectionEnd = to;
  }
}
export class Words {
  nodeType = 3;
  parentNode: El | null = null;
  constructor(
    public nodeValue: string,
    public ownerDocument: unknown,
  ) {}
  get textContent() {
    return this.nodeValue;
  }
}
/** A field to write in, which a part may ask for by its kind. The words it opens with are its text, as a browser has them. */
class Field extends El {
  get defaultValue() {
    return this.textContent;
  }
  set defaultValue(words: string) {
    this.textContent = words;
  }
}

type Doc = EventTarget & {
  activeElement: El | null;
  visibilityState: "visible" | "hidden";
  documentElement: El;
  body: El;
  getElementById(id: string): El | null;
  querySelector(selector: string): El | null;
  querySelectorAll(selector: string): El[];
};
type Win = EventTarget & {
  localStorage: { getItem(k: string): string | null; setItem(k: string, v: string): void };
  scrollY: number;
  innerHeight: number;
  location: { pathname: string; search: string; hash: string; href: string };
  history: { state: unknown; length: number; pushState(s: unknown, _: string, url: string): void; replaceState(s: unknown, _: string, url: string): void; back(): void };
};

/** The page the test is on. */
export const here = {} as { doc: Doc; win: Win; page: El; steps: { url: string; state: unknown }[]; step: number };

/** Out of sight, by itself or by what holds it. */
export const hidden = (e: El): boolean => e.hidden || (e.parentNode !== null && hidden(e.parentNode));

const kept = () => {
  const all = new Map<string, string>();
  return {
    getItem: (k: string) => all.get(k) ?? null,
    setItem: (k: string, v: string) => void all.set(k, v),
    removeItem: (k: string) => void all.delete(k),
    clear: () => all.clear(),
    key: (i: number) => [...all.keys()][i] ?? null,
    get length() {
      return all.size;
    },
  };
};

/** The address as the app's router hands it to a page: one object until it changes. */
let at = { path: "/", query: new URLSearchParams() };
const watching = new Set<() => void>();
const watch = (run: () => void) => {
  watching.add(run);
  return () => watching.delete(run);
};
const address = () => at;
function Addressed({ children }: { children?: ReactNode }) {
  const { path, query } = useSyncExternalStore(watch, address);
  return createElement(PathnameContext.Provider, { value: path }, createElement(SearchParamsContext.Provider, { value: query }, children));
}

let pages = 0;
/** Takes what was put on the page off it; null while no page is open. */
let leave: (() => void) | null = null;

/** An empty page at this address. The clock stands still until the test moves it, and is a minute past the last page's, so nothing held for a moment is held over. */
export function openPage(opens: string): void {
  pages += 1;
  leave = () => {};
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date"], now: new Date(Date.UTC(2026, 9, 2, 12, pages)) });
  const doc = Object.assign(new Hears(), {
    nodeType: 9,
    readyState: "complete",
    visibilityState: "visible",
    cookie: "",
    oninput: null,
    defaultView: null as unknown,
    getElementById: (id: string) => doc.documentElement.all().find((e) => e.id === id) ?? null,
    querySelector: (s: string) => doc.documentElement.querySelector(s),
    querySelectorAll: (s: string) => doc.documentElement.querySelectorAll(s),
    createElement: (tag: string) => new (tag === "textarea" ? Field : El)(tag.toUpperCase(), doc),
    createElementNS: (_: string, tag: string) => new El(tag, doc),
    createTextNode: (text: string) => new Words(text, doc),
    createComment: () => new Words("", doc),
  }) as unknown as Doc & { defaultView: unknown };
  Object.defineProperty(doc, "links", { get: () => doc.documentElement.all().filter((e) => e.tagName === "A") });
  const html = new El("HTML", doc);
  const body = new El("BODY", doc);
  html.appendChild(new El("HEAD", doc));
  html.appendChild(body);
  Object.assign(doc, { documentElement: html, body, head: html.children[0], activeElement: body });

  Object.assign(here, { steps: [{ url: opens, state: null }], step: 0 });
  const url = () => new URL(here.steps[here.step].url, "http://localhost");
  const told = () => {
    at = { path: url().pathname, query: new URLSearchParams(url().search) };
    watching.forEach((run) => run());
  };
  told();
  const location = {
    get pathname() {
      return url().pathname;
    },
    get search() {
      return url().search;
    },
    get hash() {
      return url().hash;
    },
    get href() {
      return url().href;
    },
    origin: "http://localhost",
    assign() {},
  };
  const history = {
    get state() {
      return here.steps[here.step].state;
    },
    get length() {
      return here.steps.length;
    },
    pushState(state: unknown, _: string, to: string) {
      here.steps = [...here.steps.slice(0, here.step + 1), { url: new URL(to, url()).href, state }];
      here.step += 1;
      told();
    },
    replaceState(state: unknown, _: string, to: string) {
      here.steps[here.step] = { url: new URL(to, url()).href, state };
      told();
    },
    /** A moment later, as a browser's is; at the bottom it moves nothing and says nothing. */
    back() {
      setTimeout(() => {
        if (here.step === 0) return;
        here.step -= 1;
        told();
        win.dispatchEvent(new Event("popstate"));
      }, 0);
    },
  };
  const scroll = (to: number | { top?: number }, y?: number) => {
    win.scrollY = Math.max(0, typeof to === "object" ? (to.top ?? win.scrollY) : (y ?? 0));
  };
  const win = Object.assign(new Hears(), {
    document: doc,
    navigator: { userAgent: "Chrome/143.0.0.0", language: "en", languages: ["en"], maxTouchPoints: 5, onLine: true },
    localStorage: kept(),
    sessionStorage: kept(),
    HTMLIFrameElement: class {},
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    getComputedStyle: () => ({ getPropertyValue: () => "" }),
    setTimeout: (run: () => void, ms?: number) => setTimeout(run, ms),
    clearTimeout: (id?: number) => clearTimeout(id),
    setInterval: (run: () => void, ms?: number) => setInterval(run, ms),
    clearInterval: (id?: number) => clearInterval(id),
    requestAnimationFrame: (run: (at: number) => void) => setTimeout(() => run(Date.now()), 16),
    cancelAnimationFrame: (id?: number) => clearTimeout(id),
    scrollTo: scroll,
    scrollBy: (to: { top?: number }) => scroll({ top: win.scrollY + (to.top ?? 0) }),
    scrollX: 0,
    scrollY: 0,
    innerHeight: 844,
    innerWidth: 390,
    event: undefined,
  }) as unknown as Win & { scrollY: number };
  Object.defineProperties(win, { location: { value: location }, history: { value: history } });
  doc.defaultView = win;
  Object.assign(here, { doc, win });
  const w = win as unknown as Record<string, unknown>;
  for (const [name, is] of Object.entries({
    window: win,
    self: win,
    document: doc,
    location,
    history,
    navigator: w.navigator,
    localStorage: w.localStorage,
    sessionStorage: w.sessionStorage,
    requestAnimationFrame: w.requestAnimationFrame,
    cancelAnimationFrame: w.cancelAnimationFrame,
    Image: class {},
    Node: El,
    Element: El,
    HTMLElement: El,
    HTMLTextAreaElement: Field,
    ResizeObserver: class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
    CSS: { supports: () => true, escape: (s: string) => s },
    getComputedStyle: w.getComputedStyle,
  })) {
    vi.stubGlobal(name, is);
  }
}

const turn = setImmediate;
/** React and the answers it waits for have had their turn, and `ms` have gone by on the clock. */
export async function settle(ms = 0): Promise<void> {
  for (let n = 0; n < 12; n++) {
    await new Promise<void>((resolve) => void turn(resolve));
    await vi.advanceTimersByTimeAsync(n === 11 ? ms : 1);
  }
  for (let n = 0; n < 6; n++) await new Promise<void>((resolve) => void turn(resolve));
}

/** Puts it on the page and waits until it stands. */
export async function put(node: ReactNode): Promise<El> {
  // Asked for once there is a page: it looks at the page as it loads, to know what a field can say.
  const { createRoot } = await import("react-dom/client");
  here.page = here.doc.body.appendChild(new El("DIV", here.doc)) as El;
  const root = createRoot(here.page as unknown as Element);
  root.render(createElement(Addressed, null, node));
  leave = () => root.unmount();
  await settle();
  return here.page;
}

/** What is done as a page is closed, while there still is one. */
export const atTheEnd: (() => void)[] = [];
/** Everything off the page again, for the next test. Nothing to do for one that opened no page. */
export async function closePage(): Promise<void> {
  if (!leave) return;
  leave();
  leave = null;
  await settle();
  atTheEnd.forEach((run) => run());
  watching.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
}

/** The same event a browser gives: down through all that holds the element, then up again, until something stops it. */
export function give(to: El, type: string, over: object = {}): Event {
  const plain = { button: 0, buttons: 0, detail: 1, pointerType: "touch", clientX: 0, clientY: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false };
  const event = Object.assign(new Event(type, { bubbles: true, cancelable: true }), plain, over);
  let stopped = false;
  const stop = () => void (stopped = true);
  const now = event.stopImmediatePropagation.bind(event);
  Object.defineProperties(event, { target: { value: to }, stopPropagation: { value: stop }, stopImmediatePropagation: { value: () => (stop(), now()) } });
  const way: Hears[] = [];
  for (let el: El | null = to; el; el = el.parentNode) way.push(el);
  way.push(here.doc as unknown as Hears, here.win as unknown as Hears);
  for (const one of [...way].reverse()) if (!stopped) one.first.dispatchEvent(event);
  for (const one of way) if (!stopped) one.tell(event);
  return event;
}

/** A tap: the finger down, up, and the click. True when the page answered it itself. */
export async function tap(on: El | null | undefined, over: object = {}): Promise<boolean> {
  if (!on) throw new Error("there is nothing there to tap");
  if (hidden(on)) throw new Error("it is out of sight, and no finger reaches it");
  give(on, "pointerdown", over);
  give(on, "pointerup", over);
  const click = give(on, "click", over);
  // A form's own button sends it, unless the button rests.
  const form = on.getAttribute("type") === "submit" && !on.hasAttribute("disabled") ? on.closest("form") : null;
  if (form && !click.defaultPrevented) give(form, "submit");
  await settle();
  return click.defaultPrevented;
}

/** Writes in a field, as a keyboard does. */
export async function write(into: El | null | undefined, words: string): Promise<void> {
  if (!into) throw new Error("there is no field there");
  into.value = words;
  into.selectionStart = into.selectionEnd = words.length;
  give(into, "input");
  await settle();
}

/** The words a reader sees of it, without what is out of sight. */
export const shows = (of: El = here.doc.body): string => (hidden(of) ? "" : of.childNodes.map((c) => (c instanceof El ? shows(c) : c.textContent)).join(" ").replace(/\s+/g, " ").trim());
/** What is on the page that a reader sees and that says this, by its words or by its name. */
export const said = (what: string, within: El = here.doc.body): El[] =>
  within.all().filter((e) => !hidden(e) && (e.getAttribute("aria-label") === what || (e.textContent === what && e.children.every((c) => c.textContent !== what))));
/** The button or the link that says it. */
export const control = (what: string, within?: El): El | undefined => {
  for (const e of said(what, within)) {
    const at = e.closest("button, a");
    if (at) return at;
  }
  return undefined;
};
