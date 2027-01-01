"use client";

// Words as a picture, made to the reader's taste (1.8, the owner's "mix of A
// and B" of round 11: Homebase/boards/purify-master/variants/
// 16b-verse-picture-AB.html, r18/choose/11b). Share on the Verse of the Day
// opens this one sheet: the picture as it will be sent, then three tabs.
//
//   Look   Light, Horizon, Christ, Trinity, Plain, and the reader's own photo
//          last, chosen on the phone and drawn there, never sent anywhere.
//   Words  the reading serif, a sans or bold capitals; their size; the
//          reference and the cross on or off; left or centre.
//   Size   Story 9:16, Square, Post 4:5.
//
// Then Save and Share. The foot of every picture reads "Purify App". With
// the Christ or the Trinity look the icon stands whole above the words, and
// the cross cannot be put over it.
//
// It takes any words with a line under them (lib/share/verseCard.ts,
// PictureWords), so a saint's words and his name open it the same way;
// `referenceLabel` names the switch for that line.
//
// Given whose words they are (`quote`: a saint's, a council's, a saying of
// the Desert Fathers), the Look tab is theirs (1.8, round 3 r3-11 and r3-11b,
// the owner's "Let's do all of them. A, B, and C."): a Layout row of three
// tiles, Portrait, Page and Seal, each drawing the words in that layout, and
// under it a row of round swatches, one for each look, the chosen one ringed
// white, scrolling sideways. Changing the layout keeps the look; changing the
// look keeps the layout. Words and Size stay as they are; the cross and the
// alignment are the Portrait's own, so on the Page and the Seal they rest.
//
// VerseCardActions loads it on the first tap of Share (next/dynamic), so
// Today carries no canvas for a reader who never shares.

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Plus } from "@/components/ui/icons/Plus";
import { Sheet } from "@/components/ui/Sheet";
import { cn } from "@/lib/cn";
import { cardLead } from "@/lib/share/cardFace";
import {
  loadPicture,
  lookSrc,
  paintPrepared,
  paintPreparedQuote,
  paintQuoteSwatch,
  paintTile,
  preparePicture,
  prepareQuote,
  readPhoto,
  renderQuoteCard,
  renderVerseCard,
  swatchPlate,
  type LoadedImage,
} from "@/lib/share/drawVerseCard";
import { saveImage, shareImage } from "@/lib/share/shareImage";
import { copyText as putOnClipboard } from "@/lib/ui/copyText";
import {
  DEFAULT_STYLE,
  FLOWER_PLATES,
  FONT_ORDER,
  LAYOUT_KEYS,
  LAYOUT_ORDER,
  LOOKS,
  QUOTE_LOOKS,
  QUOTE_STYLE,
  SHAPES,
  SHAPE_ORDER,
  SHAPE_RATIOS,
  TEXT_SCALES,
  YOURS,
  cardFileName,
  lookOf,
  type Font,
  type Look,
  type PictureStyle,
  type PictureWords,
  type QuoteLayout,
  type QuoteLook,
  type QuoteSubject,
  type Shape,
} from "@/lib/share/verseCard";

/** The preview is drawn at half the picture's size: sharp on a phone, a quarter of the pixels. */
const PREVIEW_SCALE = 0.5;
/** A look's tile, as the design draws it, and how many pixels it is drawn with. */
const TILE = 50;
const TILE_SCALE = 3;
/** A layout's tile, as r3-11b draws it: its picture 38 wide and 44 tall, a post cut at its foot. */
const LAYOUT_TILE = { width: 38, height: 44 };
/** A look's round swatch, 46 across. */
const SWATCH = 46;

type Tab = "look" | "words" | "size";
/**
 * One tab's controls in the panel's single cell, stacked with the other two
 * (build 97 note 9). A tab not shown keeps its room and is unseen, unread by
 * a screen reader and out of reach of a finger or the keyboard.
 */
function TabLayer({ on, children }: { on: boolean; children: ReactNode }) {
  return (
    <div className={cn("col-start-1 row-start-1 min-w-0", on ? undefined : "invisible")} aria-hidden={on ? undefined : true} inert={!on}>
      {children}
    </div>
  );
}

const TABS: readonly { id: Tab; key: string }[] = [
  { id: "look", key: "picture.tab.look" },
  { id: "words", key: "picture.tab.words" },
  { id: "size", key: "ui.size" },
];
const FONT_KEYS: Record<Font, string> = { serif: "bible.fontSerif", sans: "settings.fontSans", caps: "picture.font.caps" };
const SHAPE_KEYS: Record<Shape, string> = { story: "picture.shape.story", square: "picture.shape.square", post: "picture.shape.post" };

