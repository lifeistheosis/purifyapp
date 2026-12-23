"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { ShopView } from "./ShopView";
import { SAMPLE_ORDERS, SAMPLE_PIECES, type SamplePiece } from "./shopSample";
import { ActivityList } from "@/components/admin/ActivityFeed";
import { ADMIN_TAB_ICONS } from "@/components/admin/nav-icons";
import { PipelineView } from "@/components/admin/pipeline/PipelineView";
import { ArrowUpRight } from "@/components/ui/icons/ArrowUpRight";
import { Bell } from "@/components/ui/icons/Bell";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { Flower } from "@/components/ui/icons/Flower";
import { Graph } from "@/components/ui/icons/Graph";
import { Pen } from "@/components/ui/icons/Pen";
import { Share } from "@/components/ui/icons/Share";
import { Sun } from "@/components/ui/icons/Sun";
import type { SinceEvent } from "@/lib/admin/since";
import type { Board } from "@/lib/work/board";

/**
 * The admin as it would be organised, with each section put in as it is redrawn (his words, 2026-12-23: "There's the
 * operations and then there's the owner. I think we could revamp the names", then "can you start revamping the other
 * sections also on the admin panel?"), for app/admin/next-preview. Three places named for what he does in each, in
 * place of Operations and Owner, and the twelve sections of docs/plans/v2.1/admin-sections.md under them.
 *
 * Drawn so far: the Pipeline (the real board), the Shop's Catalogue and Stock, and the bell.
 */
type PageId = "home" | "messages" | "readers" | "community" | "shop" | "money" | "pipeline" | "releases" | "services" | "traffic" | "email" | "strategy";
type Page = { id: PageId; name: string; line: string; icon: ReactNode };
type Place = { id: "run" | "build" | "grow"; name: string; line: string; Icon: typeof Sun; pages: Page[] };

const icon = (tab: string) => ADMIN_TAB_ICONS[tab];

const PLACES: Place[] = [
  {
    id: "run",
    name: "Run",
    line: "Purify, day to day.",
    Icon: Sun,
    pages: [
      { id: "home", name: "Home", line: "What changed, and the calendar.", icon: icon("today") },
      { id: "messages", name: "Messages", line: "Who waits for an answer.", icon: icon("messages") },
      { id: "readers", name: "Readers", line: "Every account, and the priest check.", icon: icon("users") },
      { id: "community", name: "Community", line: "Posts, prayers and reports.", icon: icon("community") },
      { id: "shop", name: "Shop", line: "What we sell, and what we hold.", icon: icon("shop") },
      { id: "money", name: "Money", line: "What came in, and what went out.", icon: icon("overview") },
    ],
  },
  {
    id: "build",
    name: "Build",
    line: "What we make next.",
    Icon: Pen,
    pages: [
      { id: "pipeline", name: "Pipeline", line: "Every job, from request to live.", icon: <Graph size={20} /> },
      { id: "releases", name: "Releases", line: "Telling readers about an update.", icon: icon("drop") },
      { id: "services", name: "Services", line: "What runs Purify, and the record.", icon: icon("health") },
    ],
  },
  {
    id: "grow",
    name: "Grow",
    line: "Who comes, and who stays.",
    Icon: Flower,
    pages: [
      { id: "traffic", name: "Traffic", line: "Visits, the heat map and praying readers.", icon: icon("traffic") },
      { id: "email", name: "Email", line: "Every email, and who it reached.", icon: icon("email") },
      { id: "strategy", name: "Strategy", line: "Goals, and where Purify is.", icon: icon("owner-investors") },
    ],
  },
];

const ink = { color: "var(--adm-ink)" };
const ink3 = { color: "var(--adm-ink-3)" };
const bare = { "--_bg": "transparent", "--_bg-hover": "transparent" } as React.CSSProperties;

