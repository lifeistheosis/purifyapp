import type { ComponentType } from "react";

import type { Entry } from "@/lib/whatsNew/entries";
import { cleanName } from "@/lib/whatsNew/releaseName";
import { boardOf, groupLines, type ShownLine, type UpdateCategoryId } from "@/lib/whatsNew/updateHierarchy";
import { Book } from "@/components/ui/icons/Book";
import { Cart } from "@/components/ui/icons/Cart";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { Graph } from "@/components/ui/icons/Graph";
import { HaloedHead } from "@/components/ui/icons/HaloedHead";
import { Seal } from "@/components/ui/icons/Seal";
import { Settings } from "@/components/ui/icons/Settings";
import { BeforeAfter } from "./BeforeAfter";
import { OwnerEditDoor } from "./OwnerEdit";
import { ReleaseBoard } from "./ReleaseBoard";

/**
 * One release inside the /whats-new changelog.
 *
 * Lifted out of the page so the admin editor's live preview renders the exact
 * markup a reader gets, rather than an approximation of it. No client hooks,
 * no locale: it is a pure function of the entry (the before and after frame is
 * the one part that moves, components/whats-new/BeforeAfter.tsx).
 *
 * Redrawn for 2.0 (his word, 2026-11-29: "lets have a redesign for the patch
 * notes and also allow us to upload before and after images. and also ensure
 * the design of each update looks clean"; docs/plans/v2.0/whats-new-2.md):
 *
 *   shut      one line: the number and its name, the kind, the date. Never a
 *             cut sentence: "Seven more Bibles t…" read as broken.
 *   open      the summary whole, then each of the Update Hierarchy's
 *             categories under the house's own icon (not an emoji), its first
 *             five lines, and "All n" for the rest, so a release of sixty
 *             lines reads in a minute and nothing is hidden.
 *   a line    with a before and an after, the two in one frame under it.
 *
 * A release written before 1.4 is a flat list of strings and reads the same
 * way, without a category's head. One written from 2.1 on is drawn in the form
 * every update takes from then (ReleaseBoard.tsx).
 */
const SHOWN = 5;

/** Each category's icon, from components/ui/icons (the house draws its own; no emoji). */
const ICON: Record<UpdateCategoryId, ComponentType<{ size?: number; className?: string }>> = {
  fixes: Settings,
  saints: HaloedHead,
  library: Book,
  shop: Cart,
  perks: Seal,
  stats: Graph,
};

export function ReleaseDetails({
  entry: e,
  when,
  editable = false,
}: {
  entry: Entry;
  when?: string;
  /** On the page, his Edit in place (components/whats-new/OwnerEdit.tsx), drawn for him alone; not in the admin tab's preview. */
  editable?: boolean;
}) {
  const board = boardOf(e.items);
  const { uncategorised, groups } = groupLines(board ? [] : e.items);
  const name = cleanName(e.name);

  // A release's notes are English, its number, name and kind with them, and
  // say so with their direction (build 90 note 4).
  return (
    <details
      lang="en"
      dir="ltr"
      data-mock-allow="mirror"
      data-mock-why="a release's notes are English, and read left to right under Arabic and Urdu (build 90 note 4)"
      className="group/rel rounded-md border border-paper/10 bg-night-soft/40 open:bg-night-soft/70 transition-colors"
    >
      <summary className="cursor-pointer list-none min-h-11 px-4 py-3">
        {/* The words wrap on the left; the chevron keeps the top right whatever wraps. */}
        <div className="flex items-start gap-3">
          <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-sans text-body font-bold text-paper tracking-[-0.01em]">
              {e.version}
              {name ? (
                <>
                  {" "}
                  <span className="font-medium text-paper/75 [overflow-wrap:anywhere]">{name}</span>
                </>
              ) : null}
            </span>
            <span className="font-sans text-caption text-paper/55">{e.kind}</span>
            {when ? (
              <span className="font-sans text-caption text-paper/55" title={e.date}>
                {when}
              </span>
            ) : null}
          </div>
          <span
            aria-hidden
            className="mt-1.5 shrink-0 text-paper/55 group-open/rel:rotate-180 transition-transform motion-reduce:transition-none duration-200 text-eyebrow"
          >
            <ChevronDown size={12} className="block" />
          </span>
        </div>
      </summary>

      <div className="px-4 pb-5">
        {editable ? <OwnerEditDoor version={e.version} /> : null}
        {/* The release's own words, which step aside while he edits them. */}
        <div className="group-data-[editing]/rel:hidden">
          {board ? <ReleaseBoard board={board} inCard /> : null}
          {e.blurb && !board ? <p className="font-sans text-detail leading-[1.6] text-paper/80">{e.blurb}</p> : null}

          {uncategorised.length > 0 ? (
            <div className="mt-4">
              <Lines lines={uncategorised} />
            </div>
          ) : null}

          {groups.map(({ category, lines }) => {
            const Icon = ICON[category.id];
            return (
              <section key={category.id} className="mt-5">
                <h4 className="flex items-center gap-2 font-sans text-caption font-semibold text-paper/70">
                  <Icon size={15} className="shrink-0 text-paper/60" />
                  {category.label}
                  <span className="font-normal text-paper/55">{lines.length}</span>
                </h4>
                <div className="mt-2">
                  <Lines lines={lines} />
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </details>
  );
}

/** A category's lines: the first five, and the rest behind "All n". */
function Lines({ lines }: { lines: readonly ShownLine[] }) {
  const first = lines.slice(0, SHOWN);
  const rest = lines.slice(SHOWN);
  return (
    <>
      <ul className="space-y-2.5 font-sans text-ui leading-[1.6] text-paper/85 list-disc ps-5 marker:text-paper/30">
        {first.map((line, i) => (
          <Line key={`${i}-${line.text}`} line={line} />
        ))}
      </ul>
      {rest.length > 0 ? (
        <details className="group/more mt-1">
          {/* 44 by 44 at the least: "All 6" alone measured 43.3px wide (gate 20, walk 8). */}
          <summary className="inline-flex min-h-11 min-w-11 cursor-pointer list-none items-center gap-1.5 font-sans text-caption font-semibold text-paper/70 hover:text-paper">
            <span className="group-open/more:hidden">All {lines.length}</span>
            <span className="hidden group-open/more:inline">Fewer</span>
            <ChevronDown size={12} className="group-open/more:rotate-180" />
          </summary>
          <ul className="space-y-2.5 font-sans text-ui leading-[1.6] text-paper/85 list-disc ps-5 marker:text-paper/30">
            {rest.map((line, i) => (
              <Line key={`${i}-${line.text}`} line={line} />
            ))}
          </ul>
        </details>
      ) : null}
    </>
  );
}

function Line({ line }: { line: ShownLine }) {
  return (
    <li>
      {line.text}
      {line.pictures ? <BeforeAfter before={line.pictures.before} after={line.pictures.after} /> : null}
    </li>
  );
}
