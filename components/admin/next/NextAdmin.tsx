"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { ReleasesView, ServicesView } from "./BuildPages";
import { EmailView, StrategyView, TrafficView, type NextUp } from "./GrowPages";
import { CommunityView, HomeView, MessagesView, MoneyView, ReadersView } from "./RunPages";
import { ShopView } from "./ShopView";
import { SAMPLE_ORDERS, SAMPLE_PIECES, type SamplePiece } from "./shopSample";
import { ActivityList } from "@/components/admin/ActivityFeed";
import { AdminStreamerToggle } from "@/components/admin/AdminStreamerToggle";
import { ADMIN_TAB_ICONS } from "@/components/admin/nav-icons";
import { PipelineView } from "@/components/admin/pipeline/PipelineView";
import { SearchInput } from "@/components/admin/primitives";
import { ArrowUpRight } from "@/components/ui/icons/ArrowUpRight";
import { Bell } from "@/components/ui/icons/Bell";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { Flower } from "@/components/ui/icons/Flower";
import { Graph } from "@/components/ui/icons/Graph";
import { Pen } from "@/components/ui/icons/Pen";
import { Settings } from "@/components/ui/icons/Settings";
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
 * All twelve are drawn: the Pipeline on the real board, the Shop on its public pieces, the rest on made-up figures.
 */
type PageId = "home" | "messages" | "readers" | "community" | "shop" | "money" | "pipeline" | "releases" | "services" | "traffic" | "email" | "strategy";
/** `has`: what is on the page, so the search finds it by the thing and not only by the name. */
type Page = { id: PageId; name: string; line: string; has: string; icon: ReactNode };
type Place = { id: "run" | "build" | "grow"; name: string; line: string; Icon: typeof Sun; pages: Page[] };

const icon = (tab: string) => ADMIN_TAB_ICONS[tab];

const PLACES: Place[] = [
  {
    id: "run",
    name: "Run",
    line: "Purify, day to day.",
    Icon: Sun,
    pages: [
      { id: "home", name: "Home", line: "What changed, and the calendar.", has: "today bills calendar brief what happened", icon: icon("today") },
      { id: "messages", name: "Messages", line: "Who waits for an answer.", has: "support tickets answers", icon: icon("messages") },
      { id: "readers", name: "Readers", line: "Every account, and the priest check.", has: "accounts clergy priest seal badge blue check gift plus", icon: icon("users") },
      { id: "community", name: "Community", line: "Posts, prayers and reports.", has: "posts reports prayers campaigns kitchen recipes", icon: icon("community") },
      { id: "shop", name: "Shop", line: "What we sell, and what we hold.", has: "orders carts refunds catalogue pieces prices stock deals shipping sourcing icon requests reviews ambassadors eikon box", icon: icon("shop") },
      { id: "money", name: "Money", line: "What came in, and what went out.", has: "bank members subscriptions trials costs why they leave company", icon: icon("overview") },
    ],
  },
  {
    id: "build",
    name: "Build",
    line: "What we make next.",
    Icon: Pen,
    pages: [
      { id: "pipeline", name: "Pipeline", line: "Every job, from request to live.", has: "jobs requests board roadmap", icon: <Graph size={20} /> },
      { id: "releases", name: "Releases", line: "Telling readers about an update.", has: "notes stores builds notifications board messages", icon: icon("drop") },
      { id: "services", name: "Services", line: "What runs Purify, and the record.", has: "errors website database payments audit log record", icon: icon("health") },
    ],
  },
  {
    id: "grow",
    name: "Grow",
    line: "Who finds Purify.",
    Icon: Flower,
    pages: [
      { id: "traffic", name: "Traffic", line: "Visits, the heat map and praying readers.", has: "visitors map now sources countries new readers heat map praying", icon: icon("traffic") },
      { id: "email", name: "Email", line: "Every email, and who it reached.", has: "letters sunday monthly welcome", icon: icon("email") },
      { id: "strategy", name: "Strategy", line: "Goals, and where Purify is.", has: "goals eras targets badges next update saints investors", icon: icon("owner-investors") },
    ],
  },
];

