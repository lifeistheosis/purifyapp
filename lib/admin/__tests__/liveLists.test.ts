import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

/**
 * One live list (his word, 2026-12-14: "do the faster refresh and merge the live lists"). Live and the Map view's
 * Now read only who is here, and the Map view shows Live's own rows and card, where it had a list of its own that
 * gave the address, "Direct, Website, phone" and the seconds since the last ping. The browser walk of
 * app/admin/live-preview (?tab=map) is what proves the screens; this keeps a second list from coming back.
 */

const src = readFileSync(path.join(process.cwd(), "components/admin/tabs/TrafficViews.tsx"), "utf8");
const body = (name: string) => {
  const start = src.indexOf(`export function ${name}(`);
  expect(start, name).toBeGreaterThan(-1);
  const next = src.indexOf("\nexport function ", start + 1);
  return src.slice(start, next === -1 ? undefined : next);
};

describe("Live and the Map view", () => {
  it("read only who is here", () => {
    expect(src).toContain('const LIVE_URL = "/api/admin/stats?part=live";');
    expect(body("TrafficLiveTab")).toContain("useLiveData<LiveStats>(LIVE_URL, NOW_POLL)");
    expect(body("TrafficMapTab")).toContain("useLiveData<LiveStats>(LIVE_URL,");
  });

  it("show one list of readers, and one card, in the same words", () => {
    for (const name of ["TrafficLiveTab", "TrafficMapTab"]) {
      const view = body(name);
      expect(view, name).toContain("<LiveReaderList");
      expect(view, name).toContain("<ReaderCard");
      expect(view, name).toContain("onLive={setReader}");
    }
    expect(src.match(/<LiveReaderList/g)).toHaveLength(2);
    expect(src).not.toContain("On the site now:");
    expect(src).not.toMatch(/function ago\(/);
  });

  it("say on the Map view when the list is not updated, as Live's count does", () => {
    expect(body("TrafficMapTab")).toContain("note={notUpdated(stats)}");
    expect(body("TrafficLiveTab")).toContain("notUpdated(stats)");
  });
});
