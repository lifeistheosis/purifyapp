/**
 * A member's sheet rises once and stands (N47). On Edgar's phone (434 by 964) it waited at 592px, went up to 887 when
 * the member's words came and sank back to 592, because the room of the closed doors was measured while the sheet was
 * still small. The room is the same now whether the sheet still waits, is on its way, or stands.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { doorRoom } from "@/lib/profile/doorRoom";

// His phone: the sheet may stand 887px tall, the doors' panels begin 428px down its content, 32px stand under them.
const at = (card: number) => doorRoom({ view: card, card, limit: 887, top: 428, below: 32 });

describe("the room a closed door keeps", () => {
  it("is the same while the sheet waits, eases up and stands", () => {
    expect(at(887)).toBe(427);
    for (const card of [592, 648, 775, 884]) expect(at(card)).toBe(427);
  });

  it("counts what stands in the sheet outside the box that scrolls", () => {
    expect(doorRoom({ view: 560, card: 592, limit: 887, top: 428, below: 32 })).toBe(395);
    expect(doorRoom({ view: 855, card: 887, limit: 887, top: 428, below: 32 })).toBe(395);
  });

  it("is the page's own room on a shared profile, which has no sheet, and never below nothing", () => {
    expect(doorRoom({ view: 900, card: null, limit: null, top: 500, below: 120 })).toBe(280);
    expect(doorRoom({ view: 592, card: 592, limit: null, top: 428, below: 32 })).toBe(132);
    expect(doorRoom({ view: 400, card: 400, limit: 400, top: 428, below: 32 })).toBe(0);
  });

  it("is asked by the doors with the sheet's own limit", () => {
    const src = readFileSync(join(process.cwd(), "components/community/profile/ProfileDoors.tsx"), "utf8");
    expect(src).toMatch(/getComputedStyle\(card\)\.maxHeight/);
    expect(src).toMatch(/const next = doorRoom\(\{ view, card: card\?\.offsetHeight \?\? null, limit: /);
    const viewer = readFileSync(join(process.cwd(), "components/community/profile/ProfileViewer.tsx"), "utf8");
    expect(viewer).toMatch(/data-profile-card\s*className=\{cn\(\s*"[^"]*\bmax-h-\[92dvh\]/);
  });
});
