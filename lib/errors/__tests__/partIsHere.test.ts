// A window that opens by itself (a release's tour, a priest's welcome, the end
// of a free week) stands in the frame around every page. What a reader would
// notice if this broke: the page they are on replaced by "This page couldn't
// load" because the window's code did not come, and the window, kept as shown,
// never offered to them again (lib/errors/partIsHere.ts).
//
// And a window that a tap opens: the page gone, with the place in it and a
// reply half written, because one window's code did not come; or a tap that
// nothing answers, not even a line that says so.

import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/errors/report", () => ({ reportError: vi.fn() }));

import { ClientErrorBoundary } from "@/components/ui/ClientErrorBoundary";
import { onDidNotLoad } from "@/lib/errors/didNotLoad";
import { partForTap, partIsHere } from "@/lib/errors/partIsHere";
import { reportError } from "@/lib/errors/report";
import { __resetStaleReload, ASK_MS, noteWriting } from "@/lib/errors/staleReload";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
const gone = () => Object.assign(new Error("Failed to load chunk /_next/static/chunks/0ab1.js from module 4821"), { name: "ChunkLoadError" });

const reload = vi.fn();
/** The line at the foot: "That did not load. Try again in a moment." */
const line = vi.fn();
const fetched = vi.fn();
/** How the website answers for a part, then for the page: a status, or nothing at all (null). */
function site(part: number | null, page: number | null = 200) {
  fetched.mockImplementation((address: string) => {
    const now = address.startsWith("/_next/static/") ? part : page;
    return now === null ? Promise.reject(new TypeError("Failed to fetch")) : Promise.resolve(new Response(null, { status: now }));
  });
}
function page(tapped: boolean, { app = false } = {}) {
  const kept = new Map<string, string>();
  const navigator = { onLine: true, userAgent: app ? "Mozilla/5.0 PurifyNative" : "Mozilla/5.0", userActivation: { isActive: tapped } };
  const document = { querySelectorAll: () => [], body: { dataset: {} } };
  vi.stubGlobal("navigator", navigator);
  vi.stubGlobal("document", document);
  vi.stubGlobal("fetch", fetched);
  vi.stubGlobal(
    "window",
    Object.assign(new EventTarget(), {
      location: { pathname: "/", search: "", reload },
      performance: { getEntriesByType: () => [] },
      navigator,
      document,
      sessionStorage: { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) },
    }),
  );
  onDidNotLoad(line);
  site(404);
}

