"use client";

import { Fragment, useId, useState, type CSSProperties, type ReactNode, type SVGProps } from "react";

import { ClergySeal } from "@/components/community/ClergySeal";
import { CommunityAvatar } from "@/components/community/CommunityAvatar";
import { bandOf, laid, type Woven } from "@/components/community/profile/art/band";
import { sceneOf } from "@/components/community/profile/art/scenes";
import { READERS_WORDS } from "@/components/community/readersWords";
import { SymbolText } from "@/components/community/SymbolText";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ArrivingImage } from "@/components/ui/ArrivingImage";
import { cn } from "@/lib/cn";
import { isBannerMotion, isDecoration, isEffect, type Cosmetics } from "@/lib/profile/cosmetics";
import { lookVars, themeLook } from "@/lib/profile/look";
import { nameColorClass } from "@/lib/profile/nameColor";
import { openRow } from "@/lib/profile/openedFirst";
import type { PublicProfile } from "@/lib/profile/publicProfile";
import { handleBeside } from "@/lib/profile/readerName";

import "./profile.css";

/**
 * The head of a Community profile, one piece wherever a profile is drawn (N41): the member's sheet, the reader's own
 * page, the shared page, the editor, and the small cards beside the feed.
 *
 * A band of cloth, woven as the Church weaves its own: each banner color has its pattern, from the roundels of the gold
 * brocade to the crosses of a polystavrion, and each closes in its own hem. The reader's picture of their own takes the
 * cloth's place whole. The face stands on the hem in its round, as a bishop's enamel hangs on his vestment; in a frame the
 * round is the cloth's deep, so that the frame is seen on every look. Under it the name, the handle and the status.
 *
 * A theme is a whole look: the card's eleven colors (lib/profile/look.ts), and the hem, which ends the profile as well.
 *
 * It is light to draw (N47): no blur, no filter and nothing that moves for ever; the moving banners and the effects are two
 * or three sheets that come in once, by place and opacity, and then stand (profile.css).
 */

/** `low`: the face beside the name, for a card held over what a reader is writing (ProfileEditor.tsx). */
export type HeadSize = "full" | "card" | "small" | "low";

/** The round's width, and so the face's: in a frame the face gives the frame its fifth on every side (AvatarFrame.tsx). */
const ROUND: Record<HeadSize, number> = { full: 124, card: 112, small: 76, low: 68 };
const FRAMED = 88 / 120;

/** The card's ground: the reader's own look, or none, and then it is the page's. */
export function profileSurface(c: Cosmetics): { themed: boolean; island: boolean; style: CSSProperties | undefined } {
  const look = themeLook(c);
  if (!look) return { themed: false, island: false, style: undefined };
  return { themed: true, island: true, style: lookVars(look.colors) as CSSProperties };
}

/** The ground's classes: a themed card says every older color name again in its own (app/pieces.css). */
export function surfaceClass(s: { themed: boolean }): string {
  return cn("pf-ground", s.themed && "dark-island theme-island");
}

