"use client";

// An event's picture (1.7, the owner's note 20 of 2026-10-16: History "needs
// ... photos"). One for every event that has one, for every reader: at the
// top of the event's page, in its peek sheet on a phone, and in the rail
// beside the line on a computer.
//
// Two shapes, chosen by the picture (lib/history/events.ts, media.shape):
//   wide   a 16:9 plate the picture fills, its subject placed by `focus`.
//   whole  an icon, a miniature or a tall painting, shown whole at its own
//          proportions and never cut through a face, its height held to the
//          screen.
// The credit (work, artist, licence) sits at the plate's foot, always: an
// attribution licence stays satisfied without anyone remembering to add it.
//
// The picture lives on the website (lib/history/media.ts). Until it arrives
// the plate holds its own size; if it cannot arrive (no signal in the apps)
// the plate stays as it opened, on the picture's own colours, so nothing
// under it moves. It used to go, and the page moved after it had arrived:
// the account rose by the plate's height and the column under the top bar
// fell 30px, the plate's empty holder's margin running through it (Gate 4,
// 2026-11-15, the /history/ pages with no network).
//
// It never shows half arrived (1.7.2: the owner saw the pictures load
// "spiratically", a band at a time, in the event's sheet). The plate opens on
// the picture's own preview, 24px wide and blurred, so its colours are there
// at once; the picture itself waits unseen until every byte is in and
// decoded, then fades in over it (on the app's motion; with it off, it simply
// appears). It is asked for as AVIF first, about 40% lighter, and as the JPEG
// by whatever cannot read AVIF.
//
// `pan` is Immersive History (Purify Plus): the picture moves, slowly, inside
// its frame, only with the app's motion on (globals.css, .history-pan).
//
// `strip` is the event's pictures in one sideways row (EventPictures.tsx, his
// word of 2026-12-02): every picture the same height, whole, at its own
// proportions, as wide as that makes it and never wider than the row, so the
// next one shows at the edge and the credits under them all start on one line.

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/cn";
import { wholePlateWidth, type EventPicture } from "@/lib/history/media";

export function EventPlate({
  picture,
  pan = false,
  priority = false,
  tallest,
  strip,
  tabIndex,
  label,
  className,
}: {
  picture: EventPicture;
  pan?: boolean;
  /** The page's first picture: asked for at once. */
  priority?: boolean;
  /** How tall a whole picture may stand (a CSS length); the screen's own share by default, less under a step. */
  tallest?: string;
  /** In the event's sideways row: the frame's height (a CSS length); the width follows the picture. */
  strip?: string;
  /** In the row: reached by Tab, and named by its place in it ("3 of 12"). */
  tabIndex?: number;
  label?: string;
  className?: string;
}) {
  const ref = useRef<HTMLImageElement>(null);
  const [arrived, setArrived] = useState(false);
  // An AVIF the website does not have yet (a picture added on a branch, the
  // website a deploy behind) falls back to the JPEG: a <picture> whose chosen
  // source fails does not try the next one by itself.
  const [jpegOnly, setJpegOnly] = useState(false);

  // A picture that loaded before the page could listen (the website's first
  // paint, or one already kept by the browser) is read from the <img> itself,
  // so a kept one is not made to wait. One that failed never arrives: it
  // stays unseen under the preview, and the plate keeps its place.
  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth > 0) setArrived(true);
  }, []);

  const focus = !strip && picture.shape === "wide" && picture.focus ? { objectPosition: picture.focus } : undefined;
  const img = (
    <picture className="contents">
      {picture.avif && !jpegOnly ? <source type="image/avif" srcSet={picture.avif} /> : null}
      <img
        key={jpegOnly ? "jpeg" : "first"}
        ref={ref}
        src={picture.src}
        alt={picture.alt}
        width={picture.width}
        height={picture.height}
        decoding="async"
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        onLoad={(e) => {
          // Shown once it is decoded too, so it never paints in bands.
          const done = () => setArrived(true);
          e.currentTarget.decode().then(done, done);
        }}
        onError={(e) => {
          if (!jpegOnly && picture.avif && e.currentTarget.currentSrc.endsWith(".avif")) setJpegOnly(true);
        }}
        style={focus}
        className={cn(
          "absolute inset-0 h-full w-full",
          !strip && picture.shape === "wide" ? "object-cover" : "object-contain",
          "motion-safe:transition-opacity motion-safe:duration-500 motion-safe:ease-out",
          arrived ? "opacity-100" : "opacity-0",
          pan && "history-pan",
        )}
      />
    </picture>
  );

  // The picture's colours while it comes, drawn at once from the page itself.
  const preview = picture.preview ? (
    // eslint-disable-next-line @next/next/no-img-element -- a data address, 24px wide.
    <img
      aria-hidden
      alt=""
      src={picture.preview}
      style={focus}
      className="pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover blur-xl"
    />
  ) : null;

  const credit = (
    <figcaption lang="en" dir="ltr" className="mt-2 font-sans text-[13px] leading-snug text-paper/50">{picture.credit}</figcaption>
  );

  if (strip) {
    // Its own proportions at the row's height, never wider than the row: a picture wider than that
    // stands whole inside its frame, on its own colours.
    const ratio = picture.width / picture.height;
    return (
      <figure
        data-event-plate="strip"
        tabIndex={tabIndex}
        aria-label={label}
        className={className}
        style={{ width: `min(100%, calc(${strip} * ${ratio.toFixed(4)}))` }}
      >
        <div className="relative w-full overflow-hidden rounded-[12px] bg-night-soft ring-1 ring-paper/10" style={{ height: strip }}>
          {preview}
          {img}
        </div>
        {credit}
      </figure>
    );
  }

  if (picture.shape === "whole") {
    // The frame is the picture's size before the picture is there (lib/history/media.ts,
    // wholePlateWidth), so the account under it never moves when it arrives. The frame says the
    // height as well, never the picture: one that has failed keeps no proportions in the iPhone's
    // engine, and the plate fell to a strip of 9px there (2.1, the checker of 122).
    return (
      <figure data-event-plate="whole" className={cn("flex flex-col items-center", className)}>
        <div
          className="relative overflow-hidden rounded-[12px] bg-night-soft ring-1 ring-paper/10"
          style={{ width: wholePlateWidth(picture, tallest), aspectRatio: `${picture.width} / ${picture.height}` }}
        >
          {preview}
          {img}
        </div>
        {credit}
      </figure>
    );
  }

  return (
    <figure data-event-plate="wide" className={className}>
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[12px] bg-night-soft ring-1 ring-paper/10">
        {preview}
        {img}
      </div>
      {credit}
    </figure>
  );
}
