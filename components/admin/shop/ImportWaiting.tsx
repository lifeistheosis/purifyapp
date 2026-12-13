"use client";

import { Card, ToolbarButton } from "../primitives";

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
    <Card
      title="📥 To finish"
      subtitle={
        canFinish
          ? "Temu kept their photos and price · Finish reads them in Chrome"
          : "Temu kept their photos and price · Finish them on your computer"
      }
    >
      <ul className="divide-y" style={{ borderColor: "var(--adm-line)" }} data-import-waiting>
        {pieces.map((p) => (
          <li
            key={p.id}
            className="flex flex-wrap items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
            style={{ borderColor: "var(--adm-line)" }}
          >
            <p className="min-w-0 truncate font-sans text-detail font-medium" style={{ color: "var(--adm-ink)" }}>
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
    </Card>
  );
}
