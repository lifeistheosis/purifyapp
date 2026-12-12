import type { ComponentType, SVGProps } from "react";
import type { FastKind } from "@/lib/calendar/orthodox";
import { Wheat } from "@/components/ui/icons/Wheat";
import { NoMeals } from "@/components/ui/icons/NoMeals";
import { Drop } from "@/components/ui/icons/Drop";
import { FishSimple } from "@/components/ui/icons/FishSimple";
import { Restaurant } from "@/components/ui/icons/Restaurant";

type IconCmp = ComponentType<SVGProps<SVGSVGElement> & { size?: number }>;

/**
 * Single source of truth for how each fasting register is shown: a bespoke
 * icon + a short label + an "R G B" colour triplet (matching the liturgical
 * tones). Color is always paired with the icon + label, never alone.
 */
export const FAST_META: Record<
  FastKind,
  { short: string; Icon: IconCmp | null; rgb: string }
> = {
  // `rgb` points at a CSS variable rather than carrying the hue. The values
  // live in the :root block beside --ink-rubric in app/globals.css, so the
  // light palette can remap them; hard-coded here they stayed dark-surface
  // colours on a parchment page. The icon and the label are unchanged and
  // stay mandatory: colour is never the sole signal for a fast.
  // The four marks a reader sees are ready-made icons, not drawn for the app (his word of 2026-12-12: "use icons
  // that are already made online rather than you making custom images", and his picks the same morning):
  // Google's Material Symbols for the strict fast and the fast-free day, Phosphor Icons for wine and oil and
  // for fish (docs/licensing/FAST_SYMBOLS.md). The plain fast, which no day wears today, keeps the wheat.
  strict: { short: "Strict fast", Icon: NoMeals, rgb: "var(--fast-strict)" },
  "wine-oil": { short: "Wine & oil", Icon: Drop, rgb: "var(--fast-wine-oil)" },
  fish: { short: "Fish allowed", Icon: FishSimple, rgb: "var(--fast-fish)" },
  fast: { short: "Fast", Icon: Wheat, rgb: "var(--fast-fast)" },
  "fast-free": { short: "Fast-free", Icon: Restaurant, rgb: "var(--fast-free)" },
  // Cheesefare Week (2.1): its words say what it keeps from; it carries no
  // mark of its own, and looks as an ordinary day does.
  "meat-free": { short: "No meat", Icon: null, rgb: "var(--fast-normal)" },
  normal: { short: "No fast", Icon: null, rgb: "var(--fast-normal)" },
};
