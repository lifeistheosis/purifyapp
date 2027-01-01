"use client";

import Image from "next/image";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { formatPrice } from "@/lib/shop/format";
import { pieceCarry } from "@/lib/shop/productHref";
import type { ShopProductFull } from "@/lib/shop/types";

/**
 * An EIKON piece, told before it is sold (the owner, 2026-09-30: product pages
 * as a scroll-driven story, not a catalogue entry).
 *
 * Four frames, then the ordinary product page underneath, where the buy bar,
 * the details, the reviews and the policies all still live:
 *
 *   1. THE PIECE. The photograph alone on the shop's plate, the title, one line.
 *   2. ITS MAKING. The facts the listing already holds, on the plain plate:
 *      who made it, how, from what, where. Nothing is written that the
 *      listing does not say, and nothing stands behind the words (no glow).
 *   3. UP CLOSE. The listing's own photographs, enlarged, one after another.
 *      Skipped when the photograph is marked representative: a close look at
 *      a stand-in would be a close look at something the buyer is not getting.
 *   4. THE CLOSE. The price, and the page carries on into the buy bar.
 *
 * Only the product's own media and fields are used. No stock footage, no
 * generated imagery, no invented provenance (the standing rule on images).
 *
 * The motion is CSS scroll-driven (`animation-timeline: view()`, the
 * `.eikon-*` rules in app/globals.css): each frame moves with the scroll, not
 * on a timer, and a browser without the feature shows the same frames still.
 * With motion reduced the frames stand still too, as every motion in the app
 * does (the arbiter's call, 2026-11-14): the owner's word to keep motion on
 * named the front page's phones alone (components/marketing/front/path/PathApp.tsx).
 */

function firstSentence(md: string | null): string | null {
  if (!md) return null;
  const plain = md.replace(/[#*_>`[\]]/g, "").replace(/\s+/g, " ").trim();
  const m = /^(.{20,180}?[.!?])(\s|$)/.exec(plain);
  return m ? m[1] : plain.length <= 180 ? plain : null;
}

export function EikonStory({ product }: { product: ShopProductFull }) {
  const { t } = useTranslate();
  const hero = product.media[0];
  if (!hero) return null;

  const hook = product.subtitle ?? firstSentence(product.description_md);
  const facts = [
    { term: t("shop.madeBy"), value: product.maker_name },
    { term: t("shop.productionMethod"), value: product.production_method },
    { term: t("shop.materials"), value: product.materials },
    { term: t("shop.countryOfOrigin"), value: product.country_of_origin },
  ].filter((f): f is { term: string; value: string } => Boolean(f.value));
  const closeUps = product.image_is_representative ? [] : product.media.slice(0, 3);

  return (
    // overflow-clip, never overflow-hidden: hidden makes this a scroll
    // container, and every view() timeline inside would then follow a box
    // that never scrolls, freezing each frame part way through its motion.
    //
    // The ground is the shop's one flat plate (.shop-vitrine, app/globals.css), the lists' and the gallery's, in the
    // reader's own palette: a piece looks the same wherever it stands. On the near-black it had, a black piece melted
    // into it once the light behind it was gone (round 1's checker, 2026-12-27).
    // Where the page has room at its sides, it has the plate's own corners.
    <div className="shop-vitrine relative -mx-5 overflow-clip text-paper md:-mx-8 min-[1101px]:rounded-2xl">
      {/* 1. The piece. */}
      {/* On a phone the buy bar is fixed along the foot of the screen, so
          the first frame is sized to the space above it, not the whole
          screen, or the title would open underneath the bar. */}
      <section
        aria-label={product.title}
        className="relative flex min-h-[58svh] flex-col items-center justify-center px-6 pb-12 pt-10 text-center md:min-h-[92svh] md:py-16"
      >
        {/* The picture that travels in from the piece's card, and back into it: the gallery's stands far below the story,
            out of sight. The name is outside what moves with the scroll, which the travel would take to its end. */}
        <div data-carry-into={pieceCarry(product.slug)} className="relative aspect-[4/5] w-[min(52vw,380px)]">
          <div className="eikon-hero absolute inset-0">
            <Image src={hero.media_url} alt={hero.alt_text} fill priority sizes="380px" className="object-contain" />
          </div>
        </div>
        <h1 className="relative mt-7 max-w-[22ch] text-balance text-title leading-tight text-paper md:mt-10 md:text-display-sm">
          {product.title}
        </h1>
        {hook ? <p className="relative mt-4 max-w-[36ch] text-pretty font-serif text-lede italic text-paper/80">{hook}</p> : null}
        <div aria-hidden className="relative mt-12 hidden h-10 w-px md:block" style={{ background: "linear-gradient(color-mix(in srgb, var(--color-paper) 45%, transparent), transparent)" }} />
      </section>

      {/* 2. Its making. */}
      {facts.length > 0 ? (
        <section aria-label={t("shop.details")} className="relative px-6 py-24">
          <dl className="relative mx-auto grid w-full max-w-[560px] gap-10">
            {facts.map((f) => (
              <div key={f.term} className="eikon-rise text-center">
                <dt className="font-sans text-caption text-paper/75">{f.term}</dt>
                <dd className="mt-2 text-balance font-heading font-semibold text-title leading-snug text-paper">{f.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      {/* 3. Up close. */}
      {closeUps.map((m, i) => (
        <section key={m.id} aria-label={m.alt_text} className="relative px-5 py-10 md:px-8">
          <div className="eikon-macro relative mx-auto aspect-[4/3] max-w-[980px] overflow-hidden rounded-[3px]">
            <Image
              src={m.media_url}
              alt={m.alt_text}
              fill
              sizes="(min-width: 1024px) 980px, 100vw"
              className="scale-[1.6] object-cover"
              style={{ objectPosition: ["50% 30%", "30% 60%", "70% 45%"][i % 3] }}
            />
          </div>
        </section>
      ))}

      {/* 4. The close: the page carries on into the buy bar below. */}
      <section className="relative px-6 pb-20 pt-16 text-center">
        <div aria-hidden className="mx-auto h-px w-24" style={{ background: "linear-gradient(90deg, transparent, color-mix(in srgb, var(--color-paper) 40%, transparent), transparent)" }} />
        <p className="eikon-rise mt-10 font-sans text-title tabular-nums tracking-[0.06em] text-paper">
          {formatPrice(product.price_cents)}
        </p>
        <p className="mt-2 font-serif text-detail italic text-paper/75">{product.store.public_name}</p>
      </section>
    </div>
  );
}
