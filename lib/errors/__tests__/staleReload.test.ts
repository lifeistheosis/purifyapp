// When a page may be loaded again for a part of the website's code that did
// not come (readers' errors of 2026-12-01 to 2026-12-08; lib/errors/staleReload.ts).
// What a reader would notice if this broke: "We hit a wall." where the page
// would have come back whole; the page they are reading gone for the browser's
// "no internet", or a post half written gone with it; or, in the apps, a tap
// that only ever starts the page over.

import fs from "node:fs";
import path from "node:path";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/components/i18n/MessagesProvider", () => ({ useTranslate: () => ({ t: (k: string) => k }) }));
vi.mock("next/link", () => ({ default: ({ children }: { children: unknown }) => children }));

import ErrorScreen from "@/app/error";
import { RELOAD_WINDOW_MS } from "@/lib/errors/staleBuild";
import { __resetStaleReload, holdsWords, LEAVING_MS, reloadForStalePart, reloadMends, reloadMendsInPlace } from "@/lib/errors/staleReload";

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

const kept = new Map<string, string>();
const reload = vi.fn();

/** A page: its fields, its signal, whether it is the app, whether the reader has just tapped, and what the tab keeps. */
function page({ fields = [], boxes = [], signal = true, app = false, tapped = true, store = "whole", broughtBy = "navigate" }: Page = {}) {
  __resetStaleReload();
  kept.clear();
  reload.mockClear();
  const document = { querySelectorAll: (what: string) => (what.includes("contenteditable") ? boxes : fields) };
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
    location: { pathname: "/saints", reload },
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
}

afterEach(() => {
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

  it("loads the page again once it stands, and says so if no page has come", () => {
    const screen = read("app/error.tsx");
    expect(screen).toContain("useState(() => reloadMends(error))");
    expect(screen).toMatch(/useEffect\(\(\) => \{\s*if \(!reloading\) return;\s*reloadForStalePart\(\);[\s\S]{0,140}setTimeout\(\(\) => setReloading\(false\), LEAVING_MS\);/);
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
    expect(read("components/errors/ErrorReportBridge.tsx")).toMatch(/if \(stale && reloadMendsInPlace\(stale\)\) \{\s*reloadForStalePart\(\);\s*return;\s*\}\s*reportError\(/);
    expect(read("app/error.tsx")).not.toContain("reloadMendsInPlace");
  });
});

describe("a part of a screen loaded when it is wanted", () => {
  function walk(dir: string, out: string[] = []): string[] {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const rel = path.join(dir, e.name);
      if (e.isDirectory()) {
        if (e.name !== "__tests__") walk(rel, out);
      } else if (/\.tsx?$/.test(e.name)) out.push(rel);
    }
    return out;
  }
  const lazy = ["app", "components", "lib"].flatMap((d) => walk(d)).filter((f) => /from "next\/dynamic"/.test(read(f)));

  it("is taken through exported(), so one that lacks its name is a stale part and not React's #130", () => {
    // A positive control: an empty scan would pass.
    expect(lazy.length).toBeGreaterThanOrEqual(15);
    expect(lazy).toContain("components/billing/KeepPlusHost.tsx");
    for (const file of lazy) {
      const src = read(file);
      expect(src, file).not.toMatch(/\.then\(\((\w+)\) => \1\.[A-Z]\w*/);
      expect(src, file).toMatch(/\.then\(\((\w+)\) => exported\(\1, "\w+"\)\)/);
    }
  });

  it("takes only itself when it stands in the frame around every page, where the error screen does not reach", () => {
    // Walked on a built website, 2026-12-25: a release's tour whose code did not come took the front page with it, and
    // was kept as shown, so that reader was never offered it again.
    const frame = read("components/layout/RootFrame.tsx");
    const inFrame = lazy.filter((f) => frame.includes(`from "@/${f.replace(/\.tsx$/, "")}"`));
    expect(inFrame.sort()).toEqual(["components/billing/KeepPlusHost.tsx", "components/community/ClergyWelcomeHost.tsx", "components/gifts/GiftBridge.tsx", "components/whats-new/tour/TourHost.tsx"]);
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
