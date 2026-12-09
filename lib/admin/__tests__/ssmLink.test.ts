import { createHmac } from "node:crypto";

import { describe, expect, it } from "vitest";

import { SSM_PASS_SECONDS, ssmBoardHref, ssmPass } from "../ssmLink";

const SECRET = "s".repeat(44);

/** The board's own check, as purify-ads ssm/server/auth.mjs makes it: the two must agree. */
function boardReads(token: string, secret: string, nowSec: number) {
  const [v, payload, sig] = token.split(".");
  if (v !== "v1") return null;
  const want = createHmac("sha256", secret).update(`v1.${payload}`).digest("base64url");
  if (want !== sig) return null;
  const p = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { aud: string; exp: number; nonce: string };
  if (p.aud !== "ssm-board" || p.exp <= nowSec || p.exp - nowSec > 120 || !p.nonce) return null;
  return p;
}

describe("the SSM board's door (his word, 2026-12-09: only available to me)", () => {
  it("signs a pass the board reads, good for a minute", () => {
    const now = 1_800_000_000;
    const p = boardReads(ssmPass(SECRET, now), SECRET, now + 1);
    expect(p?.exp).toBe(now + SSM_PASS_SECONDS);
    expect(boardReads(ssmPass(SECRET, now), SECRET, now + SSM_PASS_SECONDS + 1)).toBeNull();
    expect(boardReads(ssmPass(SECRET, now), "t".repeat(44), now + 1)).toBeNull();
  });

  it("gives every pass its own nonce, so each opens once", () => {
    const a = ssmPass(SECRET, 1), b = ssmPass(SECRET, 1);
    expect(a).not.toBe(b);
  });

  it("sends him to the board's door once the secret is set, and to the address as it is before", () => {
    const href = ssmBoardHref("https://board.purifyapp.net/", SECRET, 1_800_000_000);
    expect(href.startsWith("https://board.purifyapp.net/auth?t=v1.")).toBe(true);
    expect(ssmBoardHref("https://board.purifyapp.net", undefined)).toBe("https://board.purifyapp.net");
    expect(ssmBoardHref("https://board.purifyapp.net", "short")).toBe("https://board.purifyapp.net");
  });
});
