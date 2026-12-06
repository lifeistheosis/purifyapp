// The share pictures' renderer, bundled for scripts/share-quality-walk.mjs to run inside the export's own
// page (its fonts loaded), with the data that names every option: the verse looks and shapes, the quote
// looks, layouts and shapes, and every face a quote can stand beside.
import { COUNCIL_FACES } from "@/lib/councils/lines";
import { councilPicture } from "@/lib/councils/page";
import { paintPrepared, paintPreparedQuote, preparePicture, prepareQuote, renderQuoteCard, renderVerseCard } from "@/lib/share/drawVerseCard";
import { streamedUrl } from "@/lib/media/streamed";
import { DEFAULT_STYLE, LAYOUT_ORDER, LOOKS, QUOTE_LOOKS, QUOTE_STYLE, SHAPE_ORDER, YOURS, portraitLook } from "@/lib/share/verseCard";
import { SAINTS } from "@/lib/saints/saints";
import { COVER_FACES, SAINT_FACES, SHAREABLE_ICONS, coverFile, quoteFace } from "@/lib/today/saintFaces";

declare global {
  interface Window {
    __share: unknown;
  }
}

window.__share = {
  renderVerseCard,
  renderQuoteCard,
  preparePicture,
  paintPrepared,
  prepareQuote,
  paintPreparedQuote,
  LOOKS,
  YOURS,
  QUOTE_LOOKS,
  SHAPE_ORDER,
  LAYOUT_ORDER,
  DEFAULT_STYLE,
  QUOTE_STYLE,
  // Every saint whose face a quote can carry: a cover, or a carried icon whose rights are recorded.
  faces: SAINTS.flatMap((s) => {
    const face = quoteFace(s, true);
    if (!face) return [];
    const kind = s.slug in COVER_FACES && face.src.includes("/covers/") ? "cover" : "icon";
    return [{ slug: s.slug, name: s.name, kind, face }];
  }),
  shareableIcons: SHAREABLE_ICONS.size,
  // A Father's portrait as a verse's look (the Fathers' deck on a doctrine's page, components/theology/PassageTools.tsx).
  portraits: Object.entries(SAINT_FACES).map(([slug, y]) => ({ slug, look: portraitLook(streamedUrl(coverFile(slug), true), y / 100) })),
  councils: Object.keys(COUNCIL_FACES).flatMap((slug) => {
    const picture = councilPicture(slug, true);
    const at = COUNCIL_FACES[slug];
    return picture ? [{ slug, src: picture.src, face: { src: picture.src, point: at.point, looks: "ahead" as const, seal: at.seal, fallback: null } }] : [];
  }),
};