export function NextAdmin({ board, theme = "dark", pieces = SAMPLE_PIECES, start = "shop" }: { board: Board; theme?: "dark" | "light"; pieces?: SamplePiece[]; start?: PageId }) {
  const [pageId, setPageId] = useState<PageId>(start);
  const place = PLACES.find((p) => p.pages.some((g) => g.id === pageId))!;
  const page = place.pages.find((g) => g.id === pageId)!;

  useEffect(() => {
    document.documentElement.setAttribute("data-adm-theme", theme);
  }, [theme]);

  return (
    <div className="adm adm-page min-h-[100dvh]" style={{ background: "var(--adm-bg)", color: "var(--adm-ink)" }} data-next-admin>
      <div className="mx-auto grid w-full max-w-[1240px] lg:grid-cols-[248px_minmax(0,1fr)]">
        <aside className="px-4 pt-4 lg:min-h-[100dvh] lg:border-e lg:px-3" style={{ borderColor: "var(--adm-line)" }}>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 lg:block">
            <PlaceMenu place={place} onPick={(p) => setPageId(p.pages[0].id)} />
            <div className="lg:hidden">
              <BellBox />
            </div>
          </div>
          <ul className="mt-3 hidden gap-0.5 lg:grid">
            {place.pages.map((g) => {
              const on = g.id === pageId;
              return (
                <li key={g.id}>
                  <button
                    type="button"
                    aria-current={on ? "page" : undefined}
                    onClick={() => setPageId(g.id)}
                    className="adm-control grid min-h-11 w-full grid-cols-[20px_minmax(0,1fr)] items-center gap-3 rounded-[10px] px-3 text-start font-sans text-[14px]"
                    style={{ "--_bg": on ? "var(--adm-panel-2)" : "transparent", "--_bg-hover": "var(--adm-panel-2)", color: on ? "var(--adm-ink)" : "var(--adm-ink-2)", fontWeight: on ? 600 : 400 } as React.CSSProperties}
                  >
                    {g.icon}
                    {g.name}
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>
        <main className="min-w-0 px-4 pb-28 pt-6 font-sans lg:px-10 lg:pb-20 lg:pt-7">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h1 className="font-sans text-[26px] font-[650] leading-[1.15] tracking-[-0.02em] md:text-[30px]" style={ink}>
                {page.name}
              </h1>
              <p className="mt-1.5 font-sans text-[14px]" style={ink3}>
                {page.line}
              </p>
            </div>
            <div className="hidden lg:block">
              <BellBox />
            </div>
          </div>
          <div key={pageId} className="adm-panel-enter">
            {pageId === "pipeline" ? (
              <PipelineView board={board} />
            ) : pageId === "shop" ? (
              <ShopView pieces={pieces} orders={SAMPLE_ORDERS} />
            ) : (
              <p className="mt-7 py-4 font-sans text-[13.5px]" style={{ ...ink3, borderTop: "1px solid var(--adm-line)" }}>
                Not redrawn yet. It works as it does today.
              </p>
            )}
          </div>
        </main>
      </div>
      {/* On a phone, the place's own pages under the thumb. */}
      <nav aria-label={`Pages in ${place.name}`} className="fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)] lg:hidden" style={{ background: "var(--adm-sheet)", borderColor: "var(--adm-line)" }}>
        <ul className="mx-auto grid max-w-[520px]" style={{ gridTemplateColumns: `repeat(${place.pages.length}, minmax(0, 1fr))` }}>
          {place.pages.map((g) => {
            const on = g.id === pageId;
            return (
              <li key={g.id}>
                <button
                  type="button"
                  aria-current={on ? "page" : undefined}
                  onClick={() => setPageId(g.id)}
                  className="adm-control grid min-h-[58px] w-full content-center justify-items-center gap-1 font-sans text-[11px] leading-[14px]"
                  style={{ ...bare, color: on ? "var(--adm-ink)" : "var(--adm-ink-3)", fontWeight: on ? 600 : 400 }}
                >
                  {g.icon}
                  {g.name}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

// ── The bell ────────────────────────────────────────────────────────────

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

function BellBox() {
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(0);
  const [items, setItems] = useState<SinceEvent[]>([]);
  const box = useAway(open, () => setOpen(false));
  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-label="Activity"
        aria-expanded={open}
        onClick={() => {
          // Made up, and made when it opens, so "26m ago" stays true.
          setNow(Date.now());
          setItems(
            [
              { kind: "clergy", at: ago(26), title: "Asked for the clergy seal", detail: "a.reader.with.a.very.long.address@example.com, a priest", tab: "users", sensitive: true },
              { kind: "reader", at: ago(27), title: "4 new readers", detail: "", tab: "users" },
              { kind: "order", at: ago(95), title: "An order, $29.99", detail: "Virgin of Vladimir Icon With Hand Carved Frame", tab: "orders", money: true },
              { kind: "reader", at: ago(140), title: "7 new readers", detail: "", tab: "users" },
              { kind: "plus", at: ago(260), title: "A reader joined Plus", detail: "Monthly, Google Play", tab: "subscriptions" },
              { kind: "post", at: ago(410), title: "A post waits for an answer", detail: "In Ask a Priest", tab: "community" },
            ] as unknown as SinceEvent[],
          );
          setOpen((v) => !v);
        }}
        className="adm-control relative grid size-[52px] place-items-center rounded-[12px]"
        style={{ "--_bg": "var(--adm-panel-2)", "--_bg-hover": "var(--adm-panel-2)", ...ink } as React.CSSProperties}
      >
        <Bell size={20} />
        <span aria-hidden className="absolute end-3 top-3 size-2 rounded-full" style={{ background: "var(--adm-accent)", boxShadow: "0 0 0 2px var(--adm-bg)" }} />
      </button>
      {open ? (
        <div
          role="dialog"
          aria-label="Activity"
          className="adm-panel-enter absolute end-0 top-full z-50 mt-1.5 w-[min(92vw,400px)] rounded-[14px] border p-3.5"
          style={{ background: "var(--adm-sheet)", borderColor: "var(--adm-line-strong)", boxShadow: "var(--adm-shadow-pop)" }}
        >
          <div className="mb-1 flex items-baseline justify-between gap-3 px-1.5">
            <p className="font-sans text-[14px] font-semibold" style={ink}>
              Activity
            </p>
            <p className="font-sans text-[12px]" style={ink3}>
              2 new
            </p>
          </div>
          <ActivityList items={items} litFrom={new Date(now - 60 * 60_000).toISOString()} now={now} onOpen={() => setOpen(false)} />
        </div>
      ) : null}
    </div>
  );
}

// ── The places ──────────────────────────────────────────────────────────

/** Closes on a tap elsewhere, and on Escape. */
function useAway(open: boolean, close: () => void) {
  const box = useRef<HTMLDivElement>(null);
  const shut = useRef(close);
  useEffect(() => {
    shut.current = close;
  });
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) shut.current();
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") shut.current();
    };
    window.addEventListener("pointerdown", away);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("pointerdown", away);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);
  return box;
}

/** The switch at the top of the rail: where he is, and under each name what is in it. */
function PlaceMenu({ place, onPick }: { place: Place; onPick: (p: Place) => void }) {
  const [open, setOpen] = useState(false);
  const box = useAway(open, () => setOpen(false));
  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="adm-control grid min-h-[52px] w-full grid-cols-[38px_minmax(0,1fr)_16px] items-center gap-3 rounded-[12px] py-1.5 pe-3 ps-1.5 text-start"
        style={{ "--_bg": "var(--adm-panel-2)", "--_bg-hover": "var(--adm-panel-2)" } as React.CSSProperties}
      >
        <Face Icon={place.Icon} />
        <span className="min-w-0">
          <b className="block truncate font-sans text-[14.5px] font-[650] tracking-[-0.01em]" style={ink}>
            {place.name}
          </b>
          <span className="block truncate font-sans text-[12px]" style={ink3}>
            {place.line}
          </span>
        </span>
        <ChevronDown size={16} aria-hidden style={ink3} />
      </button>
      {open ? (
        <div
          role="menu"
          aria-label="Places in the admin"
          className="adm-panel-enter absolute start-0 top-full z-50 mt-1.5 grid w-[min(92vw,360px)] gap-0.5 rounded-[14px] border p-1.5"
          style={{ background: "var(--adm-sheet)", borderColor: "var(--adm-line-strong)", boxShadow: "var(--adm-shadow-pop)" }}
        >
          {PLACES.map((p) => (
            <button
              key={p.id}
              type="button"
              role="menuitemradio"
              aria-checked={p.id === place.id}
              onClick={() => {
                onPick(p);
                setOpen(false);
              }}
              className="adm-control grid min-h-[56px] grid-cols-[38px_minmax(0,1fr)] items-center gap-3 rounded-[10px] py-2 pe-2 ps-1.5 text-start"
              style={{ "--_bg": p.id === place.id ? "var(--adm-panel-2)" : "transparent", "--_bg-hover": "var(--adm-panel-2)" } as React.CSSProperties}
            >
              <Face Icon={p.Icon} />
              <span className="min-w-0">
                <span className="block font-sans text-[14px] font-semibold leading-5" style={ink}>
                  {p.name}
                </span>
                <span className="block font-sans text-[12px] leading-[17px]" style={ink3}>
                  {p.pages.map((g) => g.name).join(", ")}
                </span>
              </span>
            </button>
          ))}
          <span aria-hidden className="mx-2 my-1 h-px" style={{ background: "var(--adm-line)" }} />
          <a
            role="menuitem"
            href="https://purifyapp.net/api/admin/ssm-board"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="adm-control grid min-h-[52px] grid-cols-[38px_minmax(0,1fr)_16px] items-center gap-3 rounded-[10px] py-2 pe-3 ps-1.5 font-sans text-[14px] font-semibold"
            style={{ ...ink, "--_bg": "transparent", "--_bg-hover": "var(--adm-panel-2)" } as React.CSSProperties}
          >
            <Face Icon={Share} />
            <span>SSM board</span>
            <ArrowUpRight size={16} aria-hidden className="rtl:-scale-x-100" style={ink3} />
          </a>
        </div>
      ) : null}
    </div>
  );
}

function Face({ Icon }: { Icon: typeof Sun }) {
  return (
    <span
      aria-hidden
      className="grid size-[38px] shrink-0 place-items-center rounded-[10px]"
      style={{ background: "var(--adm-face)", boxShadow: "inset 0 0 0 1px var(--adm-face-ring)", color: "var(--adm-ink)" }}
    >
      <Icon size={19} />
    </span>
  );
}
