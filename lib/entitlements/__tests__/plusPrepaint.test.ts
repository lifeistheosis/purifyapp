import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

import { describe, expect, it } from "vitest";

import { HOLDS_PLUS_ATTR, PLUS_PREPAINT } from "../plusPrepaint";

/**
 * No Plus pill in the first frame for a reader who holds Plus (2.1; his report
 * of 2026-12-11: "the plus shows up for a split second when the website loads
 * in"). The bars draw the pill only for a reader without Plus, but the page's
 * HTML is drawn before anyone is known, so it stood until React read the kept
 * tier. A script before the first paint marks <html>, and the stylesheet hides
 * each pill under the mark.
 *
 * What would go wrong if this broke: every holder sees a pill to buy what they
 * already have, on every page they open, and then sees it vanish.
 */

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");

/** Run the pre-paint string the way the browser does, over a stored device, and say whether it marked <html>. */
function marked(stored: Record<string, string>, throws = false): boolean {
  let set = false;
  const localStorage = {
    getItem: (k: string) => {
      if (throws) throw new Error("blocked");
      return k in stored ? stored[k] : null;
    },
  };
  const sandbox: Record<string, unknown> = {
    localStorage,
    document: { documentElement: { setAttribute: (k: string) => k === HOLDS_PLUS_ATTR && (set = true) } },
  };
  sandbox.window = sandbox;
  vm.runInNewContext(PLUS_PREPAINT, sandbox);
  return set;
}

describe("a reader's Plus, before the first paint", () => {
  it("marks a device whose kept tier is Plus or Pro", () => {
    expect(marked({ "purify:premiumTier": "plus" })).toBe(true);
    expect(marked({ "purify:premiumTier": "pro" })).toBe(true);
  });

  it("leaves everyone else unmarked: free, nothing kept, a word it does not know, storage refused", () => {
    expect(marked({ "purify:premiumTier": "free" })).toBe(false);
    expect(marked({})).toBe(false);
    expect(marked({ "purify:premiumTier": "loading" })).toBe(false);
    expect(marked({ "purify:premiumTier": "plus" }, true)).toBe(false);
  });

  it("runs in every page's head, before the first paint", () => {
    const layout = read("app/layout.tsx");
    expect(layout).toContain('import { PLUS_PREPAINT } from "@/lib/entitlements/plusPrepaint";');
    expect(layout).toMatch(/<script\s+nonce=\{nonce\}\s+suppressHydrationWarning\s+dangerouslySetInnerHTML=\{\{ __html: PLUS_PREPAINT \}\}\s*\/>/);
  });

  it("hides every Plus pill under the mark: the computer's bar, its phone menu, the phone's tab bar", () => {
    expect(read("app/globals.css")).toMatch(/html\[data-holds-plus\] \[data-plus-pill\] \{\s*display: none;\s*\}/);
    const nav = read("components/nav/AppNav.tsx");
    expect(nav.match(/data-plus-pill=""/g)?.length).toBe(2);
    expect(read("components/mobile/MobileHeader.tsx")).toContain('<span data-plus-pill="" className="inline-flex">');
  });

  it("keeps the mark in step with each answer after it, so a reader whose Plus has ended sees the pill again", () => {
    const hook = read("lib/entitlements/usePremiumTier.ts");
    expect(hook).toContain('document.documentElement.toggleAttribute(HOLDS_PLUS_ATTR, t === "plus" || t === "pro")');
  });
});

describe("the Plus pill, once a gift is opened on the page", () => {
  it("asks again when Plus changes, so the bar no longer sells what they were just given", () => {
    const hook = read("lib/entitlements/usePremiumTier.ts");
    expect(hook).toContain("onEntitlementsChanged(ask)");
    expect(read("components/gifts/GiftBox.tsx")).toContain("emitEntitlementsChanged()");
  });
});