/** A choice that is on: white, softly lit (the owner's accent, never yellow). */
const ON = "reader-lit bg-paper font-semibold text-night";

/** The sheet, with no first look that must stay in the app: a picture held in Greece or Italy (lib/share/cardFace.ts). */
export function PictureSheet(props: Parameters<typeof Choices>[0]) {
  return <Choices {...props} lead={cardLead(props.lead)} />;
}

function Choices({
  open,
  onClose,
  words,
  title,
  name,
  caption,
  referenceLabel,
  lead,
  leadLabel,
  opens,
  carriesLink = false,
  quote,
  layer,
}: {
  open: boolean;
  onClose: () => void;
  /**
   * Over a sheet that already stands at z-[80] (components/ui/Sheet.tsx):
   * a Community profile's verse card opens it over the profile.
   */
  layer?: "over-player";
  /** The words and the line under them. Keep it the same object while they are the same: the preview is drawn again when it changes. */
  words: PictureWords;
  /** The sheet's name: "Verse picture". */
  title: string;
  /** What the file is named for: the reference, or whose words they are. */
  name: string;
  /** Sent with the picture, where the share sheet takes words too. */
  caption: string;
  /** The switch for the line under the words, by its name. "Reference" by default. */
  referenceLabel?: string;
  /**
   * A look of the words' own, first in the row and chosen as the sheet
   * opens: a Father's portrait over his words (lib/share/verseCard.ts,
   * portraitLook), from the Fathers' deck on a doctrine's page.
   */
  lead?: Look;
  /** The name under the lead look's tile. */
  leadLabel?: string;
  /** With `lead`, how a picture that is no verse opens: an invitation's letter and shape (lib/parishes/invite.ts). */
  opens?: Partial<PictureStyle>;
  /**
   * The caption holds the address the picture is sent for. A computer's browser can only save a picture, with no words
   * beside it, so there the caption is put on the clipboard for the reader to paste.
   */
  carriesLink?: boolean;
  /**
   * Whose words these are (lib/share/verseCard.ts, QuoteSubject): with it the
   * sheet offers the quote's own layouts and looks in place of the verse's,
   * and opens on his portrait, on Night, as a post. Keep it the same object
   * while it is the same, as `words`.
   */
  quote?: QuoteSubject;
}) {
  const { t } = useTranslate();
  const id = useId();
  const [style, setStyle] = useState<PictureStyle>(() => (quote ? QUOTE_STYLE : lead ? { ...DEFAULT_STYLE, look: lead.id, ...opens } : DEFAULT_STYLE));
  const [tab, setTab] = useState<Tab>("look");
  const [photo, setPhoto] = useState<LoadedImage | null>(null);
  const [fits, setFits] = useState(true);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  // Held as state, not a ref: the sheet mounts what it holds a render after
  // it opens, and the preview is drawn when its canvas is there.
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const shape = SHAPES[style.shape];
  const icon = !quote && lookOf(style.look).kind === "icon";
  // The cross and the alignment are the Portrait's: the Page is set from its margin under its plate, the Seal is its own mark.
  const portraitOnly = Boolean(quote) && (style.layout ?? "portrait") !== "portrait";

  const change = (patch: Partial<PictureStyle>) => {
    setStatus(null);
    setStyle((now) => ({ ...now, ...patch }));
  };

  // The preview, drawn when its canvas is mounted and again whenever the
  // words, the style, the photo or whose words they are change.
  useEffect(() => {
    if (!canvas) return;
    let live = true;
    const drawn = quote
      ? prepareQuote(words, quote, style).then((prepared) => {
          if (live && prepared) paintPreparedQuote(canvas, prepared, PREVIEW_SCALE);
          return Boolean(prepared);
        })
      : preparePicture(words, style, { photo }).then((prepared) => {
          if (live && prepared) paintPrepared(canvas, prepared, PREVIEW_SCALE);
          return Boolean(prepared);
        });
    void drawn.then((fitted) => {
      if (live) setFits(fitted);
    });
    return () => {
      live = false;
    };
  }, [canvas, words, style, photo, quote]);

  async function pickPhoto(file: File | undefined) {
    if (!file) return;
    const read = await readPhoto(file);
    if (!read) {
      setStatus(t("picture.photoFailed"));
      return;
    }
    setPhoto(read);
    change({ look: YOURS.id });
  }

  function chooseYours() {
    if (photo && style.look !== YOURS.id) change({ look: YOURS.id });
    // No photo yet, or a second tap on the chosen one: pick one from the phone.
    else fileRef.current?.click();
  }

  async function send(how: "save" | "share") {
    if (busy) return;
    setBusy(true);
    setStatus(null);
    try {
      const picture = quote ? await renderQuoteCard(words, quote, style) : await renderVerseCard(words, style, { photo });
      if (!picture) {
        setStatus(t("today.verse.couldNotMakePicture"));
        return;
      }
      const file = cardFileName(name);
      const outcome = how === "save" ? await saveImage(picture, file, caption) : await shareImage(picture, file, caption);
      if (outcome === "shared") onClose();
      else if (outcome === "saved") {
        const copied = carriesLink && (await putOnClipboard(caption).catch(() => false));
        setStatus(copied ? `${t("today.verse.pictureSaved")} · ${t("common.linkCopied")}` : t("today.verse.pictureSaved"));
      }
      else if (outcome === "failed") setStatus(t("today.verse.couldNotMakePicture"));
    } catch {
      setStatus(t("today.verse.couldNotMakePicture"));
    } finally {
      setBusy(false);
    }
  }

  // Arrow keys move along the tabs, as a tab list does.
  function onTabKey(e: KeyboardEvent<HTMLButtonElement>, at: number) {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (at + step + TABS.length) % TABS.length;
    setTab(TABS[next].id);
    tabRefs.current[next]?.focus();
  }

  // Save and Share, and the line that says the picture was saved, held at the sheet's foot: at the
  // phone's largest text the sheet meets its 85% cap, and the body above them scrolls while they stay
  // in view, the picture keeping its size (the old sheet hid 46px under its fold, and scrolled them).
  // The room is the sheet's as it was: 14px over them (4px of it the body's, the reach of the Words
  // tab's 44px switches, hit-44, so the body does not scroll by them), 20px under the line.
  const actions = (
    <div className="px-4 pb-5 pt-2.5">
      <div className="grid grid-cols-[1fr_1.6fr] gap-2.5">
        <button
          type="button"
          disabled={!fits || busy}
          onClick={() => void send("save")}
          className="tap-press h-[50px] rounded-pill border border-paper/20 font-sans text-[15px] font-semibold text-paper disabled:opacity-40"
        >
          {t("common.save")}
        </button>
        <button
          type="button"
          disabled={!fits || busy}
          onClick={() => void send("share")}
          className={cn("tap-press h-[50px] rounded-pill font-sans text-[15px] disabled:opacity-40", ON)}
        >
          {t("common.share")}
        </button>
      </div>
      <p role="status" aria-live="polite" className="mt-2 min-h-[18px] text-center font-sans text-caption text-paper/70">
        {status}
      </p>
    </div>
  );

  return (
    <Sheet open={open} onClose={onClose} title={title} openFull desktop layer={layer} foot={actions} bodyClassName="!pb-1">
      {/* The picture, as it will be sent. */}
      <div className="relative flex justify-center pt-1">
        <canvas
          ref={setCanvas}
          width={shape.width * PREVIEW_SCALE}
          height={shape.height * PREVIEW_SCALE}
          role="img"
          aria-label={t("picture.preview")}
          className={cn(
            "block h-[min(348px,36dvh)] w-auto max-w-full rounded-[14px] bg-night-deep shadow-[0_18px_40px_rgba(0,0,0,0.6)] motion-safe:transition-opacity",
            !fits && "opacity-25",
          )}
        />
        {!fits ? (
          <p role="status" className="absolute inset-x-6 top-1/2 -translate-y-1/2 text-center font-sans text-detail font-semibold text-paper">
            {t("picture.tooLong")}
          </p>
        ) : null}
      </div>

      <div role="tablist" aria-label={title} className="mt-3 flex gap-1 rounded-pill bg-paper/[0.06] p-1">
        {TABS.map((item, at) => (
          <button
            key={item.id}
            ref={(el) => {
              tabRefs.current[at] = el;
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${item.id}`}
            aria-selected={tab === item.id}
            aria-controls={`${id}-panel`}
            tabIndex={tab === item.id ? 0 : -1}
            onClick={() => setTab(item.id)}
            onKeyDown={(e) => onTabKey(e, at)}
            // On paper the preview's shadow falls across the row, so a tab not
            // chosen is inked at 80 there: at the faint share "Words" read
            // 4.11:1 and "Size" 4.32 on Light and the light looks, by the
            // pixels (build 95, named by Updates 4).
            className={cn(
              "tap-press hit-44 h-9 flex-1 rounded-pill font-sans text-detail",
              tab === item.id ? ON : "text-paper/60 [html[data-reading-mode=parchment]_&]:text-paper/80",
            )}
          >
            {t(item.key)}
          </button>
        ))}
      </div>

      {/* The three tabs share the panel's one cell, so it stands as tall as the tallest of them in every
          language and at every text size, and the sheet, its title and the picture stand still when the
          tab changes (build 97 note 9: Words was taller than the old floor of 136px and the sheet grew up). */}
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${tab}`} className="mt-3.5 grid min-h-[136px]">
        <TabLayer on={tab === "look"}>
          {quote ? (
            <QuoteLooks
              words={words}
              quote={quote}
              style={style}
              onLayout={(layout) => change({ layout })}
              onLook={(look) => change({ look })}
            />
          ) : (
            <>
              <div role="group" aria-label={t("picture.tab.look")} className="no-scrollbar -mx-1 flex justify-between gap-1 overflow-x-auto px-1">
                {lead ? (
                  <LookTile
                    look={lead}
                    image={null}
                    on={style.look === lead.id}
                    label={leadLabel ?? ""}
                    onClick={() => change({ look: lead.id })}
                  />
                ) : null}
                {LOOKS.map((look) => (
                  <LookTile
                    key={look.id}
                    look={look}
                    image={null}
                    on={style.look === look.id}
                    label={look.nameKey ? t(look.nameKey) : ""}
                    onClick={() => change({ look: look.id })}
                  />
                ))}
                <LookTile
                  look={YOURS}
                  image={photo}
                  on={style.look === YOURS.id}
                  label={t("picture.look.yours")}
                  onClick={chooseYours}
                >
                  {photo ? null : <Plus size={20} />}
                </LookTile>
              </div>
              {style.look === YOURS.id ? <p className="mt-3 text-center font-sans text-caption text-paper/55">{t("picture.photoNote")}</p> : null}
            </>
          )}
        </TabLayer>
        <TabLayer on={tab === "words"}>
          <>
            <div role="group" aria-label={t("bible.typeface")} className="flex gap-2.5">
              {FONT_ORDER.map((font) => (
                <button
                  key={font}
                  type="button"
                  aria-pressed={style.font === font}
                  aria-label={t(FONT_KEYS[font])}
                  onClick={() => change({ font })}
                  style={{ fontFamily: font === "serif" ? "var(--font-serif)" : "var(--font-sans)", fontWeight: font === "caps" ? 800 : 500 }}
                  className={cn(
                    "tap-press h-12 flex-1 rounded-[14px] border text-[22px] text-paper",
                    style.font === font ? "reader-lit border-2 border-paper" : "border-paper/15",
                  )}
                >
                  {font === "caps" ? "AA" : "Aa"}
                </button>
              ))}
            </div>
            <div className="mt-2 flex items-center gap-3">
              <span aria-hidden className="font-sans text-caption text-paper/55">
                A
              </span>
              <input
                type="range"
                min={0}
                max={TEXT_SCALES.length - 1}
                step={1}
                value={style.size}
                aria-label={t("bible.textSize")}
                onChange={(e) => change({ size: Number(e.target.value) })}
                className="picture-range flex-1"
                style={{ "--filled": `${(style.size / (TEXT_SCALES.length - 1)) * 100}%` } as CSSProperties}
              />
              <span aria-hidden className="font-sans text-base text-paper/55">
                A
              </span>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <Choice on={style.reference} onClick={() => change({ reference: !style.reference })}>
                {referenceLabel ?? t("picture.reference")}
              </Choice>
              {/* Never over an icon: with Christ or the Trinity the cross is off and cannot be put on. */}
              <Choice on={style.cross && !icon && !portraitOnly} disabled={icon || portraitOnly} onClick={() => change({ cross: !style.cross })}>
                {t("picture.cross")}
              </Choice>
              <span role="group" aria-label={t("picture.align")} className="flex gap-2">
                <Choice on={style.align === "left" && !portraitOnly} disabled={portraitOnly} onClick={() => change({ align: "left" })}>
                  {t("picture.left")}
                </Choice>
                <Choice on={style.align === "center" && !portraitOnly} disabled={portraitOnly} onClick={() => change({ align: "center" })}>
                  {t("picture.centre")}
                </Choice>
              </span>
            </div>
          </>
        </TabLayer>
        <TabLayer on={tab === "size"}>
          <div role="group" aria-label={t("ui.size")} className="flex flex-wrap justify-center gap-2 pt-2">
            {SHAPE_ORDER.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={style.shape === s}
                onClick={() => change({ shape: s })}
                className={cn(
                  "tap-press hit-44 h-10 rounded-pill px-4 font-sans text-detail",
                  style.shape === s ? ON : "border border-paper/20 text-paper/80",
                )}
              >
                {t(SHAPE_KEYS[s])}
                <span className={cn("ms-1.5 font-normal tabular-nums", style.shape === s ? "text-night/62" : "text-paper/45")}>{SHAPE_RATIOS[s]}</span>
              </button>
            ))}
          </div>
        </TabLayer>
      </div>

      {/* The reader's own photo: read here, drawn here, never sent. */}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          void pickPhoto(file);
        }}
      />
    </Sheet>
  );
}

