"use client";

import { useState } from "react";

import { BoxView, OrdersView } from "./ShopMore";
import type { SamplePiece } from "./shopSample";
import { SubTabs } from "@/components/admin/primitives";
import { CatalogueBoard, type Listing } from "@/components/admin/shop/CatalogueBoard";
import { StockBoard } from "@/components/admin/shop/StockBoard";
import type { ShelfActions } from "@/components/admin/shop/pieces";
import { matchesPiece, needsLook } from "@/lib/admin/catalogue";
import { listingWords, soldOut, stockView } from "@/lib/shop/stockPlaces";
import { statusAfter, type StockOrder } from "@/lib/shop/stockPlan";

/**
 * The Shop, redrawn (his word, 2026-12-23: "I literally want you to revamp the stock and revamp the catalog
 * specifically"), in app/admin/next-preview, docs/plans/v2.1/admin-next/README.md. The Catalogue and the Stock here are
 * the live pages' own parts (components/admin/shop/CatalogueBoard.tsx, StockBoard.tsx), on sample costs and sales.
 */

type View = "orders" | "catalogue" | "stock" | "box";
const STATES = [
  ["live", "Live"],
  ["draft", "Drafts"],
  ["paused", "Paused"],
] as const;
const none = () => undefined;

export function ShopView({ pieces: from, orders: bought, open = "orders" }: { pieces: SamplePiece[]; orders: StockOrder[]; open?: View }) {
  const [view, setView] = useState<View>(open);
  const [pieces, setPieces] = useState(from);
  const [orders, setOrders] = useState(bought);
  // The drawing's own hands: the same rules as the route (lib/shop/stockPlan.ts), saved nowhere.
  const setCount = (key: string, next: (n: number) => number) =>
    setPieces((ps) => ps.map((p) => (p.key === key ? { ...p, inStock: next(Math.max(0, p.inStock ?? 0)), status: statusAfter(p.status, next(Math.max(0, p.inStock ?? 0))) } : p)));
  const act: ShelfActions = {
    buy: (key, qty, paidCents) => setOrders((o) => [...o, { id: `new-${o.length + 1}`, key, qty, paidCents, orderedAt: new Date().toISOString(), receivedAt: null }]),
    arrived: (id) => {
      const o = orders.find((x) => x.id === id);
      if (!o) return;
      setOrders((os) => os.map((x) => (x.id === id ? { ...x, receivedAt: new Date().toISOString() } : x)));
      // The buyer who waits has theirs first, as the route gives it.
      const mine = Math.min(o.qty, pieces.find((p) => p.key === o.key)?.waiting ?? 0);
      setCount(o.key, (n) => n + o.qty - mine);
      if (mine) setPieces((ps) => ps.map((p) => (p.key === o.key ? { ...p, waiting: p.waiting - mine, aside: (p.aside ?? 0) + mine } : p)));
    },
    takeBack: (id) => setOrders((os) => os.filter((x) => x.id !== id)),
    recount: (key, count) => setCount(key, () => count),
    aside: (key) => {
      setCount(key, (n) => Math.max(0, n - 1));
      setPieces((ps) => ps.map((p) => (p.key === key ? { ...p, waiting: Math.max(0, p.waiting - 1), aside: (p.aside ?? 0) + 1 } : p)));
    },
    back: (key, here) => {
      if (here) setCount(key, (n) => n + (pieces.find((p) => p.key === key)?.back ?? 0));
      setPieces((ps) => ps.map((p) => (p.key === key ? { ...p, back: 0 } : p)));
    },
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
        {view === "catalogue" ? <Catalogue pieces={pieces} orders={orders} act={act} /> : view === "stock" ? <StockBoard pieces={pieces} orders={orders} act={act} onEdit={none} /> : view === "orders" ? <OrdersView pieces={pieces} /> : <BoxView />}
      </div>
    </div>
  );
}

function Catalogue({ pieces, orders, act }: { pieces: SamplePiece[]; orders: StockOrder[]; act: ShelfActions }) {
  const [state, setState] = useState<SamplePiece["state"]>("live");
  const [query, setQuery] = useState("");
  const stock = stockView(pieces, orders);
  const listings: Listing[] = pieces
    .filter((p) => p.state === state && matchesPiece({ title: p.title, slug: p.key }, [], query))
    .map((p) => {
      const lines = stock.lines.filter((l) => l.key === p.key);
      const under = listingWords(lines);
      return {
        id: p.key,
        title: p.title,
        photo: p.photo,
        priceCents: p.priceCents,
        costCents: p.unitCostCents,
        under,
        look: needsLook({ state: p.state, soldOut: soldOut(lines), costKnown: p.unitCostCents != null, warning: null, faults: [] }),
        lines,
        coming: stock.coming.filter((o) => o.key === p.key),
      };
    });
  return (
    <CatalogueBoard
      listings={listings}
      views={STATES.map(([id, name]) => [id, `${name} ${pieces.filter((p) => p.state === id).length}`] as const)}
      view={state}
      onView={setState}
      query={query}
      onQuery={setQuery}
      act={act}
      onEdit={none}
      onLink={none}
      onHand={none}
      empty={query ? "No piece by that name." : "Nothing here."}
      also={[
        { name: "Deals and shipping", line: "What a buyer saves, and what posting costs", onOpen: none },
        { name: "Sourcing", line: "The supplier's price of each piece, checked", onOpen: none },
        { name: "Icon requests", line: "Icons buyers asked for", onOpen: none },
        { name: "Reviews", line: "What buyers said", onOpen: none },
        { name: "Ambassadors", line: "Readers who share the shop, and what they earned", onOpen: none },
      ]}
    />
  );
}
