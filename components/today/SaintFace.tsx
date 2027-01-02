"use client";

import { useState, type CSSProperties } from "react";

import { cn } from "@/lib/cn";
import { ICON_FOCUS, centredFace, centredStyle, centredWide, faceShift, iconPoint, smallPicture, type SaintPicture } from "@/lib/today/saintFaces";
import { useArrivingImage } from "@/lib/ui/useArrivingImage";

/**
 * The day's saint's face (1.8): on his band in The Church today and at the
 * top of his window. lib/today/saintFaces.ts chooses the picture: his cover
 * portrait from the website, else the icon the app carries.
 *
 * The portrait is asked for as AVIF first, as the reading room's covers are
 * (components/covers/WorkCover.tsx), and as its JPEG when the AVIF cannot be
 * had. When the portrait cannot be had at all (no signal), the icon the app
 * carries takes its place, and when that fails too there is no picture, never
 * a broken one.
 *
 * It arrives whole (build 85, note 52): unseen until it has loaded and
 * decoded, then it fades in on the app's motion switch, never a band at a
 * time (lib/ui/useArrivingImage.ts). One that loaded or failed before the
 * page could listen is read from the <img> itself.
 *
 * `zoom` brings the face closer for a small round frame, about the face.
 * `across` (1.9) is where his face is across his portrait, 0 to 1, for a
 * portrait that has him to one side: the frame is then cut about his face
 * and not about the portrait's middle (lib/today/saintFaces.ts, faceShift).
 * Left out, the frame is cut about the middle, as it always was. The icon
 * the app carries is a figure standing in its middle, so it is never moved.
 * The picture is decoration: the name beside it says who it is.
 */
export function SaintFace({
  picture,
  zoom = 1,
  across,
  centred,
  lazy = false,
  width,
  className,
}: {
  picture: SaintPicture;
  zoom?: number;
  /** Where the face is across the cover portrait, 0 to 1 (COVER_FACES). */
  across?: number;
  /**
   * The face brought to the frame's middle (2.1, centredFace): the cover's face, across and down (COVER_FACES),
   * or for an icon the point it was found at by eye (iconPoint). Left out, the frame is cut as before.
   */
  centred?: { cover: readonly [number, number] | null };
  /** Asked for only once it is near the screen, and after what the page opens on. */
  lazy?: boolean;
  /** The width it is asked for at, for a small circle on a page of the website's own (smallPicture). Left out, it comes whole. */
  width?: 128 | 256 | 384;
  className?: string;
}) {
  const sources = picture.kind === "cover" && picture.fallback ? [picture.src, picture.fallback] : [picture.src];
  const [at, setAt] = useState(0);
  const [jpegOnly, setJpegOnly] = useState(false);
  const src = sources[at];
  const cover = picture.kind === "cover" && at === 0;
  const avif = cover && !jpegOnly && !width ? picture.avif : null;
  // The element is new for each source and for the JPEG after its AVIF (its key).
  const key = src ? (avif ? src : `${src}#jpeg`) : null;
  const failed = (img: HTMLImageElement) => {
    if (avif && img.currentSrc.endsWith(".avif")) setJpegOnly(true);
    else setAt((n) => n + 1);
  };
  const { ref, onArrive } = useArrivingImage(key, failed);
  // The picture's height over its width, once it has come (a cover is cut four wide by five tall).
  const [tall, setTall] = useState(1.25);
  if (!src) return null;
  // The icon that stands in for a cover is cut as every icon is; the picture itself, where its own record says.
  const focusY = at === 0 ? picture.focusY : ICON_FOCUS;
  // About his face where the portrait has him to one side; else about the middle.
  const fx = cover && across !== undefined ? across : null;
  const point = centred ? (cover ? centred.cover : iconPoint(src)) : null;
  const centre = point ? centredFace(point, tall) : null;
  const style: CSSProperties = centre && point ? centredStyle(point, tall, centre) : point && tall < 1 ? centredWide(point) : {
    objectPosition: `50% ${focusY}%`,
    ...(zoom === 1
      ? {}
      : fx === null
        ? { transform: `scale(${zoom})`, transformOrigin: `50% ${focusY}%` }
        : {
            transform: `translateX(${+(faceShift(fx, zoom) * 100).toFixed(2)}%) scale(${zoom})`,
            transformOrigin: `${+(fx * 100).toFixed(2)}% ${focusY}%`,
          }),
  };
  return (
    <picture className="contents">
      {/* Hidden: with its <picture> taking no box of its own, a bare source is a part of the plate it stands in, and in a grid
          it takes a row. The cross of Today's plate stood 26px too high beside it and fell as it went (the gate on 124). */}
      {avif ? <source type="image/avif" srcSet={avif} className="hidden" /> : null}
      <img
        key={key ?? undefined}
        ref={ref}
        src={width ? smallPicture(src, width) : src}
        alt=""
        aria-hidden
        loading={lazy ? "lazy" : undefined}
        decoding="async"
        onLoad={(e) => {
          // A picture that comes back at a pixel is no picture.
          if (e.currentTarget.naturalWidth > 1) {
            if (centred) setTall(e.currentTarget.naturalHeight / e.currentTarget.naturalWidth);
            onArrive(e);
          }
          else setAt((n) => n + 1);
        }}
        onError={(e) => failed(e.currentTarget)}
        className={cn("img-arrive h-full w-full object-cover", className)}
        style={style}
      />
    </picture>
  );
}