beforeEach(() => {
  __resetStaleReload();
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

describe("a window's code, before it opens by itself", () => {
  it("says whether it is here, reports the one that did not come, and never loads the page again for it", async () => {
    page(true);
    expect(await partIsHere(async () => () => null)).toBe(true);
    expect(reportError).not.toHaveBeenCalled();
    const error = gone();
    expect(await partIsHere(() => Promise.reject(error))).toBe(false);
    expect(reportError).toHaveBeenCalledWith({ source: "screen", message: error });
    expect(reload).not.toHaveBeenCalled();
  });

  it("is fetched before anything is kept as shown", () => {
    // The tour: offered, it is marked on the device and with the account (lib/whatsNew/tourStore.ts).
    expect(read("components/whats-new/tour/TourHost.tsx")).toMatch(
      /if \(!here\) \{\s*void partIsHere\(loadLayer\)\.then\(\(came\) => \{\s*here = came;\s*if \(came\) attempt\(\);\s*else stopWaiting\(\);\s*\}\);\s*return;\s*\}\s*stopWaiting\(\);\s*pending = false;\s*if \(!takeUpdateScreen\(\)\) return;\s*offerTour\(/,
    );
    // Keep Plus: asked once for each end.
    expect(read("components/billing/KeepPlusHost.tsx")).toMatch(/if \(!\(await partIsHere\(loadWindow\)\) \|\| !alive \|\| busy\(\)\) return;\s*window\.localStorage\.setItem\(keepPlusAskedKey\(day\), "1"\);/);
    // The priest's welcome, when it opens by itself and when the bell's line, a tap, asks for it.
    const clergy = read("components/community/ClergyWelcomeHost.tsx");
    expect(clergy).toMatch(/Promise\.all\(\[readCard\(now\.clergy\), byItself \? partIsHere\(loadWindow\) : partForTap\(loadWindow, still\)\]\);\s*if \(!here \|\| !still\(\)/);
    expect(clergy).toContain("void show(() => !gone && !busy(), true);");
    expect(clergy).toContain("onClergyWelcomeAsked(() => void show(() => true, false))");
  });
});

describe("a window's code, asked for by a tap", () => {
  const Sheet = () => null;

  it("is handed over when it comes, and nobody is asked for anything", async () => {
    page(true);
    expect(await partForTap(async () => Sheet, () => true)).toBe(Sheet);
    expect(fetched).not.toHaveBeenCalled();
    expect(line).not.toHaveBeenCalled();
  });

  it("is asked for once more where the website has it still: a flicker of the signal costs only the wait", async () => {
    page(true);
    site(200);
    const load = vi.fn().mockRejectedValueOnce(gone()).mockResolvedValueOnce(Sheet);
    expect(await partForTap(load, () => true)).toBe(Sheet);
    expect(load).toHaveBeenCalledTimes(2);
    for (const said of [reload, line, reportError]) expect(said).not.toHaveBeenCalled();
  });

  it("is gone with an older build: the page is loaded again, unreported, where that takes nothing, and what goes on in it is kept first", async () => {
    page(true);
    const keep = vi.fn(() => expect(reload).not.toHaveBeenCalled());
    expect(await partForTap(() => Promise.reject(gone()), () => true, keep)).toBeNull();
    expect(keep).toHaveBeenCalledTimes(1);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(line).not.toHaveBeenCalled();
    expect(reportError).not.toHaveBeenCalled();
  });

  it("leaves the page as it is, says so in one line and reports it once, wherever the reload would take something or bring nothing", async () => {
    vi.useFakeTimers({ now: 1_000_000 });
    const keep = vi.fn();
    const cases: [string, () => void][] = [
      ["the website does not answer", () => site(null, null)],
      ["it answers for neither the part nor the page", () => site(503, 503)],
      ["the reader has written something here", () => noteWriting({ tagName: "TEXTAREA" } as unknown as EventTarget)],
    ];
    for (const [what, so] of cases) {
      page(true);
      vi.clearAllMocks();
      so();
      const error = gone();
      const came = partForTap(() => Promise.reject(error), () => true, keep);
      await vi.advanceTimersByTimeAsync(2 * ASK_MS + 1_000);
      expect(await came, what).toBeNull();
      expect(keep, what).not.toHaveBeenCalled();
      expect(reload, what).not.toHaveBeenCalled();
      expect(line, what).toHaveBeenCalledTimes(1);
      expect(reportError, what).toHaveBeenCalledTimes(1);
      expect(reportError, what).toHaveBeenCalledWith({ source: "screen", message: error });
      __resetStaleReload();
    }
    vi.useRealTimers();
  });

  it("says nothing to a reader who has closed the window or left the page meanwhile, and never loads their page again", async () => {
    page(true);
    let open = true;
    const load = vi.fn(() => {
      open = false;
      return Promise.reject(gone());
    });
    expect(await partForTap(load, () => open)).toBeNull();
    for (const said of [reload, line, reportError]) expect(said).not.toHaveBeenCalled();
  });

  it("is in the app already: asked for twice there, and then only the app's own page loaded again can bring it", async () => {
    page(true, { app: true });
    const load = vi.fn(() => Promise.reject(gone()));
    expect(await partForTap(load, () => true)).toBeNull();
    expect(load).toHaveBeenCalledTimes(2);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(fetched).not.toHaveBeenCalled();
  });

  it("is fetched before the tour that What's New's button starts, and a tour that cannot start is not begun", () => {
    const take = read("components/whats-new/TakeTheTour.tsx");
    expect(take).toMatch(/if \(await partForTap\(loadLayer, \(\) => window\.location\.pathname === page, \(\) => keepStart\(tour\.version, from\)\)\) startTour\(tour\.version, from\);/);
    expect(take.match(/startTour\(/g)).toHaveLength(1);
  });
});

describe("the guard round such a window", () => {
  const guard = (onError: () => void, asked?: boolean) => new ClientErrorBoundary({ children: null, fallback: null, onError, asked });
  const later = () => new Promise((resolve) => setTimeout(resolve, 0));

  it("puts the window away and reports a fault of our own", () => {
    page(true);
    const away = vi.fn();
    const error = new TypeError("Cannot read properties of undefined (reading 'map')");
    guard(away).componentDidCatch(error);
    expect(away).toHaveBeenCalledTimes(1);
    expect(reportError).toHaveBeenCalledWith({ source: "screen", message: error });
    expect(reload).not.toHaveBeenCalled();
    // One that opened by itself goes as quietly as it came; one that a tap asked for says so.
    expect(line).not.toHaveBeenCalled();
    guard(away, true).componentDidCatch(error);
    expect(line).toHaveBeenCalledTimes(1);
  });

  it("loads the page again for a part a tap asked for, and leaves the tour its place for the page that comes", async () => {
    page(true);
    const away = vi.fn();
    guard(away).componentDidCatch(gone());
    await later();
    expect(reload).toHaveBeenCalledTimes(1);
    expect(away).not.toHaveBeenCalled();
    expect(reportError).not.toHaveBeenCalled();
  });

  it("keeps the page where it cannot be loaded again, puts the window away and says so", async () => {
    page(true);
    noteWriting({ tagName: "TEXTAREA" } as unknown as EventTarget);
    const away = vi.fn();
    guard(away).componentDidCatch(gone());
    await later();
    expect(reload).not.toHaveBeenCalled();
    expect(away).toHaveBeenCalledTimes(1);
    expect(line).toHaveBeenCalledTimes(1);
    expect(reportError).toHaveBeenCalledTimes(1);
  });

  it("draws nothing in its place", () => {
    expect(ClientErrorBoundary.getDerivedStateFromError()).toEqual({ hasError: true });
    const failed = guard(() => {});
    failed.state = { hasError: true };
    expect(failed.render()).toBeNull();
  });
});
