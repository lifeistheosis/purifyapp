// The fifty, 37 (his yes of 2026-12-14, "yea" to the corrected line): under "63 readers asked" one quiet line says
// what an ask does, in the app's own terms: writings are translated in the order readers ask (the ⓘ beside the
// button, saints.bump.requestExplainer2). The first two wordings drawn for him promised ten saints an update, which
// is not what this button asks for; this holds the line to the writings.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), "utf8");
const catalogs = readdirSync(join(root, "lib/i18n/messages"))
  .filter((f) => f.endsWith(".json"))
  .map((f) => [f.replace(".json", ""), JSON.parse(read(`lib/i18n/messages/${f}`)) as Record<string, string>] as const);

describe("what an ask does, said under its count", () => {
  it("says the writings are translated in the order readers ask, in every language", () => {
    const en = Object.fromEntries(catalogs)["en"];
    expect(en["saints.ask.order"]).toBe("Writings are translated in the order readers ask.");
    expect(en["saints.bump.requestExplainer2"]).toContain("in the order readers ask for it");
    expect(en["saints.ask.order"]).not.toMatch(/saints? an? update|ten saints/i);
    for (const [code, m] of catalogs) {
      expect(m["saints.ask.order"], code).toBeTruthy();
      if (code !== "en") expect(m["saints.ask.order"], code).not.toBe(en["saints.ask.order"]);
    }
  });

  it("stands under the count where readers can ask, and not on a saint fully published", () => {
    const button = read("components/saints/BumpButton.tsx");
    expect(button.match(/why=\{t\("saints\.ask\.order"\)\}/g)).toHaveLength(2);
    expect(button).toContain('{why ? <p data-saint-ask-why="" className="mt-1 font-sans text-caption leading-snug text-paper/55">{why}</p> : null}');
    const complete = button.slice(button.indexOf("if (complete) {"), button.indexOf("if (!liveSignedIn) {"));
    expect(complete).not.toContain("saints.ask.order");
  });
});
