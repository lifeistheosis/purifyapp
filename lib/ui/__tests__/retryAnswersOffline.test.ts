import { readFileSync } from "node:fs";
import { join } from "node:path";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Try again, answered with no connection (Gate 2.1-1, finding 1, still open in Gate 2.1-2).
 *
 * The gate's tap walk runs with no network. On the campaigns' pages (/campaigns/mine/, /campaigns/new/ and the
 * others behind the door), the moderation queue, the ambassador's page and the shop's stores, Try again failed at
 * once and the card stood as it was: "the tap changed nothing", a dead button for a reader on a train. Try again
 * rightly asks behind the card it was tapped on (Updates 93, lib/ui/__tests__/retryKeepsCard.test.ts), so the
 * answer has to come in the card: the house's own, Community's since the 1.9 gate, "No signal. Check your connection
 * and try again." (auth.noSignal) at each tap, while the last read had no answer at all, in a place held from the
 * card's first frame (components/ui/NoSignalLine.tsx). On the shop, whose line already asks the reader to check the
 * connection, the line itself becomes those words, so the screen says it once.
 *
 * Every case here fails on build 113's code.
 */

type Answer = { status: number; body?: unknown } | "fails";
const server = vi.hoisted(() => ({ answers: [] as Answer[] }));

vi.mock("@/lib/api/client", () => ({
  apiFetch: vi.fn(async () => {
    const next = server.answers.shift() ?? { status: 200, body: { open: true, parts: {} } };
    if (next === "fails") throw new TypeError("Failed to fetch");
    return new Response(JSON.stringify(next.body ?? {}), { status: next.status, headers: { "content-type": "application/json" } });
  }),
}));

import { NoSignalLine } from "@/components/ui/NoSignalLine";
import { CAMPAIGNS_OPENING, __setCampaignsOpening } from "@/lib/campaigns/flags";
import { __forgetCampaignsOpen, askCampaignsAgain, campaignsDoorNow, campaignsUnansweredNow, subscribeCampaignsOpen } from "@/lib/campaigns/useCampaignsOpen";

const read = (rel: string) => readFileSync(join(process.cwd(), rel), "utf8");
const settled = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(() => {
  server.answers = [];
  __forgetCampaignsOpen();
  __setCampaignsOpening("open");
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {} });
});

afterEach(() => {
  vi.unstubAllGlobals();
  __forgetCampaignsOpen();
  __setCampaignsOpening(CAMPAIGNS_OPENING);
});

describe("the line that answers each Try again", () => {
  it("holds its place from the first frame, unseen, and is a live region from the first frame", () => {
    const html = renderToStaticMarkup(createElement(NoSignalLine, { tries: 0 }));
    expect(html).toMatch(/^<p role="status" data-no-signal=""/);
    // One span, the place-holder: invisible and not read twice.
    expect(html.match(/<span/g)?.length).toBe(1);
    expect(html).toMatch(/<span aria-hidden="true" class="invisible col-start-1 row-start-1">/);
  });

  it("says its words at a tap, in the same cell, so nothing below moves", () => {
    const html = renderToStaticMarkup(createElement(NoSignalLine, { tries: 2 }));
    expect(html.match(/<span/g)?.length).toBe(2);
    expect(html).toMatch(/<span class="rise-in col-start-1 row-start-1">/);
  });

  it("says the house's words for a lost signal, which are in every language", () => {
    expect(read("components/ui/NoSignalLine.tsx")).toContain('t("auth.noSignal")');
  });
});

