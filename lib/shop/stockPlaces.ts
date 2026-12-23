/**
 * The stock as he works it: what to buy, what is coming, what is here, what sold (his word, 2026-12-23: "revamp the
 * stock"). The counts are lib/shop/stockPlan.ts's own; this only sorts them by what they ask of him.
 *
 * WHY "TO BUY" IS NOT "TO ORDER". stockPlan orders two of every piece, so a shop that buys most pieces when they
 * sell opened on a list telling him to spend on all of them. A piece someone has paid for must be bought. A piece
 * for the shelf may be. They are two lists here, and only the first one asks.
 *
 * Pure, as stockPlan is.
 */
import { stockPlan, type StockLine, type StockOrder, type StockPiece } from "./stockPlan";

export type StockPlace = "buy" | "coming" | "shelf" | "sold";

export const STOCK_PLACES: readonly { id: StockPlace; name: string; line: string }[] = [
  { id: "buy", name: "To buy", line: "Someone paid for these, or the EIKON Box needs them." },
  { id: "coming", name: "On its way", line: "You bought these. They are not here yet." },
  { id: "shelf", name: "On the shelf", line: "Here, and ready to post." },
  { id: "sold", name: "Sold", line: "In the last 30 days." },
];

/** Units someone waits for that nothing here, and no purchase on its way, covers. */
export function mustBuy(l: Pick<StockLine, "waiting" | "boxNeeds" | "inStock" | "onOrder" | "back">): number {
  return Math.max(0, l.waiting + l.boxNeeds - Math.max(0, l.inStock ?? 0) - (l.back ?? 0) - l.onOrder);
}

/** Units free on the shelf that a waiting buyer could have now. */
export function readyFor(l: Pick<StockLine, "waiting" | "inStock">): number {
  return Math.min(l.waiting, Math.max(0, l.inStock ?? 0));
}

export type StockView = {
  lines: StockLine[];
  /** Here, and it wants his word: someone waits for it, or it is back from a refund. */
  ready: (StockLine & { ready: number })[];
  buy: (StockLine & { must: number })[];
  coming: (StockOrder & { line: StockLine | undefined })[];
  shelf: StockLine[];
  sold: StockLine[];
  /** Nobody waits for these; they would only fill the shelf. */
  spare: { lines: StockLine[]; units: number; cents: number; unpriced: number };
  counts: Record<StockPlace, number>;
};

export function stockView(pieces: readonly StockPiece[], orders: readonly StockOrder[]): StockView {
  const plan = stockPlan(pieces, orders);
  const buy = plan.lines
    .map((l) => ({ ...l, must: mustBuy(l) }))
    .filter((l) => l.must > 0)
    .sort((a, b) => b.must - a.must || a.title.localeCompare(b.title));
  const ready = plan.lines.map((l) => ({ ...l, ready: readyFor(l) })).filter((l) => l.ready > 0 || l.back);
  const bought = new Set(buy.map((l) => l.key));
  const spare = plan.toOrder.filter((l) => !bought.has(l.key) && !l.offSale);
  const sold = plan.lines.filter((l) => l.soldLast30 > 0).sort((a, b) => b.soldLast30 - a.soldLast30 || a.title.localeCompare(b.title));
  const sum = (ns: number[]) => ns.reduce((n, x) => n + x, 0);
  return {
    lines: plan.lines,
    ready,
    buy,
    coming: plan.open,
    shelf: plan.inStock,
    sold,
    spare: {
      lines: spare,
      units: sum(spare.map((l) => l.toOrder)),
      cents: sum(spare.map((l) => l.toOrderCents ?? 0)),
      unpriced: spare.filter((l) => l.toOrderCents == null).length,
    },
    counts: { buy: sum(buy.map((l) => l.must)), coming: plan.totals.onOrder, shelf: plan.totals.inStock, sold: sum(sold.map((l) => l.soldLast30)) },
  };
}

/** What a buyer meets, in his words. A piece never counted is bought when it sells. */
export function shelfWords(p: Pick<StockPiece, "status" | "inStock" | "offSale">): string {
  const n = Math.max(0, p.inStock ?? 0);
  if (n > 0) return `${n} on the shelf`;
  if (p.offSale) return "Not on sale now";
  if (p.status === "out_of_stock") return "Sold out";
  return "Bought when it sells";
}

/** Who waits for a piece: its buyers, and the EIKON Box; else how it stands. */
export function waitWords(l: Pick<StockLine, "waiting" | "boxNeeds" | "status" | "inStock" | "offSale">): string {
  const who = [l.waiting ? `${l.waiting} ${l.waiting === 1 ? "buyer is" : "buyers are"} waiting` : null, l.boxNeeds ? `${l.boxNeeds} for the EIKON Box` : null].filter(Boolean).join(", ");
  return who ? `${who}${l.offSale ? ". Not on sale now" : ""}` : shelfWords(l);
}

/** A listing's words over all its types: how many are here, else sold out when every one is, else bought when it sells. */
export function listingWords(lines: readonly Pick<StockPiece, "status" | "inStock">[]): string {
  const here = lines.reduce((n, l) => n + Math.max(0, l.inStock ?? 0), 0);
  return shelfWords({ inStock: here, status: soldOut(lines) ? "out_of_stock" : "special_order" });
}

/** Nobody can buy it: every type of it is marked out of stock, with none here. */
export function soldOut(lines: readonly Pick<StockPiece, "status" | "inStock">[]): boolean {
  return lines.length > 0 && lines.every((l) => l.status === "out_of_stock" && !((l.inStock ?? 0) > 0));
}
