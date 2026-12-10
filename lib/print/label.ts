/**
 * The packing slip his label printer prints for each paid order (his word, 2026-12-10: "I want my
 * label printer ... to automatically print out the labels as soon as the order comes in", and his
 * picks: the packing slip with the address, nothing bought; the printer on USB to his Windows PC).
 *
 * A 4 by 6 inch label, black on white for a thermal printer: who it goes to, the order and its day,
 * what is in the parcel, and the line the browser's packing slip ends on
 * (components/admin/shop/PackingSlip.tsx). No prices: a slip in a parcel may be a gift.
 *
 * Pure: app/api/print/label/[id] draws what this says (lib/print/labelImage.tsx), and
 * lib/print/__tests__/label.test.ts holds each line. The helper on his PC that fetches and prints it
 * is tools/print-helper/ (docs/shop/print-helper.md).
 */

import { addressLines } from "@/lib/admin/orderStory";
import { parseStoredAddress } from "@/lib/eikonBox/address";
import { SUPPORT_EMAIL } from "@/lib/legal/entity";
import { orderConfirmationNumber } from "@/lib/shop/orderNumber";
import type { ShopFulfillmentStatus } from "@/lib/shop/types";

/** What a label reads from an order. */
export type LabelOrder = {
  id: string;
  created_at: string;
  payment_status: string;
  fulfillment_status: ShopFulfillmentStatus | string;
  shipping_address: unknown;
  items: { title: string; quantity: number }[];
};

export type Label = {
  number: string;
  /** "Dec 10, 2026". */
  day: string;
  /** The name first, then the lines of the address; empty when the order has none. */
  shipTo: string[];
  /** "2 × Prayer rope, 33 knots", at most ITEM_LINES of them. */
  items: string[];
  /** "+ 3 more pieces" when the parcel holds more lines than fit, or null. */
  more: string | null;
  thanks: string;
};

/** How many item lines fit under the address on a 4 by 6 label. */
export const ITEM_LINES = 6;

/** An order prints while it is paid and has not left: once shipped, cancelled or refunded it is done. */
const DONE: ReadonlySet<string> = new Set(["shipped", "delivered", "cancelled", "refunded"]);

/** How far back the queue looks: an order paid longer ago than this is not printed by itself. */
export const QUEUE_DAYS = 14;

const region = (code: string) => {
  try {
    return new Intl.DisplayNames("en", { type: "region" }).of(code.toUpperCase()) ?? code;
  } catch {
    return code;
  }
};

export function labelOf(order: LabelOrder): Label {
  const number = orderConfirmationNumber(order.id);
  const address = parseStoredAddress(order.shipping_address);
  const lines = addressLines(address);
  // The country by its name ("United States"), so the slip reads the same in any hand.
  const shipTo = address && lines.length > 0 && lines[lines.length - 1] === address.address.country ? [...lines.slice(0, -1), region(address.address.country)] : lines;
  const items = order.items.filter((i) => i.quantity > 0).map((i) => `${i.quantity} × ${i.title.trim()}`);
  const shown = items.length > ITEM_LINES ? items.slice(0, ITEM_LINES - 1) : items;
  const hidden = order.items.filter((i) => i.quantity > 0).slice(shown.length).reduce((n, i) => n + i.quantity, 0);
  return {
    number,
    day: new Date(order.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "America/New_York" }),
    shipTo,
    items: shown,
    more: hidden > 0 ? `+ ${hidden} more ${hidden === 1 ? "piece" : "pieces"}` : null,
    thanks: `Thank you. Every piece is chosen, checked and packed by hand. Questions: ${SUPPORT_EMAIL}, quoting ${number}.`,
  };
}

/** Whether an order is one the printer should print: paid, not yet gone, and recent. */
export function printable(order: Pick<LabelOrder, "payment_status" | "fulfillment_status" | "created_at">, now: Date): boolean {
  if (order.payment_status !== "paid" || DONE.has(order.fulfillment_status)) return false;
  return now.getTime() - Date.parse(order.created_at) <= QUEUE_DAYS * 86_400_000;
}

/** The queue the helper reads: the orders to print, oldest first, by id and number alone (no address). */
export function queueOf(orders: readonly Pick<LabelOrder, "id" | "payment_status" | "fulfillment_status" | "created_at">[], now: Date): { id: string; number: string }[] {
  return orders
    .filter((o) => printable(o, now))
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map((o) => ({ id: o.id, number: orderConfirmationNumber(o.id) }));
}

/** A made-up order for the helper's test print: no reader's name or address. */
export const SAMPLE_ORDER: LabelOrder = {
  id: "00000000-0000-4000-8000-000000000000",
  created_at: "2026-12-10T15:00:00Z",
  payment_status: "paid",
  fulfillment_status: "packaged",
  shipping_address: {
    name: "Test Print",
    address: { line1: "1 Sample Street", line2: null, city: "Springfield", state: "IL", postal_code: "62701", country: "US" },
  },
  items: [
    { title: "Icon of Christ Pantocrator", quantity: 1 },
    { title: "Prayer rope, 33 knots", quantity: 2 },
  ],
};
