"use client";

import { useEffect, useRef, type RefObject } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { cn } from "@/lib/cn";
import { ratingText, type StoreId, type StoreRatings } from "@/lib/marketing/storeRatings";
import { PhoneStoreAsk, STORE_NAME, Stars, StoreButton } from "../../storeBits";
import { PathHead } from "./bits";
import { LABEL, QUIET, comes } from "./look";
import { PathThing, PathWords } from "./PathStage";

const STORES: readonly StoreId[] = ["appStore", "googlePlay"];

/** How wide the phone stands, for the browser to choose its file by (path.css, .path-app-phone). */
const SIZES = "(min-width: 1024px) calc((100vh - 121px) / 2.08), min(100vw - 40px, 336px)";

/**
 * The phone rises with the scroll by the stylesheet alone (path.css, path-rises). For a browser that cannot do that, this
 * writes how far it has risen, once a frame while the page moves: 0 as its stage comes in at the window's foot, 1 once it
 * stands in its place. The stage does not move, so it is measured once, and again when the page or the window changes size.
 */
function useRise(stage: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const stands = stage.current;
    if (!stands || CSS.supports("animation-timeline: view()")) return;
    const phone = stands.firstElementChild as HTMLElement;
    let from = 0;
    let far = 1;
    let frame = 0;
    let last = "";
    const measure = () => {
      from = stands.getBoundingClientRect().top + window.scrollY - window.innerHeight;
      far = window.innerHeight * 0.85 || 1;
    };
    const draw = () => {
      frame = 0;
      const went = Math.min(1, Math.max(0, (window.scrollY - from) / far)).toFixed(4);
      if (went === last) return;
      last = went;
      phone.style.setProperty("--went", went);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const onResize = () => {
      measure();
      onScroll();
    };
    measure();
    draw();
    const grows = typeof ResizeObserver === "function" ? new ResizeObserver(onResize) : null;
    grows?.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      grows?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [stage]);
}

/** What each store says, as it stands: one line for each. */
function Counts({ ratings, stores }: { ratings: StoreRatings; stores: readonly StoreId[] }) {
  const { tn } = useTranslate();
  return stores.map((s) => (
    <span key={s} className="block">
      {tn(s === "appStore" ? "home.apps.ratingsAppStore" : "home.apps.ratingsPlay", ratings[s].count)}
    </span>
  ));
}

/**
 * What readers give it, very large (his word of 2026-12-26: "I kind of want the ratings to be bigger rather than smaller").
 * While both stores say the same it is one figure; when they do not, each store has its own, side by side, so that neither
 * number speaks for the other. `asOf` is the day they were read.
 */
function Rating({ ratings, asOf }: { ratings: StoreRatings; asOf: string }) {
  const { t } = useTranslate();
  const stores = STORES.filter((s) => ratings[s].count >= 1);
  if (!stores.length) return null;
  const day = t("home.apps.asOf", { date: asOf });
  if (new Set(stores.map((s) => ratingText(ratings[s].rating))).size === 1) {
    const { rating } = ratings[stores[0]];
    return (
      <div className="path-great">
        <p aria-hidden className="path-great-n">
          {ratingText(rating)}
        </p>
        <div>
          <Stars label={t("home.apps.outOfFive", { rating: ratingText(rating) })} value={rating} tone="ink" />
          <p className={cn(LABEL, "mt-3")}>
            <Counts ratings={ratings} stores={stores} />
            <span className="block">{day}</span>
          </p>
        </div>
      </div>
    );
  }
  return (
    <div>
      <div className="path-great path-great-two">
        {stores.map((s) => (
          <div key={s}>
            <p aria-hidden className="path-great-n">
              {ratingText(ratings[s].rating)}
            </p>
            <Stars label={`${STORE_NAME[s]}: ${t("home.apps.outOfFive", { rating: ratingText(ratings[s].rating) })}`} value={ratings[s].rating} tone="ink" />
            <p className={cn(LABEL, "mt-2")}>
              <Counts ratings={ratings} stores={[s]} />
            </p>
          </div>
        ))}
      </div>
      <p className={cn(LABEL, "mt-3")}>{day}</p>
    </div>
  );
}

/**
 * The app as it is, in its two stores: one phone, close, with its own page of the Apostle Paul, and what readers give it.
 * The phone is a plain body of our own, with no maker's shape or mark. It rises with the scroll and follows no motion
 * setting (the owner, 2026-09-27: his own computer asks for less, and he wants it seen to move).
 */
export function PathApp({ index, long, ratings, asOf }: { index: number; long: boolean; ratings: StoreRatings; asOf: string }) {
  const { t } = useTranslate();
  const stage = useRef<HTMLDivElement>(null);
  useRise(stage);

  return (
    <section aria-labelledby="path-app" className="path-piece path-app">
      <PathWords index={index}>
        <PathHead id="path-app" long={long}>
          {t("home.apps.title")}
        </PathHead>
        <p {...comes(1)} className={cn(QUIET, "mt-6 max-w-[26em] text-pretty")}>
          {t("home.apps.body")}
        </p>
        <div {...comes(2)} className="mt-8 lg:mt-10">
          <Rating ratings={ratings} asOf={asOf} />
        </div>
        {/* A phone's own store large and the other as a line; on a computer, both. */}
        <div {...comes(3)} className="mt-8 lg:mt-10">
          <PhoneStoreAsk className="md:hidden" rating={false} />
          <div className="flex flex-wrap gap-4 max-md:hidden">
            <StoreButton store="appStore" />
            <StoreButton store="googlePlay" />
          </div>
        </div>
      </PathWords>
      <PathThing>
        <div ref={stage} className="path-app-stage">
          <picture className="path-app-phone">
            <source type="image/avif" sizes={SIZES} srcSet="/front/phone-paul.v1.avif 720w, /front/phone-paul-2x.v1.avif 1081w" />
            <img
              src="/front/phone-paul.v1.webp"
              sizes={SIZES}
              srcSet="/front/phone-paul.v1.webp 720w, /front/phone-paul-2x.v1.webp 1081w"
              width={1081}
              height={2248}
              loading="lazy"
              decoding="async"
              alt={t("home.apps.phoneAltPaul")}
            />
          </picture>
        </div>
      </PathThing>
    </section>
  );
}
