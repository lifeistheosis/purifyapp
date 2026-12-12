import Link from "next/link";
import type { ReactNode } from "react";

/**
 * A section's head on the store's front (2.1, his word of 2026-12-12: "revamp
 * the stores design and fix the optimizations on size. certain parts are extra
 * small and some are extra big"): one heading size for every section, 22px on
 * a phone and 28px on a computer, in the app's sans, with what opens the whole
 * of it on the far side. New in stood at 20px and the collection at 32px on
 * the same page (docs/plans/v2.1/store-revamp/).
 */
export function SectionHead({ id, title, end }: { id?: string; title: ReactNode; end?: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 px-5 md:px-0">
      <h2 id={id} className="text-title-sm leading-tight tracking-[-0.01em] text-paper md:text-title">
        {title}
      </h2>
      {end}
    </div>
  );
}

/** The quiet link at a section head's far side ("See all"), one look for every section. */
export function SeeAll({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="hit-44 inline-flex min-h-11 shrink-0 items-center font-sans text-detail font-medium text-paper/60 transition-colors hover:text-paper motion-reduce:transition-none"
    >
      {children}
    </Link>
  );
}
