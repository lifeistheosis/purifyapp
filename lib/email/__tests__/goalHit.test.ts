import { describe, expect, it } from "vitest";

import { LEGAL_ADDRESS } from "@/lib/legal/entity";

import { goalHitEmail, goalWords } from "../goalHit";

describe("the goal email", () => {
  // Until look 4 this letter was held, character for character, to the kit's builder (docs/brand/kit/email/
  // build.mjs, milestone), which keeps it as the record. From look 4 (his yes, 2026-12-08: "yea ship these new
  // designs") it is held to the clean letter's rules.
  const { subject, html } = goalHitEmail(
    { level: 4, tier: 4, name: "Halfway", amount: "$750 a week", date: "Monday, May 17" },
    { admin: "https://purifyapp.net/admin" },
    { cross: "img/cross.png", mark: "img/level-4.png" },
  );

  it("names the goal reached, shows its level's own mark and gives his way back to it", () => {
    expect(subject).toBe("You hit Halfway");
    expect(html).toContain("Halfway");
    expect(html).toContain("$750 a week");
    // The mark is the app's check in a circle of the level's tier colour, drawn as a picture (public/email/level-N.png).
    expect(html).toContain('src="img/level-4.png"');
    expect(html).toContain('href="https://purifyapp.net/admin#tab=goals"');
    expect(html).toContain(">Open your goals</a>");
  });

  it("is a clean letter: the app's sans, no italics, a centred foot that says it is his own and where Purify is", () => {
    expect(html).not.toMatch(/Lora|Georgia|font-style:italic/);
    expect(html).toMatch(/<td align="center" class="t-quiet" style="padding:20px 0 0;text-align:center;/);
    expect(html).toContain(">Turn these off</a>");
    expect(html).toContain(">This is an internal email from Purify Orthodox LLC</p>");
    expect(html).toContain(`>${LEGAL_ADDRESS}</p>`);
  });

  it("says the goal as a person would", () => {
    expect(goalWords("Halfway")).toBe("halfway");
    expect(goalWords("The first mark")).toBe("the first mark");
    expect(goalWords("A quarter of the way")).toBe("a quarter of the way");
    expect(goalWords("Freedom")).toBe("Freedom");
  });
});