/** What on a page is real, where some of it is. */
const SAMPLE: Partial<Record<PageId, string>> = {
  pipeline: "Your real jobs.",
  shop: "A drawing. Your real pieces, prices and counts. The costs, orders and buyers are made up.",
  strategy: "A drawing. What the next update needs is counted for real. The rest is made up.",
};

const ink = { color: "var(--adm-ink)" };
const ink3 = { color: "var(--adm-ink-3)" };
const bare = { "--_bg": "transparent", "--_bg-hover": "transparent" } as React.CSSProperties;

export function NextAdmin({ board, next, theme = "dark", pieces = SAMPLE_PIECES, start = "home" }: { board: Board; next: NextUp; theme?: "dark" | "light"; pieces?: SamplePiece[]; start?: PageId }) {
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
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-1.5 lg:block">
            <PlaceMenu place={place} onPick={setPageId} />
            <div className="flex items-center gap-0.5 lg:hidden">
              <span className="[&_svg]:size-[19px]">
                <AdminStreamerToggle compact />
              </span>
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
            <div className="hidden items-center gap-1.5 lg:flex">
              <span className="[&_svg]:size-[19px]">
                <AdminStreamerToggle compact />
              </span>
              <BellBox />
            </div>
          </div>
          <div key={pageId} className="adm-panel-enter" data-adm-view>
            {pageId === "pipeline" ? <PipelineView board={board} /> : null}
            {pageId === "shop" ? <ShopView pieces={pieces} orders={SAMPLE_ORDERS} /> : null}
            {pageId === "home" ? <HomeView go={setPageId} board={board} /> : null}
            {pageId === "messages" ? <MessagesView /> : null}
            {pageId === "readers" ? <ReadersView /> : null}
            {pageId === "community" ? <CommunityView /> : null}
            {pageId === "money" ? <MoneyView /> : null}
            {pageId === "releases" ? <ReleasesView /> : null}
            {pageId === "services" ? <ServicesView /> : null}
            {pageId === "traffic" ? <TrafficView /> : null}
            {pageId === "email" ? <EmailView /> : null}
            {pageId === "strategy" ? <StrategyView next={next} /> : null}
          </div>
          <p className="mt-16 font-sans text-[12px] leading-4" style={ink3}>
            {SAMPLE[pageId] ?? "A drawing. The people and the numbers are made up."}
          </p>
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
          setItems([
            { kind: "seal", mark: "wait", at: ago(26), title: "Asked for the clergy seal", detail: "a.reader.with.a.very.long.address@example.com, a priest", tab: "users", go: "Readers", sensitive: true },
            { kind: "readers", mark: "news", at: ago(27), title: "4 new readers", detail: "", tab: "users", go: "Readers" },
            { kind: "order", mark: "good", at: ago(95), title: "An order, $29.99", detail: "Virgin of Vladimir Icon With Hand Carved Frame", tab: "orders", go: "Orders", money: true },
            { kind: "readers", mark: "news", at: ago(140), title: "7 new readers", detail: "", tab: "users", go: "Readers" },
            { kind: "member", mark: "good", at: ago(260), title: "A reader joined Plus", detail: "Monthly, Google Play", tab: "subscriptions", go: "Money" },
            { kind: "ticket", mark: "wait", at: ago(410), title: "A message came", detail: "How do I restore Plus on a new phone?", tab: "messages", go: "Messages" },
          ]);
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
function PlaceMenu({ place, onPick }: { place: Place; onPick: (page: PageId) => void }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const box = useAway(open, () => setOpen(false));
  const q = query.trim().toLowerCase();
  const found = q ? PLACES.flatMap((p) => p.pages.map((g) => ({ ...g, place: p.name }))).filter((g) => `${g.name} ${g.line} ${g.has}`.toLowerCase().includes(q)) : [];
  const pick = (page: PageId) => {
    onPick(page);
    setOpen(false);
    setQuery("");
  };
  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="adm-control grid min-h-[52px] w-full grid-cols-[38px_minmax(0,1fr)_16px] items-center gap-3 rounded-[12px] py-1.5 pe-3 ps-1.5 text-start"
        style={{ "--_bg": "var(--adm-panel-2)", "--_bg-hover": "var(--adm-panel-2)" } as React.CSSProperties}
      >
        <Face>
          <place.Icon size={19} />
        </Face>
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
          className="adm-panel-enter absolute start-0 top-full z-50 mt-1.5 grid w-[min(92vw,360px)] gap-0.5 rounded-[14px] border p-1.5"
          style={{ background: "var(--adm-sheet)", borderColor: "var(--adm-line-strong)", boxShadow: "var(--adm-shadow-pop)" }}
        >
          <form
            className="p-1.5 pb-1"
            onSubmit={(e) => {
              e.preventDefault();
              if (found[0]) pick(found[0].id);
            }}
          >
            <SearchInput value={query} onChange={setQuery} placeholder="Find anything here" className="w-full" />
          </form>
          {q ? (
            <div className="grid gap-0.5" aria-live="polite">
              {found.map((g) => (
                <MenuRow key={g.id} face={g.icon} name={g.name} line={`${g.line} In ${g.place}.`} onClick={() => pick(g.id)} />
              ))}
              {found.length ? null : (
                <p className="px-3 py-4 font-sans text-[13px]" style={ink3}>
                  Nothing by that name.
                </p>
              )}
            </div>
          ) : (
            PLACES.map((p) => <MenuRow key={p.id} on={p.id === place.id} face={<p.Icon size={19} />} name={p.name} line={p.pages.map((g) => g.name).join(", ")} onClick={() => pick(p.pages[0].id)} />)
          )}
          <span aria-hidden className="mx-2 my-1 h-px" style={{ background: "var(--adm-line)" }} />
          <a
            href="https://purifyapp.net/api/admin/ssm-board"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="adm-control grid min-h-[52px] grid-cols-[38px_minmax(0,1fr)_16px] items-center gap-3 rounded-[10px] py-2 pe-3 ps-1.5 font-sans text-[14px] font-semibold"
            style={{ ...ink, "--_bg": "transparent", "--_bg-hover": "var(--adm-panel-2)" } as React.CSSProperties}
          >
            <Face>
              <Share size={19} />
            </Face>
            <span>SSM board</span>
            <ArrowUpRight size={16} aria-hidden className="rtl:-scale-x-100" style={ink3} />
          </a>
          <MenuRow face={<Settings size={19} />} name="Settings" line="Look, sound, and signing out" onClick={() => setOpen(false)} />
        </div>
      ) : null}
    </div>
  );
}

function MenuRow({ face, name, line, on = false, onClick }: { face: ReactNode; name: string; line: string; on?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-current={on ? "true" : undefined}
      onClick={onClick}
      className="adm-control grid min-h-[56px] w-full grid-cols-[38px_minmax(0,1fr)] items-center gap-3 rounded-[10px] py-2 pe-2 ps-1.5 text-start"
      style={{ "--_bg": on ? "var(--adm-panel-2)" : "transparent", "--_bg-hover": "var(--adm-panel-2)" } as React.CSSProperties}
    >
      <Face>{face}</Face>
      <span className="min-w-0">
        <span className="block font-sans text-[14px] font-semibold leading-5" style={ink}>
          {name}
        </span>
        <span className="block font-sans text-[12px] leading-[17px]" style={ink3}>
          {line}
        </span>
      </span>
    </button>
  );
}

function Face({ children }: { children: ReactNode }) {
  return (
    <span
      aria-hidden
      className="grid size-[38px] shrink-0 place-items-center rounded-[10px]"
      style={{ background: "var(--adm-face)", boxShadow: "inset 0 0 0 1px var(--adm-face-ring)", color: "var(--adm-ink)" }}
    >
      {children}
    </span>
  );
}
