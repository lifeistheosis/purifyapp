"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { PackingView, type PackingState } from "./PackingView";
import type { BoxLine, BoxMember } from "@/lib/eikonBox/contents";
import type { Purchase } from "@/lib/eikonBox/costs";
import type { KitLine, StockItem, StockKind } from "@/lib/eikonBox/stock";

/**
 * The EIKON Box's packing, saved (docs/plans/shop/eikon-box-packing.md): the shelf and the kit, one month's box and
 * each member's, and what they cost (part 5), on /api/admin/eikon-box/packing. Each change shows at once and is saved
 * in the order it was made (one at a time, so a quick run of taps lands as the last one); Pack, Undo and a purchase
 * are done by the server, from the shelf as it is, and the page reads it all again after them. A save that fails says
 * so and reads the page again.
 */

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function PackingPanel({ dropId, monthName }: { dropId: string; monthName: string }) {
  const [state, setState] = useState<PackingState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/eikon-box/packing?dropId=${encodeURIComponent(dropId)}`, { cache: "no-store" });
    const data = (await res.json().catch(() => ({}))) as Partial<PackingState> & { error?: string };
    if (!res.ok) {
      setError(data.error ?? "The packing did not load.");
      return;
    }
    setError(null);
    setState({
      items: data.items ?? [],
      kit: data.kit ?? [],
      month: data.month ?? [],
      members: data.members ?? [],
      buys: data.buys ?? [],
      boxPriceCents: data.boxPriceCents ?? 2000,
      postageCents: data.postageCents ?? null,
      costsReady: data.costsReady === true,
    });
  }, [dropId]);

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- the mount read shares its path with every save's
       reload; its writes are past an await, as EikonBoxTab's own reads. */
    void load();
  }, [load]);

  /** One change, saved after the ones before it; the answer's error, or null. */
  const send = useCallback(
    (body: Record<string, unknown>): Promise<string | null> => {
      const run = queue.current.then(async () => {
        const res = await fetch("/api/admin/eikon-box/packing", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        return res.ok ? null : (data.error ?? "That did not save.");
      });
      queue.current = run.catch(() => null);
      return run;
    },
    [],
  );
  const save = useCallback(
    async (body: Record<string, unknown>, reload = false) => {
      const failed = await send(body);
      if (failed) setError(failed);
      if (failed || reload) await load();
    },
    [send, load],
  );

  if (error && !state) {
    return (
      <p role="status" className="font-sans text-detail" style={{ color: "var(--adm-warn)" }}>
        {error}
      </p>
    );
  }
  if (!state) return <p className="font-sans text-detail" style={{ color: "var(--adm-ink-3)" }}>Reading the shelf…</p>;

  function onShelfChange(next: { items: StockItem[]; kit: KitLine[] }) {
    if (!state) return;
    const before = state;
    setState({ ...before, items: next.items, kit: next.kit });
    for (const item of next.items) {
      const was = before.items.find((i) => i.id === item.id);
      if (!was) void save({ action: "add_item", name: item.name, kind: item.kind, on_hand: item.on_hand }, true);
      else if (was.on_hand !== item.on_hand) void save({ action: "set_on_hand", item_id: item.id, on_hand: item.on_hand });
    }
    for (const line of next.kit) {
      const was = before.kit.find((l) => l.item_id === line.item_id);
      if (!was || !same(was, line)) void save({ action: "kit_set", item_id: line.item_id, qty: line.qty, lasts: line.lasts });
    }
    for (const was of before.kit) {
      if (!next.kit.some((l) => l.item_id === was.item_id)) void save({ action: "kit_set", item_id: was.item_id, qty: 0, lasts: 1 });
    }
  }

  function onAdd(item: { name: string; kind: StockKind; on_hand: number; paid_cents: number | null }) {
    void save({ action: "add_item", ...item }, true);
  }

  function onBuy(itemId: string, qty: number, paidCents: number) {
    if (!state) return;
    // Shown at once: the count up and the purchase in the log; the server's own read replaces both.
    const shown: Purchase = { id: `new-${Date.now()}`, item_id: itemId, delta: qty, paid_cents: paidCents, at: new Date().toISOString() };
    setState({ ...state, items: state.items.map((i) => (i.id === itemId ? { ...i, on_hand: i.on_hand + qty } : i)), buys: [shown, ...state.buys] });
    void save({ action: "buy", item_id: itemId, qty, paid_cents: paidCents }, true);
  }

  function onRemoveBuy(purchaseId: string) {
    if (!state) return;
    const gone = state.buys.find((b) => b.id === purchaseId);
    if (!gone || purchaseId.startsWith("new-")) return;
    setState({
      ...state,
      items: state.items.map((i) => (i.id === gone.item_id ? { ...i, on_hand: Math.max(0, i.on_hand - gone.delta) } : i)),
      buys: state.buys.filter((b) => b.id !== purchaseId),
    });
    void save({ action: "remove_buy", move_id: purchaseId }, true);
  }

  function onSettings(boxPriceCents: number, postageCents: number | null) {
    if (!state) return;
    setState({ ...state, boxPriceCents, postageCents });
    void save({ action: "settings", box_price_cents: boxPriceCents, postage_cents: postageCents });
  }

  function onBoxChange(next: { month: BoxLine[]; members: BoxMember[] }) {
    if (!state) return;
    const before = state;
    setState({ ...before, month: next.month, members: next.members });
    if (!same(before.month, next.month)) void save({ action: "box_set", drop_id: dropId, claim_id: null, lines: next.month });
    for (const m of next.members) {
      const was = before.members.find((x) => x.id === m.id);
      if (!was || same(was.own, m.own)) continue;
      void save(m.own ? { action: "box_set", drop_id: dropId, claim_id: m.id, lines: m.own } : { action: "own_reset", drop_id: dropId, claim_id: m.id });
    }
  }

  async function onPack(m: BoxMember) {
    const refused = await send({ action: "pack", drop_id: dropId, claim_id: m.id });
    await load();
    return refused;
  }
  async function onUnpack(m: BoxMember) {
    const refused = await send({ action: "unpack", claim_id: m.id });
    await load();
    return refused;
  }

  return (
    <PackingView
      monthName={monthName}
      state={state}
      error={error}
      on={{ onShelfChange, onAdd, onBuy, onRemoveBuy, onBoxChange, onShelf: () => undefined, onPack, onUnpack, onSettings }}
    />
  );
}
