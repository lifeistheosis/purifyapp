"use client";

import { ProductVideo } from "@/components/shop/ProductVideo";
import { Play } from "@/components/ui/icons/Play";
import { coverAt, type Shot } from "@/lib/shop/importShots";

import { ToolbarButton } from "../primitives";

/**
 * The import card's photos and video, in one place (his yes, 2026-12-12, docs/plans/v2.1/import-next.md).
 *
 * The large square shows what is picked as the shop will show it: the shop's own vitrine, the photo held
 * inside it with the shadow the shop puts under it (components/shop/ProductGallery.tsx), and the video in the
 * shop's own player at the size it plays at there, so its bar has room. Under it, every photo and the video
 * as small squares in the shop's order, and the actions for the one picked: Make cover, Remove background (or
 * Undo cut-out), Leave out (or Bring back).
 */

export type Picked = number | "video";

export function ImportMedia({
  shots,
  video,
  videoOut,
  picked,
  onPick,
  onCover,
  onOut,
  onCut,
  onUndo,
  onVideoOut,
  cutting,
  note,
  noteIsError,
  seller,
  videoLeft,
  onCopy,
  copying,
}: {
  shots: Shot[];
  /** The listing's video in our storage, or null. */
  video: string | null;
  videoOut: boolean;
  picked: Picked;
  onPick: (p: Picked) => void;
  onCover: (i: number) => void;
  onOut: (i: number, out: boolean) => void;
  onCut: (i: number) => void;
  onUndo: (i: number) => void;
  onVideoOut: (out: boolean) => void;
  /** The photo being cut out, or null. */
  cutting: number | null;
  /** One line under the actions: what the cut-out said. */
  note: string | null;
  noteIsError: boolean;
  /** "Temu", for the line that says where the photos still are. */
  seller: string;
  /** The page had a video that was not copied in. */
  videoLeft: boolean;
  /** Copies the photos and video in (the rights claim), when they are still on the seller's server. */
  onCopy?: () => void;
  copying: boolean;
}) {
  const cover = coverAt(shots);
  const shown = picked === "video" ? null : shots[picked] ?? null;
  const kept = shots.filter((s) => !s.out).length;
  const where =
    picked === "video"
      ? videoOut
        ? "Video · left out"
        : "Video"
      : shown
      ? shown.out
        ? "Left out"
        : `${
            picked === cover
              ? "Cover"
              : `Photo ${
                  shots.slice(0, picked).filter((s) => !s.out).length + 1
                } of ${kept}`
          }${shown.original ? " · cut out" : ""}`
      : "";
  const onSeller =
    (shots.length > 0 && !shots.some((s) => s.ours)) || videoLeft;
  // A cut-out on its way: the photos hold still until it lands, so it lands on the photo it was made from.
  const still = cutting !== null;

  return (
    <div className="space-y-3">
      <div className="shop-vitrine relative aspect-square w-full overflow-hidden rounded-2xl ring-1 ring-inset ring-paper/[0.07]">
        {picked === "video" && video ? (
          <div
            className={videoOut ? "h-full w-full opacity-35" : "h-full w-full"}
          >
            <ProductVideo src={video} poster={shots[cover]?.url ?? null} />
          </div>
        ) : shown ? (
          // A seller's CDN is not in next.config remotePatterns and should not have to be: a photo we may never keep.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={shown.url}
            alt=""
            referrerPolicy="no-referrer"
            className={`absolute inset-0 h-full w-full object-contain p-5 drop-shadow-[0_26px_30px_rgba(0,0,0,0.5)] md:p-8 ${
              shown.out ? "opacity-35" : ""
            }`}
          />
        ) : null}
      </div>
      <p
        className="font-sans text-caption"
        style={{ color: "var(--adm-ink-3)" }}
        aria-live="polite"
      >
        {where}
      </p>

      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Photos and video"
      >
        {shots.map((s, i) => (
          <button
            key={s.original ?? s.url}
            type="button"
            onClick={() => onPick(i)}
            aria-pressed={picked === i}
            aria-label={
              s.out
                ? `Photo ${i + 1}, left out`
                : i === cover
                ? "Cover"
                : `Photo ${i + 1}`
            }
            className="shop-vitrine relative size-14 shrink-0 overflow-hidden rounded-lg border"
            style={{
              borderColor: "var(--adm-line)",
              boxShadow: picked === i ? "0 0 0 2px var(--adm-ink)" : undefined,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={s.url}
              alt=""
              referrerPolicy="no-referrer"
              className={`absolute inset-0 h-full w-full object-contain p-1 ${
                s.out ? "opacity-35" : ""
              }`}
            />
          </button>
        ))}
        {video ? (
          <button
            type="button"
            onClick={() => onPick("video")}
            aria-pressed={picked === "video"}
            aria-label={videoOut ? "Video, left out" : "Video"}
            className="shop-vitrine relative size-14 shrink-0 overflow-hidden rounded-lg border"
            style={{
              borderColor: "var(--adm-line)",
              boxShadow:
                picked === "video" ? "0 0 0 2px var(--adm-ink)" : undefined,
            }}
          >
            {shots[cover] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={shots[cover]!.url}
                alt=""
                referrerPolicy="no-referrer"
                className={`absolute inset-0 h-full w-full object-contain p-1 ${
                  videoOut ? "opacity-35" : ""
                }`}
              />
            ) : null}
            {/* The shop's own mark for its video's square (components/shop/ProductGallery.tsx). */}
            <span
              aria-hidden
              className="absolute inset-0 grid place-items-center bg-night/45 text-paper"
            >
              <Play size={16} centered />
            </span>
          </button>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2">
        {picked === "video" ? (
          <ToolbarButton
            touch
            disabled={still}
            onClick={() => onVideoOut(!videoOut)}
          >
            {videoOut ? "Bring back" : "Leave out"}
          </ToolbarButton>
        ) : shown && typeof picked === "number" ? (
          shown.out ? (
            <ToolbarButton
              touch
              disabled={still}
              onClick={() => onOut(picked, false)}
            >
              Bring back
            </ToolbarButton>
          ) : (
            <>
              {picked !== cover ? (
                <ToolbarButton
                  touch
                  disabled={still}
                  onClick={() => onCover(picked)}
                >
                  Make cover
                </ToolbarButton>
              ) : null}
              {shown.original ? (
                <ToolbarButton
                  touch
                  disabled={still}
                  onClick={() => onUndo(picked)}
                >
                  Undo cut-out
                </ToolbarButton>
              ) : (
                <ToolbarButton
                  touch
                  loading={cutting === picked}
                  disabled={!shown.ours || cutting !== null}
                  onClick={() => onCut(picked)}
                >
                  Remove background
                </ToolbarButton>
              )}
              <ToolbarButton
                touch
                disabled={still || kept <= 1}
                onClick={() => onOut(picked, true)}
              >
                Leave out
              </ToolbarButton>
            </>
          )
        ) : null}
      </div>

      {note ? (
        <p
          className={`font-sans text-caption ${
            noteIsError ? "text-[color:var(--adm-critical)]" : ""
          }`}
          style={noteIsError ? undefined : { color: "var(--adm-ink-3)" }}
        >
          {note}
        </p>
      ) : null}

      {onSeller ? (
        <div className="space-y-2">
          <p
            className="font-sans text-caption"
            style={{ color: "var(--adm-ink-2)" }}
          >
            {videoLeft
              ? `Still on ${seller}'s server, the video not kept`
              : `Still on ${seller}'s server`}{" "}
            · copy them in only if the seller lets resellers use them
          </p>
          {onCopy ? (
            <ToolbarButton touch loading={copying} onClick={onCopy}>
              Copy to our storage
            </ToolbarButton>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