/** One drawing repeated over its box, in the page itself (art/band.ts). The text is our own geometry and a color checked as six hex digits. */
function Laid({ woven, from, style, ...rest }: { woven: Woven; from?: "foot" | "top" } & SVGProps<SVGSVGElement> & { [data: `data-${string}`]: string | undefined }) {
  const name = `pf${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return <svg {...rest} data-looks={woven.looks} style={{ backgroundColor: woven.ground, ...style }} dangerouslySetInnerHTML={{ __html: laid(woven, name, from) }} />;
}

/** The cloth. `draws`: a new one is drawn across the one before it, so that a reader sees what they have just chosen. */
function Cloth({ woven, plain, drift, draws }: { woven: Woven; plain: boolean; drift: boolean; draws: boolean }) {
  const key = woven.ground ?? "plain";
  const [under, setUnder] = useState({ key, woven, plain });
  // Not drawn: it is there at once, and the next one is drawn over it.
  if (!draws && under.key !== key) setUnder({ key, woven, plain });
  const sheet = (w: Woven, p: boolean) => <Laid woven={w} className="pf-weave" data-plain={p ? "" : undefined} data-drift={drift ? "" : undefined} />;
  if (!draws || under.key === key) return sheet(woven, plain);
  return (
    <>
      {sheet(under.woven, under.plain)}
      <div key={key} className="pf-draw" onAnimationEnd={(e) => (e.target === e.currentTarget ? setUnder({ key, woven, plain }) : undefined)}>
        {sheet(woven, plain)}
      </div>
    </>
  );
}

/**
 * The band and its hem. `still`: as it rests, nothing plays (a small card, a tile). `bare`: without what moves, until a
 * sheet has risen. `fill`: it takes its box whole, a swatch of the cloth at the cloth's own size.
 */
export function ProfileBand({ cosmetics, still = false, bare = false, draws = false, fill = false, className }: { cosmetics: Cosmetics; still?: boolean; bare?: boolean; draws?: boolean; fill?: boolean; className?: string }) {
  const band = bandOf(cosmetics);
  const motion = !bare && isBannerMotion(cosmetics.bannerMotion) ? cosmetics.bannerMotion : null;
  const effect = !bare && isEffect(cosmetics.effect) ? cosmetics.effect : null;
  const plain = band.color === null;
  return (
    <div
      aria-hidden
      className={cn("pf-band", className)}
      data-profile-top={plain && !cosmetics.bannerUrl ? "plain" : "banner"}
      data-pictured={cosmetics.bannerUrl ? "" : undefined}
      data-still={still ? "" : undefined}
      data-fill={fill ? "" : undefined}
      // Said to the guardrails' measure (scripts/mock-check.mjs), which reads only what the page says.
      data-mock-allow="gold mirror palette"
      data-mock-why="a Community profile's band: the reader's own colors, woven; gold is a Plus member's (noGold.test.ts)"
    >
      <div className="pf-cloth">
        <Cloth woven={band.cloth} plain={plain} drift={motion === "drift"} draws={draws} />
        {cosmetics.bannerUrl ? (
          // A reader's upload on our own storage, cut to the band's three to one, whole and in its own light. It arrives whole over the cloth.
          <ArrivingImage src={cosmetics.bannerUrl} className="pf-picture" referrerPolicy="no-referrer" decoding="async" data-drift={motion === "drift" ? "" : undefined} />
        ) : null}
        {motion && motion !== "drift" && band.lit ? (
          cosmetics.bannerUrl ? (
            <span key={motion} className="pf-wash" data-light={motion} />
          ) : (
            <Fragment key={motion}>
              {band.lit.turn?.map((w) => <Laid key={w.looks ?? ""} woven={w} className="pf-weave pf-turn" />)}
              <div className="pf-lit" data-light={motion}>
                {band.lit.rest.map((w) => <Laid key={w.looks ?? ""} woven={w} className="pf-weave" />)}
              </div>
            </Fragment>
          )
        ) : null}
        {motion === "shimmer" ? <span key="sheen" className="pf-sheen" /> : null}
        {effect
          ? sceneOf(effect).map((s, i) => (
              <Laid key={`${effect}${i}`} woven={s.tile} from={s.lie === "hem" ? "foot" : "top"} className="pf-scene" data-effect={i === 0 ? effect : undefined} data-lie={s.lie} data-move={s.move} style={{ "--h": `${s.tile.h}px`, "--ms": `${s.ms}ms` } as CSSProperties} />
            ))
          : null}
      </div>
      {band.hem.map((w) => <Laid key={w.looks ?? ""} woven={w} from="top" className="pf-hem" data-plain={plain ? "" : undefined} />)}
    </div>
  );
}

/** The hem again, at the profile's own foot: only a theme ends so. */
export function ProfileFoot({ cosmetics }: { cosmetics: Cosmetics }) {
  if (!themeLook(cosmetics)) return null;
  return bandOf(cosmetics).hem.map((w) => <Laid key={w.looks ?? ""} woven={w} from="top" aria-hidden className="pf-foot" />);
}

/** The status's own quotation marks, from the reader's language ("“…”", "„…“", "« … »"). */
const MARK = "\u0001";
function quoteMarks(t: (key: string, r?: Record<string, string | number>) => string): [string, string] {
  const s = t("profile.statusLine", { status: MARK });
  const at = s.indexOf(MARK);
  return at < 0 ? ["", ""] : [s.slice(0, at), s.slice(at + MARK.length)];
}

const openRowOnMount = (el: HTMLDivElement | null) => {
  openRow(el);
};

/** A row that comes to a head already drawn opens from nothing, so that what is under it eases down and never jumps. */
function Opens({ when, children, ...rest }: { when: boolean; children: ReactNode; className?: string }) {
  if (!when) return <>{children}</>;
  return (
    <div ref={openRowOnMount} data-opening-row className="grid" {...rest}>
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

export function ProfileHead({
  profile,
  size = "full",
  actions,
  afterHandle,
  celebrating = false,
  nameAs = "h2",
  carryInto,
  statusArrives = false,
  statusHeld = false,
  still = false,
  bare = false,
  draws = false,
  round: given,
  overFace,
}: {
  profile: Pick<PublicProfile, "name" | "handle" | "avatar" | "status" | "cosmetics"> & Partial<Pick<PublicProfile, "clergy">>;
  size?: HeadSize;
  /** Beside the face, under the hem: Follow and the ⋯ menu for anyone else, Edit for your own. */
  actions?: ReactNode;
  /** After the @handle: "Follows you". */
  afterHandle?: ReactNode;
  /** A name day: the round wears a second ring for the day. */
  celebrating?: boolean;
  /** The sheet is named by this heading; a card that is not a dialog uses a p. */
  nameAs?: "h2" | "p";
  /** The picture lands here from the page the reader came from (lib/ui/routeMotion.ts, data-carry-into): this is its name. */
  carryInto?: string;
  /** The status comes after the head was drawn without it: it opens, so that nothing under it jumps (build 97 note 6). */
  statusArrives?: boolean;
  /** The feed did not say whether there is a status: its place stands from the first frame (lib/profile/openedFirst.ts, statusWay). */
  statusHeld?: boolean;
  still?: boolean;
  bare?: boolean;
  draws?: boolean;
  /** The round's width where the size's own is not it: the editor's card takes its measures from the screen (lib/profile/stage.ts). */
  round?: number;
  /** On the face itself: the editor's way to another picture. */
  overFace?: ReactNode;
}) {
  const { t } = useTranslate();
  const Name = nameAs;
  const [open, close] = quoteMarks(t);
  const framed = isDecoration(profile.cosmetics.decoration);
  const round = given ?? ROUND[size];
  const at = handleBeside(profile.name, profile.handle);
  return (
    <div className="pf-head" data-size={size} style={given ? ({ "--m": `${given}px` } as CSSProperties) : undefined}>
      <ProfileBand cosmetics={profile.cosmetics} still={still} bare={bare} draws={draws} />
      <div className="pf-row">
        <span className="pf-disc" data-framed={framed ? "" : undefined} data-day={celebrating ? "" : undefined} style={{ "--deep": bandOf(profile.cosmetics).deep } as CSSProperties}>
          <span data-carry-into={carryInto} className="inline-flex rounded-full">
            <CommunityAvatar name={profile.name} url={profile.avatar} size={framed ? round * FRAMED : round} decoration={profile.cosmetics.decoration} />
          </span>
          {overFace}
        </span>
        {actions ? <div className="pf-acts">{actions}</div> : null}
      </div>
      <div className="pf-words">
        <Name id={nameAs === "h2" ? "profile-name" : undefined} className="pf-name" {...(nameAs === "p" ? { role: "heading", "aria-level": 2 } : {})}>
          {/* A gilded name is a ground cut to its letters: room under the line, or the foot of a g is cut with it. A long
              name of one word goes over lines. */}
          <span
            {...READERS_WORDS}
            className={cn("-mb-[0.15em] min-w-0 max-w-full pb-[0.15em] [overflow-wrap:anywhere]", nameColorClass(profile.cosmetics.nameColor))}
            data-mock-allow={profile.cosmetics.nameColor ? "gold" : undefined}
            data-mock-why={profile.cosmetics.nameColor ? "the color a Plus member chose for their name (lib/profile/cosmetics.ts)" : undefined}
          >
            {profile.name}
          </span>
          {profile.clergy ? <ClergySeal mark={profile.clergy.rank ?? "clergy"} size={22} /> : null}
        </Name>
        {at || afterHandle ? (
          // "Follows you" comes with the viewer's standing: it fades in after the handle, where nothing has to move for it.
          <Opens when={!at}>
            <p className="pf-handle ui-line">
              {/* A handle is Latin letters by its rule (lib/profile/handle.ts), so it runs left to right on a page that does not. */}
              {at ? <span dir="ltr" className="[overflow-wrap:anywhere]">@{at}</span> : null}
              {afterHandle ? (
                <span className="pf-fade whitespace-nowrap">
                  {at ? <span aria-hidden>· </span> : null}
                  {afterHandle}
                </span>
              ) : null}
            </p>
          </Opens>
        ) : null}
        {profile.status ? (
          <Opens when={statusArrives && !statusHeld}>
            <p data-profile-status="" className={cn("pf-status ui-text", statusHeld && "pf-fade pf-status-place")}>
              <span className="sr-only">{t("profile.statusAria", { status: profile.status })}</span>
              {/* Their words run as their own first letter does, never as the page. */}
              <span aria-hidden dir="auto">
                {open}
                <SymbolText text={profile.status} />
                {close}
              </span>
            </p>
          </Opens>
        ) : statusHeld ? (
          <div data-profile-status="" aria-hidden className="pf-status-place" />
        ) : null}
      </div>
    </div>
  );
}
