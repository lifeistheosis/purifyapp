"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { Cross } from "@/components/ui/icons/Cross";
import { Play } from "@/components/ui/icons/Play";
import { ProductVideo } from "@/components/shop/ProductVideo";
import type { ShopProductMedia } from "@/lib/shop/types";
import { cn } from "@/lib/cn";
import { scrollBehavior } from "@/lib/ui/motion";
import { useTranslate } from "@/components/i18n/MessagesProvider";

/**
 * Product image gallery: native horizontal scroll-snap (swipeable with
 * a thumb, wheel, or keyboard scrolling) with dot indicators. No
 * autoplay: a buyer is inspecting merchandise, not watching a slideshow.
 *
 * A listing's video is its second slide (his word, 2026-12-12: "we will be including videos, if
 * applicable, to the listings"; docs/plans/v2.1/listing-video.md), in the shop's own player
 * (components/shop/ProductVideo.tsx): the main photo as its still, played only when tapped, sound off until
 * the reader turns it on, nothing downloaded before the tap.
 */
type Slide = { kind: "image"; m: ShopProductMedia } | { kind: "video"; url: string; poster: string };

export function ProductGallery({
  media,
  video = null,
  representative,
  isIcon = true,
  carry,
  focusId = null,
}: {
  media: ShopProductMedia[];
  /**
   * The photo to show: the chosen type's picture (components/shop/VariantPicker.tsx). The gallery moves to it when
   * it changes, at once when the page opens on it.
   */
  focusId?: string | null;
  /** The listing's video in our own storage, or null. */
  video?: string | null;
  /** The name the first picture takes the card's by, and goes back into it by (lib/ui/routeMotion.ts). */
  carry?: string;
  representative: boolean;
  /**
   * Whether the product is an icon. The representative-image note speaks of
   * "your icon" and of wood and print, which is wrong under a beanie or a ring.
   */
  isIcon?: boolean;
}) {
  const { t } = useTranslate();
  const [idx, setIdx] = useState(0);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const opened = useRef(false);

  // The chosen type's picture, among the photos shown for its style (lib/shop/variants.ts, photosFor): moved to when
  // either changes; at once (no glide) when the page opens on it; back to the first photo when a new set has none.
  // Keyed on the photos' ids, not the list, so the page's own redraws never pull a reader back mid-swipe.
  const focusAt = focusId ? media.findIndex((m) => m.id === focusId) : -1;
  const mediaKey = media.map((m) => m.id).join(" ");
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const first = !opened.current;
    opened.current = true;
    if (focusAt < 0) {
      if (!first) track.scrollTo({ left: 0, behavior: scrollBehavior() });
      return;
    }
    const i = focusAt === 0 || !video ? focusAt : focusAt + 1;
    track.scrollTo({ left: i * track.clientWidth, behavior: first ? "auto" : scrollBehavior() });
  }, [focusAt, mediaKey, video]);

  if (media.length === 0) {
    return (
      <div
        aria-hidden
        className="shop-vitrine flex aspect-square items-center justify-center rounded-2xl text-paper/15 ring-1 ring-inset ring-paper/[0.07]"
      >
        <Cross size={72} />
      </div>
    );
  }

  // The slides: the photos, with the video second when there is one.
  const slides: Slide[] = media.map((m) => ({ kind: "image", m }));
  if (video) slides.splice(1, 0, { kind: "video", url: video, poster: media[0].media_url });

  function onScroll() {
    const track = trackRef.current;
    if (!track) return;
    const i = Math.round(track.scrollLeft / track.clientWidth);
    if (i !== idx) setIdx(Math.max(0, Math.min(slides.length - 1, i)));
  }

  function goTo(i: number) {
    const track = trackRef.current;
    if (!track) return;
    // Still for a reader who asked for less motion (lib/ui/motion.ts).
    track.scrollTo({ left: i * track.clientWidth, behavior: scrollBehavior() });
  }

  return (
    <figure className="relative">
      <div
        ref={trackRef}
        onScroll={onScroll}
        // The same flat plate as the cards (.shop-vitrine, app/globals.css), and no shadow behind the piece: with no light
        // behind it, a shadow is a dark pool of its own.
        className="shop-vitrine flex snap-x snap-mandatory overflow-x-auto rounded-2xl ring-1 ring-inset ring-paper/[0.07] no-scrollbar"
        aria-label={t("shop.productImages")}
      >
        {slides.map((s, i) =>
          s.kind === "video" ? (
            <div key="video" className="relative aspect-square w-full shrink-0 snap-center overflow-hidden">
              <ProductVideo src={s.url} poster={s.poster} />
            </div>
          ) : (
            <div
              key={s.m.id}
              data-carry-into={i === 0 ? carry : undefined}
              className="relative aspect-square w-full shrink-0 snap-center overflow-hidden"
            >
              <Image
                src={s.m.media_url}
                alt={s.m.alt_text}
                fill
                priority={i === 0}
                sizes="(min-width: 768px) 560px, 100vw"
                className="object-contain p-5 md:p-10"
              />
            </div>
          ),
        )}
      </div>

      {slides.length > 1 ? (
        <>
          {/* Thumbnail strip: the primary gallery control on md+; dots stay
              for phones where thumbnails would crowd the frame. */}
          <div className="mt-3 hidden gap-2.5 md:flex">
            {slides.map((s, i) => (
              <button
                key={s.kind === "video" ? "video" : s.m.id}
                type="button"
                onClick={() => goTo(i)}
                aria-label={
                  s.kind === "video"
                    ? t("shop.video")
                    : t("shop.showImageOf", {
                        n: i + 1,
                        total: slides.length,
                      })
                }
                aria-current={i === idx}
                className={cn(
                  "relative aspect-square w-16 shrink-0 overflow-hidden rounded-lg border transition-colors",
                  i === idx
                    ? "border-paper"
                    : "border-paper/12 hover:border-paper/35",
                )}
              >
                <Image
                  src={s.kind === "video" ? s.poster : s.m.media_url}
                  alt=""
                  fill
                  sizes="64px"
                  className="object-contain p-1.5"
                />
                {s.kind === "video" ? (
                  // The video's thumbnail is its still with the play mark, so it reads as the film it opens.
                  <span aria-hidden className="absolute inset-0 grid place-items-center bg-night/45 text-paper">
                    <Play size={18} />
                  </span>
                ) : null}
              </button>
            ))}
          </div>
          <div className="mt-1 flex items-center justify-center md:hidden">
            {slides.map((s, i) => (
              <button
                key={s.kind === "video" ? "video" : s.m.id}
                type="button"
                onClick={() => goTo(i)}
                aria-label={
                  s.kind === "video"
                    ? t("shop.video")
                    : t("shop.imageOf", {
                        n: i + 1,
                        total: slides.length,
                      })
                }
                aria-current={i === idx}
                // A finger's reach (44px) around a dot that stays small: the dots were 10px to tap.
                className="group grid size-11 place-items-center"
              >
                <span
                  aria-hidden
                  className={cn(
                    "h-2.5 w-2.5 rounded-full border border-paper/40 transition-colors",
                    i === idx ? "bg-paper" : "bg-transparent group-hover:bg-paper/40",
                  )}
                />
              </button>
            ))}
          </div>
        </>
      ) : null}

      {representative ? (
        <figcaption className="mt-3 text-center font-sans text-caption text-paper/60">
          {isIcon ? t("shop.representativeImageYourIconIs") : t("shop.representativeImageYourItemIs")}
        </figcaption>
      ) : null}
    </figure>
  );
}
