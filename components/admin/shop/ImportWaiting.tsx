"use client";

import { Head } from "../money/Head";
import { ink, line } from "../parts";
import { ToolbarButton } from "../primitives";

export type WaitingPiece = { id: string; slug: string; title: string; url: string };

/**
 * The Temu drafts that wait for his computer (his pick A, 2026-12-13): saved on his phone, where Temu kept the
 * photos and price from us (lib/shop/importAuto.ts, toFinish). Finish opens the import on the draft, and Chrome
 * reads the rest into it. On a phone the list stands without the button: only his computer's Chrome reads Temu.
 */
export function ImportWaiting({
  pieces,
  canFinish,
  onFinish,
}: {
  pieces: readonly WaitingPiece[];
  canFinish: boolean;
  onFinish: (piece: WaitingPiece) => void;
}) {
  if (pieces.length === 0) return null;
  return (
    <section>
      <Head title="To finish" desc={canFinish ? "Temu kept their photos and price. Finish reads them in Chrome." : "Temu kept their photos and price. Finish them on your computer."} />
      <ul data-import-waiting>
        {pieces.map((p) => (
          <li key={p.id} className="flex min-h-14 items-center justify-between gap-3 py-2" style={{ borderTop: line }}>
            <p className="line-clamp-2 min-w-0 font-sans text-[14.5px] font-medium leading-5" style={ink}>
              {p.title || "Untitled piece"}
            </p>
            {canFinish ? (
              <ToolbarButton touch variant="primary" onClick={() => onFinish(p)}>
                Finish
              </ToolbarButton>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
