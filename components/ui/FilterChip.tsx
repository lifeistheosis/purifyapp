"use client";

// One chip of a filter row (1.7: Saved and the journal), in the look of the
// Chants library's chips: an outline at rest, paper when chosen. Put a row of
// them in a ChipScroller, which scrolls them sideways on a phone. 36px drawn,
// a 44px touch box (.hit-44).


export function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="ui-chip"
    >
      {children}
    </button>
  );
}
