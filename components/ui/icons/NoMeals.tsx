import type { SVGProps } from "react";

/**
 * A fork and knife, struck through: the glyph for strict fast days. Not drawn for the app: Google's Material
 * Symbols "no_meals" (outlined, weight 400), from @material-symbols/svg-400 0.51.0, under the Apache License 2.0
 * (docs/licensing/FAST_SYMBOLS.md). His pick of 2026-12-12 ("Yeah, I'd say use B"), after his word to use icons
 * already made rather than drawn here. Solid; inherits `currentColor`.
 */
export function NoMeals({
  size = 20,
  ...props
}: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 -960 960 960"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="m833-41-73-73v34h-60v-94L26-848l43-43L876-84l-43 43Zm-73-245-60-60v-54h-54l-61-61v-244q0-79 48-127t127-48v594ZM470-578l-60-58v-244h60v302ZM345-701l-60-60v-119h60v179ZM220-826l-54-54h54v54Zm65 746v-368q-52-11-88.5-52.5T160-600v-200l60 60v140h65v-75l60 60v15h15l85 85q-17 26-43 43.5T345-448v368h-60Z" />
    </svg>
  );
}
