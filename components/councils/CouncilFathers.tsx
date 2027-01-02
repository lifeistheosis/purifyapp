"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { SaintFace } from "@/components/today/SaintFace";
import { FacePlate } from "@/components/ui/CrossPlate";
import { cn } from "@/lib/cn";
import { faceLabelSize } from "@/lib/councils/faceLabel";
import { forgetFather, keepFather, useFatherKept } from "@/lib/councils/fatherShown";
import { cameBack } from "@/lib/ui/scrollReset";
import { useHeldPlace, useNoShrink } from "@/lib/ui/useHeldPlace";
import { usePlainWords } from "@/lib/clarity/level";
import type { CouncilFace } from "@/lib/councils/fathers";
import { avifFor } from "@/lib/media/streamed";
import type { SaintPicture } from "@/lib/today/saintFaces";

/**
 * "The Holy Fathers principally associated", one at a time (1.8, the owner's
 * pick of r3-03, C's "Nicaea, at a glance": "I love that design"). The Father
 * shown is a card: his face, his name, his byname and his part at the
 * council, the whole card opening his page where Purify has one. Under it a
 * row of the council's Fathers, a face each with his first name, and a tap on
 * a face shows him; the one shown is lit, ringed in the page's ink with a
 * soft white glow, never gold.
 *
 * A Father with no settled picture (lib/councils/fathers.ts) stands on the
 * house's plate with its lit cross, his name beside it, never a letter,
 * never another saint's face (1.9, build 90 note 3) and never an empty
 * round (build 93 note 1). A council with one
 * Father has no row to choose from.
 *
 * The Father chosen is kept for the reader who opens his page and comes
 * back (build 93 note 1; lib/councils/fatherShown.ts): the row does not
 * begin again at its first Father under them. A fresh visit does.
 */
