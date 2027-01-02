"use client";

import { useCallback, useEffect, useRef, useState, type SyntheticEvent } from "react";

import { avifFor } from "@/lib/media/streamed";

import { isWarm } from "./warmCovers";

/** How long a failed picture waits before it is asked for once more. */
const RETRY_MS = 2500;

/**
 * How long a held picture's place waits for it, from the moment it is asked for, before it shows its plate instead: long
 * enough for an icon from the website on a phone's ordinary signal, short enough that a slow one never leaves a hole.
 */
export const HOLD_MS = 1200;

/**
 * A book's picture as it comes over the network (components/covers/BookPicture.tsx). The rules are WorkCover's own, which
 * the Library's covers kept since 1.7: shown once every byte is in and it is decoded, so it never paints in bands; asked
 * for as AVIF, then as its JPEG when the AVIF cannot be had; asked for once more when it fails, out of the page while it
 * waits, so no broken picture is ever in it; and given up on after that, when the plate stands. One that came or failed
 * before the page could listen is read from the <img> itself.
 *
 * `asked` is whether the picture is wanted now: the wait for its plate is counted from then. `first` is the one picture a
 * page opens on: React holds the page being left, for up to 800ms, until an image with no `onLoad` is in (its "suspensey"
 * images), so that one is listened for on the element itself, and the page arrives with its book open in it.
 */
export function useCoverPicture(src: string | null, { asked, first = false, onArrive }: { asked: boolean; first?: boolean; onArrive?: () => void }) {
  const [loaded, setLoaded] = useState<string | null>(() => (isWarm(src) ? src : null));
  const [gone, setGone] = useState<string | null>(null);
  const [retry, setRetry] = useState<string | null>(null);
  const [resting, setResting] = useState<string | null>(null);
  const [bare, setBare] = useState<string | null>(null);
  const [jpegOnly, setJpegOnly] = useState<string | null>(null);
  const ref = useRef<HTMLImageElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const avif = avifFor(src);

  const fail = (failed: string) => {
    setBare(failed);
    if (retry === failed) {
      setGone(failed);
      return;
    }
    setResting(failed);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setResting(null);
      setRetry(failed);
    }, RETRY_MS);
  };

  useEffect(() => {
    const img = ref.current;
    // One whose loading has not begun (a lazy picture far from the screen) has no currentSrc yet.
    if (!img || !src || !img.complete || !img.currentSrc) return;
    if (img.naturalWidth > 1) setLoaded(src);
    else if (img.naturalWidth === 0 && avif && jpegOnly !== src && img.currentSrc.endsWith(".avif")) setJpegOnly(src);
    else if (img.naturalWidth === 0) fail(src);
    else setGone(src);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, retry]);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const took = useCallback(
    (img: HTMLImageElement) => {
      if (!src) return;
      // A missing picture is answered by some shelves with one pixel and a 200.
      if (img.naturalWidth <= 1) {
        setGone(src);
        return;
      }
      const done = () => setLoaded(src);
      img.decode().then(done, done);
    },
    [src],
  );
  const listen = useCallback(
    (img: HTMLImageElement | null) => {
      ref.current = img;
      if (!img) return;
      const load = () => took(img);
      img.addEventListener("load", load);
      return () => {
        img.removeEventListener("load", load);
        ref.current = null;
      };
    },
    [took],
  );

  const shown = src !== null && loaded === src;
  const arrived = src === null || shown || bare === src || gone === src;
  useEffect(() => {
    if (src === null || !asked || arrived) return;
    const wait = setTimeout(() => setBare(src), HOLD_MS);
    return () => clearTimeout(wait);
  }, [src, asked, arrived]);

  const told = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (!arrived || !onArrive || told.current === src) return;
    told.current = src;
    onArrive();
  }, [arrived, src, onArrive]);

  return {
    /** Draw the picture at all: it has an address, was not given up on, and is not resting between two asks. */
    drawn: src !== null && gone !== src && resting !== src,
    /** Loaded and decoded. */
    shown,
    /** The place may be seen: with its picture, or with its plate. */
    arrived,
    /** The plate came first, so the picture fades in over it. */
    late: src !== null && bare === src,
    avif: avif && jpegOnly !== src ? avif : null,
    img: {
      key: `${retry === src ? `${src}#again` : src}${jpegOnly === src ? "#jpeg" : ""}`,
      ...(first ? { ref: listen } : { ref, onLoad: (e: SyntheticEvent<HTMLImageElement>) => took(e.currentTarget) }),
      onError: (e: SyntheticEvent<HTMLImageElement>) => {
        if (!src) return;
        if (avif && jpegOnly !== src && e.currentTarget.currentSrc.endsWith(".avif")) setJpegOnly(src);
        else fail(src);
      },
    },
  };
}
