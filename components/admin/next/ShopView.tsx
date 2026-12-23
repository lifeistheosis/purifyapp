"use client";

import { useMemo, useState, type ReactNode } from "react";

import type { SamplePiece } from "./shopSample";
import { Head } from "@/components/admin/money/Head";
import { Thumb } from "@/components/admin/needed/parts";
import { Track } from "@/components/admin/pipeline/Track";
import { SearchInput, SubTabs, ToolbarButton } from "@/components/admin/primitives";
import { Affixed, BARE_INPUT } from "@/components/admin/shop/editorParts";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Minus } from "@/components/ui/icons/Minus";
import { Plus } from "@/components/ui/icons/Plus";
import { centsOf, dollars } from "@/lib/eikonBox/costs";
import { keepBar } from "@/lib/admin/catalogue";
import { statusAfter, type StockLine, type StockOrder } from "@/lib/shop/stockPlan";
import { STOCK_PLACES, mustBuy, shelfWords, stockView, type StockPlace, type StockView } from "@/lib/shop/stockPlaces";
import { dayWords } from "@/lib/work/board";

/**
 * The Shop, redrawn (his word, 2026-12-23: "I literally want you to revamp the stock and revamp the catalog
 * specifically"), for his yes: app/admin/next-preview, docs/plans/v2.1/admin-next/README.md.
 *
 * One piece has one panel, the same from either view: what it sells for and what he keeps, and what he holds of it,
 * is waiting for, and can buy. The Catalogue lists pieces by what they sell for, the Stock by what they ask of him.
 * A row opens in its place on a phone, and beside the list on a computer.
 */

const ink = { color: "var(--adm-ink)" };
const ink2 = { color: "var(--adm-ink-2)" };
const ink3 = { color: "var(--adm-ink-3)" };
const line = "1px solid var(--adm-line)";
const bare = { "--_bg": "transparent", "--_bg-hover": "transparent" } as React.CSSProperties;

type View = "orders" | "catalogue" | "stock" | "box";

export type ShelfActions = {
  buy: (key: string, qty: number, paidCents: number | null) => void;
  arrived: (orderId: string) => void;
  takeBack: (orderId: string) => void;
  recount: (key: string, count: number) => void;
  /** Opens the piece's own editor. */
  edit: (key: string) => void;
};

export function ShopView({ pieces: from, orders: bought, open = "catalogue" }: { pieces: SamplePiece[]; orders: StockOrder[]; open?: View }) {
  const [view, setView] = useState<View>(open);
  const [pieces, setPieces] = useState(from);
  const [orders, setOrders] = useState(bought);
  const stock = useMemo(() => stockView(pieces, orders), [pieces, orders]);
  // The preview's own hands: the same rules as the route (lib/shop/stockPlan.ts), saved nowhere.
  const setCount = (key: string, next: (n: number) => number) =>
    setPieces((ps) => ps.map((p) => (p.key === key ? { ...p, inStock: next(Math.max(0, p.inStock ?? 0)), status: statusAfter(p.status, next(Math.max(0, p.inStock ?? 0))) } : p)));
  const act: ShelfActions = {
    buy: (key, qty, paidCents) => setOrders((o) => [...o, { id: `new-${o.length + 1}`, key, qty, paidCents, orderedAt: new Date().toISOString(), receivedAt: null }]),
    arrived: (id) => {
      const o = orders.find((x) => x.id === id);
      if (!o) return;
      setOrders((os) => os.map((x) => (x.id === id ? { ...x, receivedAt: new Date().toISOString() } : x)));
      setCount(o.key, (n) => n + o.qty);
    },
    takeBack: (id) => setOrders((os) => os.filter((x) => x.id !== id)),
    recount: (key, count) => setCount(key, () => count),
    // The editor he has today (components/admin/tabs/ShopTab.tsx) opens here once the page is in the admin.
    edit: () => undefined,
  };
  return (
    <div>
      <div className="mt-5">
        <SubTabs
          tabs={[
            ["orders", "Orders"],
            ["catalogue", "Catalogue"],
            ["stock", "Stock"],
            ["box", "EIKON Box"],
          ]}
          active={view}
          onChange={setView}
        />
      </div>
      <div key={view} className="adm-panel-enter mt-7">
        {view === "catalogue" ? (
          <Catalogue pieces={pieces} stock={stock} act={act} />
        ) : view === "stock" ? (
          <Stock pieces={pieces} stock={stock} act={act} />
        ) : (
          <p className="py-4 font-sans text-[13.5px]" style={{ ...ink3, borderTop: line }}>
            Not redrawn yet. It works as it does today.
          </p>
        )}
      </div>
    </div>
  );
}

