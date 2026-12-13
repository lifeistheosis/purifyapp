"use client";

import { LiveDot, Panel, Quiet } from "../daily/parts";
import { SubHead } from "../money/Head";
import {
  byArrival,
  cameWords,
  clockWords,
  forWords,
  pageName,
  placeFull,
  placeShort,
  type LiveReader,
} from "@/lib/admin/liveWords";

/**
 * Live's readers (his word, 2026-12-13, on Traffic's Live: "lets revamp this systems design"). One heading with the
 * count and what "now" means; a row per reader, what they read first and then where, on what and for how long,
 * each said once; newest arrival first, so a row stays put while its reader reads; a row opens in its own place
 * (the admin's calm rule 3) with how they came and the pages before this one. A read that failed says so, and
 * never shows as an empty site.
 */
export function LiveReaders({
  readers,
  count,
  loading,
  failing,
  lastSynced,
  now,
  open,
  onOpen,
}: {
  readers: readonly LiveReader[] | null;
  count: number | null | undefined;
  loading: boolean;
  failing: boolean;
  lastSynced: Date | null;
  now: number;
  open: string | null;
  onOpen: (id: string | null) => void;
}) {
  const list = byArrival(readers ?? []);
  const known = typeof count === "number";
  const title = known ? `${count.toLocaleString("en-US")} reading now` : "Reading now";
  // The quiet line: what "now" means, or how old what is shown is when the reads fail.
  const line =
    failing && lastSynced
      ? `Not updated since ${clockWords(lastSynced.toISOString())} · trying again`
      : failing
        ? "Who is here could not be read · trying again"
        : "A page open in the last 90 seconds";

  return (
    <Panel pad="px-3 pt-3 pb-1.5 md:px-4">
      <div className="mb-2 flex min-w-0 items-start gap-2.5">
        {/* Lit while what shows is live; the plain dot while the reads fail, so it never glows over old rows. */}
        {failing ? <span aria-hidden className="adm-dot mt-[6px]" /> : <LiveDot className="mt-[6px]" />}
        <div className="min-w-0 flex-1">
          <h2 className="font-sans text-[14px] font-medium leading-5" style={{ color: "var(--adm-ink)" }}>
            {title}
          </h2>
          <p
            className="mt-0.5 font-sans text-[12px] leading-4"
            style={{ color: failing ? "var(--adm-warn)" : "var(--adm-ink-3)" }}
            role={failing ? "status" : undefined}
          >
            {line}
          </p>
        </div>
      </div>

      {!readers ? (
        <Quiet className="pb-2.5">{loading ? "Reading who is here." : "Who is here could not be read just now."}</Quiet>
      ) : list.length === 0 ? (
        <Quiet className="pb-2.5">No one is reading right now.</Quiet>
      ) : (
        <ul className="divide-y" style={{ borderColor: "var(--adm-line)" }} data-live-readers>
          {list.map((r) => {
            const isOpen = open === r.id;
            return (
              <li key={r.id} id={`live-reader-${r.id}`} className="border-[color:var(--adm-line)]">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => onOpen(isOpen ? null : r.id)}
                  className="adm-control -mx-2 flex min-h-11 w-[calc(100%+1rem)] flex-col items-start rounded-[6px] px-2 py-2.5 text-start"
                  style={{ "--_bg": "transparent", "--_bg-hover": "var(--adm-hover)" } as React.CSSProperties}
                >
                  <span className="block w-full truncate font-sans text-[13.5px] font-medium" style={{ color: "var(--adm-ink)" }}>
                    {pageName(r.path, r.title)}
                  </span>
                  <span className="mt-0.5 block font-sans text-[12px] tabular-nums" style={{ color: "var(--adm-ink-3)" }}>
                    {[placeShort(r), r.on, forWords(r.firstSeen, now)].filter(Boolean).join(" · ")}
                  </span>
                </button>
                {isOpen ? <ReaderOpen r={r} /> : null}
              </li>
            );
          })}
        </ul>
      )}
      <p className="pb-2 pt-1.5 font-sans text-[11.5px]" style={{ color: "var(--adm-ink-3)" }}>
        Pages opened are counted, never a name.
      </p>
    </Panel>
  );
}

/**
 * A reader opened, in the row's own place: the full place when the row's was short, how they came, and the pages
 * before this one with their times. The page they are on stands in the row above, so it is not said again here.
 */
function ReaderOpen({ r }: { r: LiveReader }) {
  const trail = r.trail ?? [];
  const before = trail.slice(0, -1);
  const full = placeFull(r);
  const facts = [full && full !== placeShort(r) ? full : null, cameWords(r.from)].filter(Boolean).join(" · ");
  return (
    <div className="pb-3 pt-0.5" data-live-reader-open>
      {facts ? (
        <p className="font-sans text-[12px]" style={{ color: "var(--adm-ink-2)" }}>
          {facts}
        </p>
      ) : null}
      {before.length ? (
        <>
          <SubHead className="mt-2.5">Earlier this visit</SubHead>
          <ol className="mt-1 space-y-1">
            {before.map((t, i) => (
              <li key={`${t.at}-${i}`} className="flex gap-3 font-sans text-[12.5px]">
                <span className="w-[64px] shrink-0 tabular-nums" style={{ color: "var(--adm-ink-3)" }}>
                  {clockWords(t.at)}
                </span>
                <span className="min-w-0" style={{ color: "var(--adm-ink-2)" }}>
                  {pageName(t.path, t.title)}
                </span>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <p className="mt-1 font-sans text-[12px]" style={{ color: "var(--adm-ink-3)" }}>
          The first page of this visit.
        </p>
      )}
    </div>
  );
}
