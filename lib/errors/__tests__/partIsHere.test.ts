// A window that opens by itself (a release's tour, a priest's welcome, the end
// of a free week) stands in the frame around every page. What a reader would
// notice if this broke: the page they are on replaced by "This page couldn't
// load" because the window's code did not come, and the window, kept as shown,
// never offered to them again (lib/errors/partIsHere.ts).

import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/errors/report", () => ({ reportError: vi.fn() }));

import { ClientErrorBoundary } from "@/components/ui/ClientErrorBoundary";
import { partIsHere } from "@/lib/errors/partIsHere";
import { reportError } from "@/lib/errors/report";
import { __resetStaleReload } from "@/lib/errors/staleReload";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
const gone = () => Object.assign(new Error("Failed to load chunk /_next/static/chunks/0ab1.js from module 4821"), { name: "ChunkLoadError" });

const reload = vi.fn();
function page(tapped: boolean) {
  const kept = new Map<string, string>();
  const navigator = { onLine: true, userAgent: "Mozilla/5.0", userActivation: { isActive: tapped } };
  const document = { querySelectorAll: () => [] };
  vi.stubGlobal("navigator", navigator);
  vi.stubGlobal("document", document);
  vi.stubGlobal("window", {
    location: { pathname: "/", reload },
    performance: { getEntriesByType: () => [] },
    navigator,
    document,
    sessionStorage: { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) },
  });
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
    // The priest's welcome, when it opens by itself; the bell's line, a tap, loads the page again for it.
    const clergy = read("components/community/ClergyWelcomeHost.tsx");
    expect(clergy).toMatch(/Promise\.all\(\[readCard\(now\.clergy\), !byItself \|\| partIsHere\(loadWindow\)\]\);\s*if \(!here \|\| !still\(\)/);
    expect(clergy).toContain("void show(() => !gone && !busy(), true);");
    expect(clergy).toContain("onClergyWelcomeAsked(() => void show(() => true, false))");
  });
});

describe("the guard round such a window", () => {
  const guard = (onError: () => void) => new ClientErrorBoundary({ children: null, fallback: null, onError });

  it("puts the window away and reports a fault of our own", () => {
    page(true);
    const away = vi.fn();
    const error = new TypeError("Cannot read properties of undefined (reading 'map')");
    guard(away).componentDidCatch(error);
    expect(away).toHaveBeenCalledTimes(1);
    expect(reportError).toHaveBeenCalledWith({ source: "screen", message: error });
    expect(reload).not.toHaveBeenCalled();
  });

  it("loads the page again for a part a tap asked for, and leaves the tour its place for the page that comes", () => {
    page(true);
    const away = vi.fn();
    guard(away).componentDidCatch(gone());
    expect(reload).toHaveBeenCalledTimes(1);
    expect(away).not.toHaveBeenCalled();
    expect(reportError).not.toHaveBeenCalled();
  });

  it("draws nothing in its place", () => {
    expect(ClientErrorBoundary.getDerivedStateFromError()).toEqual({ hasError: true });
    const failed = guard(() => {});
    failed.state = { hasError: true };
    expect(failed.render()).toBeNull();
  });
});
