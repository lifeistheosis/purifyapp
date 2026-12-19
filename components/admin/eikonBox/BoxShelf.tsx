"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

import { Cart } from "@/components/ui/icons/Cart";
import { Grip } from "@/components/ui/icons/Grip";
import { Minus } from "@/components/ui/icons/Minus";
import { Plus } from "@/components/ui/icons/Plus";
import { Head, SubHead } from "../money/Head";
import { ToolbarButton } from "../primitives";
import { Affixed, BARE_INPUT, Field, LINE, NO_SPIN, QuietButton } from "../shop/editorParts";
import { centsOf, dollars, type Purchase } from "@/lib/eikonBox/costs";
import { addToKit, boxesCovered, itemCovers, setKitLasts, setKitQty, setOnHand, type KitLine, type StockItem, type StockKind } from "@/lib/eikonBox/stock";

/**
 * The EIKON Box's shelf and packing kit (docs/plans/shop/eikon-box-packing.md; his word, 2026-12-18: "I want everything
 * to just be like drag and drop, as if it's like a little game"; one kit for every box).
 *
 * The shelf: every thing on hand as a card, its count stepped with − and +, how many boxes it covers, and what one
 * costs. The kit: the packaging every box takes. A packaging card goes into the kit by its handle, dragged with a
 * finger or a mouse, or by a tap on the card and a tap on the kit (the way a thumb and a screen reader find easiest).
 *
 * A purchase (part 5; his word, 2026-12-18: "Track each purchase (what, how many, what he paid) so each thing's unit
 * cost is known"): Add a purchase on a card opens it under that shelf, how many came and what was paid for all of
 * them; it adds to the count and sets what one costs. The thing's earlier purchases are listed there, each one
 * removable, so a mistyped price is taken back and not carried in every box after it.
 */

const STEP = "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--adm-radius-sm)] border border-paper/12";

/** One purchase being typed: the thing, how many, and what was paid in all, as typed. */
type Buying = { id: string; qty: string; paid: string };