export function CouncilFathers({ fathers, titleKey = "study.councils.fathersAssociated" }: { fathers: (CouncilFace & { plain?: string })[]; titleKey?: string }) {
  const { t } = useTranslate();
  // With the plain words (2.1, N39) the card says who he was, in the place of his part in the council's own terms.
  const plain = usePlainWords();
  const pathname = usePathname() ?? "";
  // What the reader has tapped on this visit; before that, the Father they
  // had chosen when they left, if they have come back.
  const [picked, setPicked] = useState<number | null>(null);
  const keptName = useFatherKept(pathname);
  const keptAt = keptName ? fathers.findIndex((x) => x.name === keptName) : -1;
  const shown = Math.min(picked ?? Math.max(keptAt, 0), Math.max(fathers.length - 1, 0));
  // The face tapped stays under the finger whatever the card over the row turns to (the gate's tap walk,
  // 2026-11-12: each Father's name, byname and part make the card taller or shorter, and the face moved 14
  // to 106px under the finger, St Meletius and St Cyril of Jerusalem the most). The card cannot get shorter
  // at the tap (keepCard), and what it gains is answered by the page (hold), as a reading plan's day is
  // (lib/ui/useHeldPlace.ts).
  const hold = useHeldPlace();
  const { ref: cardPlace, keep: keepCard } = useNoShrink<HTMLDivElement>();
  // A visit that went forward to the page begins the row again, and says so.
  useEffect(() => {
    if (!cameBack()) forgetFather(pathname);
  }, [pathname]);
  if (!fathers.length) return null;
  const f = fathers[shown];

  const inner = (
    // Keyed by the Father, so a new one arrives as the page's own entrance does.
    <span key={f.name} className="cascade flex min-w-0 gap-3.5">
      <FatherFace face={f} shape="portrait" />
      {/* A Father's name, byname and part in the council are English (build 90 note 4). */}
      <span lang="en" dir="ltr" className="block min-w-0 flex-1">
        <span className="block font-heading text-body font-semibold leading-[1.2] text-ink">{f.name}</span>
        {f.byname ? <span className="mt-0.5 block font-sans text-detail leading-snug text-quiet">{f.byname}</span> : null}
        <span className="mt-2 block font-sans text-caption leading-[1.45] text-ink">{(plain && f.plain) || f.role}</span>
      </span>
    </span>
  );
  const card =
    "ui-card block p-3.5 overflow-hidden";

  return (
    <section aria-labelledby="council-fathers" data-council-fathers="" className="mt-7">
      <h2 id="council-fathers" className="text-title-sm leading-tight text-ink">
        {t(titleKey)}
      </h2>
      <div ref={cardPlace} className="mt-3" aria-live="polite">
        {f.href ? (
          <Link href={f.href} prefetch={false} className={cn("press-card", card)}>
            {inner}
          </Link>
        ) : (
          <div className={card}>{inner}</div>
        )}
      </div>
      {fathers.length > 1 ? (
        <ul className="mt-4 grid grid-cols-6 gap-y-3 md:max-w-[440px]" aria-label={t(titleKey)}>
          {fathers.map((x, i) => {
            const on = i === shown;
            return (
              // A size container, so the word under the face is sized to its column and never cut.
              <li key={x.name} className="@container min-w-0">
                <button
                  type="button"
                  aria-pressed={on}
                  lang="en"
                  dir="ltr"
                  aria-label={x.name}
                  onClick={(e) => {
                    hold(e.currentTarget);
                    keepCard();
                    setPicked(i);
                    keepFather(pathname, x.name);
                  }}
                  data-father-face={on ? "shown" : ""}
                  className="tap-press flex w-full flex-col items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  <span
                    className={cn(
                      "block rounded-full motion-safe:transition-shadow motion-safe:duration-200",
                      on
                        ? "shadow-[0_0_0_2px_var(--color-night),0_0_0_3.5px_var(--color-paper)]"
                        : "shadow-[0_0_0_1px_rgb(255_255_255/0.12)]",
                    )}
                  >
                    <FatherFace face={x} shape="round" />
                  </span>
                  <span
                    aria-hidden
                    data-father-label=""
                    className={cn(
                      "block whitespace-nowrap font-sans text-[10.5px] font-semibold leading-tight motion-safe:transition-colors motion-safe:duration-200",
                      on ? "text-ink" : "text-quiet",
                    )}
                    style={{ fontSize: faceLabelSize(x.label) }}
                  >
                    {x.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </section>
  );
}

/**
 * A Father's face, as a portrait for the card or a round to tap (1.9, build
 * 90 note 3; his words: "the profile pictures of the Holy Fathers principally
 * associated either don't show, or they do show and it's not framed
 * correctly"). It stands on the house's plate in a picture's place, the lit
 * cross at its middle (components/ui/CrossPlate.tsx; build 93 note 1: the
 * plate without it read as a picture that failed to load), and his settled
 * picture comes over it as it arrives, drawn by the house's one framed face
 * (components/today/SaintFace.tsx): cut about his face where his picture has
 * him to one side (`across`, lib/today/saintFaces.ts faceShift), and never
 * mirrored in Arabic, as a picture is not. With no signal a portrait the
 * website streams gives way to the icon the app carries of him, where its
 * rights are settled (lib/councils/fathers.ts, `fallback`); when nothing can
 * be had, or he has no settled picture, the plate and its cross are what is
 * seen, his name beside it. Never a letter, never another saint's face, never
 * an empty round (the owner's word).
 * Either way a dark island, as a cover is, on every palette.
 */
export function FatherFace({ face, shape }: { face: Pick<CouncilFace, "picture">; shape: "portrait" | "round" }) {
  const box = shape === "portrait" ? "h-32 w-24 rounded-[12px]" : "size-11 rounded-full";
  const p = face.picture;
  const picture: SaintPicture | null = p
    ? { kind: "cover", src: p.src, avif: avifFor(p.src), fallback: p.fallback?.src ?? null, focusY: p.focusY }
    : null;
  return (
    <span
      aria-hidden
      dir="ltr"
      className={cn(
        "dark-island relative block shrink-0 overflow-hidden bg-page",
        box,
      )}
    >
      {/* The house's plate in a picture's place, its lit cross at the middle,
          so a Father with no picture never shows an empty round (build 93
          note 1); his picture, when it comes, covers it. */}
      <FacePlate size={shape === "round" ? "disc" : "thumb"} />
      {picture ? (
        <SaintFace key={picture.src} picture={picture} zoom={shape === "round" ? 1.9 : 1.4} across={p?.across} className="absolute inset-0" />
      ) : null}
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/10" />
    </span>
  );
}