// ── The Catalogue ───────────────────────────────────────────────────────

const STATES = [
  ["live", "Live"],
  ["draft", "Drafts"],
  ["paused", "Paused"],
] as const;

/** Why a piece wants his eye, or null. */
function lookAt(p: SamplePiece): string | null {
  if (p.status === "out_of_stock" && !((p.inStock ?? 0) > 0)) return "Sold out, so nobody can buy it.";
  if (p.unitCostCents == null) return "No cost written down, so we can't tell what you keep.";
  return null;
}

function Catalogue({ pieces, stock, act }: { pieces: SamplePiece[]; stock: StockView; act: ShelfActions }) {
  const [state, setState] = useState<SamplePiece["state"]>("live");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const q = query.trim().toLowerCase();
  const here = pieces.filter((p) => p.state === state && (!q || p.title.toLowerCase().includes(q)));
  const look = here.filter(lookAt);
  const rest = here.filter((p) => !lookAt(p));
  const all = [...look, ...rest];
  const shown = all.find((p) => p.key === open) ?? all[0];
  const row = (p: SamplePiece) => {
    const keep = keepBar(p.priceCents, p.unitCostCents);
    return (
      <PieceRow
        key={p.key}
        piece={p}
        under={lookAt(p) ?? shelfWords(p)}
        calls={Boolean(lookAt(p))}
        value={dollars(p.priceCents)}
        note={keep.keeps == null ? undefined : `keep ${keep.keeps}%`}
        open={open === p.key}
        shown={shown?.key === p.key}
        onToggle={() => setOpen(open === p.key ? null : p.key)}
      >
        <PiecePanel piece={p} stock={stock} act={act} first="sell" />
      </PieceRow>
    );
  };
  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2.5">
        <SearchInput value={query} onChange={setQuery} placeholder="Search pieces" className="w-full lg:max-w-[340px]" />
        <div className="relative">
          <ToolbarButton touch variant="primary" onClick={() => setAdding((v) => !v)}>
            Add a piece
          </ToolbarButton>
          {adding ? (
            <div
              className="adm-panel-enter absolute end-0 top-full z-30 mt-1.5 grid w-[260px] gap-0.5 rounded-[14px] border p-1.5"
              style={{ background: "var(--adm-sheet)", borderColor: "var(--adm-line-strong)", boxShadow: "var(--adm-shadow-pop)" }}
            >
              {[
                ["From a link", "Paste the supplier's page, and it fills itself in."],
                ["By hand", "Write it yourself."],
              ].map(([name, words]) => (
                <button key={name} type="button" onClick={() => setAdding(false)} className="adm-control min-h-14 rounded-[10px] px-3 py-2 text-start" style={{ ...bare, "--_bg-hover": "var(--adm-panel-2)" } as React.CSSProperties}>
                  <span className="block font-sans text-[14px] font-medium leading-5" style={ink}>
                    {name}
                  </span>
                  <span className="block font-sans text-[12px] leading-4" style={ink3}>
                    {words}
                  </span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
      <div className="mt-2 flex gap-5" role="group" aria-label="Which pieces">
        {STATES.map(([id, name]) => {
          const on = id === state;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={on}
              onClick={() => setState(id)}
              className="adm-control min-h-11 min-w-11 font-sans text-[13.5px] tabular-nums"
              style={{ ...bare, ...(on ? { ...ink, fontWeight: 600 } : ink3) }}
            >
              {name} {pieces.filter((p) => p.state === id).length}
            </button>
          );
        })}
      </div>
      <TwoSides
        side={shown ? <PiecePanel key={shown.key} piece={shown} stock={stock} act={act} first="sell" full /> : null}
        list={
          all.length ? (
            <>
              {look.length ? (
                <section className="mb-9 mt-3">
                  <Head title="Needs a look" desc="Sort these first." />
                  <ul>{look.map(row)}</ul>
                </section>
              ) : null}
              <section className="mt-3">
                {look.length ? <Head title="Everything else" desc="What it sells for, and what you keep after the supplier and the card fee." /> : null}
                <ul>{rest.map(row)}</ul>
              </section>
            </>
          ) : (
            <p className="mt-3 py-4 font-sans text-[13.5px]" style={{ ...ink3, borderTop: line }}>
              {q ? "No piece by that name." : "Nothing here."}
            </p>
          )
        }
      />
      <section className="mt-12">
        <Head title="Also in the shop" />
        <ul>
          {[
            ["Deals and shipping", "What a buyer saves, and what posting costs"],
            ["Sourcing", "The supplier's price of each piece, checked"],
            ["Icon requests", "Icons buyers asked for"],
            ["Reviews", "What buyers said"],
          ].map(([name, words]) => (
            <li key={name} style={{ borderTop: line }}>
              <button type="button" className="adm-control grid min-h-14 w-full grid-cols-[minmax(0,1fr)_16px] items-center gap-3 py-3 text-start" style={bare}>
                <span>
                  <span className="block font-sans text-[14.5px] font-medium leading-5" style={ink}>
                    {name}
                  </span>
                  <span className="block font-sans text-[12.5px] leading-[18px]" style={ink3}>
                    {words}
                  </span>
                </span>
                <ChevronRight size={16} aria-hidden className="rtl:-scale-x-100" style={ink3} />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

// ── The Stock ───────────────────────────────────────────────────────────

function Stock({ pieces, stock, act }: { pieces: SamplePiece[]; stock: StockView; act: ShelfActions }) {
  const [place, setPlace] = useState<StockPlace | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [spare, setSpare] = useState(false);
  const pieceOf = (key: string) => pieces.find((p) => p.key === key)!;
  const at = STOCK_PLACES.find((p) => p.id === place);

  type Row = { key: string; under: string; value: string; note?: string };
  const rows: Record<StockPlace, Row[]> = {
    buy: stock.buy.map((l) => ({ key: l.key, under: waitWords(l), value: `Buy ${l.must}`, note: l.unitCostCents == null ? undefined : `about ${dollars(l.unitCostCents * l.must)}` })),
    coming: stock.coming.map((o) => ({ key: o.key, under: `Bought ${dayWords(o.orderedAt.slice(0, 10))}`, value: `${o.qty} coming`, note: o.paidCents == null ? undefined : dollars(o.paidCents) })),
    shelf: stock.shelf.map((l) => ({ key: l.key, under: l.soldLast30 ? `${l.soldLast30} sold in 30 days` : "None sold in 30 days", value: String(l.inStock) })),
    sold: stock.sold.map((l) => ({ key: l.key, under: shelfWords(l), value: `${l.soldLast30} sold` })),
  };
  // Where it opens: what someone waits for, then what should arrive.
  const list = place ? rows[place] : [...rows.buy, ...rows.coming.filter((r) => !rows.buy.some((b) => b.key === r.key))];
  const shown = list.find((r) => r.key === open) ?? list[0];
  const draw = (r: Row, on = shown?.key === r.key) => (
    <PieceRow key={r.key} piece={pieceOf(r.key)} under={r.under} value={r.value} note={r.note} open={open === r.key} shown={on} onToggle={() => setOpen(open === r.key ? null : r.key)}>
      <PiecePanel piece={pieceOf(r.key)} stock={stock} act={act} first="stock" />
    </PieceRow>
  );
  const s = stock.spare;
  return (
    <>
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
        side={shown ? <PiecePanel key={shown.key} piece={pieceOf(shown.key)} stock={stock} act={act} first="stock" full /> : null}
        list={
          <section key={place ?? "next"} className="adm-panel-enter">
            <Head title={at?.name ?? "Do next"} desc={at?.line ?? "What someone is waiting for, then what should arrive."} />
            {list.length ? (
              <ul>{list.map((r) => draw(r))}</ul>
            ) : (
              <p className="py-4 font-sans text-[13.5px]" style={{ ...ink3, borderTop: line }}>
                {place === "sold" ? "None sold yet." : "Nothing here."}
              </p>
            )}
            {(!place || place === "buy") && s.lines.length ? (
              <div className="mt-8">
                <button type="button" aria-expanded={spare} onClick={() => setSpare((v) => !v)} className="adm-control grid min-h-14 w-full grid-cols-[minmax(0,1fr)_18px] items-start gap-3 py-3 text-start" style={{ ...bare, borderTop: line }}>
                  <span>
                    <span className="block font-sans text-[14px] font-medium leading-5" style={ink}>
                      You could fill the shelf
                    </span>
                    <span className="mt-0.5 block text-pretty font-sans text-[12.5px] leading-[18px]" style={ink3}>
                      {s.lines.length} pieces have fewer than two here. Nobody is waiting, so this can wait too.
                    </span>
                  </span>
                  <ChevronDown size={18} aria-hidden className={`mt-0.5 transition-transform duration-200 ${spare ? "rotate-180" : ""}`} style={ink3} />
                </button>
                {spare ? (
                  <ul className="adm-panel-enter">
                    {s.lines.map((l) => draw({ key: l.key, under: shelfWords(l), value: `${l.toOrder} more`, note: l.toOrderCents == null ? undefined : `about ${dollars(l.toOrderCents)}` }, false))}
                  </ul>
                ) : null}
              </div>
            ) : null}
          </section>
        }
      />
    </>
  );
}

function waitWords(l: StockLine): string {
  const who = [l.waiting ? `${l.waiting} ${l.waiting === 1 ? "buyer is" : "buyers are"} waiting` : null, l.boxNeeds ? `${l.boxNeeds} for the EIKON Box` : null].filter(Boolean).join(", ");
  return who || shelfWords(l);
}

// ── One piece ───────────────────────────────────────────────────────────

/** The list, and beside it on a computer the piece he is on. */
function TwoSides({ list, side, className = "" }: { list: ReactNode; side: ReactNode; className?: string }) {
  return (
    <div className={`${className} lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-14`}>
      <div className="min-w-0">{list}</div>
      {side ? <aside className="hidden self-start lg:sticky lg:top-6 lg:block">{side}</aside> : null}
    </div>
  );
}

function PieceRow({
  piece,
  under,
  value,
  note,
  calls = false,
  open,
  shown,
  onToggle,
  children,
}: {
  piece: SamplePiece;
  under: string;
  value: string;
  note?: string;
  calls?: boolean;
  open: boolean;
  shown: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <li
      data-shown={shown}
      style={{ borderTop: line }}
      className="lg:-mx-3 lg:px-3 lg:data-[shown=true]:rounded-[10px] lg:data-[shown=true]:!border-t-transparent lg:data-[shown=true]:bg-[var(--adm-panel-2)] lg:[&[data-shown=true]+li]:!border-t-transparent"
    >
      <button type="button" aria-expanded={open} onClick={onToggle} className="adm-control grid min-h-[76px] w-full grid-cols-[52px_minmax(0,1fr)_auto] items-center gap-3.5 py-3 text-start" style={bare}>
        <Thumb src={piece.photo} size={52} />
        <span className="min-w-0">
          <span className="line-clamp-2 font-sans text-[14.5px] font-medium leading-5" style={ink}>
            {piece.label ? `${piece.title}, ${piece.label}` : piece.title}
          </span>
          <span className="mt-0.5 block font-sans text-[12.5px] leading-[17px]" style={calls ? ink2 : ink3}>
            {under}
          </span>
        </span>
        <span className="text-end font-sans tabular-nums">
          <span className="block text-[14.5px] font-medium leading-5" style={ink}>
            {value}
          </span>
          {note ? (
            <span className="mt-0.5 block text-[12.5px] leading-[17px]" style={ink3}>
              {note}
            </span>
          ) : null}
        </span>
      </button>
      {open ? <div className="adm-panel-enter pb-6 pt-1 lg:hidden">{children}</div> : null}
    </li>
  );
}

function PiecePanel({ piece: p, stock, act, first, full = false }: { piece: SamplePiece; stock: StockView; act: ShelfActions; first: "sell" | "stock"; full?: boolean }) {
  const l = stock.lines.find((x) => x.key === p.key)!;
  const coming = stock.coming.filter((o) => o.key === p.key);
  const must = mustBuy(l);
  const [buying, setBuying] = useState(false);
  const [counting, setCounting] = useState<number | null>(null);
  const here = Math.max(0, p.inStock ?? 0);
  const keep = keepBar(p.priceCents, p.unitCostCents);
  const kept = keep.keeps == null ? null : Math.round((p.priceCents * keep.keepPct) / 100);

  const sell = (
    <Facts key="sell">
      <Fact name="Price">{dollars(p.priceCents)}</Fact>
      <Fact name="It costs you">{p.unitCostCents == null ? "Not written down" : dollars(p.unitCostCents)}</Fact>
      {kept == null ? null : (
        <Fact name="You keep">
          {dollars(kept)}, {keep.keeps}%
        </Fact>
      )}
    </Facts>
  );
  const hold = (
    <Facts key="hold">
      {counting == null ? (
        <Fact name="On the shelf" action={<Quiet onClick={() => setCounting(here)}>Count again</Quiet>}>
          {here}
        </Fact>
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5" style={{ borderTop: line }}>
          <span className="font-sans text-[13.5px]" style={ink2}>
            On the shelf
          </span>
          <Stepper label="on the shelf" value={counting} onChange={setCounting} />
          <span className="col-span-2 flex justify-end gap-2">
            <ToolbarButton touch onClick={() => setCounting(null)}>
              Leave it
            </ToolbarButton>
            <ToolbarButton
              touch
              variant="primary"
              disabled={counting === here}
              onClick={() => {
                act.recount(p.key, counting);
                setCounting(null);
              }}
            >
              Save
            </ToolbarButton>
          </span>
        </div>
      )}
      {coming.map((o) => (
        <Fact key={o.id} name="On its way" sub={`Bought ${dayWords(o.orderedAt.slice(0, 10))}${o.paidCents == null ? "" : `, ${dollars(o.paidCents)}`}`} action={<Quiet onClick={() => act.arrived(o.id)}>It arrived</Quiet>}>
          {o.qty}
        </Fact>
      ))}
      <Fact name="Sold in 30 days">{l.soldLast30}</Fact>
    </Facts>
  );

  return (
    <div>
      {full ? (
        <>
          <Thumb src={p.photo} height={210} />
          <h2 className="mt-4 text-balance font-sans text-[17px] font-[650] leading-6 tracking-[-0.01em]" style={ink}>
            {p.title}
          </h2>
          <p className="mb-4 mt-0.5 font-sans text-[13px]" style={ink3}>
            {must ? waitWords(l) : shelfWords(p)}
          </p>
        </>
      ) : null}
      {must || buying ? (
        <BuyForm key={`${p.key}-${must}`} want={must || 1} unit={p.unitCostCents} onBuy={(n, paid) => { act.buy(p.key, n, paid); setBuying(false); }} onLeave={must ? undefined : () => setBuying(false)} />
      ) : null}
      <div className="grid gap-5">{first === "sell" ? [sell, hold] : [hold, sell]}</div>
      <div className="mt-5 flex flex-wrap gap-2">
        <ToolbarButton touch onClick={() => act.edit(p.key)}>
          Edit this piece
        </ToolbarButton>
        {must || buying ? null : (
          <ToolbarButton touch onClick={() => setBuying(true)}>
            Buy more
          </ToolbarButton>
        )}
      </div>
    </div>
  );
}

function BuyForm({ want, unit, onBuy, onLeave }: { want: number; unit: number | null; onBuy: (qty: number, paidCents: number | null) => void; onLeave?: () => void }) {
  const [qty, setQty] = useState(want);
  const [paid, setPaid] = useState("");
  const cents = paid.trim() ? centsOf(paid) : null;
  const wrong = Boolean(paid.trim()) && cents == null;
  return (
    <div className="mb-5 grid gap-3 rounded-[12px] p-3.5" style={{ background: "var(--adm-sheet)", boxShadow: "inset 0 0 0 1px var(--adm-line-strong)" }}>
      <div className="flex items-center justify-between gap-3">
        <span className="font-sans text-[13.5px]" style={ink2}>
          How many
        </span>
        <Stepper label="to buy" value={qty} min={1} onChange={setQty} />
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="font-sans text-[13.5px]" style={ink2}>
          What you paid
        </span>
        <span className="w-[132px]">
          <Affixed before="$">
            <input aria-label="What you paid" inputMode="decimal" placeholder={unit == null ? "0.00" : ((unit * qty) / 100).toFixed(2)} value={paid} onChange={(e) => setPaid(e.target.value)} className={BARE_INPUT} />
          </Affixed>
        </span>
      </div>
      <div className="flex justify-end gap-2">
        {onLeave ? (
          <ToolbarButton touch onClick={onLeave}>
            Leave it
          </ToolbarButton>
        ) : null}
        <ToolbarButton touch variant="primary" disabled={wrong} onClick={() => onBuy(qty, cents)}>
          I bought {qty === 1 ? "it" : "them"}
        </ToolbarButton>
      </div>
    </div>
  );
}

const Facts = ({ children }: { children: ReactNode }) => <div>{children}</div>;

function Fact({ name, sub, children, action }: { name: string; sub?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex min-h-11 items-center gap-3 py-2" style={{ borderTop: line }}>
      <span className="min-w-0 flex-1 font-sans text-[13.5px] leading-[18px]" style={ink2}>
        {name}
        {sub ? (
          <span className="block text-[12px] leading-4" style={ink3}>
            {sub}
          </span>
        ) : null}
      </span>
      {action}
      <span className="min-w-6 text-end font-sans text-[14px] font-medium tabular-nums" style={ink}>
        {children}
      </span>
    </div>
  );
}

function Quiet({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="adm-control -my-2 min-h-11 shrink-0 font-sans text-[12.5px] underline underline-offset-4" style={{ ...bare, ...ink2 }}>
      {children}
    </button>
  );
}

function Stepper({ label, value, onChange, min = 0 }: { label: string; value: number; onChange: (n: number) => void; min?: number }) {
  const side = "adm-control grid size-11 place-items-center rounded-[10px] disabled:opacity-40";
  return (
    <span className="inline-grid grid-cols-[44px_44px_44px] items-center rounded-[10px]" style={{ boxShadow: "inset 0 0 0 1px var(--adm-line-strong)" }}>
      <button type="button" aria-label={`One fewer ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)} className={side} style={{ ...bare, ...ink }}>
        <Minus size={16} />
      </button>
      <output className="text-center font-sans text-[15px] font-medium tabular-nums" style={ink}>
        {value}
      </output>
      <button type="button" aria-label={`One more ${label}`} onClick={() => onChange(value + 1)} className={side} style={{ ...bare, ...ink }}>
        <Plus size={16} />
      </button>
    </span>
  );
}
