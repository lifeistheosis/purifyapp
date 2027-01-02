import type { SeasonId } from "./catalog";

/**
 * The feast's icon over its readings in the Library (N24; components/reading/SeasonCard.tsx). Each is a picture the app
 * already carries, drawn at its own colors, with its rights on record: Today's first screen on the feast
 * (lib/today/firstScreen.ts, FEAST_PICTURES) and the prayers' icons (lib/prayers/icons.ts). `focus` is where the picture is
 * held in a band as wide as the card. A season with no cleared icon of its own is not here, and shows its readings alone.
 */
export const SEASON_PICTURES: Readonly<Partial<Record<SeasonId, { src: string; focus: string }>>> = {
  nativity: { src: "/today/nativity.v1.webp", focus: "50% 40%" },
  nativityFast: { src: "/today/nativity.v1.webp", focus: "50% 40%" },
  holyWeek: { src: "/icons/prayer/crucifixion.v2.jpg", focus: "50% 30%" },
  pascha: { src: "/today/anastasis.v2.webp", focus: "50% 62%" },
  dormition: { src: "/today/dormition.v2.webp", focus: "50% 62%" },
};
