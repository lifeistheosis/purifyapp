// Where a gift's box opens. What would go wrong if this broke: a reader the team gave Plus opens Purify each day,
// prays on Today and closes it, and is never told (as it was until 2026-12-26: walked in the built app, the box asked
// for nothing on Today and opened at the first tap on another page); or the box stands over the welcome questions, a
// tour, a prayer or a payment.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Reliquary } from "@/components/gifts/Reliquary";
import { welcomeMayOpenOn } from "@/lib/community/clergyNews";
import { giftPresentation } from "@/lib/gifts/presentation";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const bridge = read("components/gifts/GiftBridge.tsx");

describe("a gift's box", () => {
  it("is asked for on every page, Today too: it stands in the frame round them all", () => {
    expect(read("components/layout/RootFrame.tsx")).toContain("<GiftBridge />");
    expect(read("components/layout/AppFrame.tsx")).not.toContain("GiftBridge");
  });

  it("may open on Today, on both of its addresses, and on the page the letter leads to", () => {
    for (const page of ["/", "/prayers/today", "/account/profile", "/bible/john/1"]) expect(welcomeMayOpenOn(page), page).toBe(true);
  });

  it("never opens over a prayer, a sign-in, a payment or the team's pages", () => {
    for (const page of ["/prayers/morning", "/signin", "/premium", "/shop/checkout", "/admin"]) expect(welcomeMayOpenOn(page), page).toBe(false);
    expect(bridge).toContain("const here = welcomeMayOpenOn(pathname);");
  });

  it("waits for the welcome questions and the tour, and for whatever else is on the screen", () => {
    for (const looks of ["!isOnboarded()", "readResumeStage() !== null", 'getTourState().phase !== "idle"', "isOverlayOpen()", "isRouteExiting()", "launchCoverUp()", "document.querySelector(OVER_THE_PAGE) !== null"])
      expect(bridge, looks).toContain(looks);
    // The questions are asked at home alone. A reader who comes from the letter to a browser that never asked them is not kept waiting.
    expect(bridge).toContain("home && (!isOnboarded() || readResumeStage() !== null)");
  });

  it("has the other windows wait for it, and takes no page down with it", () => {
    expect(bridge).toContain("setOverlayOpen(true);");
    expect(bridge).toContain("return () => setOverlayOpen(false);");
    expect(bridge).toContain("<ClientErrorBoundary fallback={null} onError={done}>");
    expect(bridge).toContain("partIsHere(loadBox)");
  });
});

describe("the Cross on the box", () => {
  // Until 2026-12-26 it leaned the other way, on every box, as if seen in a mirror.
  it.each([30, 90, 180, 365])("leans as the app's own mark does, at %i days: the left arm of the footrest raised, the right lowered", (days) => {
    const drawn = renderToStaticMarkup(createElement(Reliquary, { presentation: giftPresentation("plus", days), phase: "sealed" }));
    const leaning = [...drawn.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/g)].map((m) => m.slice(1).map(Number)).filter(([x1, y1, x2, y2]) => x1 !== x2 && y1 !== y2);
    expect(leaning).toHaveLength(1);
    const [x1, y1, x2, y2] = leaning[0];
    expect((y2 - y1) / (x2 - x1)).toBeGreaterThan(0);
  });
});
