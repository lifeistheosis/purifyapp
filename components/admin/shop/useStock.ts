"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { ShelfActions } from "./pieces";
import type { StockOrder, StockPiece } from "@/lib/shop/stockPlan";

export type StockRead = { pieces: StockPiece[]; orders: StockOrder[] };

/**
 * The shop's stock, read and saved (docs/plans/shop/stock.md; /api/admin/shop/stock), for the Stock page and the
 * Catalogue's panel. Each change is sent, then read back, so what is shown is always the database's. One change at a
 * time: `act.busy` holds the buttons, so a second tap never buys twice.
 *
 * `after` runs once a change is in, before the buttons come back. The Catalogue reads its listings again there: its
 * editor saves the count it was opened with, and an old one would undo a fresh count.
 */
export function useStock(after?: () => Promise<void>): { data: StockRead | null; error: string | null; /** What the last change did, where the page would not show it by itself. */ said: string | null; reload: () => Promise<void>; act: ShelfActions } {
  const [data, setData] = useState<StockRead | null>(null);
  // A read that failed is forgotten by the next that works; a save that failed stands until the next save.
  const [unread, setUnread] = useState<string | null>(null);
  const [unsaved, setUnsaved] = useState<string | null>(null);
  const [said, setSaid] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);
  const then = useRef(after);
  useEffect(() => {
    then.current = after;
  });

  const reload = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/shop/stock", { cache: "no-store" });
      const body = (await res.json().catch(() => ({}))) as Partial<StockRead> & { error?: string };
      if (!res.ok) {
        setUnread(body.error ?? "The stock did not load.");
        return;
      }
      setUnread(null);
      setData({ pieces: body.pieces ?? [], orders: body.orders ?? [] });
    } catch {
      setUnread("The stock did not load: the network dropped.");
    }
  }, []);

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- the first read shares its path with the read after
       each change; every write is past an await. */
    void reload();
  }, [reload]);

  const send = useCallback(
    async (body: Record<string, unknown>) => {
      if (sending.current) return;
      sending.current = true;
      setBusy(true);
      setUnsaved(null);
      setSaid(null);
      try {
        const res = await fetch("/api/admin/shop/stock", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
        const out = (await res.json().catch(() => ({}))) as { error?: string; given?: number };
        if (!res.ok) setUnsaved(out.error ?? "That did not save.");
        else if (out.given) setSaid(out.given === 1 ? "One is put aside for the buyer who waited. Post it from Orders." : `${out.given} are put aside for the buyers who waited. Post them from Orders.`);
      } catch {
        setUnsaved("That did not save: the network dropped. Try again.");
      } finally {
        // Settled, not all: a read that fails must still give the buttons back.
        await Promise.allSettled([reload(), then.current?.()]);
        sending.current = false;
        setBusy(false);
      }
    },
    [reload],
  );

  const act = useMemo<ShelfActions>(() => {
    // A piece's key is its listing, or `listing:type` (lib/shop/stockRows.ts pieceKey).
    const ids = (key: string) => {
      const [product_id, variant_id = null] = key.split(":");
      return { product_id, variant_id };
    };
    return {
      busy,
      buy: (key, qty, paidCents) => void send({ action: "order", ...ids(key), qty, paid_cents: paidCents }),
      arrived: (order_id) => void send({ action: "receive", order_id }),
      takeBack: (order_id) => void send({ action: "cancel", order_id }),
      recount: (key, count) => void send({ action: "recount", ...ids(key), count }),
      aside: (key) => void send({ action: "aside", ...ids(key) }),
      back: (key, here) => void send({ action: "back", ...ids(key), here }),
    };
  }, [busy, send]);

  return { data, error: unsaved ?? unread, said, reload, act };
}
