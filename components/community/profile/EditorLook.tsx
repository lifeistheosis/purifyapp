"use client";

import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";

import { CommunityAvatar } from "@/components/community/CommunityAvatar";
import { bandOf } from "@/components/community/profile/art/band";
import { BadgeMark, BannerMark, EffectMark, FrameMark, NameMark, ThemeMark } from "@/components/community/profile/EditorMarks";
import { PIECES, PieceTile, TileFace, type Plate } from "@/components/community/profile/PieceTile";
import { Medal } from "@/components/community/profile/ProfileBadges";
import { ProfileBand, profileSurface, surfaceClass } from "@/components/community/profile/ProfileHead";
import { READERS_WORDS } from "@/components/community/readersWords";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ArrivingImage } from "@/components/ui/ArrivingImage";
import { Picture } from "@/components/ui/icons/Picture";
import { Plus } from "@/components/ui/icons/Plus";
import { Wind } from "@/components/ui/icons/Wind";
import { cn } from "@/lib/cn";
import { isBadgeId, type BadgeId } from "@/lib/profile/badges";
import {
  BANNER_COLORS,
  BANNER_MOTIONS,
  DECORATIONS,
  EFFECTS,
  GREYS,
  NAME_COLORS,
  SEASONAL_DECORATIONS,
  SEASONAL_EFFECTS,
  THEMES,
  normalizeHex,
  type Cosmetics,
} from "@/lib/profile/cosmetics";
import { nameColorClass } from "@/lib/profile/nameColor";
import { tabForKey } from "@/lib/ui/sectionTabs";

/**
 * How a profile looks, one part at a time (N42): a row of tools held under the card, and the choices of the one that is open
 * beside each other in one grid, each drawn on the reader's own card as it is now. A tap is on the card at once, and the
 * card never leaves, so that two choices are compared by tapping one and then the other.
 *
 * Only the open tool's tiles are drawn, and each stands as it will rest: what plays, plays on the card (N47).
 *
 * What is free comes first; then one quiet line, and what comes with Purify Plus. Everything can be tried on.
 */

/** What of a draft is its look (ProfileEditor.tsx). */
export type LookDraft = {
  bannerColor: string | null;
  /** Whether the reader's own picture is on the band. A cloth chosen takes its place, and it comes back with a tap until the choice is saved. */
  picture: boolean;
  themePrimary: string | null;
  themeAccent: string | null;
  decoration: string | null;
  effect: string | null;
  nameColor: string | null;
  bannerMotion: string | null;
  hiddenBadges: string[];
};

export const TOOLS = ["banner", "theme", "frame", "effect", "motion", "name", "badges"] as const;
export type Tool = (typeof TOOLS)[number];

const MARKS: Record<Tool, () => ReactNode> = { banner: BannerMark, theme: ThemeMark, frame: FrameMark, effect: EffectMark, motion: () => <Wind size={24} strokeWidth={1.6} />, name: NameMark, badges: BadgeMark };
const SHORT: Record<Tool, string> = { banner: "shop.storeBanner", theme: "profileNew.theme", frame: "profileNew.frame", effect: "profileNew.effect", motion: "settings.motion", name: "prayers.diptychs.name", badges: "profile.tabBadges" };
const WHOLE: Record<Tool, string> = { banner: "profile.bannerColor", theme: "profile.theme", frame: "profile.frame", effect: "profile.effect", motion: "profile.bannerMotion", name: "profile.nameColor", badges: "profile.badgesShown" };

/** Said to the guardrails' measure (scripts/mock-check.mjs), which reads only what the page says. */
const SAMPLES = {
  "data-mock-allow": "gold palette picture mirror",
  "data-mock-why": "samples of a reader's own colors, shown as they are on every look; gold is a Plus member's to wear (noGold.test.ts)",
};

/** The row of tools. `panel` is the id of what it opens. */
export function LookTools({ tools, tool, onTool, panel }: { tools: readonly Tool[]; tool: Tool; onTool: (tool: Tool) => void; panel: string }) {
  const { t } = useTranslate();
  const row = useRef<HTMLDivElement>(null);
  // The open one is seen whole, wherever it stands in the row.
  useEffect(() => {
    const el = row.current;
    const open = el?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!el || !open) return;
    const r = el.getBoundingClientRect();
    const b = open.getBoundingClientRect();
    const past = b.left < r.left + 12 ? b.left - r.left - 28 : b.right > r.right - 12 ? b.right - r.right + 28 : 0;
    if (past) el.scrollBy({ left: past, behavior: "smooth" });
  }, [tool]);
  const onKey = (e: KeyboardEvent) => {
    const to = tabForKey(e.key, tools.indexOf(tool), tools.length, document.documentElement.dir === "rtl");
    if (to === null) return;
    e.preventDefault();
    onTool(tools[to]);
    row.current?.querySelectorAll<HTMLElement>('[role="tab"]')[to]?.focus({ preventScroll: true });
  };
  return (
    <div ref={row} role="tablist" aria-label={t("picture.tab.look")} className="pe-tools">
      {tools.map((id) => {
        const Mark = MARKS[id];
        return (
          <button key={id} type="button" role="tab" id={`pe-tool-${id}`} aria-selected={tool === id} aria-controls={panel} tabIndex={tool === id ? 0 : -1} onClick={() => onTool(id)} onKeyDown={onKey} data-tool={id}>
            <Mark />
            <span>{t(SHORT[id])}</span>
          </button>
        );
      })}
    </div>
  );
}

