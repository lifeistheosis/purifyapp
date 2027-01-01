import type { CSSProperties } from "react";

/**
 * A drawing in the look's own two colors (app/pieces.css, "Pictures"): the two colors are laid over the drawing as
 * inks, so no second file is carried. The <img> beside it stays (className "printed"): it loads the file, and a grey
 * look shows it as it is. Never an icon, a painting or a photograph.
 *
 * Where the <img> has an AVIF, say so here too: a phone then opens one file for both, and the print is as sharp.
 */
export function Print({ src, avif, at = "50% 50%" }: { src: string; avif?: string; at?: string }) {
  const files = avif ? `image-set(url("${avif}") type("image/avif"), url("${src}") type("image/webp"))` : `url("${src}")`;
  return <span aria-hidden className="print" style={{ "--plain": `url("${src}") ${at} / cover no-repeat`, "--best": `${files} ${at} / cover no-repeat` } as CSSProperties} />;
}
