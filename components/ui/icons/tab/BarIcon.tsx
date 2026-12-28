/**
 * The five icons of the apps' bottom bar (note 79, his yes of 2026-12-28), as he saw them drawn: a drawing of 24, at 26
 * points. docs/plans/v2.1/suggestions/notes/65-bottom-bar, "Thicker and cleaner icons", says why each is as it is, and
 * lib/ui/__tests__/tabIcons.test.ts holds these to icons.mjs beside it.
 *
 * At rest an icon is ONE path: where two half-clear lines cross they show a brighter spot, and one path does not. Open,
 * it is solid, so the open tab is told by its shape and not by its colour alone.
 *
 * They are the bar's own. Other screens draw a sun, a book, the cross and the hands from their own files.
 */
export type BarIconName = "today" | "bible" | "discover" | "prayers" | "you";

const LINE = 2;

/** At rest. `w`: the cross has no shape to enclose, so its lines carry it. */
export const RESTING: Record<BarIconName, { d: string; w?: number }> = {
  today: { d: "M12 3.7 V6.3 M3.5 7.4 L5.3 9.2 M20.5 7.4 L18.7 9.2 M6.8 16 A5.2 5.2 0 0 1 17.2 16 M2.6 16 H21.4 M7 20.4 H17" },
  bible: {
    d: "M12 6.5 C10.6 5.1 8.6 4.4 6.4 4.4 H5 A2 2 0 0 0 3 6.4 V16.6 A2 2 0 0 0 5 18.6 H7 C9.1 18.6 10.7 19.2 12 20.4 C13.3 19.2 14.9 18.6 17 18.6 H19 A2 2 0 0 0 21 16.6 V6.4 A2 2 0 0 0 19 4.4 H17.6 C15.4 4.4 13.4 5.1 12 6.5 V20.4",
  },
  discover: { d: "M12 2.9 V21.1 M9 6.4 H15 M4.8 10.7 H19.2 M8.5 15.4 L15.5 18.1", w: 2.2 },
  prayers: {
    d: "M12 5.5 C12 4 11.3 3 10.1 3 C9.1 3 8.5 3.7 8.2 4.7 L5.7 13 C5.5 13.8 5.1 14.4 4.5 15 L3 16.5 L7.5 21 L10.9 17.6 C11.6 16.9 12 16 12 15 C12 16 12.4 16.9 13.1 17.6 L16.5 21 L21 16.5 L19.5 15 C18.9 14.4 18.5 13.8 18.3 13 L15.8 4.7 C15.5 3.7 14.9 3 13.9 3 C12.7 3 12 4 12 5.5 V15",
  },
  you: { d: "M16.1 7.2 A4.1 4.1 0 1 1 7.9 7.2 A4.1 4.1 0 1 1 16.1 7.2 Z M4.2 20.6 C4.2 16.9 7.5 14.8 12 14.8 C16.5 14.8 19.8 16.9 19.8 20.6" },
};

/** Open. `twice`: drawn again as its mirror image. `edge`: a line round what is filled, that rounds its corners. `line`: lines over it, `w` thick. */
export const OPEN: Record<BarIconName, { fill: string[]; twice?: boolean; edge?: number; line?: string; w?: number }> = {
  today: { fill: ["M6.8 16 A5.2 5.2 0 0 1 17.2 16 Z"], line: RESTING.today.d },
  bible: {
    twice: true,
    fill: ["M11.1 6.6 C11.1 6 10.9 5.6 10.5 5.3 C9.2 4.1 7.8 3.4 6 3.4 H5 A3 3 0 0 0 2 6.4 V16.6 A3 3 0 0 0 5 19.6 H6.6 C8.1 19.6 9.2 19.9 10.1 20.6 C10.6 21 11.1 20.8 11.1 20.2 Z"],
  },
  discover: { fill: [], line: "M12 3.3 V20.7 M9 6.1 H15 M4.9 11 H19.1 M8.5 15.7 L15.5 18.4", w: 3 },
  prayers: {
    twice: true,
    edge: 1.2,
    fill: ["M10.7 5.6 C10.7 4.1 10.4 2.9 9.6 2.9 C8.8 2.9 8.4 3.7 8.1 4.7 L5.6 13 C5.5 13.4 5.4 13.7 5.2 14 L9.4 18.2 L9.8 17.8 C10.4 17.1 10.7 16.3 10.7 15.4 Z", "M3.6 15.9 L2.6 16.9 L7.1 21.4 L8.1 20.4 Z"],
  },
  you: {
    fill: ["M17.1 7.2 A5.1 5.1 0 1 1 6.9 7.2 A5.1 5.1 0 1 1 17.1 7.2 Z", "M12 13.8 C6.8 13.8 3.2 16.4 3.2 20.1 C3.2 21 3.9 21.6 4.8 21.6 H19.2 C20.1 21.6 20.8 21 20.8 20.1 C20.8 16.4 17.2 13.8 12 13.8 Z"],
  },
};

export function BarIcon({ name, open, size = 26, className }: { name: BarIconName; open: boolean; size?: number; className?: string }) {
  const { fill, twice, edge, line, w } = OPEN[name];
  const solid = fill.map((d) => <path key={d} d={d} fill="currentColor" {...(edge ? { strokeWidth: edge } : { stroke: "none" })} />);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={(open ? w : RESTING[name].w) ?? LINE}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      data-bar-icon={open ? "open" : "resting"}
      className={className}
    >
      {open ? (
        <>
          {solid}
          {twice ? <g transform="matrix(-1 0 0 1 24 0)">{solid}</g> : null}
          {line ? <path d={line} /> : null}
        </>
      ) : (
        <path d={RESTING[name].d} />
      )}
    </svg>
  );
}
