/**
 * The reasons a refund is given for, each with the line the buyer reads (his
 * word, 2026-11-29: "allow us to input reasons and preset responses for the
 * reason (all i can think about right now is a sold out option)").
 *
 * The admin's refund window offers each as a preset. It fills the reason,
 * which is kept with the refund (shop_refund_requests.details, whose `reason`
 * column stays "other": its values are held by a check, and a new one would be
 * a migration), and the line, which goes into the buyer's refund email and the
 * drafted reply. Both can be changed before the refund is held. A refund for
 * Sold out is followed, once the money has gone back, by the offer to mark the
 * piece sold out in the shop or to hide it (components/admin/needed/ConsoleSheets.tsx).
 */
export type RefundPreset = {
  id: "sold_out";
  /** On its button. */
  label: string;
  /** The reason as kept with the refund. */
  reason: string;
  /** The line the buyer reads; `piece` is the order's one piece, or null for an order of several. */
  reply: (piece: string | null) => string;
};

/** The piece by name in a sentence: "the Eastern Orthodox Ring", and a title that has its own "The" as it is. */
function named(piece: string): string {
  return /^the\s/i.test(piece) ? piece : `the ${piece}`;
}

export const REFUND_PRESETS: readonly RefundPreset[] = [
  {
    id: "sold_out",
    label: "Sold out",
    reason: "Sold out",
    reply: (piece) =>
      `We are sorry: ${piece ? named(piece) : "part of your order"} sold out before we could send it to you, so we have refunded you for it.`,
  },
];

/** The most the reason may run to, as the refund route takes it. */
export const REFUND_REASON_MAX = 500;
/** The most the buyer's line may run to, as the refund route takes it. */
export const REFUND_REPLY_MAX = 600;

/** The order's one piece, for a preset's line; null for an order of several, or of none named. */
export function onePiece(items: readonly { title: string }[]): string | null {
  return items.length === 1 ? items[0].title.trim() || null : null;
}
