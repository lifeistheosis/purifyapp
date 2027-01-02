// The bell's panel as it is drawn, and what a hand does to it: the parts themselves, not their source. What a reader
// would notice if this broke: a note that never says why, a line that cannot be removed or brought back, a card behind the
// panel that opens as the panel is put away, or keys that move the page behind while the list stands still.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", async (real) => ({ ...(await real<object>()), usePathname: () => "/discover" }));
vi.mock("@/components/i18n/MessagesProvider", () => ({ useTranslate: () => ({ t: (k: string) => k, tn: (k: string) => k, locale: "en" }) }));

import { BellPanel } from "@/components/nav/bell/BellPanel";
import { BARS, BELL, keyScroll, pressBeside, pressPutsAway, rowAfter, walkedOut, wheelOver } from "@/components/nav/bell/panelHands";
import type { FeedItem } from "@/lib/notifications/feed";

const at = "2026-12-27T08:00:00Z";
const order = (key: string): FeedItem => ({ key, kind: "order", at, href: `/account/orders/${key}`, fresh: false, title: `Piece ${key}`, detail: "On its way" });
const update: FeedItem = { key: "update:2.0", kind: "update", at, href: "/whats-new", fresh: false, title: "Purify 2.0", detail: "2.0" };
const nothing = () => {};
const draw = (more: Partial<Parameters<typeof BellPanel>[0]> = {}) =>
  renderToStaticMarkup(
    createElement(BellPanel, {
      open: true, onClose: nothing, update, video: null, days: [{ day: "today", items: [order("a"), order("b")] }], ready: true,
      signIn: null, onRemove: nothing, entry: null, onUndo: nothing, downloads: null, ...more,
    }),
  );
const count = (html: string, part: string) => html.split(part).length - 1;

describe("the bell's panel, drawn", () => {
  it("is nothing until the bell is pressed", () => {
    expect(draw({ open: false })).toBe("");
  });

  it("holds the great picture and a line for each thing, each with its Remove", () => {
    const html = draw();
    expect(html).toMatch(/<a[^>]*data-bell-picture=""[^>]*>\s*<picture/);
    expect(count(html, "data-bell-row=")).toBe(2);
    expect(count(html, ">common.remove</button>")).toBe(2);
  });

  it("cuts no line: a note that says why something was taken down says it at its end", () => {
    const list = draw().split('data-bell-list=""')[1];
    expect(list).not.toMatch(/line-clamp/);
  });

  it("offers Undo after a removal, its word in a line that stood ready for it", () => {
    const [before, after] = [draw(), draw({ entry: { label: "Removed", restore: nothing } })];
    expect(before).toMatch(/<div role="status" class="sr-only"><\/div>/);
    expect(before).not.toContain("data-bell-undo");
    expect(after).toMatch(/<div role="status" class="sr-only">Removed<\/div>/);
    expect(after).toMatch(/<button[^>]*data-bell-undo=""[^>]*>common\.undo<\/button>/);
  });

  it("says that nothing is left once every line has gone", () => {
    expect(draw({ days: [] })).toContain("notifications.caughtUp");
  });
});

/** An element as the panel's hands see one: what it is in. */
const el = (...inside: string[]) => ({ closest: (sel: string) => (inside.includes(sel) ? {} : null) }) as unknown as Element;
const press = (kind: string, target: unknown) => {
  const e = new Event(kind, { cancelable: true });
  Object.defineProperty(e, "target", { value: target });
  return e;
};

