// When a page may be loaded again for a part of the website's code that did
// not come (readers' errors of 2026-12-01 to 2026-12-08; lib/errors/staleReload.ts).
// What a reader would notice if this broke: "We hit a wall." where the page
// would have come back whole; the page they are reading gone for the browser's
// "no internet", or for its "this site can't be reached" while the website is
// down for a moment; a post half written gone with no word said; or, in the
// apps, a tap that only ever starts the page over.

import fs from "node:fs";
import path from "node:path";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/components/i18n/MessagesProvider", () => ({ useTranslate: () => ({ t: (k: string) => k }) }));
vi.mock("next/link", () => ({ default: ({ children }: { children: unknown }) => children }));

import ErrorScreen from "@/app/error";
import { RELOAD_WINDOW_MS } from "@/lib/errors/staleBuild";
import {
  __resetStaleReload,
  ASK_MS,
  forgetWriting,
  holdsWords,
  LEAVING_MS,
  mendByReload,
  noteWriting,
  reloadForStalePart,
  reloadMends,
  reloadMendsInPlace,
  siteAnswers,
  whatOfThePart,
  wroteHere,
} from "@/lib/errors/staleReload";
import { going, goingDone } from "@/lib/nav/going";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");

type Field = { tagName: string; type?: string; value?: string; textContent?: string };
type Page = {
  fields?: Field[];
  boxes?: Field[];
  /** Whether there is a signal. */
  signal?: boolean;
  app?: boolean;
  /** Whether the reader has just tapped or typed. */
  tapped?: boolean;
  /** Where the tab keeps things: as it should, full, or refused. */
  store?: "whole" | "full" | "refused";
  /** What brought the page. */
  broughtBy?: "navigate" | "reload";
};

/** How the website answers a small ask: a status, or nothing at all ("down": the connection fails; "still": it never comes). */
type Site = number | "down" | "still";

const kept = new Map<string, string>();
const reload = vi.fn();
const fetched = vi.fn();