export function BoxShelf({
  items,
  kit,
  onChange,
  fieldClass: field,
  buys = [],
  onAdd,
  onBuy,
  onRemoveBuy,
}: {
  items: StockItem[];
  kit: KitLine[];
  onChange: (next: { items: StockItem[]; kit: KitLine[] }) => void;
  fieldClass: string;
  /** Every purchase, newest first (lib/eikonBox/costs.ts); a card's cost is all paid for it over all that came. */
  buys?: Purchase[];
  /** A new thing, with what was paid for it when it is added as it is bought. Without it, onChange adds it. */
  onAdd?: (item: { name: string; kind: StockKind; on_hand: number; paid_cents: number | null }) => void;
  /** A purchase of a thing on the shelf; without it the cards have no Add a purchase (before the costs SQL runs). */
  onBuy?: (itemId: string, qty: number, paidCents: number) => void;
  onRemoveBuy?: (purchaseId: string) => void;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ id: string; x: number; y: number; over: boolean; far: boolean } | null>(null);
  const [adding, setAdding] = useState<{ name: string; kind: StockKind; count: string; paid: string } | null>(null);
  const [buying, setBuying] = useState<Buying | null>(null);
  const tray = useRef<HTMLDivElement>(null);
  const buyPanel = useRef<HTMLDivElement>(null);
  // A drag that moved is not also a tap: the click after it is let go.
  const moved = useRef<{ x: number; y: number; far: boolean } | null>(null);

  // What opens below the finger comes into view with it (the pre-build gate: nothing opens off the screen).
  const buyingId = buying?.id ?? null;
  useEffect(() => {
    if (buyingId) buyPanel.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [buyingId]);

  const covered = boxesCovered(items, kit);
  const byId = (id: string) => items.find((i) => i.id === id);
  const overTray = (x: number, y: number) => {
    const r = tray.current?.getBoundingClientRect();
    return !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };
  const putInKit = (id: string) => {
    const item = byId(id);
    if (item) onChange({ items, kit: addToKit(kit, item) });
    setPicked(null);
  };

  function startDrag(e: ReactPointerEvent, id: string) {
    e.currentTarget.setPointerCapture(e.pointerId);
    moved.current = { x: e.clientX, y: e.clientY, far: false };
    setDrag({ id, x: e.clientX, y: e.clientY, over: false, far: false });
  }
  function moveDrag(e: ReactPointerEvent) {
    if (!drag) return;
    if (moved.current && Math.hypot(e.clientX - moved.current.x, e.clientY - moved.current.y) > 6) moved.current.far = true;
    setDrag({ ...drag, x: e.clientX, y: e.clientY, over: overTray(e.clientX, e.clientY), far: !!moved.current?.far });
  }
  function endDrag(e: ReactPointerEvent) {
    if (drag && overTray(e.clientX, e.clientY)) putInKit(drag.id);
    setDrag(null);
  }

  const addCount = adding ? Math.max(0, Math.round(Number(adding.count) || 0)) : 0;
  const addPaid = adding && adding.paid.trim() ? centsOf(adding.paid) : null;
  const addReady = !!adding?.name.trim() && !(adding.paid.trim() && (addPaid == null || addCount === 0));

  function addItem() {
    if (!adding || !addReady) return;
    const name = adding.name.trim();
    if (onAdd) onAdd({ name, kind: adding.kind, on_hand: addCount, paid_cents: addPaid });
    else onChange({ items: [...items, { id: `new-${Date.now()}`, name, kind: adding.kind, photo_url: null, on_hand: addCount }], kit });
    setAdding(null);
  }

  const buyQty = buying ? Math.round(Number(buying.qty)) : 0;
  const buyPaid = buying ? centsOf(buying.paid) : null;
  const buyReady = !!buying && Number.isFinite(buyQty) && buyQty >= 1 && buyPaid != null;

  function saveBuy() {
    if (!buying || !buyReady || buyPaid == null || !onBuy) return;
    onBuy(buying.id, buyQty, buyPaid);
    setBuying(null);
  }

  /** A thing's purchase, opened under its shelf: how many, what was paid in all, and its earlier ones. */
  const buyingPanel = (item: StockItem) => {
    if (!buying) return null;
    const earlier = buys.filter((b) => b.item_id === item.id && b.paid_cents != null);
    const each = buyReady && buyPaid != null ? buyPaid / buyQty : null;
    return (
      <div
        ref={buyPanel}
        data-buy-panel=""
        className="scroll-mb-4 space-y-4 rounded-[var(--adm-radius-sm)] border border-paper/12 p-3"
        style={{ background: "var(--adm-panel-2)" }}
      >
        <Head
          title={`A purchase of ${item.name}`}
          desc={item.unit_cost_cents != null ? `${dollars(item.unit_cost_cents)} each so far · adds to the shelf` : "Adds to the shelf · sets what one costs"}
        />
        <div className="grid grid-cols-2 gap-4">
          <Field label="How many">
            <input
              type="number"
              min={1}
              inputMode="numeric"
              value={buying.qty}
              placeholder="50"
              onChange={(e) => setBuying({ ...buying, qty: e.target.value })}
              className={`${LINE} ${NO_SPIN} tabular-nums`}
            />
          </Field>
          <Field label="Paid in all">
            <Affixed before="$">
              <input inputMode="decimal" value={buying.paid} placeholder="45.00" onChange={(e) => setBuying({ ...buying, paid: e.target.value })} className={BARE_INPUT} />
            </Affixed>
          </Field>
        </div>
        <p className="font-sans text-caption tabular-nums" style={{ color: "var(--adm-ink-3)" }} aria-live="polite">
          {each != null ? `${dollars(each)} each` : "What one costs shows here"}
        </p>
        <div className="flex flex-wrap gap-2">
          <ToolbarButton touch variant="primary" disabled={!buyReady} onClick={saveBuy}>
            Add to the shelf
          </ToolbarButton>
          <ToolbarButton touch onClick={() => setBuying(null)}>
            Cancel
          </ToolbarButton>
        </div>
        {earlier.length ? (
          <div className="space-y-1">
            <SubHead>Earlier purchases</SubHead>
            <ul>
              {earlier.map((b) => (
                <li key={b.id} className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 font-sans text-detail tabular-nums text-paper">
                    {b.delta} · {dollars(b.paid_cents ?? 0)} · <span style={{ color: "var(--adm-ink-3)" }}>{dayOf(b.at)}</span>
                  </span>
                  {onRemoveBuy ? (
                    <QuietButton danger onClick={() => onRemoveBuy(b.id)} aria-label={`Remove the purchase of ${b.delta} ${item.name} on ${dayOf(b.at)}`}>
                      Remove
                    </QuietButton>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    );
  };

  const section = (kind: StockKind, title: string) => {
    const list = items.filter((i) => i.kind === kind);
    if (list.length === 0) return null;
    const open = buying ? list.find((i) => i.id === buying.id) : undefined;
    return (
      <div className="space-y-2" data-shelf-kind={kind}>
        <h3 className="font-sans text-[12px]" style={{ color: "var(--adm-ink-3)" }}>
          {title}
        </h3>
        <ul className="grid grid-cols-2 gap-2 md:grid-cols-4">
          {list.map((item) => {
            const cover = itemCovers(item, kit);
            const isPicked = picked === item.id;
            return (
              <li
                key={item.id}
                className={`relative space-y-2 rounded-[var(--adm-radius-sm)] border p-2.5 transition-colors ${isPicked || buying?.id === item.id ? "border-paper" : "border-paper/12"}`}
                style={{ background: "var(--adm-panel-2)" }}
              >
                {kind === "packaging" ? (
                  <button
                    type="button"
                    aria-label={`Move ${item.name} into the packing kit`}
                    onPointerDown={(e) => startDrag(e, item.id)}
                    onPointerMove={moveDrag}
                    onPointerUp={endDrag}
                    onPointerCancel={() => setDrag(null)}
                    onClick={() => {
                      if (moved.current?.far) {
                        moved.current = null;
                        return;
                      }
                      setPicked(isPicked ? null : item.id);
                    }}
                    aria-pressed={isPicked}
                    className="absolute end-1 top-1 inline-flex h-11 w-11 touch-none items-center justify-center rounded-[var(--adm-radius-sm)]"
                    style={{ color: "var(--adm-ink-3)" }}
                  >
                    <Grip className="h-5 w-5" aria-hidden />
                  </button>
                ) : null}
                {item.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element -- a stock photo in the admin, as the shop's photos show
                  <img src={item.photo_url} alt="" className="h-16 w-16 rounded-[var(--adm-radius-sm)] bg-night object-contain" />
                ) : null}
                <p className={`font-sans text-detail font-medium text-paper ${kind === "packaging" ? "pe-10" : ""}`}>{item.name}</p>
                <div className="flex items-center gap-1">
                  <button type="button" aria-label={`One fewer ${item.name}`} className={STEP} onClick={() => onChange({ items: setOnHand(items, item.id, item.on_hand - 1), kit })}>
                    <Minus className="h-4 w-4" aria-hidden />
                  </button>
                  <input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    aria-label={`${item.name} on hand`}
                    value={item.on_hand}
                    onChange={(e) => onChange({ items: setOnHand(items, item.id, Number(e.target.value) || 0), kit })}
                    className={`${field} min-h-11 min-w-11 flex-1 px-1 text-center tabular-nums`}
                  />
                  <button type="button" aria-label={`One more ${item.name}`} className={STEP} onClick={() => onChange({ items: setOnHand(items, item.id, item.on_hand + 1), kit })}>
                    <Plus className="h-4 w-4" aria-hidden />
                  </button>
                </div>
                <div className="space-y-0.5 font-sans text-caption tabular-nums">
                  {kind === "packaging" ? (
                    <p style={{ color: cover === 0 ? "var(--adm-warn)" : "var(--adm-ink-3)" }}>
                      {cover != null ? `Enough for ${cover} ${cover === 1 ? "box" : "boxes"}` : "Not in the kit"}
                    </p>
                  ) : null}
                  <p data-unit-cost="" style={{ color: item.unit_cost_cents != null ? "var(--adm-ink-2)" : "var(--adm-ink-3)" }}>
                    {item.unit_cost_cents != null ? `${dollars(item.unit_cost_cents)} each` : "No price yet"}
                  </p>
                </div>
                {item.linked ? (
                  // A shop piece: its count is the shop's, and it is bought in the Catalogue's Stock (docs/plans/shop/stock.md).
                  <p data-shop-piece="" className="font-sans text-caption" style={{ color: "var(--adm-ink-3)" }}>
                    From the shop&apos;s stock
                  </p>
                ) : onBuy ? (
                  <div className="-mx-1">
                    <QuietButton
                      pressed={buying?.id === item.id}
                      onClick={() => setBuying(buying?.id === item.id ? null : { id: item.id, qty: "", paid: "" })}
                      aria-label={`Add a purchase of ${item.name}`}
                    >
                      <Cart size={16} aria-hidden />
                      Add a purchase
                    </QuietButton>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
        {open ? buyingPanel(open) : null}
      </div>
    );
  };

  return (
    <div data-box-shelf="" className="space-y-6">
      <section className="space-y-3">
        <Head
          title="Stock"
          desc={`${items.length} ${items.length === 1 ? "thing" : "things"} on the shelf${covered != null ? ` · packs ${covered} ${covered === 1 ? "box" : "boxes"}` : ""}`}
          action={
            <ToolbarButton touch onClick={() => setAdding(adding ? null : { name: "", kind: "goods", count: "", paid: "" })}>
              <Plus className="h-4 w-4" aria-hidden />
              Add stock
            </ToolbarButton>
          }
        />
        {adding ? (
          <div data-add-stock="" className="space-y-4 rounded-[var(--adm-radius-sm)] border border-paper/12 p-3" style={{ background: "var(--adm-panel-2)" }}>
            <Field label="What it is">
              <input value={adding.name} placeholder="Outer box, St. Nicholas icon" onChange={(e) => setAdding({ ...adding, name: e.target.value })} className={LINE} />
            </Field>
            <div className="flex flex-wrap items-center gap-2">
              <ToolbarButton touch variant={adding.kind === "goods" ? "chosen" : "default"} onClick={() => setAdding({ ...adding, kind: "goods" })}>
                Goods
              </ToolbarButton>
              <ToolbarButton touch variant={adding.kind === "packaging" ? "chosen" : "default"} onClick={() => setAdding({ ...adding, kind: "packaging" })}>
                Packaging
              </ToolbarButton>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="How many">
                <input type="number" min={0} inputMode="numeric" placeholder="0" value={adding.count} onChange={(e) => setAdding({ ...adding, count: e.target.value })} className={`${LINE} ${NO_SPIN} tabular-nums`} />
              </Field>
              {onAdd ? (
                <Field label="Paid in all" hint={addPaid != null && addCount > 0 ? `${dollars(addPaid / addCount)} each` : "If you bought them now"}>
                  <Affixed before="$">
                    <input inputMode="decimal" placeholder="0.00" value={adding.paid} onChange={(e) => setAdding({ ...adding, paid: e.target.value })} className={BARE_INPUT} />
                  </Affixed>
                </Field>
              ) : null}
            </div>
            <ToolbarButton touch variant="primary" disabled={!addReady} onClick={addItem}>
              Add
            </ToolbarButton>
          </div>
        ) : null}
        {section("goods", "Goods")}
        {section("packaging", "Packaging")}
      </section>

      <section className="space-y-3">
        <Head title="Packing kit" desc={covered != null ? `What every box takes · enough for ${covered} ${covered === 1 ? "box" : "boxes"}` : "What every box takes"} />
        <div
          ref={tray}
          data-kit=""
          className={`min-h-[88px] space-y-2 rounded-[var(--adm-radius-sm)] border p-3 transition-colors ${drag?.over || picked ? "border-paper" : "border-paper/12"}`}
          style={{ background: "var(--adm-panel-2)" }}
        >
          {picked ? (
            <ToolbarButton touch variant="primary" onClick={() => putInKit(picked)}>
              <Plus className="h-4 w-4" aria-hidden />
              Put {byId(picked)?.name} in the kit
            </ToolbarButton>
          ) : null}
          {kit.length === 0 ? (
            picked ? null : (
              <p className="font-sans text-detail" style={{ color: "var(--adm-ink-3)" }}>
                Drag packaging here by its handle, or tap its handle and then Put
              </p>
            )
          ) : (
            <ul className="space-y-2">
              {kit.map((l) => {
                const item = byId(l.item_id);
                if (!item) return null;
                return (
                  <li key={l.item_id} className="space-y-2 border-b border-paper/8 pb-2 last:border-0 last:pb-0" data-mock-allow="stripe" data-mock-why="the line between two kit lines, a divider of a list">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="min-w-0 flex-1 truncate font-sans text-detail text-paper">{item.name}</span>
                      <ToolbarButton touch variant={l.lasts === 1 ? "chosen" : "default"} onClick={() => onChange({ items, kit: setKitLasts(kit, l.item_id, 1) })}>
                        Per box
                      </ToolbarButton>
                      <ToolbarButton touch variant={l.lasts > 1 ? "chosen" : "default"} onClick={() => onChange({ items, kit: setKitLasts(kit, l.item_id, Math.max(2, l.lasts)) })}>
                        Shared
                      </ToolbarButton>
                    </div>
                    <div className="flex items-center gap-2">
                      {l.lasts === 1 ? (
                        <>
                          <button type="button" aria-label={`One fewer ${item.name} a box`} className={STEP} onClick={() => onChange({ items, kit: setKitQty(kit, l.item_id, l.qty - 1) })}>
                            <Minus className="h-4 w-4" aria-hidden />
                          </button>
                          <span className="w-6 text-center font-sans text-detail tabular-nums text-paper">{l.qty}</span>
                          <button type="button" aria-label={`One more ${item.name} a box`} className={STEP} onClick={() => onChange({ items, kit: setKitQty(kit, l.item_id, l.qty + 1) })}>
                            <Plus className="h-4 w-4" aria-hidden />
                          </button>
                          <span className="font-sans text-caption" style={{ color: "var(--adm-ink-3)" }}>
                            a box
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="font-sans text-caption" style={{ color: "var(--adm-ink-3)" }}>
                            One lasts
                          </span>
                          <button type="button" aria-label={`${item.name} lasts one box fewer`} className={STEP} onClick={() => onChange({ items, kit: setKitLasts(kit, l.item_id, Math.max(2, l.lasts - 1)) })}>
                            <Minus className="h-4 w-4" aria-hidden />
                          </button>
                          <span className="w-8 text-center font-sans text-detail tabular-nums text-paper">{l.lasts}</span>
                          <button type="button" aria-label={`${item.name} lasts one box more`} className={STEP} onClick={() => onChange({ items, kit: setKitLasts(kit, l.item_id, l.lasts + 1) })}>
                            <Plus className="h-4 w-4" aria-hidden />
                          </button>
                          <span className="font-sans text-caption" style={{ color: "var(--adm-ink-3)" }}>
                            boxes
                          </span>
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {drag?.far ? (
        <div
          aria-hidden
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 rounded-[var(--adm-radius-sm)] border border-paper px-3 py-2 font-sans text-detail text-paper"
          style={{ left: drag.x, top: drag.y, background: "var(--adm-sheet)" }}
        >
          {byId(drag.id)?.name}
        </div>
      ) : null}
    </div>
  );
}

/** A purchase's day, as he would say it: "Dec 18". */
function dayOf(at: string): string {
  const d = new Date(at);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
