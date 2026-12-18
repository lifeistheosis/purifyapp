"use client";

import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

import { Grip } from "@/components/ui/icons/Grip";
import { Minus } from "@/components/ui/icons/Minus";
import { Plus } from "@/components/ui/icons/Plus";
import { Head } from "../money/Head";
import { ToolbarButton } from "../primitives";
import { addToKit, boxesCovered, itemCovers, setKitLasts, setKitQty, setOnHand, type KitLine, type StockItem, type StockKind } from "@/lib/eikonBox/stock";

/**
 * The EIKON Box's shelf and packing kit (docs/plans/shop/eikon-box-packing.md; his word, 2026-12-18: "I want everything
 * to just be like drag and drop, as if it's like a little game"; one kit for every box).
 *
 * The shelf: every thing on hand as a card, its count stepped with − and +, and how many boxes it covers. The kit:
 * the packaging every box takes. A packaging card goes into the kit by its handle, dragged with a finger or a mouse,
 * or by a tap on the card and a tap on the kit (the way a thumb and a screen reader find easiest).
 */

const STEP = "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--adm-radius-sm)] border border-paper/12";

export function BoxShelf({
  items,
  kit,
  onChange,
  fieldClass: field,
}: {
  items: StockItem[];
  kit: KitLine[];
  onChange: (next: { items: StockItem[]; kit: KitLine[] }) => void;
  fieldClass: string;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ id: string; x: number; y: number; over: boolean; far: boolean } | null>(null);
  const [adding, setAdding] = useState<{ name: string; kind: StockKind; count: string } | null>(null);
  const tray = useRef<HTMLDivElement>(null);
  // A drag that moved is not also a tap: the click after it is let go.
  const moved = useRef<{ x: number; y: number; far: boolean } | null>(null);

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

  function addItem() {
    if (!adding || !adding.name.trim()) return;
    const id = `new-${Date.now()}`;
    onChange({
      items: [...items, { id, name: adding.name.trim(), kind: adding.kind, photo_url: null, on_hand: Math.max(0, Math.round(Number(adding.count) || 0)) }],
      kit,
    });
    setAdding(null);
  }

  const section = (kind: StockKind, title: string) => {
    const list = items.filter((i) => i.kind === kind);
    if (list.length === 0) return null;
    return (
      <div className="space-y-2">
        <h3 className="font-sans text-[12px]" style={{ color: "var(--adm-ink-3)" }}>
          {title}
        </h3>
        <ul className="grid grid-cols-2 gap-2 md:grid-cols-4">
          {list.map((item) => {
            const cover = itemCovers(item, kit);
            const isPicked = picked === item.id;
            const inKit = kit.some((l) => l.item_id === item.id);
            return (
              <li
                key={item.id}
                className={`relative space-y-2 rounded-[var(--adm-radius-sm)] border p-2.5 transition-colors ${isPicked ? "border-paper" : "border-paper/12"}`}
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
                <p className="font-sans text-caption" style={{ color: cover === 0 ? "var(--adm-warn)" : "var(--adm-ink-3)" }}>
                  {cover != null ? `Enough for ${cover} ${cover === 1 ? "box" : "boxes"}` : inKit ? "" : kind === "packaging" ? "Not in the kit" : "On hand"}
                </p>
              </li>
            );
          })}
        </ul>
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
            <ToolbarButton touch onClick={() => setAdding(adding ? null : { name: "", kind: "goods", count: "" })}>
              <Plus className="h-4 w-4" aria-hidden />
              Add stock
            </ToolbarButton>
          }
        />
        {adding ? (
          <div className="space-y-2 rounded-[var(--adm-radius-sm)] border border-paper/12 p-3">
            <input value={adding.name} placeholder="Name: Outer box, St. Nicholas icon" aria-label="What it is" onChange={(e) => setAdding({ ...adding, name: e.target.value })} className={field} />
            <div className="flex flex-wrap items-center gap-2">
              <ToolbarButton touch variant={adding.kind === "goods" ? "chosen" : "default"} onClick={() => setAdding({ ...adding, kind: "goods" })}>
                Goods
              </ToolbarButton>
              <ToolbarButton touch variant={adding.kind === "packaging" ? "chosen" : "default"} onClick={() => setAdding({ ...adding, kind: "packaging" })}>
                Packaging
              </ToolbarButton>
              <input type="number" min={0} inputMode="numeric" placeholder="How many" aria-label="How many" value={adding.count} onChange={(e) => setAdding({ ...adding, count: e.target.value })} className={`${field} w-28`} />
              <ToolbarButton touch variant="primary" disabled={!adding.name.trim()} onClick={addItem}>
                Add
              </ToolbarButton>
            </div>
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
          style={{ left: drag.x, top: drag.y, background: "var(--adm-panel-2)" }}
        >
          {byId(drag.id)?.name}
        </div>
      ) : null}
    </div>
  );
}
