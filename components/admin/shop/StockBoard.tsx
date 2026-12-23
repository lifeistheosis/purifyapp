"use client";

import { useMemo, useState } from "react";

import { OnItsWay, PiecePanel, type ShelfActions } from "./pieces";
import { Head } from "../money/Head";
import { Thumb } from "../needed/parts";
import { Empty, OpenRow, PanelHead, TwoSides, bare, ink, ink3, line } from "../parts";
import { Track } from "../pipeline/Track";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { dollars } from "@/lib/eikonBox/costs";
import type { StockOrder, StockPiece } from "@/lib/shop/stockPlan";
import { STOCK_PLACES, shelfWords, stockView, waitWords, type StockPlace } from "@/lib/shop/stockPlaces";
import { dayWords } from "@/lib/work/board";

/**
 * The shop's stock as the way a piece travels: to buy, on its way, on the shelf, sold (docs/plans/v2.1/admin-next/
 * README.md; his yes, 2026-12-23: "do all of it"). It opens on what to do next: what someone waits for, then what
 * should arrive. Filling the shelf is one quiet line under that, for nobody waits for it.
 */
export function StockBoard({ pieces, orders, act, onEdit }: { pieces: readonly StockPiece[]; orders: readonly StockOrder[]; act: ShelfActions; onEdit?: (productId: string) => void }) {
  const stock = useMemo(() => stockView(pieces, orders), [pieces, orders]);
  const [place, setPlace] = useState<StockPlace | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [spare, setSpare] = useState(false);
  const at = STOCK_PLACES.find((p) => p.id === place);
  const pieceOf = (key: string) => pieces.find((p) => p.key === key);

  // A purchase is its own row, since a piece can be bought twice before the first arrives.
  type Row = { id: string; key: string; under: string; value: string; note?: string };
  const buy: Row[] = stock.buy.map((l) => ({ id: l.key, key: l.key, under: waitWords(l), value: `Buy ${l.must}`, note: l.unitCostCents == null ? undefined : `about ${dollars(l.unitCostCents * l.must)}` }));
  // Here, and it wants his word (someone waits for it, or it is back from a refund): that comes before anything to buy.
  const ready: Row[] = stock.ready.filter((l) => !buy.some((b) => b.key === l.key)).map((l) => ({ id: `ready-${l.key}`, key: l.key, under: l.back ? "From an order you refunded" : waitWords(l), value: l.back ? `${l.back} back` : `${l.ready} here` }));
  const coming: Row[] = stock.coming.map((o) => ({ id: o.id, key: o.key, under: `Bought ${dayWords(o.orderedAt.slice(0, 10))}`, value: `${o.qty} coming`, note: o.paidCents == null ? undefined : dollars(o.paidCents) }));
  const rows: Record<StockPlace, Row[]> = {
    buy,
    coming,
    shelf: stock.shelf.map((l) => ({ id: l.key, key: l.key, under: l.soldLast30 ? `${l.soldLast30} sold in 30 days` : "None sold in 30 days", value: String(l.inStock) })),
    sold: stock.sold.map((l) => ({ id: l.key, key: l.key, under: shelfWords(l), value: `${l.soldLast30} sold` })),
  };
  const list = place ? rows[place] : [...ready, ...buy, ...coming.filter((r) => ![...ready, ...buy].some((b) => b.key === r.key))];
  const fill: Row[] = stock.spare.lines.map((l) => ({ id: `fill-${l.key}`, key: l.key, under: shelfWords(l), value: `${l.toOrder} more`, note: l.toOrderCents == null ? undefined : `about ${dollars(l.toOrderCents)}` }));
  const shown = [...list, ...fill].find((r) => r.id === open) ?? list[0];

  const panel = (r: Row, full: boolean) => {
    const p = pieceOf(r.key);
    const l = stock.lines.find((x) => x.key === r.key);
    const onItsWay = stock.coming.filter((o) => o.key === r.key);
    // A purchase of a piece since taken out of the shop still arrives, or is taken back.
    if (!p || !l)
      return (
        <div key={`${r.id}-${full}`}>
          {full ? <PanelHead title={GONE} under="Its purchase is still written down." /> : null}
          {onItsWay.map((o) => (
            <OnItsWay key={o.id} order={o} act={act} />
          ))}
        </div>
      );
    return (
      <PiecePanel
        key={`${r.id}-${full}`}
        of={{ title: p.title, kind: p.label, photo: p.photo, under: l.waiting + l.boxNeeds > 0 ? waitWords(l) : shelfWords(p), priceCents: p.priceCents ?? null, costCents: p.unitCostCents }}
        lines={[l]}
        coming={onItsWay}
        act={act}
        first="stock"
        full={full}
        onEdit={onEdit ? () => onEdit(p.productId) : undefined}
      />
    );
  };
  const draw = (r: Row) => {
    const p = pieceOf(r.key);
    return (
      <OpenRow key={r.id} words={{ lead: <Thumb src={p?.photo} size={52} />, title: p?.title ?? GONE, kind: p?.label, under: r.under, value: r.value, note: r.note }} open={open === r.id} shown={shown?.id === r.id} onToggle={() => setOpen(open === r.id ? null : r.id)}>
        {panel(r, false)}
      </OpenRow>
    );
  };

  return (
    <div aria-busy={act.busy || undefined} data-stock-board>
      <Track
        label="The stock, and how many stand at each place"
        stops={STOCK_PLACES.map((p) => ({ id: p.id, name: p.name, count: stock.counts[p.id], unit: stock.counts[p.id] === 1 ? "piece" : "pieces", calls: p.id === "buy" && stock.counts.buy > 0 }))}
        value={place}
        onPick={(p) => {
          setPlace(p === place ? null : p);
          setOpen(null);
        }}
      />
      <TwoSides
        className="mt-8"
        side={shown ? panel(shown, true) : null}
        list={
          <section key={place ?? "next"} className="adm-panel-enter">
            <Head title={at?.name ?? "Do next"} desc={at?.line ?? "What someone is waiting for, then what should arrive."} />
            {list.length ? <ul>{list.map(draw)}</ul> : <Empty>{place ? EMPTY[place] : "Nobody waits for a piece, and nothing is on its way."}</Empty>}
            {(!place || place === "buy") && fill.length ? (
              <div className="mt-8">
                <button type="button" aria-expanded={spare} onClick={() => setSpare((v) => !v)} className="adm-control grid min-h-14 w-full grid-cols-[minmax(0,1fr)_18px] items-start gap-3 py-3 text-start" style={{ ...bare, borderTop: line }}>
                  <span>
                    <span className="block font-sans text-[14px] font-medium leading-5" style={ink}>
                      You could fill the shelf
                    </span>
                    <span className="mt-0.5 block text-pretty font-sans text-[12.5px] leading-[18px]" style={ink3}>
                      {fill.length === 1 ? "One piece is" : `${fill.length} pieces are`} below two, or a month of sales. Nobody is waiting, so this can wait too.
                    </span>
                  </span>
                  <ChevronDown size={18} aria-hidden className={`mt-0.5 transition-transform duration-200 ${spare ? "rotate-180" : ""}`} style={ink3} />
                </button>
                {spare ? <ul className="adm-panel-enter">{fill.map(draw)}</ul> : null}
              </div>
            ) : null}
          </section>
        }
      />
    </div>
  );
}

const GONE = "A piece no longer in the shop";
const EMPTY: Record<StockPlace, string> = {
  buy: "Nobody waits for a piece.",
  coming: "Nothing is on its way.",
  shelf: "Nothing is here. Every piece is bought when it sells.",
  sold: "None sold in the last 30 days.",
};