/** A theme as this card would stand in it: its ground, the cloth and the hem, the face and two lines of words. */
function ThemeCard({ cosmetics, face }: { cosmetics: Cosmetics; face: { name: string; url: string | null } }) {
  return (
    <span aria-hidden className="pe-mini">
      <span className="pe-mini-band">
        <ProfileBand cosmetics={{ ...cosmetics, bannerUrl: null, effect: null, bannerMotion: null }} still fill />
      </span>
      <span className="pe-mini-face">
        <CommunityAvatar name={face.name} url={face.url} size={32} />
      </span>
      <i className="pe-mini-name" />
      <i className="pe-mini-line" />
      <i className="pe-mini-dot" />
    </span>
  );
}

/** A color of the reader's own: the phone's own picker, under a tile like the rest. */
function OwnColor({ on, label, value, high, plate, onChange, children }: { on: boolean; label: string; value: string; high: number; plate: Plate; onChange: (hex: string) => void; children?: ReactNode }) {
  return (
    <label className="pe-tile relative cursor-pointer" data-piece="" data-own="">
      <TileFace on={on} label={label} high={high} plate={plate}>
        {children ?? <Plus size={22} aria-hidden />}
      </TileFace>
      <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="absolute inset-0 size-full cursor-pointer opacity-0" />
    </label>
  );
}

/** Where the color picker starts while no color is chosen: Smoke, the second of the four greys (gold is Plus only). */
const NO_BANNER = "#3a3a40";
const NO_THEME = { primary: "#5b3a6e", accent: "#141018" };

