"use client";

// A gift's box: a plain lidded box, tied once with a red cord, and a card lying in it. The app's own sign for a gift
// (components/ui/icons/Gift.tsx) made real. It has no Cross on it and is no reliquary: a reliquary holds relics, a
// subscription does not come out of one, and nothing here is cut in two as it opens. The cord goes round once, since
// two would cross on the lid.
//
// Drawn in CSS and SVG, so there is no picture to load and it is sharp on every screen. Where each side stands is
// lib/gifts/opening.ts, the cord is lib/gifts/cord.ts, and what they are made of is app/globals.css, "Gift box".
// It stands in a .giftbox-scene, which is as large as the card. ./GiftBox.tsx opens it, and the gift's email shows it
// closed (docs/brand/kit/email/gift-art.mjs).

import { useId, type CSSProperties, type ReactNode, type Ref } from "react";

import { CORD, PITCH, twist, type Seen } from "@/lib/gifts/cord";
import { CARD_IN, CARD_OUT, cord, ON_LID, sides, view, type BoxPhase, type Pose, type Side, type Size } from "@/lib/gifts/opening";

/** A bent piece of the cord, its strands laid once. */
const rope = (d: string, thick?: number, seen?: Seen) => ({ d, ...twist(d, thick, seen) });
const LOOPS = [rope("M-2 -1 C-18 -26 -48 -50 -72 -42 C-94 -34 -80 -4 -50 3 C-30 7 -14 5 -2 1"), rope("M2 -1 C18 -26 48 -50 72 -42 C94 -34 80 -4 50 3 C30 7 14 5 2 1")];
/** The cord's two ends, flat on the lid. The straight start of each lies unseen past the knot, and is what comes out as it is pulled. */
const ENDS = {
  back: rope("M66 -78 C44 -52 22 -26 0 0 C-10 13 -18 22 -26 34 C-33 45 -34 54 -47 64", CORD, ON_LID),
  front: rope("M-70 -66 C-46 -44 -24 -23 0 0 C12 11 24 20 33 32 C41 43 45 50 57 58", CORD, ON_LID),
};
const KNOT = [rope("M-9 3 C-7 -9 7 -10 9 -2 C10 4 4 8 -1 7", 8.8), rope("M-8 -4 C-3 -1 4 3 9 5", 8.8)];

/** The shade a piece of cord throws: a few strokes, each a little narrower, since a blur costs a slow phone. */
function Shade({ d, x, y, soft = false, under = CORD }: { d: string; x: number; y: number; soft?: boolean; under?: number }) {
  return (
    <g className={soft ? "giftbox-cast giftbox-cast-soft" : "giftbox-cast"} transform={`translate(${x} ${y})`}>
      {(soft ? [22, 18, 14, 10, 6] : [15, 12, 9, 6]).map((w) => (
        <path key={w} d={d} strokeWidth={(w * under) / CORD} />
      ))}
    </g>
  );
}

function Rope({ of: { d, width, strands, strand, light } }: { of: ReturnType<typeof rope> }) {
  return (
    <g className="giftbox-rope">
      <path d={d} strokeWidth={width} />
      <path d={strands} strokeWidth={strand * 0.7} />
      <path d={light} strokeWidth={strand * 0.26} />
    </g>
  );
}

