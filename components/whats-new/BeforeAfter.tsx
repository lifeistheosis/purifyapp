"use client";

import { useRef, useState } from "react";

import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import type { LinePicture } from "@/lib/whatsNew/updateHierarchy";

/**
 * A change seen before and after it, under its line on What's new (2.0; his word of
 * 2026-11-29: "allow us to upload before and after images", and his call: on any
 * line). One frame, the after picture laid over the before and cut at a handle the
 * reader draws across, or moves with the arrow keys: the two stand in one place, so
 * the change shows where it is, and on a phone neither is halved.
 *
 * The handle goes where it is put, at once: no ease and no bounce (his rule of
 * 2026-11-25). The words are the note's English, as the card's are.
 */
export function BeforeAfter({ before, after }: { before: LinePicture; after: LinePicture }) {
  const [at, setAt] = useState(50);
  // A picture that cannot be reached (the apps, offline) takes the frame with it: never an empty frame.
  const [broken, setBroken] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const held = useRef(false);

  const moveTo = (clientX: number) => {
    const r = frame.current?.getBoundingClientRect();
    if (!r || r.width === 0) return;
    setAt(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  if (broken) return null;
  return (
    <div
      ref={frame}
      data-before-after=""
      // A phone's width on a phone; on a computer no wider than a picture is read whole at a glance.
      className="relative mt-3 select-none overflow-hidden rounded-xl bg-night ring-1 ring-inset ring-paper/12 touch-pan-y md:max-w-[560px]"
      onPointerDown={(e) => {
        held.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        moveTo(e.clientX);
      }}
      onPointerMove={(e) => {
        if (held.current) moveTo(e.clientX);
      }}
      onPointerUp={() => {
        held.current = false;
      }}
      onPointerCancel={() => {
        held.current = false;
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- a note's own picture, from its bucket or the site, at its own size */}
      <img src={before.src} alt={before.alt} draggable={false} onError={() => setBroken(true)} className="block h-auto w-full" />
      {/* eslint-disable-next-line @next/next/no-img-element -- as above */}
      <img
        src={after.src}
        alt={after.alt}
        draggable={false}
        onError={() => setBroken(true)}
        className="absolute inset-0 h-full w-full object-cover"
        style={{ clipPath: `inset(0 0 0 ${at}%)` }}
      />
      <span aria-hidden className="absolute start-2.5 top-2.5 rounded-pill bg-night/80 px-2.5 py-1 font-sans text-caption font-semibold text-paper">
        Before
      </span>
      <span aria-hidden className="absolute end-2.5 top-2.5 rounded-pill bg-night/80 px-2.5 py-1 font-sans text-caption font-semibold text-paper">
        After
      </span>
      {/* The line the two meet on, and its handle: 44 pixels, the arrow keys move it a twentieth at a time. */}
      <span
        aria-hidden
        data-mock-allow="stripe"
        data-mock-why="the seam where the before meets the after, under the handle that draws it across; a true divider (noStripeBars.test.ts)"
        className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-paper/90"
        style={{ left: `${at}%` }}
      />
      <button
        type="button"
        role="slider"
        aria-label="Before and after"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(at)}
        aria-valuetext={`${Math.round(at)}% before`}
        onKeyDown={(e) => {
          const step = e.key === "ArrowLeft" || e.key === "ArrowDown" ? -5 : e.key === "ArrowRight" || e.key === "ArrowUp" ? 5 : 0;
          if (e.key === "Home") setAt(0);
          else if (e.key === "End") setAt(100);
          else if (step) setAt((v) => Math.min(100, Math.max(0, v + step)));
          else return;
          e.preventDefault();
        }}
        className="absolute top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-paper text-night shadow-[0_4px_16px_rgba(0,0,0,0.45)]"
        style={{ left: `${at}%` }}
      >
        <ChevronLeft size={14} />
        <ChevronRight size={14} />
      </button>
    </div>
  );
}