describe("a press beside it", () => {
  const inPanel = el();
  const panel = { contains: (x: unknown) => x === inPanel } as unknown as Node;
  let win: EventTarget;
  let closed = 0;
  let stop = nothing;
  beforeEach(() => {
    vi.useFakeTimers();
    win = new EventTarget();
    closed = 0;
    stop = pressBeside(() => panel, () => void (closed += 1), win as Window);
  });
  afterEach(() => {
    stop();
    vi.useRealTimers();
  });
  const click = (target: Element) => {
    const e = press("click", target);
    win.dispatchEvent(e);
    return e.defaultPrevented ? "taken" : "goes on";
  };

  it("puts the panel away, and opens nothing on the page under it", () => {
    const card = el();
    win.dispatchEvent(press("pointerdown", card));
    expect(closed).toBe(1);
    stop();
    win.dispatchEvent(press("pointerup", card));
    expect(click(card)).toBe("taken");
    expect(click(card), "the next click is the reader's").toBe("goes on");
  });

  it("takes no later click for a press that was a drag", () => {
    win.dispatchEvent(press("pointerdown", el()));
    win.dispatchEvent(press("pointerup", el()));
    vi.advanceTimersByTime(200);
    expect(click(el())).toBe("goes on");
  });

  it("lets a link of the top bar open", () => {
    win.dispatchEvent(press("pointerdown", el(BARS, "header")));
    expect(closed).toBe(1);
    expect(click(el(BARS, "header"))).toBe("goes on");
  });

  it("takes a press on a page's own header, which the panel lies over", () => {
    win.dispatchEvent(press("pointerdown", el("header")));
    expect(closed).toBe(1);
    expect(click(el("header"))).toBe("taken");
  });

  it("is not a press in the panel, nor one on the bell, which closes it itself", () => {
    win.dispatchEvent(press("pointerdown", inPanel));
    win.dispatchEvent(press("pointerdown", el(BELL, BARS, "header")));
    expect(closed).toBe(0);
  });

  it("closes it for a keyboard that walks out, and not for one that goes to the bell or nowhere", () => {
    expect(walkedOut(el(), panel)).toBe(true);
    expect(walkedOut(inPanel, panel)).toBe(false);
    expect(walkedOut(el(BELL), panel)).toBe(false);
    expect(walkedOut(null, panel)).toBe(false);
  });
});

describe("a press beside a small menu that floats over the page", () => {
  const win = new EventTarget() as unknown as Window;
  const click = (target: Element) => {
    const e = press("click", target);
    win.dispatchEvent(e);
    return e.defaultPrevented ? "taken" : "goes on";
  };

  it("puts the menu away and opens nothing: a post in Community is a link as large as its card", () => {
    pressPutsAway(el(), win);
    expect(click(el())).toBe("taken");
    expect(click(el()), "the next click is the reader's").toBe("goes on");
  });

  it("does what it says on one of the app's own bars", () => {
    pressPutsAway(el(BARS), win);
    expect(click(el(BARS))).toBe("goes on");
  });
});

describe("its list", () => {
  const list = { scrollTop: 100, scrollHeight: 1000, clientHeight: 400 };
  const key = (k: string, more = {}) => ({ key: k, shiftKey: false, ctrlKey: false, metaKey: false, altKey: false, ...more });

  it("has the keys that scroll, from anywhere in the panel, and stops at its ends", () => {
    expect(keyScroll(key("ArrowDown"), list, false)).toBe(140);
    expect(keyScroll(key("PageDown"), list, false)).toBe(440);
    expect(keyScroll(key(" "), list, false)).toBe(440);
    expect(keyScroll(key(" ", { shiftKey: true }), list, false)).toBe(0);
    expect(keyScroll(key("End"), list, false)).toBe(600);
    expect(keyScroll(key("Home"), list, false)).toBe(0);
    expect(keyScroll(key("PageDown"), { ...list, scrollTop: 0, scrollHeight: 300 }, false), "a short list keeps the page still too").toBe(0);
  });

  it("leaves a button its Space, and every key it does not know", () => {
    expect(keyScroll(key(" "), list, true)).toBeNull();
    for (const k of [key("Tab"), key("Enter"), key("ArrowDown", { altKey: true }), key("End", { metaKey: true })]) expect(keyScroll(k, list, false)).toBeNull();
  });

  it("has the wheel, over the picture too, and never the page behind", () => {
    const row = {};
    const turn = (target: unknown, room: number, more = {}) => {
      const box = { scrollTop: 0, scrollHeight: 400 + room, clientHeight: 400, contains: (x: unknown) => x === row };
      let held = false;
      wheelOver({ target, deltaY: 60, deltaMode: 0, ctrlKey: false, preventDefault: () => void (held = true), ...more } as unknown as WheelEvent, box as unknown as HTMLElement);
      return [held, box.scrollTop];
    };
    expect(turn({}, 500), "over the picture").toEqual([true, 60]);
    expect(turn(row, 500), "over a list that scrolls, the browser does it").toEqual([false, 0]);
    expect(turn(row, 0), "over a list that is all there").toEqual([true, 0]);
    expect(turn({}, 500, { ctrlKey: true }), "the page made larger").toEqual([false, 0]);
  });

  it("gives the focus of a row that goes to the next one, or the one before the last", () => {
    expect(rowAfter(["a", "b", "c"], "b")).toBe("c");
    expect(rowAfter(["a", "b", "c"], "c")).toBe("b");
    expect(rowAfter(["a"], "a")).toBeNull();
  });
});
