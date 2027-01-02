"use client";

// The pictures of the Florilegium (update notes, N12): a face laid in its frame, and a gathering's cover, the faces of those
// who speak in it side by side. Which face and where it stands: lib/florilegium/pictures.ts. A picture is drawn as it is, in
// every look: nothing is laid over it and no word is written on it.

import { useState } from "react";

import { CrossPlate } from "@/components/ui/CrossPlate";
import { Flower } from "@/components/ui/icons/Flower";
import { cn } from "@/lib/cn";
import { laidIn, type SourcePicture } from "@/lib/florilegium/pictures";
import { useArrivingImage } from "@/lib/ui/useArrivingImage";

/**
 * A face in a frame (the nearest positioned parent, which cuts it). `frame` is that frame's width over its height. When the
 * picture cannot be had, what stands in for it is laid the same way; when that fails too, the house's plate. Give it the
 * picture's key as its React key, so another picture starts from its own first address.
 */
export function Laid({ picture, frame, zoom, at, lazy = false }: { picture: SourcePicture; frame: number; zoom?: number; at?: readonly [number, number]; lazy?: boolean }) {
  // The AVIF first where there is one, then the JPEG alone, then what stands in for it.
  const tries = [...(picture.avif ? [{ ...picture, avif: picture.avif }] : []), { ...picture, avif: null }, ...(picture.fallback ? [{ ...picture.fallback, avif: null }] : [])];
  const [step, setStep] = useState(0);
  const now = tries[step];
  const failed = () => setStep((n) => n + 1);
  const { ref, onArrive } = useArrivingImage(now ? `${step}:${now.src}` : null, failed);
  if (!now) return <CrossPlate size="card" className="absolute inset-0 h-full w-full" />;
  return (
    <picture className="contents">
      {now.avif ? <source type="image/avif" srcSet={now.avif} /> : null}
      <img
        key={`${step}:${now.src}`}
        ref={ref}
        src={now.src}
        alt=""
        aria-hidden
        loading={lazy ? "lazy" : undefined}
        decoding="async"
        onLoad={onArrive}
        onError={failed}
        className="img-arrive absolute max-w-none"
        style={laidIn(now, frame, zoom, at)}
      />
    </picture>
  );
}

/**
 * A gathering's cover: up to three faces, each in an upright frame of its own, as the saints stand in an iconostasis. One
 * face has the whole of it. A gathering with no face yet has the plate and the Florilegium's flower. `frame` is the whole
 * cover's width over its height; its size is the caller's.
 */
/** The head of a gathering's page and of a whole passage's: wide for the faces of two or three, taller for one, so a whole face stands in it. */
export const headShape = (pictures: number): { frame: number; className: string } =>
  pictures === 1 ? { frame: 4 / 3, className: "aspect-[4/3]" } : { frame: 11 / 6, className: "aspect-[11/6]" };

export function GatheringCover({ pictures, frame, lazy, className, mark = 28 }: { pictures: readonly SourcePicture[]; frame: number; lazy?: boolean; className?: string; mark?: number }) {
  return (
    <span aria-hidden data-gathering-picture={pictures.length} className={cn("relative flex gap-[2px] overflow-hidden", className)}>
      {pictures.length === 0 ? (
        <span className="grid size-full place-items-center bg-fill text-quiet">
          <Flower size={mark} />
        </span>
      ) : (
        pictures.map((p) => (
          <span key={p.key} className="relative min-w-0 flex-1 overflow-hidden bg-fill">
            <Laid key={p.key} picture={p} frame={frame / pictures.length} lazy={lazy} />
          </span>
        ))
      )}
    </span>
  );
}

/** Who a line is from, small: his face in a round, or the book's saint in a square with the corners of a picture in a row. */
export function SourceMark({ picture, book, className }: { picture: SourcePicture | null; book: boolean; className?: string }) {
  return (
    <span aria-hidden className={cn("relative block shrink-0 overflow-hidden bg-fill", book ? "ui-plate" : "ui-face", className)}>
      {picture ? <Laid key={picture.key} picture={picture} frame={1} zoom={book ? 1.25 : 1.5} at={[0.5, 0.45]} /> : <CrossPlate size="thumb" className="size-full" />}
    </span>
  );
}
