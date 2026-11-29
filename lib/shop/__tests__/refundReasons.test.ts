// The refund window's reasons, each with the line the buyer reads (his word, 2026-11-29: "allow us to
// input reasons and preset responses for the reason (all i can think about right now is a sold out
// option)"), and the shop's step after a refund for Sold out ("the option for update the item on the
// shop as sold out (and a hide item option also if necessary)").

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { draftRefundReply } from "@/lib/admin/support";
import { REFUND_PRESETS, onePiece } from "@/lib/shop/refundReasons";

const soldOut = REFUND_PRESETS.find((p) => p.id === "sold_out")!;
const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("the presets", () => {
  it("begin with Sold out, whose line names the one piece, or part of an order of several", () => {
    expect(REFUND_PRESETS[0].id).toBe("sold_out");
    expect(soldOut.reason).toBe("Sold out");
    expect(soldOut.reply(onePiece([{ title: "Eastern Orthodox Ring" }]))).toBe(
      "We are sorry: the Eastern Orthodox Ring sold out before we could send it to you, so we have refunded you for it.",
    );
    expect(soldOut.reply(onePiece([{ title: "The Ladder of Divine Ascent" }]))).toContain("sorry: The Ladder of Divine Ascent sold out");
    expect(soldOut.reply(onePiece([{ title: "A" }, { title: "B" }]))).toContain("part of your order sold out");
  });

  it("never claim the whole order back on a part refund, and use no em dash", () => {
    for (const p of REFUND_PRESETS) {
      for (const line of [p.reply("Prayer Rope"), p.reply(null)]) {
        expect(line).not.toMatch(/in full|whole order|—/);
        expect(line.length).toBeLessThanOrEqual(600);
      }
    }
  });
});

describe("the drafted reply", () => {
  it("opens with the buyer's line under the greeting, and is as before without one", () => {
    const line = soldOut.reply("Eastern Orthodox Ring");
    expect(draftRefundReply("Dylan Sample", "$34.98", null, line)).toBe(
      `Hi Dylan,\n\n${line} Your refund of $34.98 is on its way back to the card you paid with. Most banks show it within five to ten business days.\n\nEdgar, the Purify Team`,
    );
    expect(draftRefundReply("Dylan Sample", "$34.98", null)).toBe(
      "Hi Dylan, your refund of $34.98 is on its way back to the card you paid with. Most banks show it within five to ten business days.\n\nEdgar, the Purify Team",
    );
  });
});

describe("the refund window", () => {
  const sheets = read("components/admin/needed/ConsoleSheets.tsx");

  it("offers the presets, a reason to write, and the line the buyer reads, and sends both", () => {
    expect(sheets).toContain("{REFUND_PRESETS.map((p) => (");
    expect(sheets).toContain("pressed={preset === p.id}");
    expect(sheets).toContain('...(reason.trim() ? { note: reason.trim() } : {}),');
    expect(sheets).toContain('...(reply.trim() ? { reply: reply.trim() } : {}),');
  });

  it("goes on, after a refund for Sold out, to Mark sold out and Hide for each piece, from Refund and from Make it right", () => {
    expect(sheets).toContain('soldOut: preset === "sold_out",');
    expect(sheets.match(/onDone=\{\(r\) => \(r\.soldOut \? setRefunded\(r\) : on(Done|Refunded)\(r\)\)\}/g)).toHaveLength(2);
    expect(sheets.match(/<SoldOutStep order=\{order\} refunded=\{refunded\}/g)).toHaveLength(2);
    expect(sheets).toContain('what === "sold" ? { productId, inventoryStatus: "out_of_stock" } : { productId, status: "paused" }');
    // Closing the window after the refund still reports it, so the order and the reply catch up.
    expect(sheets).toContain("onClose={() => (refunded ? onDone(refunded) : onClose())}");
    expect(sheets).toContain("onClose={() => (refunded ? onRefunded(refunded) : onClose())}");
  });

  it("puts the line into the support console's drafted reply", () => {
    expect(read("components/admin/SupportConsole.tsx")).toContain("r.giftDays, r.reply));");
  });
});