describe("the campaigns' door knows a lost signal from a server's failure", () => {
  it("no signal: not reached, and unanswered", async () => {
    server.answers = ["fails"];
    const stop = subscribeCampaignsOpen(() => {});
    await settled();
    expect(campaignsDoorNow()).toBe("unreached");
    expect(campaignsUnansweredNow()).toBe(true);
    stop();
  });

  it("a server that fails: not reached, but it answered, so no line about the signal", async () => {
    server.answers = [{ status: 503 }];
    const stop = subscribeCampaignsOpen(() => {});
    await settled();
    expect(campaignsDoorNow()).toBe("unreached");
    expect(campaignsUnansweredNow()).toBe(false);
    stop();
  });

  it("asked again with the signal back, it is answered", async () => {
    server.answers = ["fails", { status: 200, body: { open: true, parts: {} } }];
    const stop = subscribeCampaignsOpen(() => {});
    await settled();
    expect(campaignsUnansweredNow()).toBe(true);
    askCampaignsAgain();
    await settled();
    expect(campaignsDoorNow()).toBe("open");
    expect(campaignsUnansweredNow()).toBe(false);
    stop();
  });
});

/** The body of a button's onClick, from `onClick={` to its matching brace. */
function handlerAt(src: string, at: number): string {
  const click = src.indexOf("onClick={", at);
  let depth = 0;
  let i = src.indexOf("{", click);
  const from = i;
  for (; i < src.length; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}" && --depth === 0) break;
  }
  return src.slice(from + 1, i);
}

describe("each card the walk found answers the tap", () => {
  it("the campaigns' closed card: counts each tap, asks again behind the card, and says No signal only for a lost signal", () => {
    const src = read("components/campaigns/CampaignsClosed.tsx");
    const tag = src.lastIndexOf("<button", src.indexOf('t("community.tryAgain")'));
    expect(handlerAt(src, tag).trim()).toBe("retry");
    expect(src).toMatch(/const retry = \(\) => \{\s*setTries\(\(n\) => n \+ 1\);\s*askCampaignsAgain\(\);\s*\};/);
    expect(src).toContain("const silent = useCampaignsUnanswered();");
    expect(src).toContain("{unreached && silent ? <NoSignalLine tries={tries}");
  });

  it("the moderation queue: a read with no answer (status 0) is marked, and each tap says so", () => {
    const src = read("components/community/moderation/ModerationClient.tsx");
    const tag = src.lastIndexOf("<button", src.indexOf('t("community.tryAgain")'));
    expect(handlerAt(src, tag).trim()).toBe("() => void retry()");
    expect(src).toMatch(/const retry = useCallback\(async \(\) => \{\s*setTries\(\(n\) => n \+ 1\);\s*await load\(\);/);
    expect(src.match(/unanswered: res\.status === 0/g)?.length).toBe(2);
    expect(src).toContain("{loaded.unanswered ? <NoSignalLine tries={tries}");
  });

  it("the ambassador's page: a read that threw is marked, and each tap says so", () => {
    const src = read("components/shop/ambassador/AmbassadorDashboard.tsx");
    const tag = src.lastIndexOf("<button", src.indexOf('t("ambassador.retry")'));
    expect(handlerAt(src, tag)).toMatch(/setTries\(\(n\) => n \+ 1\);\s*setNonce\(\(n\) => n \+ 1\);/);
    expect(src).toMatch(/catch \{[^}]*\{ state: "error", unanswered: true \}/);
    expect(src).toContain("foot={load.unanswered ? <NoSignalLine tries={tries}");
  });

  it("the shop's error (its stores, its home, every page that draws it): with no signal, the line itself answers each tap", () => {
    const src = read("components/shop/ShopStates.tsx");
    const body = src.slice(src.indexOf("export function ShopError("), src.indexOf("export function", src.indexOf("export function ShopError(") + 10));
    const tag = body.lastIndexOf("<button", body.indexOf('t("error.tryAgain")'));
    expect(handlerAt(body, tag).trim()).toBe("retry");
    expect(body).toMatch(/setTries\(\(n\) => n \+ 1\);\s*onRetry\(\);/);
    expect(body).toContain('const now = silent && tries > 0 ? t("auth.noSignal") : said;');
    // Both lines' places are held, so the change moves nothing.
    expect(body).toMatch(/invisible col-start-1 row-start-1">\s*\{said\}/);
    expect(body).toMatch(/invisible col-start-1 row-start-1">\s*\{t\("auth\.noSignal"\)\}/);
    // Not for a server that answered: only the engine's own words for a lost signal.
    expect(body).toContain("const silent = isNetworkFailure(message);");
  });
});
