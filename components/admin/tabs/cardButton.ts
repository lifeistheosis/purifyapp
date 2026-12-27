import type { CSSProperties } from "react";

/**
 * A button of a reader's card (ReaderCard.tsx) and of the step that shows a gift's email (GiftLetterStep.tsx). The filled
 * one stands on its fill alone: no light round it (.claude/rules/design.md, "No spotlight, no glow").
 */
export const cardButton = (primary: boolean) => ({
  className: "adm-control inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[6px] border px-3 font-sans text-[12.5px] md:min-h-[32px]",
  style: primary
    ? ({
        "--_bg": "var(--adm-accent)",
        "--_bg-hover": "color-mix(in oklab, var(--adm-accent), var(--adm-bg) 14%)",
        borderColor: "var(--adm-accent)",
        color: "var(--adm-on-accent)",
        fontWeight: 600,
      } as CSSProperties)
    : ({
        "--_bg": "transparent",
        "--_bg-hover": "var(--adm-panel-2)",
        borderColor: "var(--adm-line-strong)",
        color: "var(--adm-ink-2)",
      } as CSSProperties),
});
