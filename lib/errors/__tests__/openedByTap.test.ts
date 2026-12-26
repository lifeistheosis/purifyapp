// A window that a tap opens, its code fetched by that tap (components/ui/openedByTap.tsx): the picture of a verse, a
// note's sheet, the atlas. What a reader would notice if this broke: the whole page gone, with the place in it and what
// they had begun to write, because one window's code did not come; or a tap that never opens it again, however good the
// signal is by then.
//
// The real react-dom over a document just wide enough for parts that draw no element, as
// lib/auth/__tests__/signedHoldReplay.test.ts does: the page here is a component that keeps what was written on it.

import { createElement, useEffect, useState, type ComponentType } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/errors/report", () => ({ reportError: vi.fn() }));

import { openedByTap } from "@/components/ui/openedByTap";
import { onDidNotLoad } from "@/lib/errors/didNotLoad";
import { reportError } from "@/lib/errors/report";
import { __resetStaleReload } from "@/lib/errors/staleReload";

const reload = vi.fn();
const line = vi.fn();
/** How the website answers for the part. */
let part = 200;

function documentForNothing() {
  const noop = () => {};
  const doc = { nodeType: 9, addEventListener: noop, removeEventListener: noop, activeElement: null, body: { dataset: {} }, defaultView: null, querySelectorAll: () => [] };
  const navigator = { onLine: true, userAgent: "Mozilla/5.0", userActivation: { isActive: true } };
  const win = Object.assign(new EventTarget(), {
    document: doc,
    navigator,
    location: { pathname: "/bible/john/1", search: "", reload },
    performance: { getEntriesByType: () => [] },
    sessionStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    HTMLIFrameElement: class {},
    event: undefined,
  });
  vi.stubGlobal("window", win);
  vi.stubGlobal("document", doc);
  vi.stubGlobal("navigator", navigator);
  vi.stubGlobal("fetch", async (address: string) => new Response(null, { status: address.startsWith("/_next/static/") ? part : 200 }));
  return { nodeType: 1, nodeName: "DIV", tagName: "DIV", namespaceURI: "http://www.w3.org/1999/xhtml", ownerDocument: doc, addEventListener: noop, removeEventListener: noop, textContent: "", firstChild: null };
}

const gone = () => Object.assign(new Error("Failed to load chunk /_next/static/chunks/0ab1.js from module 4821"), { name: "ChunkLoadError" });
const settle = () => new Promise((resolve) => setTimeout(resolve, 30));
/**
 * What a tap leads to, waited for: thirty milliseconds were too few for it on a machine that builds beside the tests.
 * Then a moment more, in which the page draws it: a tap before that found the window shut and open in one breath.
 */
const comes = async (check: () => void) => {
  await vi.waitFor(check, { timeout: 4000, interval: 20 });
  await settle();
};

type Props = { open?: boolean; onClose: () => void; words: string };

/** A page with a window on it, that counts how often it was put on the screen and keeps what was written on it. */
async function page(Window: ComponentType<Props>, stays = false, onUncaughtError: (error: unknown) => void = (error) => { throw error; }) {
  const { createRoot } = await import("react-dom/client");
  const log = { mounted: 0, unmounted: 0, closed: 0, wrote: "" };
  let tap: () => void = () => {};
  let write: (words: string) => void = () => {};
  function Page() {
    const [open, setOpen] = useState(false);
    const [words, setWords] = useState("");
    tap = () => setOpen(true);
    write = setWords;
    useEffect(() => {
      log.mounted += 1;
      return () => void (log.unmounted += 1);
    }, []);
    useEffect(() => {
      log.wrote = words;
    }, [words]);
    const onClose = () => {
      log.closed += 1;
      setOpen(false);
    };
    if (stays) return createElement(Window, { open, onClose, words });
    return open ? createElement(Window, { onClose, words }) : null;
  }
  const root = createRoot(documentForNothing() as unknown as Element, { onUncaughtError });
  onDidNotLoad(line);
  root.render(createElement(Page));
  await settle();
  return { log, tap: async () => (tap(), await settle()), write: async (words: string) => (write(words), await settle()), leave: async () => (root.unmount(), await settle()) };
}

