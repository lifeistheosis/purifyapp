// A new reader's first steps, walked (2.1; docs/plans/v2.1/desktop/first-steps/README.md). The real steps and the real
// react-dom, on a page just wide enough to hold them, with their own buttons pressed. What a reader would notice if one of
// these broke: a phone on its side that cannot reach Continue, a keyboard gone out into the page underneath, a step a
// screen reader has no name for, or a request for the clergy's seal nobody made. What the counts would: one reader as two,
// and an account made by email as none.

import { readFileSync } from "node:fs";
import path from "node:path";

import postcss from "postcss";
import { createElement, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const at = vi.hoisted(() => ({
  user: null as null | { created_at: string },
  counted: [] as { name: string; props: Record<string, string> }[],
  accounts: [] as unknown[],
  /** What the page says when a sign-in is heard. */
  heard: (() => {}) as (event: string, session: unknown) => void,
}));

vi.mock("next/navigation", async (real) => ({ ...(await real<object>()), usePathname: () => "/", useRouter: () => ({ push() {}, refresh() {}, prefetch() {} }) }));
vi.mock("next/link", () => ({ default: ({ href, children, className }: { href: string; children: ReactNode; className?: string }) => createElement("a", { href, className }, children) }));
vi.mock("@/lib/calendar/useToday", async (real) => {
  const today = new Date(2026, 11, 26);
  return { ...(await real<object>()), useTodayAtOnce: () => today, useToday: () => today };
});
vi.mock("@/lib/supabase/localSession", async (real) => ({ ...(await real<object>()), readLocalSessionUser: () => at.user }));
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      getSession: async () => ({ data: { session: at.user && { user: at.user } } }),
      onAuthStateChange: (hear: typeof at.heard) => {
        at.heard = hear;
        return { data: { subscription: { unsubscribe: () => (at.heard = () => {}) } } };
      },
    },
  }),
}));
vi.mock("@/lib/analytics/moreCount", async (real) => ({ ...(await real<object>()), countAccountIfNew: (made: unknown) => void at.accounts.push(made) }));
vi.mock("@/lib/onboarding/count", async (real) => ({ ...(await real<object>()), countOnboarding: (e: (typeof at.counted)[number]) => void at.counted.push(e), countFinished() {}, countPicks() {} }));
vi.mock("@/lib/onboarding/accountSync", () => ({ saveSpaceToAccount: async () => {} }));
vi.mock("@/lib/nav/readyAhead", () => ({ startReadyAhead() {} }));

import { FirstSteps, type FirstStepsEnd } from "@/components/onboarding/first/FirstSteps";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { breaths } from "@/components/onboarding/first/Screens";
import { WIDE_STEPS } from "@/components/onboarding/first/useWideSteps";
import { getMessages } from "@/lib/i18n";
import { LOCALES } from "@/lib/i18n/locales";
import { NO_ANSWERS } from "@/lib/onboarding/clergy";
import { writeFirstMark, type FirstStep } from "@/lib/onboarding/firstSteps";
import { readClergyRequest, readRole, writeBackground, writeClergy, writeClergyRequest, writeIntents, writeLevel, writeRole } from "@/lib/onboarding/state";

// --- A page wide enough ------------------------------------------------------

type Props = Record<string, unknown> & { onClick?: (e: object) => void };