export function LookTiles({
  tool,
  draft,
  set,
  cosmetics,
  face,
  subscribed,
  badges,
  picture,
  dayOf,
  onUnlock,
}: {
  tool: Tool;
  draft: LookDraft;
  set: (patch: Partial<LookDraft>) => void;
  /** The card as it stands now, with what is being tried on. */
  cosmetics: Cosmetics;
  face: { name: string; url: string | null };
  subscribed: boolean;
  /** The badges that may be kept off. */
  badges: readonly { id: string }[];
  /** The reader's own banner picture, as the website has it, the way to send another, and the way back to this one. */
  picture: { url: string | null; busy: boolean; onChoose: () => void; onBack: () => void };
  /** Under a season's name: that it is here, or its day. */
  dayOf: (id: string) => { day: string; spoken?: string };
  /** To Plus, or nothing while the strip at the foot offers it. */
  onUnlock: (() => void) | null;
}) {
  const { t } = useTranslate();
  const surface = profileSurface(cosmetics);
  const plate: Plate = { className: surfaceClass(surface), style: surface.style };
  const plus = subscribed ? "" : ` · ${t("profile.plusTag")}`;
  const band = (own: Partial<Cosmetics>) => <ProfileBand cosmetics={{ ...cosmetics, bannerUrl: null, effect: null, bannerMotion: null, ...own }} still fill />;
  const grid = (children: ReactNode, more?: Record<string, string>) => (
    <div className={PIECES} {...SAMPLES} {...more}>
      {children}
    </div>
  );
  const none = t("profile.none");

  const plusLine = subscribed ? null : (
    <div className="pe-plus">
      <p className="ui-caption">{t("profile.plusBody")}</p>
      {onUnlock ? (
        <button type="button" onClick={onUnlock} className="tap-press hit-44 ui-quiet ui-small">
          {t("profile.plusUnlock")}
        </button>
      ) : null}
    </div>
  );
  // What is free, then what comes with Plus: one set for a member, and for anyone else the line between them.
  const sets = (free: ReactNode, withPlus: ReactNode) =>
    subscribed ? (
      grid(
        <>
          {free}
          {withPlus}
        </>,
      )
    ) : (
      <>
        {grid(free)}
        {plusLine}
        {grid(withPlus)}
      </>
    );
  const seasons = (
    <div className="pe-season">
      <p className="pe-label">{t("profile.seasonal")}</p>
      <p className="ui-caption">{t("profile.seasonalHint")}</p>
    </div>
  );

  if (tool === "banner") {
    const known = GREYS.some((g) => g.primary === draft.bannerColor) || BANNER_COLORS.some((c) => c.hex === draft.bannerColor);
    const own = known ? null : draft.bannerColor;
    // The reader's own picture lies over the cloth, so while it is on no cloth is the one chosen, and a cloth tapped takes
    // its place on the card at once. The picture waits on its own tile, a tap away, until the choice is saved.
    const cloth = (color: string | null, label: string) => (
      <PieceTile key={color ?? "none"} high={68} on={!draft.picture && (draft.bannerColor || null) === color} label={label} plate={plate} onClick={() => set({ bannerColor: color, picture: false })}>
        {band({ bannerColor: color })}
      </PieceTile>
    );
    return (
      <div role="radiogroup" aria-label={t(WHOLE.banner)} className="pe-set">
        {sets(
          <>
            {cloth(null, none)}
            {GREYS.map((g) => cloth(g.primary, t(`profile.color.${g.id}`)))}
          </>,
          <>
            {BANNER_COLORS.map((c) => cloth(c.hex, t(`profile.color.${c.id}`)))}
            <OwnColor high={68} on={own !== null && !draft.picture} label={`${t("profile.customColor")}${plus}`} value={draft.bannerColor ?? NO_BANNER} plate={plate} onChange={(hex) => set({ bannerColor: normalizeHex(hex), picture: false })}>
              {own ? band({ bannerColor: own }) : undefined}
            </OwnColor>
            <PieceTile
              as="toggle"
              high={68}
              on={draft.picture}
              label={picture.busy ? t("profile.bannerUploading") : t("profile.bannerPicture")}
              plate={plate}
              onClick={picture.url && !draft.picture ? picture.onBack : picture.onChoose}
            >
              {picture.url ? (
                // The reader's own upload, as it lies on their band.
                <ArrivingImage src={picture.url} referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <Picture size={22} aria-hidden />
              )}
            </PieceTile>
          </>,
        )}
        {draft.picture ? (
          <div className="pe-plus">
            <p className="ui-caption">{t("profile.bannerHint")}</p>
            <button type="button" onClick={() => set({ picture: false })} disabled={picture.busy} className="ui-quiet">
              {t("profile.bannerRemove")}
            </button>
          </div>
        ) : null}
      </div>
    );
  }

  if (tool === "theme") {
    const themed = (primary: string | null, accent: string | null): Cosmetics => ({ ...cosmetics, themePrimary: primary, themeAccent: accent });
    const tile = (id: string, label: string, primary: string | null, accent: string | null) => {
      const c = themed(primary, accent);
      const own = profileSurface(c);
      return (
        <PieceTile
          key={id}
          high={92}
          on={draft.themePrimary === primary && draft.themeAccent === accent}
          label={label}
          plate={{ className: surfaceClass(own), style: own.style }}
          onClick={() => set({ themePrimary: primary, themeAccent: accent })}
        >
          <ThemeCard cosmetics={c} face={face} />
        </PieceTile>
      );
    };
    const known = [...GREYS, ...THEMES].some((th) => th.primary === draft.themePrimary && th.accent === draft.themeAccent);
    const own = draft.themePrimary && draft.themeAccent && !known;
    const a = (own && draft.themePrimary) || NO_THEME.primary;
    const b = (own && draft.themeAccent) || NO_THEME.accent;
    const worn = profileSurface(themed(a, b));
    return (
      <div role="radiogroup" aria-label={t(WHOLE.theme)} className="pe-set">
        {sets(
          <>
            {tile("none", none, null, null)}
            {GREYS.map((g) => tile(g.id, t(`profile.color.${g.id}`), g.primary, g.accent))}
          </>,
          <>
            {THEMES.map((th) => tile(th.id, t(`profile.theme.${th.id}`), th.primary, th.accent))}
            {/* Two fields, top and foot, on one tile of the same card. */}
            <div className="pe-tile relative" role="group" aria-label={`${t("profile.customTheme")}${plus}`} data-piece="" data-own="">
              <TileFace on={Boolean(own)} label={t("profile.customTheme")} high={92} plate={{ className: surfaceClass(worn), style: worn.style }}>
                <ThemeCard cosmetics={themed(a, b)} face={face} />
              </TileFace>
              <span className="pe-two" style={{ height: 92 }}>
                {[a, b].map((v, i) => (
                  <label key={i}>
                    <span aria-hidden style={{ background: v }} />
                    <span className="sr-only">{t("profile.customTheme")}</span>
                    <input type="color" value={v} onChange={(e) => set(i ? { themePrimary: a, themeAccent: normalizeHex(e.target.value) } : { themePrimary: normalizeHex(e.target.value), themeAccent: b })} />
                  </label>
                ))}
              </span>
            </div>
          </>,
        )}
      </div>
    );
  }

  if (tool === "frame") {
    const deep: Plate = { className: "", style: { background: bandOf(cosmetics).deep } };
    const tile = (d: (typeof DECORATIONS)[number] | (typeof SEASONAL_DECORATIONS)[number], season?: { day: string; spoken?: string }) => (
      <PieceTile key={d} high={84} on={draft.decoration === d} label={t(`profile.frameName.${d}`)} {...season} plate={deep} onClick={() => set({ decoration: d })}>
        <CommunityAvatar name={face.name} url={face.url} size={52} decoration={d} />
      </PieceTile>
    );
    return (
      <div role="radiogroup" aria-label={t(WHOLE.frame)} className="pe-set">
        {plusLine}
        {grid(
          <>
            <PieceTile high={84} on={!draft.decoration} label={none} plate={plate} onClick={() => set({ decoration: null })}>
              <CommunityAvatar name={face.name} url={face.url} size={62} />
            </PieceTile>
            {DECORATIONS.map((d) => tile(d))}
          </>,
        )}
        {seasons}
        {grid(SEASONAL_DECORATIONS.map((d) => tile(d, dayOf(d))))}
      </div>
    );
  }

  if (tool === "effect") {
    const tile = (fx: (typeof EFFECTS)[number] | (typeof SEASONAL_EFFECTS)[number], season?: { day: string; spoken?: string }) => (
      <PieceTile key={fx} high={112} on={draft.effect === fx} label={t(`profile.effectName.${fx}`)} {...season} plate={plate} onClick={() => set({ effect: fx })}>
        {band({ effect: fx })}
      </PieceTile>
    );
    return (
      <div role="radiogroup" aria-label={t(WHOLE.effect)} className="pe-set">
        {plusLine}
        {grid(
          <>
            <PieceTile high={112} on={!draft.effect} label={none} plate={plate} onClick={() => set({ effect: null })}>
              {band({})}
            </PieceTile>
            {EFFECTS.map((fx) => tile(fx))}
          </>,
        )}
        {seasons}
        {grid(SEASONAL_EFFECTS.map((fx) => tile(fx, dayOf(fx))))}
      </div>
    );
  }

  if (tool === "motion") {
    return (
      <div role="radiogroup" aria-label={t(WHOLE.motion)} className="pe-set">
        {plusLine}
        {grid(
          [null, ...BANNER_MOTIONS].map((m) => (
            <PieceTile key={m ?? "none"} high={84} on={draft.bannerMotion === m} label={m ? t(`profile.bannerMotionName.${m}`) : none} plate={plate} onClick={() => set({ bannerMotion: m })}>
              {band({ bannerMotion: m })}
            </PieceTile>
          )),
          { "data-wide": "" },
        )}
      </div>
    );
  }

  if (tool === "name") {
    const first = face.name.trim().split(/\s+/)[0] || "Aa";
    return (
      <div role="radiogroup" aria-label={t(WHOLE.name)} className="pe-set">
        {plusLine}
        {grid(
          [null, ...NAME_COLORS].map((c) => (
            <PieceTile key={c ?? "none"} high={60} on={draft.nameColor === c} label={c ? t(`profile.nameColorName.${c}`) : none} plate={plate} onClick={() => set({ nameColor: c })}>
              <span {...READERS_WORDS} dir="auto" className={cn("pe-own-name", nameColorClass(c))}>
                {first}
              </span>
            </PieceTile>
          )),
          { "data-wide": "" },
        )}
      </div>
    );
  }

  return (
    <div role="group" aria-label={t(WHOLE.badges)} className="pe-set">
      {plusLine}
      <p className="ui-line">{t("profile.badgesShownHint")}</p>
      {grid(
        badges
          .filter((b): b is { id: BadgeId } => isBadgeId(b.id))
          .map((b) => {
            const shown = !draft.hiddenBadges.includes(b.id);
            return (
              <PieceTile
                key={b.id}
                as="toggle"
                high={84}
                on={shown}
                label={t(`profile.badge.${b.id}`)}
                plate={plate}
                onClick={() => set({ hiddenBadges: shown ? [...draft.hiddenBadges, b.id] : draft.hiddenBadges.filter((x) => x !== b.id) })}
                mark="check"
                className={shown ? undefined : "pe-off"}
              >
                <Medal id={b.id} size={56} />
              </PieceTile>
            );
          }),
      )}
    </div>
  );
}
