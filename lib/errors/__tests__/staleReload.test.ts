// When a page may be loaded again for a part of the website's code that did
// not come (readers' errors of 2026-12-01 to 2026-12-08; lib/errors/staleReload.ts).
// What a reader would notice if this broke: the page they are reading gone for
// the browser's "no internet", a post half written gone with it, or, in the
// apps, a tap that only ever starts the page over.

import fs from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { claimStaleReload, claimStaleReloadInPlace, holdsWords } from "@/lib/errors/staleReload";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");

type Field = { tagName: string; type?: string; value?: string; textContent?: string };

/** A page: its fields, whether there is a signal, whether it is the app, and what the tab keeps. */
function page({ fields = [], boxes = [], signal = true, app = false }: { fields?: Field[]; boxes?: Field[]; signal?: boolean; app?: boolean } = {}) {
  const kept = new Map<string, string>();
  const document = { querySelectorAll: (what: string) => (what.includes("contenteditable") ? boxes : fields) };
  const navigator = { onLine: signal, userAgent: app ? "Mozilla/5.0 PurifyNative" : "Mozilla/5.0" };
  const window = {
    location: { pathname: "/saints" },
    navigator,
    document,
    sessionStorage: { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) },
  };
  vi.stubGlobal("window", window);
  vi.stubGlobal("navigator", navigator);
  vi.stubGlobal("document", document);
  return kept;
}

afterEach(() => vi.unstubAllGlobals());

const gone = () => Object.assign(new Error("Failed to load chunk /_next/static/chunks/0ab1.js from module 4821"), { name: "ChunkLoadError" });
const mixed = () => new TypeError("(0 , E.u) is not a function");

describe("a stale part met while the page still stands", () => {
  it("loads the page again, once in the minute", () => {
    page();
    expect(claimStaleReloadInPlace(gone())).toBe(true);
    expect(claimStaleReloadInPlace(gone())).toBe(false);
  });

  it("leaves the page alone with no signal, and keeps its one reload for when there is one", () => {
    const kept = page({ signal: false });
    expect(claimStaleReloadInPlace(gone())).toBe(false);
    expect(kept.size).toBe(0);
  });

  it("leaves the page alone while a field holds words the reader wrote", () => {
    page({ fields: [{ tagName: "TEXTAREA", type: "textarea", value: "Please pray for" }] });
    expect(claimStaleReloadInPlace(gone())).toBe(false);
    page({ fields: [{ tagName: "INPUT", type: "email", value: "a@b" }] });
    expect(claimStaleReloadInPlace(gone())).toBe(false);
    page({ boxes: [{ tagName: "DIV", textContent: "My note" }] });
    expect(claimStaleReloadInPlace(gone())).toBe(false);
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
    expect(claimStaleReloadInPlace(gone())).toBe(true);
  });

  it("says nothing of any other failure", () => {
    page();
    expect(claimStaleReloadInPlace(new TypeError("Cannot read properties of undefined (reading 'map')"))).toBe(false);
  });
});

describe("one build's part calling into another's", () => {
  it("loads the page again on the website, where a drop can mix two builds", () => {
    page();
    expect(claimStaleReload(mixed())).toBe(true);
  });

  it("is a fault of our own in the apps, which carry one build each: shown and reported, never hidden by a reload", () => {
    page({ app: true });
    expect(claimStaleReload(mixed())).toBe(false);
    expect(claimStaleReloadInPlace(mixed())).toBe(false);
    // A part that did not come at all is still loaded again there, as before.
    expect(claimStaleReload(gone())).toBe(true);
  });
});

describe("who asks", () => {
  it("the errors list's ears ask with the page still standing; the error screen, whose page is gone, does not", () => {
    expect(read("components/errors/ErrorReportBridge.tsx")).toMatch(/if \(stale && claimStaleReloadInPlace\(stale\)\) \{\s*window\.location\.reload\(\);\s*return;\s*\}\s*reportError\(/);
    expect(read("app/error.tsx")).toContain("useState(() => claimStaleReload(error))");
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
});