/** As much of an element as react-dom and the steps touch. */
class El extends EventTarget {
  nodeType = 1;
  parentNode: El | null = null;
  childNodes: (El | Text)[] = [];
  attributes = new Map<string, string>();
  style = { setProperty() {} } as Record<string, unknown>;
  dataset = {};
  scrollTop = 0;
  clientHeight = 100;
  offsetTop = 500;
  get scrollHeight() {
    return page.low ? 100 : 900;
  }
  offsetWidth = 40;
  offsetHeight = 40;
  namespaceURI = "http://www.w3.org/1999/xhtml";
  constructor(
    public tagName: string,
    public ownerDocument: unknown,
  ) {
    super();
  }
  get nodeName() {
    return this.tagName;
  }
  get firstChild() {
    return this.childNodes[0] ?? null;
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
  removeChild(c: El | Text) {
    this.childNodes.splice(this.childNodes.indexOf(c), 1);
    c.parentNode = null;
    return c;
  }
  insertBefore(c: El | Text, before: El | Text | null) {
    c.parentNode?.removeChild(c);
    this.childNodes.splice(before ? this.childNodes.indexOf(before) : this.childNodes.length, 0, c);
    c.parentNode = this;
    return c;
  }
  appendChild(c: El | Text) {
    return this.insertBefore(c, null);
  }
  get textContent(): string {
    return this.childNodes.map((c) => c.textContent).join("");
  }
  set textContent(v: string) {
    this.childNodes = v ? [new Text(v, this.ownerDocument)] : [];
  }
  all(): El[] {
    return this.childNodes.flatMap((c) => (c instanceof El ? [c, ...c.all()] : []));
  }
  /** The two questions the steps ask of their own page: what the keyboard can stop at, and which Church is chosen. */
  querySelectorAll(what: string) {
    if (what.includes("button:not")) return this.all().filter((e) => ["BUTTON", "INPUT", "A"].includes(e.tagName) && !e.hasAttribute("disabled"));
    if (what.includes("aria-pressed")) return this.all().filter((e) => e.getAttribute("aria-pressed") === "true");
    return [];
  }
  querySelector(what: string) {
    return this.querySelectorAll(what)[0] ?? null;
  }
  closest() {
    return null;
  }
  getClientRects() {
    return [];
  }
  getBoundingClientRect() {
    return { top: 0, left: 0, width: 40, height: 40, bottom: 40, right: 40 };
  }
  contains() {
    return true;
  }
  scrollIntoView() {
    dialog().scrollTop = this.offsetTop;
  }
  focus() {
    page.doc.activeElement = this;
  }
}
class Text {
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

const storage = () => {
  const kept = new Map<string, string>();
  return {
    getItem: (k: string) => kept.get(k) ?? null,
    setItem: (k: string, v: string) => void kept.set(k, v),
    removeItem: (k: string) => void kept.delete(k),
    key: (i: number) => [...kept.keys()][i] ?? null,
    get length() {
      return kept.size;
    },
  };
};

const page = { doc: new EventTarget() as EventTarget & { activeElement: El | null }, root: null as unknown as El, notice: null as El | null, low: false, wide: false };

/** Turns of the loop and not a time: on a busy machine one wait is over before React has drawn. */
const settle = async () => {
  for (let turn = 0; turn < 10; turn++) await new Promise((resolve) => setTimeout(resolve, 2));
};

let leave = () => {};
let ended: FirstStepsEnd | null = null;

async function comeUp() {
  leave();
  ended = null;
  const { createRoot } = await import("react-dom/client");
  page.root = new El("DIV", page.doc);
  const root = createRoot(page.root as unknown as Element);
  const steps = createElement(FirstSteps, { startAt: "welcome", tapped: true, onDone: (end) => void (ended = end) });
  root.render(createElement(MessagesProvider, { locale: "en", messages: getMessages("en") } as Parameters<typeof MessagesProvider>[0], steps));
  leave = () => {
    root.unmount();
    leave = () => {};
  };
  await settle();
}

const dialog = () => page.root.all().find((e) => e.getAttribute("role") === "dialog")!;
const step = () => dialog().getAttribute("data-first-steps");
const wears = (e: El): Props => (e as unknown as Record<string, Props>)[Object.keys(e).find((k) => k.startsWith("__reactProps$"))!];
const button = (says: string) => {
  const found = page.root.all().find((e) => e.tagName === "BUTTON" && (e.getAttribute("aria-label") === says || e.textContent.startsWith(says)));
  if (!found) throw new Error(`no "${says}" on ${step()}`);
  return found;
};
async function press(...says: string[]) {
  for (const s of says) {
    wears(button(s)).onClick!({ currentTarget: button(s), preventDefault() {}, stopPropagation() {} });
    await settle();
  }
}
/** Stands on this step already, as a page loaded again does. */
const standOn = (on: FirstStep) => writeFirstMark({ at: on, from: "welcome", route: "new", seen: [on] });

beforeEach(() => {
  Object.assign(at, { user: null, counted: [], accounts: [] });
  const local = storage();
  const doc = Object.assign(new EventTarget(), {
    nodeType: 9,
    activeElement: null as El | null,
    readyState: "complete",
    visibilityState: "visible",
    cookie: "",
    querySelectorAll: () => [],
    querySelector: (what: string) => (what.includes("data-foot-bar") ? page.notice : null),
    getElementById: () => null,
    createElement: (tag: string) => new El(tag.toUpperCase(), doc),
    createElementNS: (_: string, tag: string) => new El(tag, doc),
    createTextNode: (text: string) => new Text(text, doc),
    createComment: () => new Text("", doc),
  }) as EventTarget & { activeElement: El | null };
  Object.assign(doc, { documentElement: new El("HTML", doc), body: new El("BODY", doc), head: new El("HEAD", doc), defaultView: null });
  const win = Object.assign(new EventTarget(), {
    document: doc,
    navigator: { userAgent: "Chrome/143.0.0.0", language: "en", languages: ["en"], maxTouchPoints: 0 },
    location: { pathname: "/", search: "", hash: "", href: "http://localhost/", origin: "http://localhost", assign() {} },
    localStorage: local,
    sessionStorage: storage(),
    HTMLIFrameElement: class {},
    matchMedia: (q: string) => ({ matches: page.wide && q === WIDE_STEPS, addEventListener() {}, removeEventListener() {} }),
    // The pauses the steps keep for the eye are nothing to wait for here.
    setTimeout: (run: () => void) => setTimeout(run, 0),
    clearTimeout,
    requestAnimationFrame: (run: () => void) => setTimeout(run, 0),
    cancelAnimationFrame: clearTimeout,
    scrollTo() {},
    innerHeight: 844,
    innerWidth: 390,
    event: undefined,
  });
  page.doc = doc;
  Object.assign(page, { notice: null, low: false, wide: false });
  for (const [name, is] of Object.entries({ window: win, document: doc, navigator: win.navigator, localStorage: local, sessionStorage: win.sessionStorage, Image: class {}, HTMLElement: El, requestAnimationFrame: win.requestAnimationFrame, cancelAnimationFrame: clearTimeout, getComputedStyle: (e: El) => ({ visibility: e.style.visibility ?? "visible", getPropertyValue: () => "" }) })) vi.stubGlobal(name, is);
});
afterEach(async () => {
  leave();
  await settle();
  vi.unstubAllGlobals();
});

describe("a step's name", () => {
  it("is its own question, for whoever hears the screen and does not see it", async () => {
    writeBackground("orthodox");
    writeLevel("practicing");
    writeRole("priest");
    writeClergy({ ...NO_ANSWERS, country: "US", jurisdiction: "oca" });
    writeIntents(["saints"]);
    const names: string[] = [];
    for (const on of ["prayer", "account", "background", "church", "role", "clergyWhere", "clergyJurisdiction", "clergyParish", "intent", "week"] as FirstStep[]) {
      standOn(on);
      await comeUp();
      expect(step()).toBe(on);
      const by = dialog().getAttribute("aria-labelledby");
      const name = by ? page.root.all().find((e) => e.getAttribute("id") === by)?.textContent : dialog().getAttribute("aria-label");
      expect(name, on).toBeTruthy();
      expect(dialog().all().find((e) => e.tagName === "H1" || e.tagName === "H2")?.textContent, on).toBe(name);
      names.push(name!);
    }
    expect(new Set(names).size).toBe(names.length);
  });
});

describe("the Tab key", () => {
  /** Where one press takes the keyboard; the page's own answer to it must be held back, or it goes on by itself too. */
  const tab = (back = false) => {
    const e = Object.assign(new Event("keydown", { cancelable: true }), { key: "Tab", shiftKey: back });
    page.doc.dispatchEvent(e);
    expect(e.defaultPrevented).toBe(true);
    return page.doc.activeElement!;
  };

  it("goes round inside the steps, on and back, and never out into the page under them", async () => {
    await comeUp();
    expect(page.doc.activeElement).toBe(dialog());
    const inside = page.root.all().filter((e) => e.tagName === "BUTTON" && !e.hasAttribute("disabled"));
    expect(inside.length).toBeGreaterThan(2);
    expect([...inside, inside[0]].map(() => tab())).toEqual([...inside, inside[0]]);
    expect(tab(true)).toBe(inside.at(-1));
  });

  it("takes in the word about less motion that stands over them, and no button that is not to be seen", async () => {
    await comeUp();
    page.notice = new El("DIV", page.doc);
    const [shown, hidden] = [new El("BUTTON", page.doc), new El("BUTTON", page.doc)];
    hidden.style.visibility = "hidden";
    page.notice.appendChild(hidden);
    page.notice.appendChild(shown);
    expect(tab(true)).toBe(shown);
    expect(tab(true)).toBe(page.root.all().filter((e) => e.tagName === "BUTTON" && !e.hasAttribute("disabled")).at(-1));
    expect(tab()).toBe(shown);
    page.doc.dispatchEvent(Object.assign(new Event("keydown"), { key: "Enter" }));
    expect(page.doc.activeElement).toBe(shown);
  });

  it("is the page's own again once they are gone", async () => {
    await comeUp();
    leave();
    await settle();
    const e = Object.assign(new Event("keydown", { cancelable: true }), { key: "Tab" });
    page.doc.dispatchEvent(e);
    expect(e.defaultPrevented).toBe(false);
  });
});

describe("the counts", () => {
  const screens = () => at.counted.filter((e) => e.name === "onboarding_step").map((e) => e.props.step);

  it("are of one reader, however often they go all the way back and come in again", async () => {
    await comeUp();
    await press("Back");
    expect(ended).toEqual({ to: "back" });
    await comeUp();
    await press("Amen", "Continue without");
    expect(step()).toBe("background");
    await press("Back", "Back", "Back");
    expect(ended).toEqual({ to: "back" });
    await comeUp();
    await press("Amen", "Continue without", "Orthodox", "Continue");
    // And loaded again where they stand.
    await comeUp();
    expect(step()).toBe("church");
    expect(screens()).toEqual(["prayer", "finish", "account", "background", "church"]);
  });

  it("have an account made by email at once, since that page may never be loaded again", async () => {
    standOn("account");
    await comeUp();
    const user = { created_at: "2026-12-26T10:00:00Z" };
    at.heard("INITIAL_SESSION", { user });
    await settle();
    expect(step()).toBe("account");
    at.user = user;
    at.heard("SIGNED_IN", { user });
    await settle();
    expect(at.accounts).toEqual([user.created_at]);
    expect(at.counted).toContainEqual({ name: "onboarding_answer", props: { route: "new", question: "account", answer: "signed-in" } });
    expect(step()).toBe("background");
  });
});

describe("a priest's request for the seal", () => {
  /** A priest whose answers are whole, back at the question about his Church. */
  const priest = async () => {
    writeBackground("orthodox");
    writeLevel("practicing");
    writeRole("priest");
    writeClergy({ country: "US", jurisdiction: "oca", otherJurisdiction: "", parish: { kind: "typed", name: "A parish", place: "A town" } });
    standOn("church");
    await comeUp();
  };

  it("waits for his sign-in when he stays one", async () => {
    await priest();
    await press("Orthodox Church in America", "Continue");
    expect(step()).toBe("role");
    await press("Skip");
    expect(readClergyRequest()?.state).toBe("pending");
  });

  it("is dropped when he goes back and says he is coming back to the Church", async () => {
    await priest();
    writeClergyRequest({ state: "pending" });
    await press("Coming back", "Continue");
    expect(step()).toBe("intent");
    expect(readRole()).toBeNull();
    await press("Skip");
    expect(readClergyRequest()).toBeNull();
  });

  it("is dropped when he goes back and says he is not Orthodox", async () => {
    await priest();
    writeClergyRequest({ state: "pending" });
    await press("Back", "Catholic", "Continue");
    await press("Not yet", "Continue");
    expect(step()).toBe("intent");
    expect(readRole()).toBeNull();
    await press("Skip");
    expect(readClergyRequest()).toBeNull();
  });
});

describe("the Churches on a low window: a phone on its side, or text made large", () => {
  const css = postcss.parse(readFileSync(path.join(process.cwd(), "app/globals.css"), "utf8"));
  const holds = (media: string, w: number, h: number) =>
    [...media.matchAll(/\((min|max)-(width|height): (\d+)px\)/g)].every(([, end, side, px]) => (end === "min" ? (side === "width" ? w : h) >= +px : (side === "width" ? w : h) <= +px));
  /** What the stylesheet gives this one name at this size, the later rule over the earlier. */
  const worn = (selector: string, w: number, h: number) => {
    const has: Record<string, string> = {};
    css.walkRules((rule) => {
      if (!rule.selectors.includes(selector)) return;
      for (let up = rule.parent; up; up = up.parent as typeof up) if (up.type === "atrule" && (up as postcss.AtRule).name === "media" && !holds((up as postcss.AtRule).params, w, h)) return;
      rule.walkDecls((d) => void (has[d.prop] = d.value));
    });
    return has;
  };
  const LOW = [[667, 375], [844, 390], [844, 340], [740, 360], [568, 320], [195, 422], [1280, 599]] as const;

  it("have no list that scrolls by itself, so that a finger anywhere moves the whole step", async () => {
    for (const [w, h] of [...LOW, [740, 300]] as const) expect(worn(".fs-list", w, h), `${w}x${h}`).toMatchObject({ flex: "none", "max-height": "none", overflow: "visible", "mask-image": "none" });
    expect(worn(".fs-list", 390, 844).overflow).toBeUndefined();
    standOn("church");
    await comeUp();
    expect(dialog().getAttribute("class")).toMatch(/\boverflow-y-auto\b/);
    expect(page.root.all().find((e) => e.tagName === "UL")!.getAttribute("class")).toMatch(/\bfs-list\b.*\boverflow-y-auto\b/);
  });

  it("keep the day, Continue and the priest's line at the foot, on the page's own ground", async () => {
    for (const [w, h] of LOW) expect(worn(".fs-list-foot", w, h), `${w}x${h}`).toMatchObject({ position: "sticky", bottom: "0", background: "var(--color-night)" });
    expect(worn(".fs-list-foot", 844, 390).display).toBe("grid");
    expect(worn(".fs-list-foot", 390, 844).position).toBeUndefined();
    // On the lowest of all it would take the whole window, so there it comes after the list.
    expect(worn(".fs-list-foot", 390, 300).position).toBeUndefined();
    writeBackground("orthodox");
    writeLevel("practicing");
    standOn("church");
    await comeUp();
    await press("Orthodox Church in America");
    const foot = page.root.all().find((e) => /\bfs-list-foot\b/.test(e.getAttribute("class") ?? ""))!;
    expect(foot.textContent).toMatch(/Saturday, December 26.*Continue.*priest or deacon/);
  });

  it("open at the Church they chose, by the list where it scrolls and by the step where it does not", async () => {
    writeBackground("orthodox");
    writeLevel("practicing");
    for (const low of [false, true]) {
      page.low = low;
      standOn("church");
      await comeUp();
      await press("Orthodox Church in America");
      await comeUp();
      const list = page.root.all().find((e) => e.tagName === "UL")!;
      expect([list.scrollTop > 0, dialog().scrollTop > 0], low ? "low" : "tall").toEqual([!low, low]);
    }
  });
});

describe("the first screen of the apps, on a phone with bars of its own", () => {
  it("keeps Begin clear of the bar at the foot, as every later step keeps its button", async () => {
    // Until 2.1's last build this one step left the bar out, and Begin stood under the home line or past the screen's edge.
    for (const step of ["today", "prayer", "background"] as const) {
      standOn(step);
      await comeUp();
      expect(dialog().getAttribute("class"), step).toMatch(/\bsafe-pb-edge\b/);
    }
  });

  it("has the picture and the air over Begin give way, and never Begin; a tablet and the website stay as they were", () => {
    // Measured in every language, with every phone's bars, by scripts/export-walk.mjs, section 86.
    const css = readFileSync(path.join(process.cwd(), "app/globals.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    const block = /@media \(max-width: 767\.98px\) \{\s*(html\.is-native \[data-first-screen="today"\][\s\S]*?)\n\}/.exec(css)?.[1] ?? "";
    expect(block).toMatch(/\.mist-hero-stage \{ grid-template-rows: minmax\(calc\(var\(--mist-under\) \+ 9rem\), 1fr\) auto; \}/);
    expect(block).toMatch(/\.fs-day \{[^}]*flex-basis: clamp\(196px, 50svh - env\(safe-area-inset-top, 0px\) - var\(--inset-bottom\)[^;]*, 267px\);/);
    expect(block).toMatch(/--mist: max\([^;]*100cqw \/ 3390\);/);
    for (const m of block.matchAll(/([^{};]+)\{/g)) if (!m[1].trim().startsWith("@")) expect(m[1].trim()).toMatch(/^html\.is-native /);
  });

  it('closes the air of "Where are you coming from?" before its Continue leaves the screen, in the apps alone', () => {
    const css = readFileSync(path.join(process.cwd(), "app/globals.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    const block = /@supports \(width: 1cqh\) and selector\(:has\(a\)\) \{\s*(html\.is-native \.fs-from \{[\s\S]*?)\n \}\n\}/.exec(css)?.[1] ?? "";
    expect(block).toMatch(/--more: clamp\(0px, 100svh - env\(safe-area-inset-top, 0px\) - var\(--inset-bottom\) - \d+px, 10px\);/);
    // The air at the top starts from nothing and grows, so it is there only when everything else has its room.
    expect(block).toMatch(/> div::before \{ content: ""; flex: 1 0 0px; max-height: 3rem; \}/);
    // What an answer brings has its room before it comes, so the answers do not leave the finger.
    expect(block).toMatch(/:not\(:has\(\.ob-says\)\) > :last-child \{ min-height: /);
    for (const m of block.matchAll(/([^{};]+)\{/g)) if (!m[1].trim().startsWith("@")) expect(m[1].trim()).toMatch(/^html\.is-native \.fs-from\b/);
  });
});

describe("a picture beside the steps that never arrives", () => {
  it("leaves the page's own ground, and not the browser's broken mark", async () => {
    page.wide = true;
    await comeUp();
    const picture = page.root.all().find((e) => e.getAttribute("class") === "fs-side-img")!;
    (wears(picture).onError as (e: object) => void)({ currentTarget: picture });
    expect(picture.style.visibility).toBe("hidden");
  });
});

describe("the prayer", () => {
  it("breaks where it is prayed, after the names and then at its commas, in every language", async () => {
    for (const { code } of LOCALES) {
      const whole = getMessages(code)["prayers.today.jesusPrayerText"];
      const [names, asked] = breaths(whole);
      expect([...names, ...asked].join(" "), code).toBe(whole);
      expect(names.at(-1), code).toMatch(/[,\u060C]$/);
      expect(asked.join(" ").length, code).toBeGreaterThan(8);
    }
    expect(breaths(getMessages("en")["prayers.today.jesusPrayerText"])).toEqual([["Lord Jesus Christ,", "Son of God,"], ["have mercy on me,", "a sinner."]]);
    expect(breaths(getMessages("hu")["prayers.today.jesusPrayerText"])[0]).toEqual(["Uram,", "Jézus Krisztus,", "Isten Fia,"]);
    await comeUp();
    const prayer = page.root.all().filter((e) => e.tagName === "P")[0];
    expect(prayer.textContent).toBe("Lord Jesus Christ, Son of God, have mercy on me, a sinner.");
    const kept = prayer.all();
    expect(kept.map((e) => e.textContent)).toEqual(["Lord Jesus Christ, Son of God,", "Lord Jesus Christ,", "Son of God,", "have mercy on me, a sinner.", "have mercy on me,", "a sinner."]);
    expect(kept.every((e) => e.getAttribute("class") === "inline-block")).toBe(true);
  });
});