/** A straight run of the same cord, as long as whatever it lies on. */
function Run({ id }: { id: string }) {
  return (
    <svg className="giftbox-run" width={20} height="100%">
      <defs>
        <pattern id={id} width={20} height={PITCH} patternUnits="userSpaceOnUse">
          <g className="giftbox-rope">
            <path d="M10 -1V6" strokeWidth={CORD} />
            <path d="M12.7 -5.25L7.3 .25M12.7 -.25L7.3 5.25M12.7 4.75L7.3 10.25" strokeWidth={PITCH * 0.7} />
            <path d="M9.6 -2.2L8.3 -.8M9.6 2.8L8.3 4.2M9.6 7.8L8.3 9.2" strokeWidth={1.3} />
          </g>
        </pattern>
      </defs>
      <g className="giftbox-cast">
        <path d="M11.5 0V900" strokeWidth={13} />
        <path d="M11.5 0V900" strokeWidth={10.5} />
      </g>
      <rect width={20} height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

const centred = (s: Size, transform: string): CSSProperties => ({ width: s.w, height: s.h, marginLeft: -s.w / 2, marginTop: -s.h / 2, transform });

/** How much cord is in each end of the bow once it is pulled: the straight run is longer than the lid by that. */
const SPARE = 140;
/** Which way each end is pulled out of the knot, and the way it runs back into it. */
const BOW_END = { back: { "--by": "-30px", "--in": 0.61, "--up": 0.792 } as CSSProperties, front: { "--by": "38px", "--in": -0.711, "--up": 0.703 } as CSSProperties };

/** The bow's own frame, its knot in the middle. */
const BOW: Size = { w: 240, h: 180 };
const BOW_BOX = "-120 -90 240 180";

export function TiedBox({
  card,
  pose,
  phase = "sealed",
  cardRef,
  children,
}: {
  /** The card's size, once it is known. Until then only the card is there, to be measured. */
  card: Size | null;
  pose: Pose;
  phase?: BoxPhase;
  cardRef?: Ref<HTMLDivElement>;
  children?: ReactNode;
}) {
  const id = useId().replace(/\W/g, "");
  const open = phase === "open";
  const you = view(pose, open ? 1 : 0);
  const all = card ? sides(card) : [];
  // What is out of sight is not drawn: the cord once it has come off, the lid once it has gone.
  const tie = card && (phase === "sealed" || phase === "untied") ? cord(card) : null;
  const part = (which: Side["part"]) =>
    all
      .filter((s) => s.part === which)
      .map((s) => (
        // A clear pixel round a side's paint, so its edge stays smooth as it turns.
        <i key={s.name} aria-hidden data-part={s.part} data-at={s.at} className={`giftbox-side giftbox-${s.name}`} style={centred({ w: s.w + 2, h: s.h + 2 }, `${you} ${s.at}`)} />
      ));
  return (
    <>
      {part("inside")}
      <div ref={cardRef} tabIndex={-1} data-part="card" className="giftbox-card" aria-hidden={!open} style={{ transform: `${you} ${open ? CARD_OUT : CARD_IN}` }}>
        <span aria-hidden className="giftbox-lifted" />
        {children}
        <span aria-hidden className="giftbox-dark" />
      </div>
      {part("outside")}
      {tie ? (
        <i aria-hidden className="giftbox-cord giftbox-cord-wall" style={centred(tie.wall, `${you} ${tie.wall.at}`)}>
          <Run id={`${id}w`} />
        </i>
      ) : null}
      {open ? null : part("lid")}
      {tie ? (
        <>
          <i aria-hidden className="giftbox-cord giftbox-cord-skirt" style={centred(tie.skirt, `${you} ${tie.skirt.at}`)}>
            <Run id={`${id}s`} />
          </i>
          <span aria-hidden className="giftbox-bow giftbox-bow-shade" style={centred(BOW, `${you} ${tie.shadow}`)}>
            <svg viewBox={BOW_BOX}>
              {LOOPS.map(({ d }) => (
                <Shade key={d} d={d} x={3} y={9} soft />
              ))}
            </svg>
          </span>
          {(["back", "front"] as const).map((half) => (
            <span key={half} aria-hidden className={`giftbox-half giftbox-half-${half}`} style={{ ...centred(tie.lid, `${you} ${tie.lid.at}`), ...BOW_END[half], ...({ "--run": `${tie.lid.h / 2 + SPARE}px` } as CSSProperties) }}>
              <i>
                <Run id={id + half} />
              </i>
              <b>
                <svg viewBox={half === "back" ? "-130 0 130 110" : "0 0 130 110"}>
                  <Shade d={ENDS[half].d} x={1.5} y={2} under={ENDS[half].width} />
                  <Rope of={ENDS[half]} />
                </svg>
              </b>
            </span>
          ))}
          {LOOPS.map((loop, i) => (
            <span key={loop.d} aria-hidden className={`giftbox-bow giftbox-loop-${i ? "right" : "left"}`} style={centred(BOW, `${you} ${tie.loops[i]}`)}>
              <svg viewBox={BOW_BOX}>
                <Rope of={loop} />
              </svg>
            </span>
          ))}
          <span aria-hidden className="giftbox-bow giftbox-knot" style={centred(BOW, `${you} ${tie.knot}`)}>
            <svg viewBox={BOW_BOX}>
              <Shade d="M-5 2 L5 2" x={1} y={2} />
              {KNOT.map((turn) => (
                <Rope key={turn.d} of={turn} />
              ))}
            </svg>
          </span>
        </>
      ) : null}
    </>
  );
}
