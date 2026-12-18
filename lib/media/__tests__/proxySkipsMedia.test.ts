// The website's proxy skips the files the apps and the pages stream (2.1, 2026-12-18: his "send the cookie fix",
// then "put the cookie fix live when it's ready").
//
// Render's December bandwidth ran out (the overseer, 18:10 UTC, docs/overseer-log.md). The proxy (proxy.ts) ran on
// every streamed file its matcher did not leave out by its ending (an AVIF, a Bible's JSON, a chant's timings) and
// set the purify_locale cookie on it, and Cloudflare keeps nothing that sets a cookie: the history's pictures and
// the covers' AVIFs answered BYPASS, the Bibles DYNAMIC, each sent from Render on every ask. Nothing the proxy does
// is for a file: the locale and the session are a page's, the Content-Security-Policy a document's, and a file's
// CORS comes from next.config.ts (streamedMediaHeaders). So every root in lib/media/streamed.ts, and a picture of
// any kind, is left out of its matcher, and every page and /api route still goes through it. Read here as the
// proxy writes it, so the old matcher fails.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { STREAMED_ROOTS } from "@/lib/media/streamed";

const proxy = fs.readFileSync(path.join(process.cwd(), "proxy.ts"), "utf8");
const next = fs.readFileSync(path.join(process.cwd(), "next.config.ts"), "utf8");

/** The matcher as Next reads it: the string after `matcher: [`, its escapes undone. */
function matcher(): RegExp {
  const at = proxy.indexOf("matcher: [");
  expect(at, "proxy.ts's matcher").toBeGreaterThan(0);
  const literal = /"((?:[^"\\]|\\.)*)"/.exec(proxy.slice(at))?.[1] ?? "";
  return new RegExp(`^${JSON.parse(`"${literal}"`)}$`);
}

describe("the proxy and the streamed files", () => {
  const runs = matcher();

  it("leaves out every folder the apps and pages stream, whatever the file", () => {
    expect(STREAMED_ROOTS.length).toBeGreaterThanOrEqual(7);
    const files = [
      "/bibles/en-web/1-john.json",
      "/bibles/en-web/index.json",
      "/covers/amos.v1.avif",
      "/covers/amos.v1.jpg",
      "/history/media/council-of-florence-pisanello.avif",
      "/audio/chants/live.json",
      "/audio/read/genesis-1.json",
      "/shop/media/st-nicholas.avif",
    ];
    for (const root of STREAMED_ROOTS) files.push(`${root}a-file.json`, `${root}a-picture.avif`, `${root}a-sound.mp3`);
    const through = files.filter((f) => runs.test(f));
    expect(through, "files the proxy still runs on").toEqual([]);
  });

  it("leaves out a picture of any kind, wherever it is", () => {
    const through = ["/icon-192.png", "/saints/icons/john-chrysostom.avif", "/og/today.webp", "/favicon.ico", "/apple-touch-icon.ico"].filter((f) => runs.test(f));
    expect(through).toEqual([]);
  });

  it("still runs on every page and every /api route", () => {
    const pages = [
      "/",
      "/shop",
      "/shop/",
      "/shop/category/all/",
      "/history/",
      "/history/fall-of-constantinople/",
      "/saints/john-chrysostom/",
      "/bible/john/1/",
      "/settings/",
      "/audio",
      "/api/community/notifications",
      "/api/notifications/videos",
      "/api/shop/catalog/products",
    ];
    const skipped = pages.filter((p) => !runs.test(p));
    expect(skipped, "pages the proxy no longer runs on").toEqual([]);
    expect(runs.test("/invest")).toBe(false);
  });

  it("leaves those files to next.config.ts for their CORS and their cache", () => {
    // The apps read the streamed files across origins: their CORS is the config's, never the proxy's.
    expect(proxy).not.toMatch(/Access-Control-Allow-Origin/);
    expect(next).toMatch(/const streamedMediaHeaders = \[[\s\S]*?"Access-Control-Allow-Origin", value: "\*"[\s\S]*?"Cache-Control", value: "public, max-age=86400"/);
    for (const source of ["BIBLES_SOURCE", "READ_COVERS_SOURCE", "HISTORY_MEDIA_SOURCE", "CHANT_MEDIA_SOURCE", "READ_ALOUD_SOURCE", "SHOP_MEDIA_SOURCE"])
      expect(next, source).toContain(`{ source: ${source}, headers: streamedMediaHeaders }`);
  });
});
