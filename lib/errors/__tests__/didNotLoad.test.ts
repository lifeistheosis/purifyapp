// One line at the foot when what a tap asked for did not come and the page stays (components/errors/DidNotLoad.tsx). What a
// reader would notice if this broke: a tap that nothing answers, or a line cut in the middle, or in English.

import fs from "node:fs";
import path from "node:path";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/components/i18n/MessagesProvider", () => ({ useTranslate: () => ({ t: (k: string) => k }) }));

import { UndoBar } from "@/components/ui/UndoBar";
import { onDidNotLoad, sayItDidNotLoad } from "@/lib/errors/didNotLoad";
import { going, goingDone } from "@/lib/nav/going";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
const MESSAGES = path.join(process.cwd(), "lib/i18n/messages");

afterEach(() => vi.unstubAllGlobals());

describe("what a tap asked for did not load", () => {
  it("is said each time, to whoever listens, and nowhere without a window", () => {
    expect(() => sayItDidNotLoad()).not.toThrow();
    vi.stubGlobal("window", new EventTarget());
    const heard = vi.fn();
    const stop = onDidNotLoad(heard);
    sayItDidNotLoad();
    sayItDidNotLoad();
    expect(heard).toHaveBeenCalledTimes(2);
    stop();
    sayItDidNotLoad();
    expect(heard).toHaveBeenCalledTimes(2);
  });

  it("is not said to a reader who has tapped a link since: they would take it for the page that is coming", () => {
    vi.stubGlobal("window", Object.assign(new EventTarget(), { location: { origin: "https://localhost", pathname: "/bible/john/1", search: "" } }));
    const heard = vi.fn();
    onDidNotLoad(heard);
    const link = { origin: "https://localhost", pathname: "/bible/john/2", search: "", target: "", hasAttribute: () => false, closest: () => null } as unknown as HTMLAnchorElement;
    going(link, { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false } as MouseEvent);
    sayItDidNotLoad();
    expect(heard).not.toHaveBeenCalled();
    goingDone();
    sayItDidNotLoad();
    expect(heard).toHaveBeenCalledTimes(1);
  });

  it("is said in the reader's own language, on every page and over a sheet", () => {
    const said = read("components/errors/DidNotLoad.tsx");
    const key = /label: t\("([^"]+)"\)/.exec(said)![1];
    const lines = fs.readdirSync(MESSAGES).filter((f) => f.endsWith(".json")).map((f) => (JSON.parse(fs.readFileSync(path.join(MESSAGES, f), "utf8")) as Record<string, string>)[key]);
    expect(lines).toHaveLength(21);
    expect(new Set(lines).size).toBe(21);
    expect(said).toContain("overSheet");
    const frame = read("components/layout/RootFrame.tsx");
    expect(frame.match(/<DidNotLoad \/>/g)).toHaveLength(1);
    expect(frame.indexOf("<DidNotLoad />")).toBeGreaterThan(frame.indexOf("<MessagesProvider"));
    expect(frame.indexOf("<DidNotLoad />")).toBeLessThan(frame.indexOf("</MessagesProvider>"));
  });

  it("is the line alone, whole, with no button beside it", () => {
    const bar = (entry: Parameters<typeof UndoBar>[0]["entry"]) => renderToStaticMarkup(createElement(UndoBar, { entry, onUndo: () => {} }));
    const line = bar({ label: "That did not load. Try again in a moment.", only: true, restore: () => {} });
    expect(line).toContain("That did not load. Try again in a moment.");
    expect(line).not.toMatch(/<button|<a |truncate/);
    // The bar's others stay as they are.
    expect(bar({ label: "Removed", restore: () => {} })).toMatch(/truncate[\s\S]*<button/);
  });
});
