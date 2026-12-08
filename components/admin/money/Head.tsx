import type { ReactNode } from "react";

/**
 * Money's one text design (his word, 2026-12-08: "make it a clean minimal design for the text designs
 * and subheading and description design"): every section opens with a short heading in the ink and,
 * at most, one quiet line under it; labels, figures and notes keep their own sizes below. One design,
 * so the page reads the same from the full balance to the bank.
 */
export function Head({ title, desc, action }: { title: string; desc?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 flex min-w-0 items-start gap-3">
      <div className="min-w-0 flex-1">
        <h2 className="font-sans text-[14px] font-medium leading-5" style={{ color: "var(--adm-ink)" }}>
          {title}
        </h2>
        {desc ? (
          <p className="mt-0.5 font-sans text-[12px] leading-4" style={{ color: "var(--adm-ink-3)" }}>
            {desc}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

/** A small label over a list inside a section ("By kind", "Newest"). */
export function SubHead({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <h3 className={`font-sans text-[12px] font-normal ${className}`} style={{ color: "var(--adm-ink-3)" }}>
      {children}
    </h3>
  );
}