beforeEach(() => {
  part = 200;
  __resetStaleReload();
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => vi.unstubAllGlobals());

describe("a window that a tap opens", () => {
  const drawn = vi.fn();
  const Sheet = (props: Props) => {
    useEffect(() => drawn(props.words), [props.words]);
    return null;
  };

  it("is fetched by the tap, drawn with what the page gives it, and fetched once however often it opens", async () => {
    const load = vi.fn(async () => Sheet);
    const Window = openedByTap(load);
    const here = await page(Window);
    expect(load).not.toHaveBeenCalled();
    await here.write("John 1:3");
    await here.tap();
    await comes(() => expect(drawn).toHaveBeenLastCalledWith("John 1:3"));
    await here.leave();
    const again = await page(Window);
    await again.tap();
    await comes(() => expect(drawn).toHaveBeenCalledTimes(2));
    expect(load).toHaveBeenCalledTimes(1);
    await again.leave();
  });

  it("asks for nothing while it stays on the page shut", async () => {
    const load = vi.fn(async () => Sheet);
    const here = await page(openedByTap(load), true);
    expect(load).not.toHaveBeenCalled();
    await here.tap();
    await comes(() => expect(drawn).toHaveBeenCalledTimes(1));
    expect(load).toHaveBeenCalledTimes(1);
    await here.leave();
  });

  it("takes only itself when its code does not come: the page stands with what was written on it, a line says so, and the next tap opens it", async () => {
    part = 503;
    const load = vi.fn(async (): Promise<ComponentType<Props>> => {
      throw gone();
    });
    const here = await page(openedByTap(load));
    await here.write("Please pray for my mother");
    await here.tap();
    await comes(() => expect(here.log).toEqual({ mounted: 1, unmounted: 0, closed: 1, wrote: "Please pray for my mother" }));
    expect(line).toHaveBeenCalledTimes(1);
    expect(reportError).toHaveBeenCalledTimes(1);
    expect(reload).not.toHaveBeenCalled();
    // The signal is back.
    load.mockImplementation(async () => Sheet);
    await here.tap();
    await comes(() => expect(drawn).toHaveBeenLastCalledWith("Please pray for my mother"));
    expect(here.log.unmounted).toBe(0);
    await here.leave();
  });

  it("takes only itself when it fails as it is drawn, and is drawn anew by the next tap", async () => {
    let broken = true;
    const Fails = (props: Props) => {
      if (broken) throw new TypeError("Cannot read properties of undefined (reading 'map')");
      return Sheet(props);
    };
    const here = await page(openedByTap(async () => Fails), true);
    await here.write("Amen");
    await here.tap();
    await comes(() => expect(here.log).toEqual({ mounted: 1, unmounted: 0, closed: 1, wrote: "Amen" }));
    expect(line).toHaveBeenCalledTimes(1);
    expect(reportError).toHaveBeenCalledTimes(1);
    broken = false;
    await here.tap();
    await comes(() => expect(drawn).toHaveBeenLastCalledWith("Amen"));
    await here.leave();
  });

  it("is what next/dynamic is not: there the page goes with the window", async () => {
    // The control: the old way, on the same page. The app router's own `dynamic`, which the build puts in place of the name.
    const { default: dynamic } = await import("next/dist/shared/lib/app-dynamic");
    const Old = dynamic(async (): Promise<ComponentType<Props>> => {
      throw gone();
    });
    const uncaught = vi.fn();
    const here = await page(Old as ComponentType<Props>, false, uncaught);
    await here.write("Please pray for my mother");
    await here.tap();
    await comes(() => expect(here.log.unmounted).toBe(1));
    expect(uncaught).toHaveBeenCalledTimes(1);
    await here.leave();
  });
});