/** A look's tile with its name under it: the look itself, drawn small. */
function LookTile({
  look,
  image,
  on,
  label,
  onClick,
  children,
}: {
  look: Look;
  /** The reader's photo, for their own look. */
  image: LoadedImage | null;
  on: boolean;
  label: string;
  onClick: () => void;
  /** Drawn in place of the tile: the plus before a photo is chosen. */
  children?: ReactNode;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawn = !children;
  useEffect(() => {
    const canvas = ref.current;
    if (!drawn || !canvas) return;
    let live = true;
    const src = look.id === YOURS.id ? null : lookSrc(look);
    void (src ? loadPicture(src) : Promise.resolve(image)).then((picture) => {
      const ctx = canvas.getContext("2d");
      if (live && ctx) paintTile(ctx, look, TILE, picture, TILE_SCALE);
    });
    return () => {
      live = false;
    };
  }, [look, image, drawn]);

  return (
    <button type="button" aria-pressed={on} onClick={onClick} className="tap-press flex w-[56px] shrink-0 flex-col items-center gap-1.5">
      <span
        className={cn(
          "relative grid size-[50px] place-items-center overflow-hidden rounded-[14px] border text-paper/80",
          on ? "reader-lit border-2 border-paper" : "border-paper/15",
        )}
      >
        {drawn ? <canvas ref={ref} width={TILE * TILE_SCALE} height={TILE * TILE_SCALE} aria-hidden className="block size-full" /> : children}
      </span>
      {/* The name whole, on as many lines as it takes (Gate 2.1-3, finding A): the lead look is a Father's portrait,
          named under it, and "John of Damascus" in the tile's 56px ran to three lines, cut at two. */}
      <span data-look-name="" className={cn("max-w-full break-words text-center font-sans text-[10.5px] leading-tight hyphens-auto", on ? "font-semibold text-paper" : "text-paper/60")}>{label}</span>
    </button>
  );
}

/**
 * A quote's Look tab (r3-11b, "The sheet holds them all"): the Layout row, a
 * tile for each of the three with the words drawn in it in the chosen look,
 * then the Look row, a round swatch for each look, scrolling sideways with
 * the one cut at its edge saying so. No pill cloud: two rows, one choice each.
 */
function QuoteLooks({
  words,
  quote,
  style,
  onLayout,
  onLook,
}: {
  words: PictureWords;
  quote: QuoteSubject;
  style: PictureStyle;
  onLayout: (layout: QuoteLayout) => void;
  onLook: (look: string) => void;
}) {
  const { t } = useTranslate();
  const id = useId();
  const layout = style.layout ?? "portrait";
  const row = useRef<HTMLDivElement>(null);
  // The chosen look in sight as the tab opens, when it is past the row's edge.
  useEffect(() => {
    row.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, []);
  return (
    <div data-quote-looks="">
      <p id={`${id}-layout`} className="font-sans text-caption font-semibold text-paper/55">
        {t("picture.layout")}
      </p>
      <div role="group" aria-labelledby={`${id}-layout`} className="mt-1.5 flex gap-2">
        {LAYOUT_ORDER.map((l) => (
          <LayoutTile key={l} layout={l} words={words} quote={quote} style={style} on={layout === l} label={t(LAYOUT_KEYS[l])} onClick={() => onLayout(l)} />
        ))}
      </div>
      <p id={`${id}-look`} className="mt-3 font-sans text-caption font-semibold text-paper/55">
        {t("picture.tab.look")}
      </p>
      <div ref={row} role="group" aria-labelledby={`${id}-look`} className="no-scrollbar -mx-4 mt-1.5 flex gap-2.5 overflow-x-auto px-4 pb-1 pt-1">
        {QUOTE_LOOKS.map((look) => (
          <Swatch key={look.id} look={look} on={style.look === look.id} label={t(look.nameKey)} onClick={() => onLook(look.id)} />
        ))}
      </div>
    </div>
  );
}

/** A layout's tile: the words in that layout and the chosen look, a post cut at its foot, and its name. */
function LayoutTile({
  layout,
  words,
  quote,
  style,
  on,
  label,
  onClick,
}: {
  layout: QuoteLayout;
  words: PictureWords;
  quote: QuoteSubject;
  style: PictureStyle;
  on: boolean;
  label: string;
  onClick: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { look, font } = style;
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let live = true;
    void prepareQuote(words, quote, { ...QUOTE_STYLE, look, font, layout }).then((prepared) => {
      if (!live || !prepared) return;
      const scale = (LAYOUT_TILE.width * TILE_SCALE) / prepared.plan.width;
      paintPreparedQuote(canvas, prepared, scale, (LAYOUT_TILE.height * prepared.plan.width) / LAYOUT_TILE.width);
    });
    return () => {
      live = false;
    };
  }, [layout, words, quote, look, font]);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "tap-press flex min-h-[58px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-[14px] border py-px font-sans text-[13px] font-semibold",
        on ? "reader-lit border-[1.5px] border-paper text-paper" : "border-paper/10 bg-linear-to-b from-paper/[0.07] to-paper/[0.025] text-paper/70",
      )}
    >
      <span className="block h-[33px] w-[28.5px] shrink-0 overflow-hidden rounded-[6px] bg-night-deep">
        <canvas ref={ref} width={LAYOUT_TILE.width * TILE_SCALE} height={LAYOUT_TILE.height * TILE_SCALE} aria-hidden className="block h-full w-full" />
      </span>
      {/* The name stands under the picture. Beside it a word had 34 to 45px on a phone and "Portrait" wants 48, so it was
          cut in two; Georgian's wants 76. With a phone's letters set large the row grows by a line's worth, all three alike. */}
      <span className="max-w-full break-words text-center leading-tight">{label}</span>
    </button>
  );
}

