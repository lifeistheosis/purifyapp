"use client";

import { useEffect, useRef, useState } from "react";

import { PipelineView } from "./PipelineView";
import { ArrowUpRight } from "@/components/ui/icons/ArrowUpRight";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { Flower } from "@/components/ui/icons/Flower";
import { Pen } from "@/components/ui/icons/Pen";
import { Share } from "@/components/ui/icons/Share";
import { Sun } from "@/components/ui/icons/Sun";
import type { Board } from "@/lib/work/board";

/**
 * The pipeline in the admin as it would be organised (his word, 2026-12-23: "There's the operations and then
 * there's the owner. I think we could revamp the names"), for app/admin/pipeline-preview. Three places named
 * for what he does in each, in place of Operations and Owner, and the twelve sections of
 * docs/plans/v2.1/admin-sections.md under them. The board inside is the real one.
 */
type Place = { id: "run" | "build" | "grow"; name: string; line: string; Icon: typeof Sun; pages: { name: string; line: string }[] };

const PLACES: Place[] = [
  {
    id: "run",
    name: "Run",
    line: "Purify, day to day.",
    Icon: Sun,
    pages: [
      { name: "Home", line: "What changed, and the calendar" },
      { name: "Messages", line: "Who waits for an answer" },
      { name: "Readers", line: "Every account, and the priest check" },
      { name: "Community", line: "Posts, prayers and reports" },
      { name: "Shop", line: "Orders, catalogue and the EIKON Box" },
      { name: "Money", line: "What came in, and what went out" },
    ],
  },
  {
    id: "build",
    name: "Build",
    line: "What we make next.",
    Icon: Pen,
    pages: [
      { name: "Pipeline", line: "Every job, from request to live" },
      { name: "Releases", line: "Telling readers about an update" },
      { name: "Services", line: "What runs Purify, and the record" },
    ],
  },
  {
    id: "grow",
    name: "Grow",
    line: "Who comes, and who stays.",
    Icon: Flower,
    pages: [
      { name: "Traffic", line: "Visits, the heat map and praying readers" },
      { name: "Email", line: "Every email, and who it reached" },
      { name: "Strategy", line: "Goals, and where Purify is" },
    ],
  },
];

const ink = { color: "var(--adm-ink)" };
const ink3 = { color: "var(--adm-ink-3)" };

export function PipelinePreview({ board, theme = "dark" }: { board: Board; theme?: "dark" | "light" }) {
  const [placeId, setPlaceId] = useState<Place["id"]>("build");
  const place = PLACES.find((p) => p.id === placeId)!;

  useEffect(() => {
    document.documentElement.setAttribute("data-adm-theme", theme);
  }, [theme]);

  return (
    <div className="adm adm-page min-h-[100dvh]" style={{ background: "var(--adm-bg)", color: "var(--adm-ink)" }} data-pipeline-preview>
      <div className="mx-auto grid w-full max-w-[1180px] lg:grid-cols-[248px_minmax(0,1fr)]">
        <aside className="px-4 pt-4 lg:min-h-[100dvh] lg:border-e lg:px-3" style={{ borderColor: "var(--adm-line)" }}>
          <PlaceMenu place={place} onPick={setPlaceId} />
          <ul className="mt-3 hidden gap-0.5 lg:grid">
            {place.pages.map((p) => (
              <li
                key={p.name}
                className="flex min-h-10 items-center rounded-[10px] px-3 font-sans text-[14px]"
                style={p.name === "Pipeline" ? { ...ink, fontWeight: 600, background: "var(--adm-panel-2)" } : { color: "var(--adm-ink-2)" }}
              >
                {p.name}
              </li>
            ))}
          </ul>
        </aside>
        <main className="min-w-0 px-4 pb-20 pt-6 font-sans lg:px-10 lg:pt-7">
          {placeId === "build" ? (
            <>
              <Title name="Pipeline" line="Every job, from request to live." />
              <PipelineView board={board} />
            </>
          ) : (
            <>
              <Title name={place.name} line={place.line} />
              <ul className="mt-6">
                {place.pages.map((p) => (
                  <li key={p.name} className="py-3.5" style={{ borderTop: "1px solid var(--adm-line)" }}>
                    <span className="block font-sans text-[15px] font-medium leading-5" style={ink}>
                      {p.name}
                    </span>
                    <span className="mt-0.5 block font-sans text-[12.5px] leading-[18px]" style={ink3}>
                      {p.line}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

function Title({ name, line }: { name: string; line: string }) {
  return (
    <>
      <h1 className="font-sans text-[26px] font-[650] leading-[1.15] tracking-[-0.02em] md:text-[30px]" style={ink}>
        {name}
      </h1>
      <p className="mt-1.5 font-sans text-[14px]" style={ink3}>
        {line}
      </p>
    </>
  );
}

/** The switch at the top of the rail: where he is, and under each name what is in it. */
function PlaceMenu({ place, onPick }: { place: Place; onPick: (id: Place["id"]) => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", away);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("pointerdown", away);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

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
          className="adm-panel-enter absolute inset-x-0 top-full z-50 mt-1.5 grid gap-0.5 rounded-[14px] border p-1.5"
          style={{ background: "var(--adm-sheet)", borderColor: "var(--adm-line-strong)", boxShadow: "var(--adm-shadow-pop)" }}
        >
          {PLACES.map((p) => (
            <button
              key={p.id}
              type="button"
              role="menuitemradio"
              aria-checked={p.id === place.id}
              onClick={() => {
                onPick(p.id);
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
