/**
 * The room a closed door's panel keeps on a member's profile (components/community/profile/ProfileDoors.tsx):
 * what is left between the doors and the foot of what the box can show, in px.
 *
 * In the card "can show" is its full height, its own limit, and never the height it has at that moment. The card
 * eases up to its words when they come (useDraggableSheet, smoothHeight), so at the first measure it is still as
 * small as it waited. Held to that, the closed doors gave their room away and the card, already on its way up,
 * sank back: 592, 887 and 592px in 0.6s, each time a member was opened for the first time (N47).
 */
export function doorRoom(m: {
  /** What the box that scrolls shows now. */
  view: number;
  /** The card's height now, and the most it may have; null for a page, which has no card. */
  card: number | null;
  limit: number | null;
  /** Where the panels begin in the box's own content, and what stands under them there. */
  top: number;
  below: number;
}): number {
  const whole = m.card !== null && m.limit !== null && m.limit > m.card ? m.view + (m.limit - m.card) : m.view;
  return Math.max(0, Math.round(whole - m.top - m.below));
}
