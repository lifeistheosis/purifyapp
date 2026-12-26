import { describe, expect, it } from "vitest";

import { isNoise, noiseKind } from "@/lib/errors/noise";

// Real errors readers hit: each must still be reported.
const REAL = [
  "Cannot read properties of undefined (reading 'map')",
  "Failed to construct 'IntersectionObserver': rootMargin must be specified as an absolute length or a percentage.",
  "Minified React error #130; visit https://react.dev/errors/130?args[]=undefined&args[]= for the full message",
  "undefined is not an object (evaluating 'state.chapter.verses')",
  "Failed to fetch the chapter: 404",
  "TypeError: Failed to fetch dynamically imported module: /_next/static/chunks/x.js",
  "Transition is not defined",
  "Object Not Found",
];

describe("the errors list's noise", () => {
  it("lets every real error through", () => {
    for (const m of REAL) expect(noiseKind({ message: m }), m).toBeNull();
    expect(isNoise({ message: undefined })).toBe(false);
    expect(isNoise({ message: "x", name: "TypeError" })).toBe(false);
  });

  it("leaves out View Transitions the browser aborted, in every wording seen", () => {
    for (const m of [
      "Transition was aborted because of invalid state",
      "InvalidStateError: Transition was aborted because of invalid state. Document hidden",
      "Transition was aborted because of invalid state: Viewport size changed",
      "Transition was aborted because of invalid state (Prepaint layout check failed)",
      // Seen on the old code by scripts/reader-errors-walk.mjs, 2026-12-25.
      "Transition was aborted because of timeout in DOM update. DOM update timed out",
      "View transition was skipped because document visibility state is hidden.",
      "Skipping view transition because viewport size changed.",
    ])
      expect(noiseKind({ message: m, name: "InvalidStateError" }), m).toBe("aborted view transition");
  });

  it("leaves out a wallet extension's window.ethereum errors", () => {
    expect(noiseKind({ message: "undefined is not an object (evaluating 'window.ethereum.selectedAddress = undefined')" })).toBe("wallet extension");
    expect(noiseKind({ message: "undefined is not an object (evaluating 'window.ethereum.emit')" })).toBe("wallet extension");
    // Our own code saying "ethereum" in another sense is not touched.
    expect(isNoise({ message: "ethereumLike is not defined" })).toBe(false);
  });

  it("leaves out link-scanning crawlers", () => {
    expect(noiseKind({ message: "Object Not Found Matching Id:5, MethodName:update, ParamCount:4" })).toBe("link scanner");
  });

  it("leaves out a plain dropped connection, and nothing that only mentions one", () => {
    for (const m of ["Failed to fetch", "TypeError: Failed to fetch", "Load failed", "NetworkError when attempting to fetch resource.", "The network connection was lost."])
      expect(noiseKind({ message: m, name: "TypeError" }), m).toBe("network dropped");
    expect(isNoise({ message: "Failed to fetch the chapter: 404" })).toBe(false);
  });

  it("keeps the old filters: cancelled requests, ResizeObserver, cross-origin scripts", () => {
    expect(noiseKind({ message: "The user aborted a request.", name: "AbortError" })).toBe("cancelled request");
    expect(noiseKind({ message: "ResizeObserver loop limit exceeded" })).toBe("ResizeObserver notice");
    expect(noiseKind({ message: "Script error." })).toBe("cross-origin script");
  });
});

describe("the reporter, with the noise left out", () => {
  it("sends a real error and drops noise, from any caller", async () => {
    const { vi } = await import("vitest");
    const fetch = vi.fn(() => Promise.resolve(new Response(null)));
    vi.stubGlobal("fetch", fetch);
    vi.stubGlobal("window", { location: { pathname: "/prayers/today" } });
    try {
      const { reportError, __resetErrorReports } = await import("@/lib/errors/report");
      __resetErrorReports();
      reportError({ source: "screen", message: "undefined is not an object (evaluating 'window.ethereum.emit')" });
      reportError({ source: "screen", message: Object.assign(new Error("Transition was aborted because of invalid state"), { name: "InvalidStateError" }) });
      reportError({ source: "screen", message: new TypeError("Failed to fetch") });
      expect(fetch).not.toHaveBeenCalled();
      reportError({ source: "screen", message: new TypeError("Cannot read properties of undefined (reading 'map')") });
      expect(fetch).toHaveBeenCalledTimes(1);
      // A failed call's 5xx is a request report, never filtered as noise.
      reportError({ source: "request", status: 502, message: "Failed to fetch" });
      expect(fetch).toHaveBeenCalledTimes(2);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