/** A look's round swatch: its ground, drawn small, with its flowers; ringed white when chosen. */
function Swatch({ look, on, label, onClick }: { look: QuoteLook; on: boolean; label: string; onClick: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let live = true;
    const plate = swatchPlate(look);
    void (plate ? loadPicture(FLOWER_PLATES[plate].src) : Promise.resolve(null)).then((flower) => {
      const ctx = canvas.getContext("2d");
      if (live && ctx) paintQuoteSwatch(ctx, look, SWATCH, TILE_SCALE, flower);
    });
    return () => {
      live = false;
    };
  }, [look]);
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className="tap-press flex w-[50px] shrink-0 flex-col items-center gap-1.5">
      <span
        className={cn(
          "relative block size-[46px] rounded-full",
          on && "shadow-[0_0_0_2px_var(--color-night),0_0_0_3.5px_var(--color-paper),0_0_16px_rgb(255_255_255/0.45)]",
        )}
      >
        <canvas ref={ref} width={SWATCH * TILE_SCALE} height={SWATCH * TILE_SCALE} aria-hidden className="block size-full rounded-full" />
        {/* The hairline round it, over the drawing so a dark look keeps its edge on the dark sheet. */}
        {on ? null : <span aria-hidden className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-paper/20 ring-inset" />}
      </span>
      <span className={cn("line-clamp-2 max-w-full break-words text-center font-sans text-[10px] leading-tight hyphens-auto", on ? "font-semibold text-paper" : "text-paper/60")}>{label}</span>
    </button>
  );
}

/** A switch in the Words tab: a quiet pill, lit when it is on. */
function Choice({ on, disabled = false, onClick, children }: { on: boolean; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "tap-press hit-44 h-9 rounded-pill border px-3 font-sans text-[13px] disabled:opacity-40",
        on ? "border-paper/60 bg-paper/10 text-paper" : "border-paper/20 text-paper/80",
      )}
    >
      {children}
    </button>
  );
}