/** The website, as it answers now. */
function site(says: Site | ((address: string) => Site)) {
  fetched.mockReset();
  fetched.mockImplementation((address: string, init: RequestInit) => {
    const now = typeof says === "function" ? says(address) : says;
    if (typeof now === "number") return Promise.resolve(new Response(null, { status: now }));
    if (now === "down") return Promise.reject(new TypeError("Failed to fetch"));
    return new Promise((_, reject) => init.signal!.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError"))));
  });
  vi.stubGlobal("fetch", fetched);
}

/** A page: its fields, its signal, whether it is the app, whether the reader has just tapped, and what the tab keeps. */
function page({ fields = [], boxes = [], signal = true, app = false, tapped = true, store = "whole", broughtBy = "navigate" }: Page = {}) {
  __resetStaleReload();
  kept.clear();
  reload.mockClear();
  const document = { querySelectorAll: (what: string) => (what.includes("contenteditable") ? boxes : fields), body: { dataset: {} } };
  const navigator = { onLine: signal, userAgent: app ? "Mozilla/5.0 PurifyNative" : "Mozilla/5.0", userActivation: { isActive: tapped } };
  const sessionStorage = {
    getItem: (k: string) => kept.get(k) ?? null,
    removeItem: (k: string) => void kept.delete(k),
    setItem: (k: string, v: string) => {
      if (store === "full") throw new DOMException("full", "QuotaExceededError");
      kept.set(k, v);
    },
  };
  const window = {
    location: { pathname: "/saints", search: "", origin: "https://purifyapp.net", reload },
    performance: { getEntriesByType: () => [{ type: broughtBy }] },
    navigator,
    document,
    get sessionStorage() {
      if (store === "refused") throw new DOMException("refused", "SecurityError");
      return sessionStorage;
    },
  };
  vi.stubGlobal("window", window);
  vi.stubGlobal("navigator", navigator);
  vi.stubGlobal("document", document);
  site(200);
}

afterEach(() => {
  goingDone();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const gone = () => Object.assign(new Error("Failed to load chunk /_next/static/chunks/0ab1.js from module 4821"), { name: "ChunkLoadError" });
const mixed = () => new TypeError("(0 , E.u) is not a function");

describe("the error screen, which React may draw and throw away before one stands", () => {
  const drawn = (error: Error) => renderToStaticMarkup(createElement(ErrorScreen, { error, reset: () => {} }));

  it("is the night while the page is loaded again, however often it is drawn, and never the wall", () => {
    // Walked on a built website, 2026-12-25: the first drawing wrote down that the page was being loaded again, so the
    // second, the one that stood, was told it just had been, and showed the wall with no reload at all.
    page();
    for (const drawing of ["the first", "the second", "the third"]) {
      const html = drawn(gone());
      expect(html, drawing).toContain('aria-busy="true"');
      expect(html, drawing).not.toContain("error.h1");
    }
    expect(kept.size, "a drawing keeps nothing").toBe(0);
    expect(reload).not.toHaveBeenCalled();
  });

  it("is the wall for a fault of our own, and for a part that did not come after the page was loaded again for it", () => {
    page();
    expect(drawn(new TypeError("Cannot read properties of undefined (reading 'map')"))).toContain("error.h1");
    kept.set("purify:stale-reload:/saints", String(Date.now() - 2_000));
    expect(drawn(gone())).toContain("error.h1");
  });

  it("is the wall with no signal, where loading again would trade the page for the browser's own \"no internet\"", () => {
    // Found on a built website, 2026-12-26: a verse held in flight mode, Image tapped, and the chapter was gone. The
    // wall's Try again gives it back.
    page({ signal: false });
    expect(drawn(gone())).toContain("error.h1");
    expect(reloadMends(gone())).toBe(false);
    // The signal back, the same page and the same part.
    Object.assign(navigator, { onLine: true });
    expect(reloadMends(gone())).toBe(true);
  });

  it("asks the website once it stands, and is the wall when it does not answer, when words were written here, or when no page has come", () => {
    const screen = read("app/error.tsx");
    expect(screen).toContain("useState(() => reloadMends(error))");
    expect(screen).toMatch(
      /void mendByReload\(error, \(\) => here\)\.then\(\(going\) => \{\s*if \(!here\) return;[\s\S]{0,420}if \(!going\) setReloading\(false\);\s*else late = window\.setTimeout\(\(\) => setReloading\(false\), LEAVING_MS\);/,
    );
    // Never without asking.
    expect(screen).not.toContain("reloadForStalePart");
    // Try again draws the page afresh: what was written on it is gone, and holds nothing back any more.
    expect(screen).toMatch(/forgetWriting\(\);\s*reset\(\);/);
  });
});

describe("before a page is loaded again, the website is asked for it", () => {
  it("answers: the page is loaded again, once, for however many parts failed together", async () => {
    page();
    Object.assign(window.location, { search: "?century=4" });
    expect(await Promise.all([mendByReload(gone()), mendByReload(gone()), mendByReload(mixed())])).toEqual([true, true, true]);
    expect(reload).toHaveBeenCalledTimes(1);
    // One small ask, at the page's own address, and never answered from a store.
    expect(fetched).toHaveBeenCalledTimes(1);
    expect(fetched).toHaveBeenCalledWith("/saints?century=4", expect.objectContaining({ method: "HEAD", cache: "no-store" }));
  });

  it("does not answer, though the phone shows a signal: the page stays", async () => {
    // Walked on a built website, 2026-12-26: John 1 open, the server stopped, a verse's Image tapped, and the browser's
    // own error page stood in place of the chapter.
    vi.useFakeTimers({ now: 1_000_000 });
    for (const says of ["down", "still"] as const) {
      page();
      site(says);
      const mended = mendByReload(gone());
      await vi.advanceTimersByTimeAsync(ASK_MS + 1_000);
      expect(await mended, says).toBe(false);
      expect(reload, says).not.toHaveBeenCalled();
    }
    // Never for long: past it the reader is told.
    expect(ASK_MS).toBeLessThanOrEqual(3_000);
  });

  it("answers that something is wrong with it: the page stays", async () => {
    for (const status of [500, 502, 503, 404]) {
      page();
      site(status);
      expect(await mendByReload(gone()), String(status)).toBe(false);
      expect(reload, String(status)).not.toHaveBeenCalled();
    }
  });

  it("is asked again while the signal is out, so that a second or two of it costs only the wait", async () => {
    vi.useFakeTimers({ now: 1_000_000 });
    page();
    site(() => (Date.now() < 1_002_000 ? "down" : 200));
    const mended = mendByReload(gone());
    await vi.advanceTimersByTimeAsync(ASK_MS);
    expect(await mended).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("is not asked in the apps, which carry their pages, nor with no signal at all", async () => {
    page({ app: true, signal: false });
    site("down");
    expect(await mendByReload(gone())).toBe(true);
    page({ signal: false });
    expect(await siteAnswers()).toBe(false);
    expect(await mendByReload(gone())).toBe(false);
    expect(fetched).not.toHaveBeenCalled();
  });

  it("leaves the reader where they are when the wait changed what the reload would take", async () => {
    const meanwhile: [string, () => void, (() => boolean)?][] = [
      ["they have gone to another page", () => void Object.assign(window.location, { pathname: "/history" })],
      ["they are on their way to one", () => going(link("https://purifyapp.net/history"), tap)],
      ["a tab is on its way", () => void Object.assign(document.body.dataset, { routeExit: "1" })],
      ["they have begun to write", () => noteWriting({ tagName: "TEXTAREA" } as unknown as EventTarget)],
      ["they have closed what they asked for", () => {}, () => false],
    ];
    for (const [what, happens, wanted] of meanwhile) {
      page();
      const mended = mendByReload(gone(), wanted);
      happens();
      expect(await mended, what).toBe(false);
      expect(reload, what).not.toHaveBeenCalled();
      goingDone();
    }
  });
});

const tap = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, defaultPrevented: false } as MouseEvent;
function link(to: string): HTMLAnchorElement {
  const { origin, pathname, search } = new URL(to);
  return { origin, pathname, search, target: "", hasAttribute: () => false, closest: () => null } as unknown as HTMLAnchorElement;
}

describe("what a reader has written on the page that is open", () => {
  const typed = (tagName: string, type?: string, more = {}) => noteWriting({ tagName, type, ...more } as unknown as EventTarget);

  it("is never given up, though the field that held it is gone from the page", async () => {
    // By reading, 2026-12-26: a reply, a post begun and closed, the profile's status: by the time the error screen stands
    // no field holds them.
    for (const write of [() => typed("TEXTAREA"), () => typed("INPUT", "text"), () => typed("INPUT", "email"), () => typed("DIV", undefined, { isContentEditable: true })]) {
      page();
      write();
      expect(wroteHere()).toBe(true);
      expect(holdsWords(document)).toBe(false);
      expect(await mendByReload(gone())).toBe(false);
      expect(reloadMendsInPlace(gone())).toBe(false);
      expect(reload).not.toHaveBeenCalled();
    }
  });

  it("is not a box ticked, a slider moved or a file chosen", () => {
    page();
    for (const type of ["checkbox", "radio", "range", "file", "color"]) typed("INPUT", type);
    typed("SELECT");
    expect(wroteHere()).toBe(false);
  });

  it("belongs to its own page: another page, and the same one opened again, hold nothing", async () => {
    page();
    typed("INPUT", "search");
    Object.assign(window.location, { pathname: "/saints/nicholas-the-wonderworker" });
    expect(wroteHere()).toBe(false);
    expect(await mendByReload(gone())).toBe(true);
    page();
    typed("INPUT", "search");
    forgetWriting();
    expect(wroteHere()).toBe(false);
  });

  it("is heard on every screen, only that there is some and never what it says", () => {
    const ears = read("components/errors/ErrorReportBridge.tsx");
    expect(ears).toContain('document.addEventListener("input", onWriting, { capture: true, passive: true });');
    expect(ears).toContain("useEffect(() => forgetWriting(), [pathname]);");
    const kept = /export function noteWriting[\s\S]*?\n\}/.exec(read("lib/errors/staleReload.ts"))![0];
    expect(kept).not.toMatch(/\.value|textContent|innerText/);
  });
});

describe("what the website says of a part that did not come", () => {
  it("has it still, has it no more, or does not answer", async () => {
    page();
    site((address) => (address === "/_next/static/chunks/0ab1.js" ? 200 : 404));
    expect(await whatOfThePart(gone())).toBe("there");
    site(404);
    expect(await whatOfThePart(gone())).toBe("gone");
    site(503);
    expect(await whatOfThePart(gone())).toBe("silent");
    // The build it was asked of goes with its address, as the browser asked for it.
    site(404);
    await whatOfThePart(Object.assign(new Error("Failed to load chunk /_next/static/chunks/0ab1.js?dpl=4e1f0c2 from module 4821"), { name: "ChunkLoadError" }));
    expect(fetched).toHaveBeenCalledWith("/_next/static/chunks/0ab1.js?dpl=4e1f0c2", expect.objectContaining({ method: "HEAD", cache: "no-store" }));
    vi.useFakeTimers({ now: 1_000_000 });
    site("down");
    const silent = whatOfThePart(gone());
    await vi.advanceTimersByTimeAsync(ASK_MS + 1_000);
    expect(await silent).toBe("silent");
  });

  it("is not asked for one of another build, which is gone, nor for an app's own, which is there", async () => {
    page();
    expect(await whatOfThePart(mixed())).toBe("gone");
    page({ app: true });
    expect(await whatOfThePart(gone())).toBe("there");
    expect(fetched).not.toHaveBeenCalled();
  });
});

describe("loading the page again", () => {
  it("is done once, and whatever else fails on the way out goes with the page", () => {
    vi.useFakeTimers({ now: 1_000_000, toFake: ["Date"] });
    page();
    reloadForStalePart();
    reloadForStalePart();
    expect(reload).toHaveBeenCalledTimes(1);
    expect(reloadMends(gone())).toBe(true);
    expect(reloadMendsInPlace(gone())).toBe(true);
  });

  it("is held back for a minute after, so nothing loads without end", () => {
    vi.useFakeTimers({ now: 1_000_000, toFake: ["Date"] });
    page();
    reloadForStalePart();
    vi.setSystemTime(1_000_000 + LEAVING_MS + 1);
    expect(reloadMends(gone())).toBe(false);
    // The page that came: another module, the same tab.
    __resetStaleReload();
    expect(reloadMends(gone())).toBe(false);
    vi.setSystemTime(1_000_000 + RELOAD_WINDOW_MS + 1);
    expect(reloadMends(gone())).toBe(true);
  });

  it("goes on once it is on its way, though the signal goes meanwhile", () => {
    page();
    reloadForStalePart();
    Object.assign(navigator, { onLine: false });
    expect(reloadMends(gone())).toBe(true);
  });

  it("needs no signal in the apps, which carry their pages with them", () => {
    page({ signal: false, app: true });
    expect(reloadMends(gone())).toBe(true);
  });

  it("happens once where the tab can keep nothing, by asking what brought the page", () => {
    for (const store of ["full", "refused"] as const) {
      page({ store });
      expect(reloadMends(gone()), store).toBe(true);
      expect(() => reloadForStalePart(), store).not.toThrow();
      expect(reload, store).toHaveBeenCalledTimes(1);
      page({ store, broughtBy: "reload" });
      expect(reloadMends(gone()), store).toBe(false);
    }
  });

  it("happens once there on a slow phone too, where a moment passes between two looks at the clock", () => {
    // Found on a built website, 2026-12-26: of 24 taps 14 loaded the page more than once, five times at most.
    for (const store of ["full", "refused"] as const) {
      page({ store, broughtBy: "reload" });
      let now = 1_000_000;
      const clock = vi.spyOn(Date, "now").mockImplementation(() => now++);
      expect(reloadMends(gone()), store).toBe(false);
      clock.mockRestore();
    }
  });
});

describe("a stale part met while the page still stands", () => {
  it("loads the page again for a part the reader's tap asked for, and never for one the page asked for by itself", () => {
    page();
    expect(reloadMendsInPlace(gone())).toBe(true);
    page({ tapped: false });
    expect(reloadMendsInPlace(gone())).toBe(false);
  });

  it("leaves the page alone with no signal", () => {
    page({ signal: false });
    expect(reloadMendsInPlace(gone())).toBe(false);
  });

  it("leaves the page alone while a field holds words the reader wrote", () => {
    page({ fields: [{ tagName: "TEXTAREA", type: "textarea", value: "Please pray for" }] });
    expect(reloadMendsInPlace(gone())).toBe(false);
    page({ fields: [{ tagName: "INPUT", type: "email", value: "a@b" }] });
    expect(reloadMendsInPlace(gone())).toBe(false);
    page({ boxes: [{ tagName: "DIV", textContent: "My note" }] });
    expect(reloadMendsInPlace(gone())).toBe(false);
  });

  it("is not held by an empty field, a box to tick or a slider", () => {
    page({
      fields: [
        { tagName: "TEXTAREA", type: "textarea", value: "  " },
        { tagName: "INPUT", type: "search", value: "" },
        { tagName: "INPUT", type: "checkbox", value: "on" },
        { tagName: "INPUT", type: "range", value: "40" },
        { tagName: "INPUT", type: "hidden", value: "abc" },
      ],
    });
    expect(holdsWords(document)).toBe(false);
    expect(reloadMendsInPlace(gone())).toBe(true);
  });

  it("says nothing of any other failure", () => {
    page();
    expect(reloadMendsInPlace(new TypeError("Cannot read properties of undefined (reading 'map')"))).toBe(false);
  });
});

describe("one build's part calling into another's", () => {
  it("loads the page again on the website, where a drop can mix two builds", () => {
    page();
    expect(reloadMends(mixed())).toBe(true);
  });

  it("is a fault of our own in the apps, which carry one build each: shown and reported, never hidden by a reload", () => {
    page({ app: true });
    expect(reloadMends(mixed())).toBe(false);
    expect(reloadMendsInPlace(mixed())).toBe(false);
    // A part that did not come at all is still loaded again there, as before.
    expect(reloadMends(gone())).toBe(true);
  });
});

describe("who asks", () => {
  it("the errors list's ears ask with the page still standing; the error screen, whose page is gone, does not", () => {
    expect(read("components/errors/ErrorReportBridge.tsx")).toMatch(
      /if \(!stale \|\| !reloadMendsInPlace\(stale\)\) return say\(\);\s*void whatOfThePart\(stale\)\s*\.then\(\(part\) => part === "gone" && mendByReload\(stale\)\)\s*\.then\(\(going\) => \{\s*if \(!going\) say\(\);/,
    );
    expect(read("app/error.tsx")).not.toContain("reloadMendsInPlace");
  });

  it("nobody loads the page again without asking the website first", () => {
    const callers = ["app", "components", "lib"].flatMap((d) => walk(d)).filter((f) => /reloadForStalePart\(/.test(read(f)));
    expect(callers).toEqual(["lib/errors/staleReload.ts"]);
    const asks = /export async function mendByReload[\s\S]*?\n\}/.exec(read("lib/errors/staleReload.ts"))![0];
    expect(asks).toMatch(/if \(!\(await siteAnswers\(\)\)\) return false;[\s\S]*reloadForStalePart\(\);\s*return true;/);
  });
});

function walk(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name !== "__tests__") walk(rel, out);
    } else if (/\.tsx?$/.test(e.name)) out.push(rel);
  }
  return out;
}

describe("a part of a screen loaded when it is wanted", () => {
  const files = ["app", "components", "lib"].flatMap((d) => walk(d));
  const lazy = files.filter((f) => /from "next\/dynamic"/.test(read(f)));
  const tapped = files.filter((f) => /from "@\/components\/ui\/openedByTap"/.test(read(f)));

  it("is taken through exported(), so one that lacks its name is a stale part and not React's #130", () => {
    // A positive control: an empty scan would pass.
    expect(tapped.length).toBeGreaterThanOrEqual(13);
    expect(tapped).toContain("components/bible/VerseFocus.tsx");
    for (const file of [...lazy, ...tapped]) {
      const src = read(file);
      expect(src, file).not.toMatch(/\.then\(\((\w+)\) => \1\.[A-Z]\w*/);
      expect(src, file).toMatch(/\.then\(\((\w+)\) => exported\(\1, "\w+"\)\)/);
    }
  });

  it("takes only itself when a tap opens it: next/dynamic, which throws in the middle of the page, is for the frame's own windows and the console", () => {
    expect(lazy.sort()).toEqual([
      "components/admin/OwnerSection.tsx",
      "components/billing/KeepPlusHost.tsx",
      "components/community/ClergyWelcomeHost.tsx",
      "components/gifts/GiftBridge.tsx",
      "components/onboarding/FirstRunGate.tsx",
      "components/whats-new/tour/TourHost.tsx",
    ]);
    for (const file of files) expect(read(file), file).not.toMatch(/\blazy\b[^\n]*from "react"/);
  });

  it("takes only itself when it stands in the frame around every page, where the error screen does not reach", () => {
    // Walked on a built website, 2026-12-25: a release's tour whose code did not come took the front page with it, and
    // was kept as shown, so that reader was never offered it again.
    const frame = read("components/layout/RootFrame.tsx");
    const inFrame = lazy.filter((f) => frame.includes(`from "@/${f.replace(/\.tsx$/, "")}"`));
    expect(inFrame.sort()).toEqual(["components/billing/KeepPlusHost.tsx", "components/community/ClergyWelcomeHost.tsx", "components/gifts/GiftBridge.tsx", "components/onboarding/FirstRunGate.tsx", "components/whats-new/tour/TourHost.tsx"]);
    for (const file of inFrame) {
      const src = read(file);
      const part = /const (\w+) = dynamic\((\w+), \{ ssr: false \}\);/.exec(src);
      expect(part, file).not.toBeNull();
      expect(src, file).toMatch(new RegExp(`<ClientErrorBoundary fallback=\\{null\\} onError=\\{[^\\n]+\\}>\\s*<${part![1]}\\b`));
      expect(src.match(new RegExp(`<${part![1]}\\b`, "g")), file).toHaveLength(1);
      expect(src, file).toContain(`partIsHere(${part![2]})`);
    }
  });
});
